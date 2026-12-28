import assert from 'node:assert/strict';
import test from 'node:test';
import { inspectReview } from '../evaluations/anti-slop/inspect-review.mjs';

// Synthetic event shapes exercise the observer. They are never pilot evidence.
const session = (id, source) => ({ type: 'session_meta', payload: { id, source } });
const event = (type, fields) => ({ type: 'event_msg', payload: { type, ...fields } });
const response = (type, fields) => ({ type: 'response_item', payload: { type, ...fields } });
const start = (turn_id) => event('task_started', { turn_id, root_turn_id: 'draft' });
const finish = (turn_id, last_agent_message) =>
  event('task_complete', { turn_id, root_turn_id: 'draft', last_agent_message });
const call = (name, args) => response('function_call', { name, arguments: JSON.stringify(args) });
const path = '/root/editor';
const activity = (kind) => event('item_completed', {
  thread_id: 'writer', turn_id: 'draft',
  item: { type: 'SubAgentActivity', kind, agent_thread_id: 'reader', agent_path: path },
});
const assigned = (id) => response('agent_message', { id, author: '/root', recipient: path });
const received = (id, text) => response('agent_message', {
  id, author: path, recipient: '/root',
  content: [{ text: `Message Type: FINAL_ANSWER\nTask name: /root\nSender: ${path}\nPayload:\n${text}` }],
});

function example() {
  const first = 'I expect two buses.';
  const second = 'The second number belongs to the building.';
  const origin = { parent_thread_id: 'writer', depth: 1, agent_path: path };
  const author = [
    session('writer'), start('draft'), call('spawn_agent', { fork_turns: 'none', task_name: 'editor' }),
    activity('started'), activity('completed'), received('reading', first),
    call('followup_task', { target: 'editor' }), activity('interacted'),
    activity('completed'), received('comparison', second), finish('draft', 'Findings only.'),
  ];
  const editor = [
    session('reader', { subagent: { thread_spawn: origin } }),
    start('a'), assigned('draft-only'), finish('a', first),
    start('b'), assigned('facts'), finish('b', second),
  ];
  return { author, editor };
}

test('one clean editor, two distinct completed turns and two corresponding deliveries', () => {
  const { author, editor } = example();
  author.splice(4, 0, call('wait_agent', { timeout_ms: 10000 }));
  assert.deepEqual(inspectReview(author, editor), { observation: 'two_editor_replies', matched_replies: 2 });
  assert.equal(inspectReview(author).observation, 'inconclusive');
});

test('a self-check, a skipped review and a claimed two-part review all lack independent replies', () => {
  for (const text of ['Самопроверка. Делегирование запрещено.', 'Fixed one typo.', 'First reading\nOK\nSource check\nOK']) {
    const author = [session('writer'), start('draft'), finish('draft', text)];
    assert.deepEqual(inspectReview(author), { observation: 'no_editor_observed', matched_replies: 0 });
  }
});

for (const [label, change] of [
  ['shared history', ({ author }) => { author[2] = call('spawn_agent', { fork_turns: 'all', task_name: 'editor' }); }],
  ['unknown isolation', ({ author }) => { author[2] = call('spawn_agent', { task_name: 'editor' }); }],
  ['two editors', ({ author }) => { author[7].payload.item.agent_thread_id = 'other'; }],
  ['different follow-up recipient', ({ author }) => { author[6] = call('followup_task', { target: 'other' }); }],
  ['follow-up before first delivery', ({ author }) => { [author[5], author[6]] = [author[6], author[5]]; }],
  ['status without reply', ({ author }) => { author.splice(5, 1); }],
  ['missing second response', ({ editor }) => { editor.pop(); }],
  ['same turn twice', ({ editor }) => { editor[4].payload.turn_id = editor[6].payload.turn_id = 'a'; }],
  ['replayed delivery', ({ author }) => { author[9].payload.id = author[5].payload.id; }],
  ['a reply from another draft', ({ editor }) => { editor[6].payload.root_turn_id = 'other'; }],
  ['changed delivery', ({ author }) => { author[9] = received('comparison', 'Everything looks good.'); }],
  ['empty response', ({ editor, author }) => { editor[6] = finish('b', ' '); author[9] = received('comparison', ' '); }],
  ['author as reviewer', ({ editor }) => { editor[0].payload.id = 'writer'; }],
  ['recursive review', ({ editor }) => { editor.splice(2, 0, call('spawn_agent', { task_name: 'extra' })); }],
  ['repeated review', ({ author }) => { author.splice(10, 0, author[2]); }],
  ['premature delivery', ({ author }) => { [author[9], author[10]] = [author[10], author[9]]; }],
]) {
  test(`review evidence remains inconclusive for ${label}`, () => {
    const pair = example();
    change(pair);
    assert.equal(inspectReview(pair.author, pair.editor).observation, 'inconclusive');
  });
}
