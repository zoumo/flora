# Language-agnostic coding principles

Use these seven principles to score the code. Select a change to a public behavior. Trace one successful call and one failure through the affected code.

## Clarity

- Check whether names explain the inputs, decisions, and observable results.
- Identify the code that rejects an invalid state or transition.
- For failures, identify how callers distinguish rejection, partial success, cancellation, and an unknown outcome.

## Simplicity

- Check whether a standard tool or an existing project mechanism meets the same requirement.
- Follow a call in execution order. Identify each layer that makes a decision and each layer that only forwards arguments.

## Concision

- Prefer familiar language idioms and names that state their purpose.
- Keep comments that explain constraints, exceptions, or reasons for a decision.
- Identify comments that repeat the code and obscure a constraint.

## Maintainability

- For the selected change, identify the modules that must change together.
- Check which module owns the rule, its assumptions, and its dependencies.
- Check whether a test can control time, storage, or process state where the decision depends on them.

## Consistency

- Compare names and behavior with adjacent code that implements the same contract.
- Accept a local convention when readers can still predict the behavior.
- Identify deviations that make an existing defect harder to detect.

## DRY (Don't repeat yourself)

- Find a rule that appears in two places. Check whether both copies must change for the same reason.
- Recommend shared code only when it reduces the complexity of changing that rule.

## KISS (Keep it simple, stupid)

- Compare the implementation with the simplest design that meets the current requirements.
- For an optimization, identify the workload or constraint that justifies the extra mechanism.
