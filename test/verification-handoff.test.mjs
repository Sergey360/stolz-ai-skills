import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { planSkillContext } from '../tools/routed-skills.mjs';
import { QuietStateController } from '../tools/quiet-state-controller.mjs';

async function instructions(path) {
  const text = await readFile(new URL('../' + path, import.meta.url), 'utf8');
  return text.replace(/\s+/g, ' ');
}

test('native verification needs only the router and preserves separate acceptance', async () => {
  const plan = planSkillContext({ concern: 'verification', needsReference: true });
  assert.deepEqual(plan.instruction_reads, ['skills/stolz-route/SKILL.md']);
  const router = await instructions(plan.instruction_reads[0]);
  assert.match(router, /same revision, inputs and environment/);
  assert.match(router, /skip a second ref or API lookup/i);
  assert.match(router, /push leaves required CI open/);
  assert.match(router, /CI, deploy and smoke.*skip local reruns/i);
  assert.match(router, /skip read-back, recounts, byte or hash comparisons and repeat downloads/);
  assert.match(router, /timeout.*status first.*missing fact before retrying/i);
  assert.match(router, /required checksums, independent review/);
});

test('handoff guidance separates authoritative results from notification-only wakes', async () => {
  const root = await instructions('skills/stolz-quiet-state/SKILL.md');
  const resume = await instructions('skills/stolz-quiet-state/references/handoff-and-continuation.md');
  assert.match(root, /reuse an authoritative terminal result.*only a notification.*check status/i);
  assert.match(resume, /same operation, revision and environment without polling again/);
  assert.match(resume, /missing or contradictory.*only the unresolved status/);
  assert.doesNotMatch(resume, /an event is a hint: reread/i);
});

test('a resumed CI run makes no second fetch while distinct runs remain independent', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'stolz-handoff-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const fetches = [];
  const wakes = [];
  // The host binds operation_id to the specific run before polling.
  async function check(revision, environment, attempt) {
    const operation_id = ['smoke', revision, environment, attempt].join('-');
    const controller = new QuietStateController({ root });
    return controller.poll({
      operation_id,
      fetch_state: async () => {
        fetches.push(operation_id);
        const result_identity = createHash('sha256').update(operation_id).digest('hex');
        return { cursor: 1, status: 'done', revision, result_identity };
      },
      notify: async () => { wakes.push(operation_id); },
    });
  }
  await check('a', 'staging', 1);
  assert.equal((await check('a', 'staging', 1)).reason, 'terminal_replay');
  await check('a', 'production', 1);
  await check('b', 'production', 1);
  await check('b', 'production', 2);
  assert.deepEqual(fetches, [
    'smoke-a-staging-1', 'smoke-a-production-1', 'smoke-b-production-1', 'smoke-b-production-2',
  ]);
  assert.deepEqual(wakes, fetches);
});
