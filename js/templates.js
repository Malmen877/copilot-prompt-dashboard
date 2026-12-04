/*
 * Built-in prompt templates. Placeholders use {{variable_name}} syntax and become form
 * fields in the dashboard. Built-in prompts use plain text and work without special
 * Copilot Chat tokens; optional tokens in custom templates are highlighted in the preview.
 */
(function (root) {
  const DEFAULT_TEMPLATES = [
    // ---------------------------------------------------------------- Code Generation
    {
      id: 'gen-function',
      title: 'Generate a function',
      category: 'Code Generation',
      description: 'Describe inputs, outputs and behavior to get an idiomatic, edge-case-aware function.',
      tags: ['function', 'scaffold'],
      tip: 'Paste the prompt into Copilot Chat, then place the generated function where it belongs.',
      body: `Write a {{language}} function named \`{{function_name}}\` that {{behavior}}.

Requirements:
- Inputs: {{inputs}}
- Output: {{output}}
- Handle edge cases such as empty input, invalid values and boundary conditions.
- Follow idiomatic {{language}} conventions and add type annotations where the language supports them.
- Do not add new dependencies.

After the code, list the edge cases you handled as short bullet points.`,
    },
    {
      id: 'gen-api-endpoint',
      title: 'Scaffold an API endpoint',
      category: 'Code Generation',
      description: 'Create a validated REST endpoint that follows the patterns already in your codebase.',
      tags: ['api', 'backend', 'rest'],
      tip: 'Add relevant project conventions and examples to the project context field.',
      body: `Using {{framework}}, create a {{http_method}} endpoint at \`{{route}}\` that {{purpose}}.

Include:
- Request validation for: {{request_fields}}
- Correct HTTP status codes and a consistent JSON error format
- The route handler kept separate from the business logic
- Unit tests for the happy path and for validation failures

Follow these existing project conventions:

{{project_context}}`,
    },
    {
      id: 'gen-ui-component',
      title: 'Build a UI component',
      category: 'Code Generation',
      description: 'Generate a reusable, accessible and responsive front-end component.',
      tags: ['frontend', 'component', 'a11y'],
      tip: '',
      body: `Create a reusable {{framework}} component called \`{{component_name}}\` that {{purpose}}.

Props / inputs: {{props}}

Make it:
- Accessible (semantic HTML, full keyboard support, ARIA only where needed)
- Responsive down to 320px wide
- Styled with {{styling}}
- Documented with a short usage example

Do not add new dependencies.`,
    },
    {
      id: 'gen-regex',
      title: 'Write a regular expression',
      category: 'Code Generation',
      description: 'Get a regex with a part-by-part explanation and test strings.',
      tags: ['regex', 'parsing'],
      tip: '',
      body: `Write a {{language}} regular expression that matches {{should_match}} but does not match {{should_not_match}}.

Explain each part of the pattern, then give 5 strings that should match, 5 that should not, and a short snippet that checks them.`,
    },
    {
      id: 'gen-sql',
      title: 'Write a SQL query',
      category: 'Code Generation',
      description: 'Turn a question about your data into a readable, performant query.',
      tags: ['sql', 'database'],
      tip: '',
      body: `Given this schema:

{{schema}}

Write a {{sql_dialect}} query that {{goal}}.

Prefer readable CTEs over deeply nested subqueries, suggest indexes that would help, and point out any performance risks on large tables.`,
    },

    // ---------------------------------------------------------------- Refactoring
    {
      id: 'refactor-readability',
      title: 'Refactor for readability',
      category: 'Refactoring',
      description: 'Clean up selected code without changing its behavior.',
      tags: ['clean code', 'maintainability'],
      tip: 'Paste the relevant code into the code field before sending.',
      body: `Refactor the following code to improve readability and maintainability without changing its behavior:

{{code}}

Focus on:
- Clear names for variables and functions
- Small, single-purpose functions
- Removing duplication and dead code
- {{extra_focus}}

Show the refactored code, then briefly list what changed and why.`,
    },
    {
      id: 'refactor-modernize',
      title: 'Modernize legacy code',
      category: 'Refactoring',
      description: 'Upgrade old code to current language features while keeping the public API.',
      tags: ['legacy', 'migration'],
      tip: '',
      body: `Modernize this {{language}} code to use current language features and best practices (target version: {{target_version}}).

{{code}}

Keep the public API identical and call out any change that could affect runtime behavior.`,
    },
    {
      id: 'refactor-pattern',
      title: 'Apply a design pattern',
      category: 'Refactoring',
      description: 'Restructure code around a specific design pattern and explain the trade-offs.',
      tags: ['design patterns', 'architecture'],
      tip: 'Paste the relevant code into the code field before sending.',
      body: `Refactor the following code to use the {{pattern}} pattern:

{{code}}

Explain why the pattern fits here, show the result, and describe the trade-offs compared with the current approach.`,
    },
    {
      id: 'refactor-types',
      title: 'Add strict types',
      category: 'Refactoring',
      description: 'Add precise types and surface bugs that the type system reveals.',
      tags: ['typescript', 'types'],
      tip: 'Paste the relevant code into the code field before sending.',
      body: `Add precise {{type_system}} types to the following code:

{{code}}

Avoid \`any\` and similar escape hatches; use generics, unions and narrowing instead. List any places where the new types revealed a potential bug.`,
    },

    // ---------------------------------------------------------------- Testing
    {
      id: 'test-unit',
      title: 'Write unit tests',
      category: 'Testing',
      description: 'Generate focused tests covering happy paths, edge cases and errors.',
      tags: ['unit tests', 'tdd'],
      tip: 'Paste the function or class under test into the code field.',
      body: `Write unit tests for the following code using {{test_framework}}:

{{code}}

Cover:
- The happy path
- Edge cases: {{edge_cases}}
- Error handling and invalid input

Use descriptive test names and the Arrange-Act-Assert structure. Only mock external dependencies ({{dependencies_to_mock}}).`,
    },
    {
      id: 'test-e2e',
      title: 'End-to-end test',
      category: 'Testing',
      description: 'Turn a user flow into a resilient end-to-end test.',
      tags: ['e2e', 'playwright', 'cypress'],
      tip: '',
      body: `Write a {{e2e_tool}} end-to-end test for this user flow:

{{user_flow}}

Use resilient, user-facing locators (roles, labels, text) instead of CSS selectors, avoid fixed sleeps, and assert on what the user actually sees.`,
    },
    {
      id: 'test-brainstorm',
      title: 'Brainstorm test cases',
      category: 'Testing',
      description: 'Plan what to test before writing any test code.',
      tags: ['test plan', 'qa'],
      tip: '',
      body: `List the test cases needed to thoroughly verify {{feature}}.

Group them as happy paths, edge cases, error cases, security and concurrency. For each, give a one-line description and the expected result. Do not write code yet.`,
    },

    // ---------------------------------------------------------------- Debugging
    {
      id: 'debug-error',
      title: 'Explain and fix an error',
      category: 'Debugging',
      description: 'Paste an error message and get the root cause, a fix and prevention tips.',
      tags: ['error', 'stack trace'],
      tip: '',
      body: `I'm getting this error:

{{error_message}}

Context: {{context}}

Explain the root cause in plain language, propose a fix, and tell me how to prevent this class of error in the future.`,
    },
    {
      id: 'debug-unexpected',
      title: 'Debug unexpected behavior',
      category: 'Debugging',
      description: 'Compare expected and actual behavior with a step-by-step walkthrough.',
      tags: ['logic bug', 'trace'],
      tip: '',
      body: `This code should {{expected_behavior}}, but instead it {{actual_behavior}}.

{{code}}

Walk through the execution step by step, identify where it diverges from what I expect, and suggest a minimal fix.`,
    },
    {
      id: 'debug-logging',
      title: 'Add diagnostic logging',
      category: 'Debugging',
      description: 'Instrument code with structured, removable logging.',
      tags: ['logging', 'observability'],
      tip: 'Paste the relevant code into the code field before sending.',
      body: `Add structured diagnostic logging to the following code to help debug {{problem}}:

{{code}}

Log inputs, key decisions and outputs at appropriate levels. Never log secrets or personal data, and make the logging easy to disable or remove later.`,
    },

    // ---------------------------------------------------------------- Documentation
    {
      id: 'docs-code',
      title: 'Document code',
      category: 'Documentation',
      description: 'Generate doc comments with parameters, return values and an example.',
      tags: ['docstrings', 'jsdoc'],
      tip: 'Paste the function, class or module into the code field.',
      body: `Write {{doc_style}} documentation for the following code:

{{code}}

Describe the purpose, parameters, return value and thrown errors, and include one short usage example.`,
    },
    {
      id: 'docs-readme',
      title: 'Write a README',
      category: 'Documentation',
      description: 'Draft a skimmable README using project details you provide.',
      tags: ['readme', 'onboarding'],
      tip: '',
      body: `Write a README.md for this project using this context:

{{project_context}}

Include a one-paragraph overview, features, prerequisites, installation, usage examples, configuration ({{config_notes}}), how to run the tests and how to contribute. Keep it concise and skimmable for {{audience}}.`,
    },
    {
      id: 'docs-explain',
      title: 'Explain this code',
      category: 'Documentation',
      description: 'Get an explanation tailored to your experience level.',
      tags: ['onboarding', 'understanding'],
      tip: 'Paste the code you want explained into the code field.',
      body: `Explain this code:

{{code}}

Explain it for a {{experience_level}} developer: what it does, how it works step by step, and any non-obvious design decisions or pitfalls.`,
    },

    // ---------------------------------------------------------------- Code Review
    {
      id: 'review-changes',
      title: 'Review my changes',
      category: 'Code Review',
      description: 'Get a severity-ranked review of a diff that skips nitpicks.',
      tags: ['review', 'diff'],
      tip: '',
      body: `Review the following changes as a senior {{language}} engineer:

{{diff}}

Look for bugs, unhandled edge cases, security issues, performance problems and unclear naming. Rate each finding as high, medium or low severity and suggest a concrete fix. Skip purely stylistic nitpicks.`,
    },
    {
      id: 'review-checklist',
      title: 'Pre-merge checklist',
      category: 'Code Review',
      description: 'Check code against a checklist and get pass/fail results with reasons.',
      tags: ['checklist', 'quality'],
      tip: 'Paste the code you want reviewed into the code field.',
      body: `Check the following code against this checklist and report pass or fail with a short reason for each item:

{{code}}

- Errors are handled and surfaced to the caller
- Inputs are validated
- No hard-coded secrets or credentials
- Tests cover the new behavior
- {{custom_check}}`,
    },

    // ---------------------------------------------------------------- Security
    {
      id: 'sec-audit',
      title: 'Security audit',
      category: 'Security',
      description: 'Find vulnerabilities with attack scenarios, severity and fixes.',
      tags: ['owasp', 'vulnerabilities'],
      tip: 'Paste the code you want reviewed into the code field.',
      body: `Audit the following code for security vulnerabilities, focusing on {{threat_focus}}:

{{code}}

For each issue, describe the attack scenario, rate the severity (critical, high, medium or low), reference the relevant CWE or OWASP category, and show a fixed version of the code.`,
    },
    {
      id: 'sec-input-validation',
      title: 'Harden input validation',
      category: 'Security',
      description: 'Add allow-list validation and safe error handling for untrusted input.',
      tags: ['validation', 'sanitization'],
      tip: '',
      body: `Add robust input validation and sanitization to this {{language}} code, which handles {{input_source}}:

{{code}}

Use allow-lists rather than deny-lists, return safe error messages, and never leak internal details.`,
    },

    // ---------------------------------------------------------------- Performance
    {
      id: 'perf-optimize',
      title: 'Optimize performance',
      category: 'Performance',
      description: 'Analyze complexity and get optimizations with their trade-offs.',
      tags: ['complexity', 'speed'],
      tip: 'Paste the code you want optimized into the code field.',
      body: `Optimize the following code for {{optimization_goal}}:

{{code}}

Current problem: {{symptom}}

Explain the current time and space complexity, propose improvements with their trade-offs, and show the optimized code. Do not sacrifice readability unless the gain is significant.`,
    },
    {
      id: 'perf-profile',
      title: 'Interpret profiler output',
      category: 'Performance',
      description: 'Turn raw profiling data into a prioritized list of fixes.',
      tags: ['profiling', 'bottlenecks'],
      tip: '',
      body: `Here is profiler output from my {{runtime}} application:

{{profile_output}}

Identify the top bottlenecks, explain why they are slow, and suggest fixes ordered by expected impact.`,
    },

    // ---------------------------------------------------------------- Git & PRs
    {
      id: 'git-commit',
      title: 'Write a commit message',
      category: 'Git & PRs',
      description: 'Generate a Conventional Commits message from a diff.',
      tags: ['git', 'conventional commits'],
      tip: 'Tip: paste the output of `git diff --staged`.',
      body: `Write a Conventional Commits message for these changes:

{{diff}}

Use the format \`type(scope): summary\` with a summary under 72 characters, followed by a body that explains what changed and why.`,
    },
    {
      id: 'git-pr-description',
      title: 'Write a PR description',
      category: 'Git & PRs',
      description: 'Produce a structured pull request description reviewers will love.',
      tags: ['pull request', 'github'],
      tip: '',
      body: `Write a pull request description for these changes:

{{summary_of_changes}}

Include these sections: Summary, Motivation, Changes (bullet list), How to test, Screenshots (placeholder if UI changed) and Risks / rollback plan. Reference the related issue: {{issue_reference}}.`,
    },
    {
      id: 'git-merge-conflict',
      title: 'Resolve a merge conflict',
      category: 'Git & PRs',
      description: 'Understand both sides of a conflict and get a merged version.',
      tags: ['git', 'merge'],
      tip: '',
      body: `Help me resolve this merge conflict:

{{conflict}}

Explain what each side intended, propose a merged version that preserves both intents, and flag anything that needs a human decision.`,
    },

    // ---------------------------------------------------------------- Learning
    {
      id: 'learn-concept',
      title: 'Explain a concept',
      category: 'Learning',
      description: 'Learn a concept with intuition, an example and common mistakes.',
      tags: ['learning', 'concepts'],
      tip: '',
      body: `Explain {{concept}} to me as a {{experience_level}} developer.

Start with a one-sentence intuition, then show a concrete {{language}} example, list common mistakes, and explain when NOT to use it.`,
    },
    {
      id: 'learn-compare',
      title: 'Compare approaches',
      category: 'Learning',
      description: 'Compare two technologies or approaches side by side with a recommendation.',
      tags: ['comparison', 'decision'],
      tip: '',
      body: `Compare {{option_a}} and {{option_b}} for {{use_case}}.

Use a table covering performance, complexity, ecosystem, learning curve and long-term maintenance, then give a recommendation and explain your reasoning.`,
    },

    // ---------------------------------------------------------------- Architecture
    {
      id: 'arch-design',
      title: 'Design a feature',
      category: 'Architecture',
      description: 'Get components, data model, API contracts and an implementation plan.',
      tags: ['system design', 'planning'],
      tip: 'Use this prompt to plan the feature; implement the steps in regular chat.',
      body: `I need to build {{feature}} for a {{app_type}} application.

Constraints:
{{constraints}}

Propose an architecture: components and their responsibilities, the data model, API contracts and a step-by-step implementation plan. Call out risks and open questions before writing any code.`,
    },
    {
      id: 'arch-breakdown',
      title: 'Break down a task',
      category: 'Architecture',
      description: 'Split a large task into small, independently shippable steps.',
      tags: ['planning', 'agile'],
      tip: '',
      body: `Break this task into small, independently shippable steps.

Project context:
{{project_context}}

{{task}}

For each step, give the goal, the files likely to change, the tests to add and a rough size (S, M or L).`,
    },
  ];

  if (typeof module === 'object' && module.exports) module.exports = DEFAULT_TEMPLATES;
  else root.DEFAULT_TEMPLATES = DEFAULT_TEMPLATES;
})(typeof self !== 'undefined' ? self : this);
