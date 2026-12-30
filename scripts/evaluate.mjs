import assert from 'node:assert/strict';
import cases from './cases.mjs';
import {brief, renderBrief} from '../src/lib/briefing.ts';

const claims = cases.map(([metric,value]) => ({subject:'North Basin',period:'Q2',metric,value,unit:'count'}));
const library = cases.flatMap(([, ,a,b],i) =>
  [a,b].flatMap((value,j) => value === null ? [] : [{
    ...claims[i], value, id:'R-'+i+'-'+j, publisher:j ? 'Field team':'Operations', channel:j ? 'field':'bulletin'
  }]));
library.push({...claims[6], period:'Q1', id:'stale', publisher:'Operations', channel:'bulletin'});
const first = library.filter((r,i) => library.findIndex(s => s.metric === r.metric && s.period === r.period) === i);
const conflicts = cases.filter(c => c[4] === 'conflict').length;
for (const [name, input] of [['First report',first],['All reports',library]]) {
  const result = brief(claims,input);
  const output = renderBrief(result);
  const correct = r => r.verdict === cases[result.indexOf(r)][4];
  const ratio = (rows,fn) => rows.filter(fn).length+'/'+rows.length;
  const cited = r => r.citations.length && r.citations.every(c => output.includes('['+c.id+']') && input.some(s=>s.id===c.id && s.metric===r.claim.metric && s.period===r.claim.period && s.value===c.value));
  console.log(name, {
    supported:ratio(result,r=>r.verdict==='supported'), coverage:ratio(result,cited),
    contradictionRecall: ratio(result.filter((_,i)=>['conflict','contradicted'].includes(cases[i][4])),r=>['conflict','contradicted'].includes(r.verdict)),
    conflicts:result.filter(r=>r.verdict==='conflict' && correct(r)).length+'/'+conflicts,
    accuracy:ratio(result,correct), ...Object.fromEntries(['high','medium','low'].map(b=>[b,ratio(result.filter(r=>r.confidence===b),correct)])),
    errors:result.filter(r=>!correct(r)).map(r=>r.claim.metric)
  });
  if (input === library) {
    assert.deepEqual(result.map(r=>r.verdict),cases.map(c=>c[4]));
    assert.equal(result.filter(cited).length,11);
  }
}
