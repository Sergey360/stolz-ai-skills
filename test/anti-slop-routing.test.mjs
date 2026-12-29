import assert from 'node:assert/strict';
import { access, cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { claudeCodeConformanceAdapter } from '../adapters/claude-code/adapter.mjs';
import { qwenCodeConformanceAdapter } from '../adapters/qwen-code/adapter.mjs';
import { installProfile } from '../tools/profile-installer.mjs';
import { applyUninstall } from '../tools/profile-lifecycle.mjs';
import { resolveProfile, UNIVERSAL_SKILLS } from '../tools/profile-resolver.mjs';
import { createLazyCodexResolver, planSkillContext, prepareContext, selectRoutedSkill } from '../tools/routed-skills.mjs';

const concern = 'anti-slop';
const skill = 'stolz-anti-slop';
const root = `skills/${skill}/SKILL.md`;
const author = `skills/${skill}/references/writing.md`;
const reviewer = `skills/${skill}/references/reviewer.md`;
const assignment = 'skills/stolz-route/references/task-brief.md';

test('editorial instructions keep the author and the blind reader in separate roles', async () => {
  const [entry, writing, brief, route] = await Promise.all(
    [root, author, reviewer, 'skills/stolz-route/SKILL.md'].map(async (path) =>
      (await readFile(path, 'utf8')).replace(/\s+/gu, ' ')),
  );
  assert.match(route, /stolz-anti-slop` before drafting/);
  assert.match(entry, /user-facing agent is the author/);
  assert.match(entry, /untouched original as the draft\. Return findings only/);
  assert.match(entry, /only the named correction/);
  assert.match(entry, /a blind reading or either reply is missing, self-check and disclose/);
  assert.match(writing, /утвердительными предложениями/);
  assert.match(writing, /«путь» for a figurative «маршрут клиента»/);
  assert.match(writing, /Keep literal directions/);
  assert.match(writing, /Keep each number with its owner/);
  assert.match(writing, /Hold back the source.*Wait for the editor's actual reply.*Continue that editor/);
  assert.match(brief, /Never delegate/);
  assert.match(brief, /End your reply here.*Wait for a separate source message.*Second reply/);
  assert.match(brief, /Withdraw first impressions/);
  for (const text of [entry, writing, brief]) {
    assert.doesNotMatch(text, /[A-Z]:[\\/]|\/Users\/|~\/(?:\.agents|\.codex)|\$anti-slop\b|\bru-(?:text|web-copy-editor)\b/i);
  }
});

test('a brief, the author and the isolated editor each receive the heading and number criteria', async () => {
  const [router, taskBrief, entry, writing, review] = await Promise.all(
    ['skills/stolz-route/SKILL.md', assignment, root, author, reviewer].map((path) => readFile(path, 'utf8')),
  );
  assert.ok(router.includes('[writing assignment](references/task-brief.md)'));
  const section = taskBrief.split('## Writing assignment')[1]?.split('## ')[0];
  assert.ok(section);
  // Only the quoted assignment travels to a writer who has no skills.
  const handoff = section.split(/\r?\n/).filter((line) => line.startsWith('> '))
    .map((line) => line.slice(2)).join(' ');
  assert.match(entry, /Brief only[\s\S]*author guide[\s\S]*Stop before writing/);
  const [first, second] = review.split('## Second reply');
  for (const [role, instructions] of Object.entries({ handoff, writing, first })) {
    const text = instructions.replace(/\s+/gu, ' ');
    for (const rule of [/headings and subheadings/i, /affirmative/i, /rhetorical/i, /question mark/i,
      /first screen/i, /product/i, /subject, action or result/i, /slogan/i, /words or digits/i,
      /rhythm/i, /symmetry/i, /precision/i, /forms?/i, /dialogue/i]) {
      assert.match(text, rule, `${role} lacks ${rule}`);
    }
  }
  assert.match(second, /accuracy and usefulness separately/);
  for (const instructions of [handoff, writing, second]) {
    for (const fact of ['versions', 'deadlines', 'prices', 'limits', 'measured results']) {
      assert.ok(instructions.replace(/\s+/gu, ' ').includes(fact), fact);
    }
  }
});

test('one editorial role per read plan, without classifying unrelated text or claiming a personal skill', () => {
  const plan = (options) => planSkillContext({ concern, ...options });
  assert.deepEqual(plan().instruction_reads, [root]);
  assert.deepEqual(plan({ editorialRole: 'reviewer' }).instruction_reads, [root]);
  assert.deepEqual(plan({ needsReference: true }).instruction_reads, [root, author]);
  assert.deepEqual(plan({ needsReference: true, editorialRole: 'reviewer' }).instruction_reads, [root, reviewer]);
  assert.throws(() => plan({ editorialRole: 'both' }), /editorialRole/);
  assert.deepEqual(plan({ concern: 'none', needsReference: true }).instruction_reads, []);
  assert.equal(selectRoutedSkill({ concern: '$anti-slop' }).reason, 'unknown_concern');
  assert.equal(selectRoutedSkill({ concern: 'evidence' }).skill, 'stolz-evidence');
  assert.equal(selectRoutedSkill({ concern: 'маршрут клиента' }).reason, 'unknown_concern');
});

test('the read manifest only admits the selected role’s reference', () => {
  const source = { id: 'draft', sha256: 'a'.repeat(64), version: '1' };
  const manifest = {
    task_id: 'review', selected_route: skill, source_artifacts: [source], invalidation_inputs: [source],
    conditional_references: [author, reviewer, 'other'].map((id) => ({ ...source, id })),
  };
  for (const [editorialRole, expected] of [['author', author], ['reviewer', reviewer]]) {
    const plan = planSkillContext({ concern, editorialRole, needsReference: true });
    const prepared = prepareContext(manifest, plan);
    assert.deepEqual(prepared.reads.map(({ id }) => id), ['draft', expected]);
  }
});

test('all three resolvers select the optional editorial skill without loading a runtime adapter', async () => {
  let loads = 0;
  const loader = () => { loads += 1; throw new Error('unexpected adapter load'); };
  for (const createResolver of [createLazyCodexResolver, claudeCodeConformanceAdapter.createLazyResolver,
    qwenCodeConformanceAdapter.createLazyResolver]) {
    const selected = await createResolver(loader)({ concern, trigger: 'runtime-capability:artifact_identity' });
    assert.deepEqual(selected, { skill, route: 'provider-neutral', reason: 'adapter_not_required', references: [author] });
  }
  assert.equal(loads, 0);
});

for (const [runtime, directory] of [['codex', '.agents'], ['claude-code', '.claude'], ['qwen-code', '.qwen']]) {
  test(`${runtime}: the optional skill and a namesake survive managed install and uninstall`, async (t) => {
    const project = await mkdtemp(join(tmpdir(), 'stolz-copy-'));
    t.after(() => rm(project, { recursive: true, force: true }));
    const skills = join(project, directory, 'skills');
    const personal = join(skills, 'anti-slop');
    const installed = join(skills, skill);
    await mkdir(personal, { recursive: true });
    await writeFile(join(personal, 'SKILL.md'), 'personal fixture');
    await cp(join('skills', skill), installed, { recursive: true, force: false, errorOnExist: true });
    const resolution = await resolveProfile({ runtime, capabilities: { command_execution: true } });
    assert.equal(resolution.resolution, 'profile');
    assert.deepEqual(resolution.core_skills, UNIVERSAL_SKILLS);
    const destination = runtime === 'codex' ? join(project, directory) : skills;
    const { manifest } = await installProfile(resolution, { destination });
    assert.ok(manifest.managed_files.every(({ destination_path }) => !destination_path.includes('anti-slop')));
    const brief = await readFile(join(skills, 'stolz-route', 'references', 'task-brief.md'), 'utf8');
    assert.match(brief, /^## Writing assignment$/m);
    const { applied } = await applyUninstall(destination);
    assert.equal(applied, true);
    assert.equal(await readFile(join(personal, 'SKILL.md'), 'utf8'), 'personal fixture');
    const entry = await readFile(join(installed, 'SKILL.md'), 'utf8');
    assert.match(entry, /^---\nname: stolz-anti-slop\ndescription: [^\n]+\n---/);
    for (const file of ['writing.md', 'reviewer.md']) {
      assert.ok(entry.includes(`](references/${file})`));
      await access(join(installed, 'references', file));
    }
  });
}
