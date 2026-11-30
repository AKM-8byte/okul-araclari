// hyperframes check raporunu özetler. Kullanım: node rapor.js <proje-klasörü>
const fs = require('fs'), path = require('path');
const dir = path.join(process.argv[2], '.hyperframes/artifacts/checks');
const f = fs.readdirSync(dir).map(n => path.join(dir, n)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
const j = JSON.parse(fs.readFileSync(f, 'utf8'));
const all = [];
const walk = o => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') { if ((o.code || o.rule) && (o.severity || o.level)) all.push(o); Object.values(o).forEach(walk); } };
walk(j);
const sev = x => x.severity || x.level, code = x => x.code || x.rule;
const counts = {};
for (const x of all) counts[sev(x) + ' ' + code(x)] = (counts[sev(x) + ' ' + code(x)] || 0) + 1;
console.log('ok:', j.ok, 'bulgu:', all.length, counts);
const show = (x, t) => console.log(t, code(x), '|', String(x.message || '').slice(0, 230), '|', x.selector || x.file || '', x.time ?? x.at ?? '', x.fix ? '| FIX: ' + String(x.fix).slice(0, 160) : '');
const seen = new Set();
for (const x of all) { const k = code(x) + (x.message || '').slice(0, 60); if (seen.has(k)) continue; seen.add(k); show(x, /error/.test(sev(x)) ? 'E' : 'W'); }
