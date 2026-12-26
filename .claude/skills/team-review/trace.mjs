// Turns saved session events into a readable list of one agent's actions.
// Usage: node trace.mjs <agent id> <events file> [<events file> ...]
import { readFileSync } from 'node:fs';

const [agent, ...files] = process.argv.slice(2);
if (!agent || !files.length) {
  console.error('Usage: node trace.mjs <agent id> <events file> [...]');
  process.exit(2);
}

// The saved file can hold a line of framing before and after the JSON.
function events(file) {
  const text = readFileSync(file, 'utf8');
  const start = text.indexOf('{"');
  const end = text.lastIndexOf('}');
  const root = JSON.parse(text.slice(start, end + 1));
  const list = root.ccr?.data ?? root.data;
  if (!Array.isArray(list)) throw new Error(`${file}: no event list found`);
  return list;
}

const clip = (s, head = 700, tail = 700) =>
  s.length <= head + tail ? s : `${s.slice(0, head)}\n   [... ${s.length - head - tail} characters hidden here ...]\n${s.slice(-tail)}`;
const flat = c => typeof c === 'string' ? c : (c ?? []).map(p => p.text ?? `[${p.type}]`).join('\n');
const indent = s => s.replace(/^/gm, '   ');

const seen = new Map();
for (const file of files) for (const e of events(file)) {
  const body = (e.assistant ?? e.user);
  const inner = body?.internal_anthropic_catchall;
  if (inner?.agent_id === agent) seen.set(body.uuid, { at: e.created_at, role: e.assistant ? 'assistant' : 'user', inner });
}
const rows = [...seen.values()].sort((a, b) => a.at.localeCompare(b.at));

// Tools can run side by side, so each result is found by the id of the action it answers.
const results = new Map();
for (const { inner } of rows) for (const part of Array.isArray(inner.message.content) ? inner.message.content : [])
  if (part.type === 'tool_result') results.set(part.tool_use_id, part);

const models = new Set();
let actions = 0;
for (const { at, role, inner } of rows) {
  const { content, model } = inner.message;
  if (model) models.add(model);
  for (const part of typeof content === 'string' ? [{ type: 'text', text: content }] : content) {
    if (part.type === 'tool_use') {
      actions++;
      console.log(`\n#${actions} ${at} ${part.name}\n${indent(clip(JSON.stringify(part.input), 6000, 2000))}`);
      const result = results.get(part.id);
      const out = flat(result?.content);
      console.log(result ? `   -> ${result.is_error ? 'ERROR, ' : ''}${out.length} characters\n${indent(clip(out))}` : '   -> NO RESULT in these files');
    } else if (part.type === 'text') {
      console.log(`\n${at} ${role === 'user' ? 'TOLD' : 'SAID'}\n${indent(clip(part.text, 6000, 2000))}`);
    }
  }
}
console.log(`\nSUMMARY: ${rows.length} events, ${actions} actions, models: ${[...models].join(', ') || 'none'}, first ${rows[0]?.at ?? '-'}, last ${rows.at(-1)?.at ?? '-'}`);
if (!rows.length) process.exit(1);
