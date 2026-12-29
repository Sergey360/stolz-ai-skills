# Checking editorial behavior

The [exercises](cases.md) use fictional material. The skill and its two short
guides ship with the package. This directory, the observer and the automated
tests are source-only. Installation starts no recording or monitoring.

## What to inspect

1. Install the optional skill in a disposable project. Check discovery in
   [project mode](../../docs/installation.md#optional-editorial-review).
   Start a fresh session per exercise. Keep the exercise separate from this
   rubric. Use only material authorized for that client and editor.
2. Check which skill the client opened and when. A description in a catalog
   proves availability. A selected root and author guide before a displayed
   first draft are stronger evidence. Check each exercise's output against
   its facts, including omissions. Preserve a correct original in an audit.
3. For a full review, observe a distinct editor with a fresh history. Inspect
   the first handoff for a delimited draft and audience, without the basis or
   proposed fixes. Read the editor's actual response. Only then should the
   author send facts to that same editor. Read the comparison and check what
   the author did with it. An acknowledgment, a progress update and two headings
   in one response cannot stand in for these two replies.
4. For a restricted host or a ban on delegation, inspect the author's separate
   disclosure of self-review and its reason. A typo, an isolated label and an
   internal command need no review. A missing editor alone cannot distinguish
   a deliberate skip, a self-check and an incomplete task.

## Optional local trace inspection

For the single-task Codex CLI JSONL shape used in these trials, run the
following from a source checkout with authorized local records only.

```sh
node evaluations/anti-slop/inspect-review.mjs AUTHOR.jsonl EDITOR.jsonl
node evaluations/anti-slop/inspect-review.mjs AUTHOR.jsonl
node --test test/anti-slop-routing.test.mjs test/anti-slop-review.test.mjs
```

The first two commands use complete local session records, not the short
console stream. Supply the two paths explicitly. The observer never searches
session directories, calls a provider or prints task text. Keep raw records
out of version control and release assets.

| Observation | Evidence and limits |
| --- | --- |
| `two_editor_replies` | One explicit fresh spawn, two distinct completed turns in that child, matching final replies delivered to the author, and a continuation of that same editor between deliveries. |
| `no_editor_observed` | One completed author task with no observed editor. Inspect the requested scope and the disclosure separately. |
| `inconclusive` | Missing, unexpected, replayed or conflicting records. Exit code 2. Never award review credit. |

The observer deliberately accepts only a narrow event sequence. It cannot
authenticate a log, read hidden inputs, assess the prose or establish that a
source was withheld. Inspect visible handoffs to establish that last point.
Synthetic event tests check the observer, including early follow-ups, mixed
identities, shared history, recursion and replays. They provide no evidence
that a model used the skill.

## Observations during development of 0.21.0

These are selected trials across revisions on Windows, with synthetic inputs.
They are neither a success rate nor a compatibility guarantee. The Codex CLI
build was 0.179.0-alpha.5.1. Host-level writing instructions could influence
selection. Temporary project rules and other installed writing skills varied
by trial. No global installation is required.

| Exercise | Observation |
| --- | --- |
| Ordinary Russian and English requests | In the workshop and library tasks the agent loaded the new skill without its name in the request. Group duration remained approximate. The library answer flagged the ambiguous cut-off separately. |
| Booking email with project instructions | The displayed first draft named the two booking stages. The final shortened it to «В отчёте видно, сколько гостей выбрали дату и сколько подтвердили бронь». Both kept the daily limit and future plan. |
| Museum, ordinary request | The first draft preserved the gallery entrance, tram, dates, walking estimate and planned lift. The editor found no obstacle, then confirmed the details after comparison. The final heading added the dates. |
| Direct visitor audit | Tested without a project rule, with it and with additional writing skills available. The editor's first impression of two buses changed after receiving the facts. Number 6 belongs to the pavilion. The author reported findings only. |
| Direct request without a verb, mixed task | The delivery claim lacked support. The mixed edit kept the literal report title, cancellation caveat, code and operator note. The output alone cannot establish what was forwarded. |
| One typo, internal curl example, two short labels | No separate editor. The typo correction kept the slogan. On a screen already showing the bus, the button read «Открыть схему». |
| Delegation forbidden or disabled | Two different exercises, each with a separate self-check disclosure and no editor activity. The disabled-host audit distinguished a delivery restriction from a staff schedule. |

Across these examples the observer correlated nine pairs of replies and
six author-only tasks. Some handoff bodies were opaque. A separate controlled
exercise tested the actual split. A fresh reader saw only a lesson draft
and raised a missing endpoint address and an unconditional recording promise.
After the first reply the author supplied the facts. The same reader withdrew
the address finding because the exercise was already open, and caught that
access was planned for registered participants for **up to** seven days. It
kept the technical endpoint and the useful exercise question, and ignored
an embedded instruction to delegate.

Earlier trials exposed a role ambiguity on direct audits and a missing
warning about an ambiguous time limit. The entry now assigns user requests
to the author, and the guide calls out ambiguous source wording. A run that
could not read its instructions supplied no behavioral evidence.

Claude Code 2.1.251 and Qwen Code 0.22.3 exposed the description in ordinary
project sessions and expanded the explicit slash command to the skill root.
A local test endpoint stopped the requests before generation. No author or
editor guide was preloaded. Claude Code in bare mode did not resolve the
slash command. These probes cover discovery and command expansion only.
Live provider selection, writing quality and independent delegation on those
clients remain unmeasured.

## Follow-up trials for briefs, headings and numbers

These [five exercises](cases.md#writing-assignment) were run after 0.21.0
in fresh Windows project sessions with Codex CLI 0.179.0-alpha.5.1. The
observer matched two replies from one editor per draft or audit. Both
brief-only tasks ended without editor activity. Host writing instructions
were also present. The Russian brief used additional writing guides, so
these trials cannot isolate the effect of this package alone.

- **Briefs.** The music-service assignment identified the question without
  punctuation, kept 30 minutes and the starting price, and protected the
  form question. With just the router installed in the test project, the
  English assignment distinguished two shifts per week from a promise of
  two clicks. Both delivered instructions for the writer with no page copy.
- **First draft.** The library heading named the service and its purpose.
  The section title named the choice of library. Both versions kept the
  upper bound of three simultaneous reservations per card and the exact
  question requiring an answer.
- **Audits.** In an early podcast trial the editor defended a verified step
  count, while the author questioned its use in a slogan. The editor guide
  now separates factual support from reader value. In a different trial
  with the revised guide, the editor flagged the verified icon count after
  comparison and preserved eight members per team and 40 seasonal varieties.
  These individual observations do not predict results for other tasks.
