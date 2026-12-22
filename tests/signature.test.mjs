import test from 'node:test';
import assert from 'node:assert/strict';
import {projects} from '../src/data.mjs';
import {traceFlow,flows,projectColors,retrieveEvidence,localAnswer,fetchRepoActivity,approvedRepo} from '../src/signature-data.mjs';
import {answerQuestion,createAssistantHandler} from '../server/assistant.mjs';
import {EventEmitter} from 'node:events';
for(const p of projects)test(`${p.name}: success and failure trace`,()=>{const ok=traceFlow(p.id),bad=traceFlow(p.id,true);assert.equal(ok.length,4);assert.ok(ok.every(s=>s.state==='ok'));assert.equal(bad.length,flows[p.id].stop+1);assert.equal(bad.at(-1).state,'error');assert.ok(projectColors[p.id]);});
test('invalid flow rejected',()=>assert.throws(()=>traceFlow('unknown')));
test('grounded retrieval and follow-up',()=>{assert.ok(retrieveEvidence('concurrency').some(r=>r.id==='medislot'));assert.ok(retrieveEvidence('tell me more','Medislot').some(r=>r.id==='medislot'));assert.equal(localAnswer('zxqvplm').sources.length,0);});
test('public repository allowlist rejects unrelated hosts',()=>{assert.equal(approvedRepo({repo:'https://example.com/akshat3021/abc'}),null);assert.equal(approvedRepo({repo:'https://github.com/other/abc'}),null);});
test('GitHub metadata comes from public response',async()=>{const p=projects[0],repo=approvedRepo(p);const d=await fetchRepoActivity(p,async(url,opts)=>{assert.equal(url,`https://api.github.com/repos/${repo}`);assert.equal(opts.credentials,'omit');return {ok:true,json:async()=>({private:false,visibility:'public',full_name:repo,language:'C++',stargazers_count:3,pushed_at:'2026-01-01T00:00:00Z'})};});assert.equal(d.stars,3);assert.equal(d.language,'C++');});
test('private, mismatched and unavailable repos rejected',async()=>{for(const body of [{private:true},{private:false,full_name:'other/repo'}])await assert.rejects(fetchRepoActivity(projects[0],async()=>({ok:true,json:async()=>body})));await assert.rejects(fetchRepoActivity(projects[0],async()=>({ok:false})));});
test('no key means evidence mode',async()=>{const r=await answerQuestion('Medislot','',{key:'',model:'',fetcher:()=>{throw Error('unexpected network');}});assert.equal(r.mode,'evidence');assert.ok(r.sources.includes('medislot'));});
test('AI integration sends curated context and returns trusted source IDs',async()=>{const r=await answerQuestion('Medislot','',{key:'test-key',model:'test-model',fetcher:async(url,opts)=>{assert.match(url,/^https:\/\/api\.groq\.com\//);assert.equal(opts.headers.Authorization,'Bearer test-key');const b=JSON.parse(opts.body);assert.ok(b.messages[0].content.includes('Medislot'));return {ok:true,json:async()=>({choices:[{message:{content:'A C++ healthcare system.'}}]})};}});assert.equal(r.mode,'ai');assert.ok(r.sources.includes('medislot'));assert.ok(!r.answer.includes('test-key'));});
test('AI provider outage falls back to evidence',async()=>assert.equal((await answerQuestion('Medislot','',{key:'x',model:'y',fetcher:async()=>{throw Error('offline');}})).mode,'evidence'));
function fakeRequest(body,headers={},method='POST'){const req=Object.assign(new EventEmitter(),{headers:{'content-type':'application/json',...headers},method,socket:{remoteAddress:'test'},async *[Symbol.asyncIterator](){yield body;}});let status,data;const res={writeHead(s){status=s;},end(d){data=d;}};return {req,res,result:()=>({status,data})};}
test('API rejects disallowed origin, invalid input and non-POST',async()=>{const h=createAssistantHandler({origins:['https://example.test']});for(const [body,headers,method,status] of [['{}',{origin:'https://evil.test'},'POST',403],['{}',{},'GET',405],['{}',{},'POST',400],['x'.repeat(5000),{},'POST',413]]){const f=fakeRequest(body,headers,method);await h(f.req,f.res);assert.equal(f.result().status,status);}});
test('API rate limits requests',async()=>{const h=createAssistantHandler({limit:1,answer:async()=>({mode:'evidence',answer:'test',sources:[]})});for(const status of [200,429]){const f=fakeRequest('{"question":"Medislot"}');await h(f.req,f.res);assert.equal(f.result().status,status);}});

test('flagship projects lead all views and have grounded evidence',()=>{
 const ids=['taskforge','atlasdb','gateflow','ledgercore'];
 assert.deepEqual(projects.slice(0,4).map(p=>p.id),ids);
 for(const id of ids){
   const p=projects.find(p=>p.id===id);
   assert.equal(p.live,undefined);
   assert.equal(approvedRepo(p),'akshat3021/'+p.name);
   assert.ok(retrieveEvidence(p.name).some(r=>r.id===id));
 }
 const sources=localAnswer('Summarize your strengths').sources;
 for(const id of ids)assert.ok(sources.includes(id));
});
