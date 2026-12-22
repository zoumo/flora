import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { on, once } from 'node:events'
import { mkdtemp, rm, stat } from 'node:fs/promises'
import { createServer } from 'node:http'
import { join } from 'node:path'
import { test } from 'node:test'
import { setTimeout as delay } from 'node:timers/promises'
import { Client } from '@modelcontextprotocol/client'
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio'
import WebSocket from 'ws'

async function connect(context, home, write = false) {
  const client = new Client({ name: 'test', version: '1' }, {
    versionNegotiation: { mode: { pin: '2026-07-28' } },
  })
  await client.connect(new StdioClientTransport({
    command: process.execPath, args: write ? ['server.mjs', '--write'] : ['server.mjs'],
    env: { CODEX_HOME: home },
  }))
  context.after(() => client.close())
  assert.equal(client.getNegotiatedProtocolVersion(), '2026-07-28')
  assert.equal(client.getProtocolEra(), 'modern')
  assert.equal(client.getServerVersion().name, 'codex-app-threads')
  return client
}

test('legacy initialize and tool discovery', async context => {
  const client = new Client({ name: 'legacy-test', version: '1' }, {
    versionNegotiation: { mode: 'legacy' },
  })
  context.after(() => client.close())
  await client.connect(new StdioClientTransport({
    command: process.execPath, args: ['server.mjs'], env: { CODEX_HOME: '/nonexistent' },
  }))
  assert.equal(client.getNegotiatedProtocolVersion(), '2025-11-25')
  assert.equal(client.getProtocolEra(), 'legacy')
  assert.equal((await client.listTools()).tools.length, 4)
})

test('read-only by default, local targets only', async context => {
  const client = await connect(context, '/nonexistent')
  assert.deepEqual((await client.listTools()).tools.map(tool => tool.name).sort(),
    ['list_projects', 'list_threads', 'read_thread', 'wait_threads'])
  const writer = await connect(context, '/nonexistent', true)
  const tools = (await writer.listTools()).tools
  assert.deepEqual(tools.find(tool => tool.name === 'create_thread').inputSchema.required.sort(), ['prompt', 'target'])
  for (const args of [
    { prompt: 'test', target: { type: 'project', projectId: 'id', environment: { type: 'worktree' } } },
    { prompt: 'test', target: { type: 'projectless' } },
    { message: 'test', cwd: '/' },
  ]) {
    const response = await writer.callTool({ name: 'create_thread', arguments: args })
    assert.equal(response.isError, true)
    assert.match(response.content[0].text, /invalid|validation/i)
  }
})

async function createProject(home) {
  const socket = new WebSocket(`ws+unix://localhost${home}/app-server-control/app-server-control.sock:/rpc`)
  await once(socket, 'open')
  async function request(id, method, params) {
    // project/changed and the RPC response may arrive in the same socket read.
    const messages = on(socket, 'message', { signal: AbortSignal.timeout(5000) })
    socket.send(JSON.stringify({ id, method, params }))
    for await (const [data] of messages) {
      const packet = JSON.parse(data)
      if (packet.id !== id) continue
      assert.ifError(packet.error)
      return packet.result
    }
  }
  try {
    await request(1, 'initialize', { clientInfo: { name: 'fixture', version: '1' }, capabilities: { experimentalApi: true } })
    socket.send(JSON.stringify({ method: 'initialized' }))
    await request(2, 'project/create', { idempotencyKey: randomUUID(), name: 'test', roots: [{ path: home }] })
  } finally { socket.close() }
}

