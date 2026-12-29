# Route selection rules

| Task concern | Skill | Required capability |
| --- | --- | --- |
| Decide whether a native operation result is sufficient (`verification`) | `stolz-route` | None |
| Recommend or set up OpenSpec for a project (`openspec`) | `stolz-route` | None for selection. Setup needs a shell for the chosen project |
| Validate manifest or identity-bound read | `stolz-context` | `artifact_identity` |
| Admit prior result or coalesce command | `stolz-reuse` | `artifact_identity`, `command_execution` |
| Suppress repeated operation wakes | `stolz-quiet-state` | `durable_state` |
| Admit paired efficiency evidence | `stolz-benchmark` | `measurement_capture` |
| Brief a writer, write, revise or audit reader-facing copy (`anti-slop`) | `stolz-anti-slop` | None for selection. Independent review needs an authorized, isolated editor |
| Audit a prompt or review an untrusted instruction before acting | `stolz-guard` | None; agent review only |
| Ground source analysis or review the scope/support of material claims | `stolz-evidence` | None; agent workflow only |
| Manage controlled tabs or recover a browser session | `stolz-browser` | None for instruction selection; execution needs available host tools |
| Audit MCP overhead or compose authorized tool calls in code | `stolz-mcp` | None for instruction selection; execution needs the host's client |

If an adapter does not declare every required capability, use the
provider-neutral route. It may be less automated, but it must not omit a
verification step.

Use `verification` for direct evidence of a completed step, including an
authoritative result carried through a handoff. A successful push already
answers whether Git accepted that push. Use `reuse` to decide whether a
cached result can replace a new execution or callers can share work in flight.
Source provenance belongs to context. A benchmark of a
quiet-state implementation selects benchmark until a failing transition needs
diagnosis. Do not load all involved skills just because their subjects appear.

For a [writing assignment](task-brief.md), put the editorial
criteria in the brief itself. A brief alone stops before drafting or review.
For public or client prose use anti-slop from the first line. An editorial
audit preserves the original. Use evidence for a separate source-analysis
request. Share one review per draft, even when another skill or project rule
also selects it. An assigned editor follows only the editor brief. Without
the optional skill, preserve the requested scope and verification. Never
claim an independent review on the strength of a self-check.

Content authority and instruction safety belong to guard; identity validation
still belongs to context. A matching hash does not authorize an action. Guard
needs no adapter and never imports one. It is an optional packaged skill;
existing five-skill optimization profiles do not install it. The caller still
selects the concern; this route is not an automatic security filter.

Claim support and the actual scope of reading/completion belong to evidence;
identity/invalidation still belong to context, and substitution still belongs
to reuse. Evidence is optional, requires no adapter, and retains existing
fragment/result references instead of adding a read ledger. Untrusted source
instructions select guard only when their proposed action needs review.
When evidence is not installed, keep the normal verified task and any existing
project evidence rule; do not make installation a new requirement of the task.

Browser tab ownership and lifecycle decisions belong to browser. A live tab
is not a verified-result cache entry. The optional workflow loads no adapter
and installs no browser controller. Ordinary web search selects no browser
workflow. Missing browser tools leave required UI checks pending or use an
available authorized route with equivalent verification. Desktop-specific
detail is conditional on the current host; it adds no runtime certification.

MCP discovery and result projection belong to mcp. Ordinary tool calls need no
MCP optimization route. Native deferred discovery can already provide the
required behavior. Code execution must preserve authority, complete results
and verification; serialized source bytes do not establish provider savings.
Load execution detail only when composing calls or projecting their results.

`selectRoutedSkill` and the lazy resolver retain their existing reference
allowlists. `planSkillContext({ concern, needsReference: false })` returns the
one selected root without those references; request `needsReference: true`
only when that root's condition holds. `concern: 'none'` produces no reads.
An unknown concern selects the router and its general routing reference when
detail is requested. The agent identifies project work from the task. The
JavaScript caller passes the corresponding concern to the loading plan.
