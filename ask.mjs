// Sends every entry of ask.json ({ id, files, effort, question }) to the model and prints its answer. No packages, nothing kept.
import { readFileSync } from 'node:fs';
const key = process.env.OPENAI_API_KEY; if (!key) { console.log('NO KEY: the secret OPENAI_API_KEY is missing or empty'); process.exit(1); }
const { model, jobs } = JSON.parse(readFileSync('ask.json', 'utf8')); let bad = 0;
for (const job of jobs) {
  const content = job.files.map(f => ({ type: 'input_audio', audio_url: `data:audio/${f.endsWith('.mp3') ? 'mpeg' : 'wav'};base64,` + readFileSync(f).toString('base64') })); content.push({ type: 'input_text', text: job.question });
  const t0 = Date.now(), r = await fetch('https://api.openai.com/v1/responses', { method: 'POST', headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' }, body: JSON.stringify({ model, store: false, reasoning: { effort: job.effort || 'medium' }, max_output_tokens: job.max || 6000, input: [{ role: 'user', content }] }) });
  const body = await r.json().catch(() => ({})); console.log(`=== ${job.id} | ${job.files.join(', ')} | HTTP ${r.status} | ${((Date.now() - t0) / 1000).toFixed(0)} s | ${JSON.stringify(body.usage || {})}`);
  if (!r.ok) { console.log('ERROR', JSON.stringify(body.error || {}).slice(0, 600)); bad = 1; continue; }
  console.log((body.output || []).flatMap(o => (o.content || []).map(c => c.text || '')).join('\n')); console.log(`=== end of ${job.id}`);
}
process.exit(bad);