test('local app-server round trip with simulated Responses stream', { timeout: 45000 }, async context => {
  const home = await mkdtemp('/tmp/codex-app-threads-')
  let calls = 0
  const firstRequest = Promise.withResolvers()
  const releaseFirst = Promise.withResolvers()
  const inputs = []
  const provider = createServer(async (request, response) => {
    if (!request.url.startsWith('/v1/responses')) return response.writeHead(404).end()
    let body = ''
    for await (const chunk of request) body += chunk
    inputs.push(JSON.parse(body).input)
    calls++
    if (calls === 1) {
      firstRequest.resolve()
      await releaseFirst.promise
    }
    response.writeHead(200, { 'content-type': 'text/event-stream' })
    const item = { type: 'message', id: randomUUID(), role: 'assistant', content: [{ type: 'output_text', text: 'fixture answer' }] }
    const id = randomUUID()
    for (const event of [
      { type: 'response.created', response: { id, status: 'in_progress' } },
      { type: 'response.output_item.added', item: { ...item, content: [] } },
      { type: 'response.output_text.delta', delta: 'fixture answer' },
      { type: 'response.output_item.done', item },
      { type: 'response.completed', response: { id, status: 'completed', output: [item] } },
    ]) response.write(`data: ${JSON.stringify(event)}\n\n`)
    response.end()
  })
  provider.listen(0, '127.0.0.1')
  await once(provider, 'listening')
  const cli = process.env.CODEX_BIN || 'codex'
  const daemon = spawn(cli, [
    '-c', 'model_provider="fixture"', '-c', 'model="gpt-5.2"',
    '-c', `model_providers.fixture={name="fixture",base_url="http://127.0.0.1:${provider.address().port}/v1",wire_api="responses"}`,
    'app-server', '--listen', 'unix://',
  ], { env: { HOME: home, CODEX_HOME: home, PATH: process.env.PATH }, cwd: home, stdio: ['ignore', 'ignore', 'pipe'] })
  let errors = ''
  daemon.stderr.on('data', chunk => { errors = (errors + chunk).slice(-1200) })
  const exit = once(daemon, 'exit').catch(error => { errors = error.message })
  context.after(async () => {
    daemon.kill()
    await exit
    provider.close()
    await rm(home, { recursive: true, maxRetries: 5 })
  })
  for (let attempt = 0; attempt < 100; attempt++) {
    if (await stat(join(home, 'app-server-control/app-server-control.sock')).catch(() => null)) break
    assert.ok(daemon.pid && daemon.exitCode === null && attempt < 99, errors)
    await delay(50)
  }
  await createProject(home)
  const client = await connect(context, home, true)
  async function call(name, args) {
    const response = await client.callTool({ name, arguments: args })
    assert.ok(!response.isError, `${name}: ${response.content[0].text.slice(0, 400)}`)
    return JSON.parse(response.content[0].text)
  }
  const { projects: [{ projectId }] } = await call('list_projects', {})
  const target = { type: 'project', projectId, environment: { type: 'local' } }
  const { threadId, turnId, titleError } = await call('create_thread', { target, prompt: 'hello', title: 'fixture', thinking: 'low' })
  assert.equal(titleError, undefined)
  const ref = { threadId }
  try {
    await firstRequest.promise
    const joined = await call('send_message_to_thread', { ...ref, prompt: 'active follow-up' })
    assert.equal(joined.turnId, turnId)
  } finally {
    releaseFirst.resolve()
  }
  async function waitForTurn(expectedId) {
    const deadline = Date.now() + 8000
    let latest
    while (Date.now() < deadline) {
      const state = await call('wait_threads', { targets: [ref], timeoutMs: 1000 })
      if (state.timedOut) continue
      const history = await call('read_thread', { ...ref, turnLimit: 2 })
      latest = history.turns[0]
      // The history and item snapshots can lag behind the idle notification.
      if (latest?.id === expectedId && latest.status === 'completed' && latest.items.at(-1)?.type === 'agentMessage') {
        assert.equal(latest.items.at(-1).text, 'fixture answer')
        return history
      }
      await delay(50)
    }
    assert.fail(`Turn ${expectedId} did not complete in time. Last snapshot: ${JSON.stringify(latest)}`)
  }
  const result = await waitForTurn(turnId)
  assert.equal(result.thread.projectId, projectId)
  assert.equal(result.thread.title, 'fixture')
  assert.match(JSON.stringify(inputs[1]), /active follow-up/)
  const next = await call('send_message_to_thread', { ...ref, prompt: 'again', hostId: 'local' })
  assert.notEqual(next.turnId, turnId)
  const history = await waitForTurn(next.turnId)
  assert.deepEqual(history.turns.map(turn => turn.id), [next.turnId, turnId])
  const missing = await client.callTool({ name: 'set_thread_title', arguments: { title: 'unknown' } })
  assert.equal(missing.isError, true)
  const renamed = await client.callTool({
    name: 'set_thread_title', arguments: { title: 'renamed' }, _meta: { 'openai/threadId': threadId },
  })
  assert.ok(!renamed.isError)
  assert.equal((await call('read_thread', { ...ref, includeTurns: false })).thread.title, 'renamed')
  await call('set_thread_speed', { ...ref, speed: 'standard' })
  await call('set_thread_read_state', { ...ref, read: true })
  const fork = await call('fork_thread', { ...ref, environment: { type: 'same-directory' } })
  assert.notEqual(fork.threadId, threadId)
  await call('set_thread_archived', { ...ref, archived: true })
  const archived = await call('list_threads', { mode: 'history', archived: true })
  assert.ok(archived.threads.some(thread => thread.threadId === threadId))
  await call('set_thread_archived', { ...ref, archived: false })
  assert.equal(calls, 3)
})
