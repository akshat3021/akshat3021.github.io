import test from 'node:test';
import assert from 'node:assert/strict';
import {solveSeating,bookingModel,forecastMetrics,sampleActual,sampleForecast} from '../src/engine.mjs';
import {projects,capabilities,filterProjects,searchPortfolio} from '../src/data.mjs';
import {existsSync} from 'node:fs';
function validate(counts,result,cols=4){
  assert.equal(result.ok,true);
  for(let b=0;b<3;b++)assert.equal(result.seats.filter(s=>s===b).length,counts[b]);
  result.seats.forEach((s,i)=>{if(s<0)return;if(i%cols)assert.notEqual(s,result.seats[i-1]);if(i>=cols)assert.notEqual(s,result.seats[i-cols]);});
}
test('balanced 16-seat solution',()=>validate([6,5,5],solveSeating([6,5,5])));
test('two-branch checkerboard',()=>validate([8,8,0],solveSeating([8,8,0])));
test('empty layout',()=>validate([0,0,0],solveSeating([0,0,0])));
test('sparse layout',()=>validate([3,2,1],solveSeating([3,2,1])));
test('impossible same branch',()=>assert.equal(solveSeating([9,0,0]).ok,false));
test('invalid capacity and negative counts rejected',()=>{assert.throws(()=>solveSeating([17,0,0]),RangeError);assert.throws(()=>solveSeating([-1,2,3]),RangeError);});
test('custom dimensions',()=>validate([2,2,0],solveSeating([2,2,0],2,2),2));
test('guarded reservation preserves invariant',()=>{const r=bookingModel();assert.equal(r.accepted,1);assert.equal(r.owner,'Patient A');assert.match(r.events.at(-1).action,/409/);});
test('reverse write order determines owner',()=>assert.equal(bookingModel(['Patient B','Patient A']).owner,'Patient B'));
test('unguarded sequence violates invariant',()=>assert.equal(bookingModel(undefined,false).accepted,2));
test('perfect forecast',()=>assert.deepEqual(forecastMetrics([1,2],[1,2]),{errors:[0,0],mae:0,rmse:0}));
test('known errors',()=>{const r=forecastMetrics([10,10],[8,14]);assert.equal(r.mae,3);assert.equal(r.rmse,Math.sqrt(10));});
test('invalid data',()=>{assert.throws(()=>forecastMetrics([],[]));assert.throws(()=>forecastMetrics([1],[1,2]));assert.throws(()=>forecastMetrics([NaN],[2]));});
test('sample forecasts have eight intervals',()=>assert.equal(forecastMetrics(sampleActual,sampleForecast).errors.length,8));
test('project IDs unique and image assets present',()=>{assert.equal(new Set(projects.map(p=>p.id)).size,projects.length);for(const p of projects){assert.ok(p.live||p.repo);if(p.live)assert.match(p.live,/^https:\/\//);if(p.repo)assert.match(p.repo,/^https:\/\/github\.com\//);if(p.image)assert.ok(existsSync(new URL('../assets/'+p.image,import.meta.url)));}});
test('capability filters are nonempty and correct',()=>{for(const c of capabilities){const list=filterProjects(c.name);assert.ok(list.length);assert.ok(list.every(p=>p.capabilities.includes(c.name)));}assert.equal(filterProjects().length,11);});
test('search returns evidence for known terms',()=>{assert.equal(searchPortfolio('SmartSeat')[0].title,'SmartSeat');assert.ok(searchPortfolio('resume').some(r=>r.title==='Résumé'));assert.ok(searchPortfolio('concurrency').length);});
test('search gracefully handles no match',()=>assert.deepEqual(searchPortfolio('zxqvplm'),[]));

test('all 969 valid-capacity branch count combinations',()=>{
  let cases=0;
  for(let a=0;a<=16;a++)for(let b=0;b<=16-a;b++)for(let c=0;c<=16-a-b;c++){
    const counts=[a,b,c],r=solveSeating(counts);
    assert.equal(r.ok,Math.max(...counts)<=8,counts.join(','));
    if(r.ok)validate(counts,r);
    cases++;
  }
  assert.equal(cases,969);
});
