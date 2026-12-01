// Мәтінді дауысқа айналдырады (қазақша, орысша). Тегін, тіркелусіз.
//   node дауыс.mjs "мәтін немесе файл.txt" [--дауыс айгүл|дәулет|светлана|брайан] [--жылдамдық -10] [--атауы v1]
// Нәтиже: дауыс/<атауы>.mp3 + дауыс/<атауы>.json (әр сөздің уақыты, субтитрге)
import fs from 'node:fs'; import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import ffi from '@ffmpeg-installer/ffmpeg'; const ffmpeg = ffi.path;
process.chdir(path.dirname(fileURLToPath(import.meta.url)));
const a = process.argv.slice(2).map(s => s.normalize('NFC')), opt = {}, rest = [];
for (let i = 0; i < a.length; i++) a[i].startsWith('--') ? opt[a[i].slice(2)] = a[++i] : rest.push(a[i]);
let text = rest.join(' '); if (text.endsWith('.txt') && fs.existsSync(text)) text = fs.readFileSync(text, 'utf8');
text = text.replace(/\s+/g, ' ').trim(); if (!text) { console.log('Мәтін жоқ'); process.exit(1); }
const V = { 'айгүл': 'kk-KZ-AigulNeural', 'дәулет': 'kk-KZ-DauletNeural', 'светлана': 'ru-RU-SvetlanaNeural', 'брайан': 'en-US-BrianMultilingualNeural' };
const kkText = /[әғқңөұүһі]/i.test(text);
const key = (opt['дауыс'] || (kkText ? 'айгүл' : 'светлана')).toLowerCase();
if (!V[key]) { console.log('Дауыстар: ' + Object.keys(V).join(', ')); process.exit(1); }
const name = opt['атауы'] || 'дауыс_' + key, out = `дауыс/${name}.mp3`;
const rate = (Number(opt['жылдамдық'] ?? -4) >= 0 ? '+' : '') + Number(opt['жылдамдық'] ?? -4) + '%';
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
fs.mkdirSync('дауыс', { recursive: true }); fs.mkdirSync('.tmp', { recursive: true });

async function online() {
  const { MsEdgeTTS, OUTPUT_FORMAT } = await import('msedge-tts');
  const px = process.env.HTTPS_PROXY || process.env.https_proxy; let agent;
  if (px) { const { HttpsProxyAgent } = await import('https-proxy-agent'); agent = new HttpsProxyAgent(px); }
  const t = new MsEdgeTTS(agent ? { agent } : undefined);
  await t.setMetadata(V[key], OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3, { wordBoundaryEnabled: true });
  const { audioStream, metadataStream } = t.toStream(esc(text), { rate });
  const words = [], buf = [];
  metadataStream?.on('data', d => { try { for (const m of JSON.parse(d.toString()).Metadata) if (m.Type === 'WordBoundary') words.push({ w: m.Data.text.Text, t: m.Data.Offset / 1e7, d: m.Data.Duration / 1e7 }); } catch {} });
  await new Promise((ok, no) => { metadataStream?.on('error', no); audioStream.on('data', c => buf.push(c)); audioStream.on('end', ok); audioStream.on('error', no); });
  t.close(); const b = Buffer.concat(buf); if (b.length < 2000) throw new Error('бос дыбыс');
  fs.writeFileSync('.tmp/tts.mp3', b); return { src: '.tmp/tts.mp3', words };
}
// Интернеттегі дауыс ашылмаса: компьютердің өзінде жұмыс істейтін тегін модель
function local() {
  const kk = key === 'айгүл' || key === 'дәулет', m = 'vits-piper-' + (kk ? 'kk_KZ-issai-high' : (key === 'брайан' ? 'ru_RU-dmitri-medium' : 'ru_RU-irina-medium'));
  const dir = path.resolve('.tmp/tts'); fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(`${dir}/node_modules/sherpa-onnx-node`)) {
    fs.writeFileSync(`${dir}/package.json`, '{"private":true}');
    execFileSync('npm', ['i', '--no-audit', '--no-fund', 'sherpa-onnx-node@1.12.15'], { cwd: dir, stdio: 'inherit', shell: process.platform === 'win32' });
  }
  if (!fs.existsSync(`${dir}/${m}/tokens.txt`)) {
    execFileSync('curl', ['-fL', '--retry', '3', '-o', `${m}.tar.bz2`, `https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/${m}.tar.bz2`], { cwd: dir, stdio: 'inherit' });
    execFileSync('tar', ['xjf', `${m}.tar.bz2`], { cwd: dir }); fs.rmSync(`${dir}/${m}.tar.bz2`);
  }
  const sherpa = createRequire(`${dir}/package.json`)('sherpa-onnx-node');
  const tts = new sherpa.OfflineTts({ model: { vits: { model: `${dir}/${m}/${m.replace('vits-piper-', '')}.onnx`, tokens: `${dir}/${m}/tokens.txt`, dataDir: `${dir}/${m}/espeak-ng-data` }, numThreads: 2, provider: 'cpu' }, maxNumSentences: 1 });
  const r = tts.generate({ text, sid: 0, speed: 1 + Number(opt['жылдамдық'] ?? -4) / 100 });
  sherpa.writeWave('.tmp/tts.wav', { samples: r.samples, sampleRate: r.sampleRate });
  return { src: '.tmp/tts.wav', words: [], dur: r.samples.length / r.sampleRate };
}
let res, how = 'онлайн';
for (let k = 0; k < 4 && !res && opt['режим'] !== 'жергілікті'; k++) {
  if (k) await new Promise(r => setTimeout(r, 1500 * k));
  try { res = await Promise.race([online(), new Promise((_, no) => { const x = setTimeout(() => no(new Error('жауап жоқ')), 30000); x.unref(); })]); }
  catch (e) { console.log(`${k + 1}-талпыныс: ` + (e?.message || e)); }
}
if (!res) { how = 'жергілікті'; console.log('НАЗАР: интернет дауысы ашылмады, жергілікті модельдің БАСҚА дауысы қойылды. Мұны пайдаланушыға айт.'); res = local(); }
execFileSync(ffmpeg, ['-v', 'error', '-y', '-i', res.src, '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11', '-ar', '48000', '-b:a', '192k', out]);
let words = res.words;
if (!words.length && res.dur) { const ws = text.split(' '), n = ws.reduce((s, w) => s + w.length + 1, 0); let t = 0; words = ws.map(w => { const d = res.dur * (w.length + 1) / n, o = { w, t, d }; t += d; return o; }); }
fs.writeFileSync(`дауыс/${name}.json`, JSON.stringify(words, null, 1));
console.log(`Дайын: ${out} · дауыс: ${key} · ${how} · сөз: ${words.length}`); process.exit(0);
