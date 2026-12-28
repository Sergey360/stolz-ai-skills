import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// A deliberately narrow diagnostic for a fresh, single-task Codex evaluation.
// Never infer a review from prose, tool acknowledgments or the number of waits.
const inconclusive = Object.freeze({ observation: 'inconclusive' });
const nonempty = (value) => typeof value === 'string' && value.trim().length > 0;

function project(events) {
  const steps = [];
  for (const { type, payload: p } of events) {
    if (type === 'session_meta') steps.push({ id: p.id, source: p.source, kind: 'session' });
    if (type === 'event_msg') {
      if (['task_started', 'task_complete'].includes(p.type)) steps.push({ ...p, kind: p.type });
      if (p.item?.type === 'SubAgentActivity' && p.type === 'item_completed') {
        steps.push({ kind: p.item.kind, activity: p.item, thread: p.thread_id, turn: p.turn_id });
      }
    }
    if (type !== 'response_item') continue;
    if (p.type === 'function_call' && ['spawn_agent', 'followup_task', 'send_message'].includes(p.name)) {
      const { fork_turns, task_name, target } = JSON.parse(p.arguments);
      steps.push({ kind: p.name, fork_turns, task_name, target });
    }
    if (p.type === 'agent_message') steps.push({ ...p, kind: 'message' });
  }
  return steps;
}

function sequence(steps) {
  return steps.map((step) => step.kind).join(' ');
}

function matchedReply(start, end, delivery, path, rootTurn) {
  const header = `Message Type: FINAL_ANSWER\nTask name: /root\nSender: ${path}\nPayload:\n`;
  const text = delivery.content?.[0]?.text;
  return nonempty(start.turn_id) && start.turn_id === end.turn_id &&
    start.root_turn_id === rootTurn && end.root_turn_id === rootTurn &&
    delivery.author === path && delivery.recipient === '/root' &&
    nonempty(delivery.id) && delivery.content?.length === 1 &&
    nonempty(end.last_agent_message) && text?.startsWith(header) &&
    text.slice(header.length).trim() === end.last_agent_message.trim();
}

/** Counts correlated replies. Source separation and editorial quality need inspection. */
export function inspectReview(authorEvents, editorEvents = []) {
  const parent = project(authorEvents);
  const child = project(editorEvents);
  const [author, start] = parent;
  const finish = parent.at(-1);
  if (!nonempty(author?.id) || author.source?.subagent || !nonempty(start?.turn_id) ||
      start.root_turn_id !== start.turn_id || finish.root_turn_id !== start.turn_id ||
      start.turn_id !== finish.turn_id || !nonempty(finish.last_agent_message)) return inconclusive;
  if (sequence(parent) === 'session task_started task_complete' && !editorEvents.length) {
    return { observation: 'no_editor_observed', matched_replies: 0 };
  }
  if (sequence(parent) !== 'session task_started spawn_agent started completed message followup_task interacted completed message task_complete' ||
      sequence(child) !== 'session task_started message task_complete task_started message task_complete') return inconclusive;

  const [, , spawn, opened, firstDone, first, followup, resumed, lastDone, second] = parent;
  const [editor, firstStart, firstTask, firstEnd, secondStart, secondTask, secondEnd] = child;
  const origin = editor.source?.subagent?.thread_spawn;
  const path = origin?.agent_path;
  if (spawn.fork_turns !== 'none' || !nonempty(spawn.task_name) || path !== `/root/${spawn.task_name}` ||
      origin.depth !== 1 ||
      !nonempty(editor.id) || author.id === editor.id || origin.parent_thread_id !== author.id ||
      ![spawn.task_name, path, editor.id].includes(followup.target)) return inconclusive;
  for (const step of [opened, firstDone, resumed, lastDone]) {
    if (step.thread !== author.id || step.turn !== start.turn_id ||
        step.activity.agent_thread_id !== editor.id || step.activity.agent_path !== path) return inconclusive;
  }
  if ([firstTask, secondTask].some((task) => task.author !== '/root' || task.recipient !== path) ||
      !nonempty(firstTask.id) || !nonempty(secondTask.id) || firstTask.id === secondTask.id ||
      firstStart.turn_id === secondStart.turn_id || first.id === second.id ||
      !matchedReply(firstStart, firstEnd, first, path, start.turn_id) ||
      !matchedReply(secondStart, secondEnd, second, path, start.turn_id)) return inconclusive;
  return { observation: 'two_editor_replies', matched_replies: 2 };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const files = process.argv.slice(2);
  if (files.length < 1 || files.length > 2) throw new Error('Expected AUTHOR.jsonl [EDITOR.jsonl]');
  try {
    const records = await Promise.all(files.map(async (file) =>
      (await readFile(file, 'utf8')).trim().split(/\r?\n/).map((line) => JSON.parse(line))));
    const result = inspectReview(...records);
    console.log(JSON.stringify(result));
    if (result.observation === 'inconclusive') process.exitCode = 2;
  } catch {
    console.error('Cannot inspect these records. Supply complete local session JSONL files.');
    process.exitCode = 2;
  }
}
