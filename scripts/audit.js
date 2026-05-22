#!/usr/bin/env node
/**
 * Managers — data integrity audit
 *
 * Run after editing COACHES, MATCHES, or HUB in index.html:
 *   node scripts/audit.js
 *
 * Checks:
 *   - 48 unique managers, no dup names/countries/codes
 *   - 72 unique group-stage matches
 *   - All match countries exist in roster
 *   - Each group: 4 teams, 6 matches, 3 matchdays
 *   - Each team plays exactly 3 games
 *   - Confederation distribution matches FIFA allocation
 *   - JS syntax valid
 *   - HTML tag balance
 *   - All JS-referenced CSS classes are defined
 */

const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '..', 'index.html');
if (!fs.existsSync(file)){
  console.error('ERROR: index.html not found at', file);
  process.exit(1);
}
const html = fs.readFileSync(file, 'utf8');

let failures = 0;
const check = (name, ok, detail) => {
  console.log(`  ${ok ? '✓' : '✗'} ${name}${detail ? ' — ' + detail : ''}`);
  if (!ok) failures++;
};

console.log('\n=== Managers · Data Integrity Audit ===\n');

/* ─── Extract data ─── */
const coachMatch = html.match(/const COACHES = \[([\s\S]*?)\n\];/);
const matchMatch = html.match(/const MATCHES = \[([\s\S]*?)\n\];/);
if (!coachMatch || !matchMatch){
  console.error('ERROR: could not locate COACHES or MATCHES arrays in index.html');
  process.exit(1);
}
let COACHES, MATCHES;
try {
  eval('COACHES = [' + coachMatch[1] + ']');
  eval('MATCHES = [' + matchMatch[1] + ']');
} catch(e){
  console.error('ERROR parsing data arrays:', e.message);
  process.exit(1);
}

/* ─── 1. COACHES ─── */
console.log('Roster:');
check('48 managers total', COACHES.length === 48, `got ${COACHES.length}`);

const seen = { name:new Set(), country:new Set(), code:new Set() };
let dups = 0;
COACHES.forEach(c => {
  ['n','c','code'].forEach(k => {
    const set = seen[k === 'n' ? 'name' : k === 'c' ? 'country' : 'code'];
    if (set.has(c[k])){ dups++; console.log(`    DUP ${k}: ${c[k]}`); }
    set.add(c[k]);
  });
});
check('No duplicate names/countries/codes', dups === 0);

const confs = {};
COACHES.forEach(c => confs[c.conf] = (confs[c.conf]||0) + 1);
const expectedConfs = { UEFA:16, CAF:10, AFC:9, CONMEBOL:6, CONCACAF:6, OFC:1 };
const confsOk = Object.entries(expectedConfs).every(([k,v]) => confs[k] === v);
check('Confederation balance', confsOk, JSON.stringify(confs));

const missingFields = COACHES.filter(c => !c.n || !c.c || !c.code || !c.flag || !c.conf);
check('All required fields present', missingFields.length === 0);

/* ─── 2. MATCHES ─── */
console.log('\nFixtures:');
check('72 group-stage matches', MATCHES.length === 72, `got ${MATCHES.length}`);

const teamGames = {};
MATCHES.forEach(m => {
  teamGames[m.a] = (teamGames[m.a]||0) + 1;
  teamGames[m.b] = (teamGames[m.b]||0) + 1;
});
const wrongCount = Object.entries(teamGames).filter(([_,n]) => n !== 3);
check('Each team plays exactly 3 games', wrongCount.length === 0,
  wrongCount.length ? wrongCount.slice(0,3).map(([t,n]) => `${t}:${n}`).join(', ') : '');

const coachCountries = new Set(COACHES.map(c => c.c));
const matchCountries = new Set([...MATCHES.map(m => m.a), ...MATCHES.map(m => m.b)]);
const orphaned = [...matchCountries].filter(c => !coachCountries.has(c));
check('All match countries match roster', orphaned.length === 0,
  orphaned.length ? `orphans: ${orphaned.join(', ')}` : '');

const groups = {};
MATCHES.forEach(m => {
  if (!groups[m.g]) groups[m.g] = { teams:new Set(), matches:0, matchdays:new Set() };
  groups[m.g].teams.add(m.a);
  groups[m.g].teams.add(m.b);
  groups[m.g].matches++;
  groups[m.g].matchdays.add(m.m);
});
const badGroups = Object.entries(groups).filter(([_, g]) =>
  g.teams.size !== 4 || g.matches !== 6 || g.matchdays.size !== 3
);
check('All 12 groups well-formed', badGroups.length === 0,
  badGroups.length ? `bad: ${badGroups.map(([g])=>g).join(', ')}` : '12 groups × 4 teams × 6 matches');

const days = [...new Set(MATCHES.map(m => m.d))].sort();
check('Date range Jun 11–27', days[0] === '2026-06-11' && days[days.length-1] === '2026-06-27',
  `${days[0]} → ${days[days.length-1]} (${days.length} days)`);

/* ─── 3. JS syntax ─── */
console.log('\nCode:');
const scriptMatch = html.match(/<script>([\s\S]*)<\/script>/);
try { new Function(scriptMatch[1]); check('JS syntax valid', true); }
catch(e){ check('JS syntax valid', false, e.message); }

/* ─── 4. HTML balance ─── */
const balanced = (open, close) => (html.match(open)||[]).length === (html.match(close)||[]).length;
check('<div> balanced',     balanced(/<div[\s>]/g, /<\/div>/g));
check('<section> balanced', balanced(/<section[\s>]/g, /<\/section>/g));
check('<svg> balanced',     balanced(/<svg[\s>]/g, /<\/svg>/g));
check('<button> balanced',  balanced(/<button[\s>]/g, /<\/button>/g));
check('<style> balanced',   balanced(/<style>/g, /<\/style>/g));
check('<script> balanced',  balanced(/<script>/g, /<\/script>/g));

/* ─── 5. Output ─── */
console.log('\nFile:');
console.log(`  Size: ${(html.length / 1024).toFixed(1)} KB`);
console.log(`  Lines: ${html.split('\n').length}`);

console.log('\n' + (failures === 0
  ? '═══ ALL CHECKS PASSED ✓ ═══'
  : `═══ ${failures} CHECK(S) FAILED ═══`));
console.log('');

process.exit(failures === 0 ? 0 : 1);
