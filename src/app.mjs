import {mountSignature,renderFlowExplorer,renderProjectVisual} from './signature.mjs';
import {mountAmbient,mountMotionDetails} from './ambient.mjs';
import {mountSculpture} from './sculpture.mjs';
import {profile,projects,capabilities,skills,filterProjects,searchPortfolio} from './data.mjs';
import {solveSeating,bookingModel,forecastMetrics,sampleActual,sampleForecast} from './engine.mjs';
const $=id=>document.getElementById(id);
const escapeHTML=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const external=(url,label)=>`<a class="button outline" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
let selected=projects[0], filter='All', domain=capabilities[0], activeLab='seating';
const pad=n=>String(n).padStart(2,'0');
const sculpture=mountSculpture($('system-form'),$('motion-toggle'));
function renderRadar(){
  $('radar').innerHTML=capabilities.map((c,i)=>`<button class="radar-node" data-domain="${c.name}" aria-pressed="${c===domain}"><span class="node-index">${pad(i+1)}</span><span>${c.name}</span></button>`).join('');
  $('radar-title').textContent=domain.name;
  $('radar-description').textContent=domain.detail;
  const index=capabilities.indexOf(domain);
  $('form-number').textContent=pad(index+1);
  $('form-name').textContent=['CONSTRAINTS','PIPELINES','SIGNALS','INTELLIGENCE','LAYERS'][index];
  sculpture.select(index);
}
function art(p){
  if(p.image)return `<img class="project-art" src="assets/${p.image}" alt="${p.name} project presentation artwork" width="1200" height="800" decoding="async">`;
  const nodes=p.architecture.map((n,i)=>`<g transform="translate(${15+i*150},70)"><rect width="126" height="58" fill="var(--bg)" stroke="${i===2?'var(--accent)':'var(--line)'}"/><text x="63" y="24" text-anchor="middle" font-family="monospace" font-size="10" fill="var(--muted)">NODE ${pad(i+1)}</text><text x="63" y="42" text-anchor="middle" font-family="monospace" font-size="11" fill="var(--ink)">${escapeHTML(n)}</text>${i<3?'<path d="M126 29h24" stroke="var(--accent)" stroke-dasharray="3 3"/>':''}</g>`).join('');
  return `<div class="generated-art"><svg viewBox="0 0 600 200" role="img" aria-label="Illustrative ${p.name} system architecture"><g stroke="var(--line)" opacity=".45">${Array.from({length:20},(_,i)=>`<path d="M${i*32} 0V200M0 ${i*32}H600"/>`).join('')}</g><text x="15" y="25" fill="var(--accent)" font-family="monospace" font-size="11">SYSTEM SCHEMATIC / ${p.id.toUpperCase()}</text>${nodes}<text x="15" y="184" fill="var(--muted)" font-family="monospace" font-size="10">CONCEPTUAL DATA FLOW / NOT A SCREENSHOT</text></svg></div>`;
}
function renderProjects(){
  const list=filterProjects(filter);
  if(!list.includes(selected))selected=list[0];
  $('filters').innerHTML=['All',...capabilities.map(c=>c.name)].map(f=>`<button data-filter="${f}" aria-pressed="${f===filter}">${f}</button>`).join('');
  $('project-count').textContent=`${pad(list.length)} / ${pad(projects.length)}`;
  $('project-list').innerHTML=list.map(p=>`<button id="project-${p.id}" class="project-row" data-project="${p.id}" aria-pressed="${p===selected}"><span class="number">${pad(projects.indexOf(p)+1)}</span><span><strong>${p.name}</strong><small>${p.type}</small></span><span class="arrow">${p===selected?'●':'↗'}</span></button>`).join('');
  const p=selected;
  $('project-detail').innerHTML=`<div class="detail-top mono"><span class="subtle">SYSTEM ${pad(projects.indexOf(p)+1)} / ${p.type.toUpperCase()}</span><span class="subtle">${p.year}</span></div><h3>${p.name}</h3><p class="tagline">${p.tagline}</p><p>${p.summary}</p><div class="art-stage">${art(p)}<button type="button" class="art-zoom" aria-label="Enlarge ${p.name} artwork">⤢ View artwork</button></div><div class="tags">${p.stack.map(s=>`<span class="tag">${s}</span>`).join('')}</div><div class="architecture"><p class="mono subtle">ARCHITECTURE / SIMPLIFIED LOGICAL FLOW</p><div class="architecture-flow">${p.architecture.map((n,i)=>`<button class="arch-node" data-step="${i}" aria-pressed="false">${n}</button>`).join('')}</div><div id="flow-explorer"></div></div><div class="detail-text"><div><h4>THE PROBLEM</h4><p>${p.problem}</p></div><div><h4>THE APPROACH</h4><p>${p.approach}</p></div></div><div class="evidence"><h4>ENGINEERING EVIDENCE</h4><ul>${p.evidence.map(e=>`<li>${e}</li>`).join('')}</ul></div><div class="actions">${p.live?external(p.live,'Open application'):''}${p.repo?external(p.repo,'Source code'):''}${p.lab?`<a class="button outline" href="#lab" data-open-lab="${p.lab}">Try local experiment ↓</a>`:''}</div>`;
  renderFlowExplorer(p,$('project-detail'));renderProjectVisual(p,$('project-detail'));
}
function selectProject(id,scroll=false){
  const p=projects.find(p=>p.id===id);if(!p)return;
  if(!filterProjects(filter).includes(p))filter='All';
  selected=p;renderProjects();
  if(scroll){$('project-detail').scrollIntoView({block:'start'}); $('project-detail').setAttribute('tabindex','-1');$('project-detail').focus({preventScroll:true});}
}
$('radar').addEventListener('click',e=>{const b=e.target.closest('[data-domain]');if(!b)return;domain=capabilities.find(c=>c.name===b.dataset.domain);renderRadar();$('radar').querySelector('[aria-pressed="true"]').focus();});
$('radar-link').addEventListener('click',()=>{filter=domain.name;renderProjects();});
$('filters').addEventListener('click',e=>{const b=e.target.closest('[data-filter]');if(!b)return;filter=b.dataset.filter;renderProjects();$('filters').querySelector('[aria-pressed="true"]').focus();});
$('project-list').addEventListener('click',e=>{const b=e.target.closest('[data-project]');if(!b)return;selectProject(b.dataset.project,matchMedia('(max-width:760px)').matches);if(!matchMedia('(max-width:760px)').matches)$('project-list').querySelector('[aria-pressed="true"]').focus();});
$('project-detail').addEventListener('click',e=>{const a=e.target.closest('[data-open-lab]');if(a)setLab(a.dataset.openLab);});
$('matrix').innerHTML=capabilities.map((c,i)=>`<article class="matrix-row"><span class="mono subtle">${pad(i+1)}</span><h3>${c.name}</h3><p>${c.detail}</p><div class="evidence-links">${filterProjects(c.name).map(p=>`<a href="#project-${p.id}" data-select-project="${p.id}">${p.name} ↗</a>`).join('')}</div></article>`).join('');
$('skills').innerHTML=skills.map(([n,s])=>`<div><h3>${n.toUpperCase()}</h3><p>${s}</p></div>`).join('');
function renderSeating(){
  $('lab-content').innerHTML=`<div class="lab-grid"><div><p class="mono subtle">SMARTSEAT / BACKTRACKING</p><h3>Arrange 16 seats.</h3><p>Choose the number of students from each branch. The local solver searches for an arrangement with no identical horizontal or vertical neighbours. Empty seats are allowed.</p>${['A','B','C'].map((b,i)=>`<div class="lab-control"><label for="branch-${i}">Branch ${b} — <output id="count-${i}">${[6,5,5][i]}</output></label><input id="branch-${i}" type="range" min="0" max="16" value="${[6,5,5][i]}"></div>`).join('')}<div class="actions"><button class="button primary" id="run-seating">Run solver ↗</button><button class="button outline" id="reset-seating">Reset</button></div></div><div class="lab-result"><div class="panel-label mono"><span>4 × 4 SEATING MAP</span><span>DEMO</span></div><div class="seats" id="seats" aria-label="Seating result"></div><div class="metric-line"><span>STUDENTS <b id="total">16</b></span><span>SEARCH VISITS <b id="visits">—</b></span></div><p class="result-text" id="seating-status" role="status"></p></div></div>`;
  function counts(){return [0,1,2].map(i=>Number($('branch-'+i).value));}
  function update(){const ns=counts();ns.forEach((n,i)=>$('count-'+i).textContent=n);$('total').textContent=ns.reduce((a,b)=>a+b,0);return ns;}
  function run(){const ns=update();const total=ns.reduce((a,b)=>a+b,0);let result;
    if(total>16)result={ok:false,seats:Array(16).fill(-1),visits:0};
    else result=solveSeating(ns);
    $('seats').innerHTML=result.seats.map((s,i)=>`<div class="seat ${['a','b','c'][s]||'empty'}" aria-label="Seat ${i+1}: ${['Branch A','Branch B','Branch C'][s]||'empty'}">${['A','B','C'][s]||'·'}</div>`).join('');
    $('visits').textContent=result.visits;
    $('seating-status').textContent=total>16?'Capacity exceeded. Reduce the student count.':result.ok?'Valid arrangement — no same-branch orthogonal neighbours.':'No valid arrangement for these counts.';
  }
  [0,1,2].forEach(i=>$('branch-'+i).addEventListener('input',()=>{update();$('seating-status').textContent='Inputs changed. Run the solver to update the arrangement.';$('visits').textContent='—';$('seats').innerHTML=Array.from({length:16},(_,n)=>`<div class="seat empty" aria-label="Seat ${n+1}: not calculated">·</div>`).join('');}));
  $('run-seating').addEventListener('click',run);
  $('reset-seating').addEventListener('click',()=>{[6,5,5].forEach((n,i)=>$('branch-'+i).value=n);run();});
  run();
}
function renderBooking(){
  $('lab-content').innerHTML=`<div class="lab-grid"><div><p class="mono subtle">MEDISLOT / RACE CONDITION</p><h3>Two requests. One slot.</h3><p>Both patients observe an available slot before attempting to write. Compare an unguarded read-then-write sequence with an atomic reservation guard.</p><div class="lab-control"><label><input id="guard" type="checkbox" checked> Enforce atomic reservation</label><label for="order">First write</label><select id="order"><option value="A">Patient A</option><option value="B">Patient B</option></select></div><button class="button primary" id="run-booking">Run race ↗</button><p class="form-note" style="margin-top:12px">Illustrative deterministic model; no real appointment is created.</p></div><div class="lab-result"><div class="panel-label mono"><span>REQUEST TRACE</span><span>SIMULATED HTTP</span></div><div id="booking-log" class="event-log"></div><div class="metric-line"><span>ACCEPTED <b id="accepted"></b></span><span>FINAL OWNER <b id="owner"></b></span></div><p id="booking-status" class="result-text" role="status"></p></div></div>`;
  function run(){const order=$('order').value==='A'?['Patient A','Patient B']:['Patient B','Patient A'];const r=bookingModel(order,$('guard').checked);
    $('booking-log').innerHTML=r.events.map((e,i)=>`<div class="event ${e.action.startsWith('201')?'good':e.action.startsWith('409')?'bad':''}">${pad(i+1)} / ${e.patient} → ${e.action}</div>`).join('');
    $('accepted').textContent=r.accepted;$('owner').textContent=r.owner;
    $('booking-status').textContent=r.accepted===1?'Invariant preserved: exactly one successful booking.':'Invariant violated: two requests succeeded for one slot.';
  }
  $('run-booking').addEventListener('click',run);$('guard').addEventListener('change',run);$('order').addEventListener('change',run);run();
}
function renderForecast(){
  $('lab-content').innerHTML=`<div class="lab-grid"><div><p class="mono subtle">WINDDESK / ERROR ANALYSIS</p><h3>How wrong is the forecast?</h3><p>Move the bias slider to shift the forecast and watch the mean absolute error (MAE) and root mean squared error (RMSE) respond.</p><div class="lab-control"><label for="bias">Forecast bias: <output id="bias-value">0</output> MW</label><input type="range" id="bias" min="-60" max="60" value="0" step="5"></div><button class="button outline" id="reset-bias">Reset bias</button><p class="form-note" style="margin-top:15px">Synthetic sample data, not live Elexon measurements.</p></div><div class="lab-result"><div class="panel-label mono"><span>HALF-HOURLY SAMPLE</span><span>MW</span></div><div id="forecast-plot"></div><div class="legend"><span>Actual</span><span>Forecast</span></div><div class="metric-line"><span>MAE <b id="mae"></b> MW</span><span>RMSE <b id="rmse"></b> MW</span></div><p class="result-text" id="forecast-status" role="status"></p></div></div>`;
  function run(){const bias=Number($('bias').value),forecast=sampleForecast.map(v=>v+bias),m=forecastMetrics(sampleActual,forecast);
    $('bias-value').textContent=bias;$('mae').textContent=m.mae.toFixed(1);$('rmse').textContent=m.rmse.toFixed(1);
    const x=i=>42+i*48,y=v=>185-(v-80)*.6,points=values=>values.map((v,i)=>`${x(i)},${y(v)}`).join(' ');
    $('forecast-plot').innerHTML=`<svg class="forecast-chart" viewBox="0 0 400 215" role="img" aria-label="Line chart showing eight actual and forecast values in megawatts"><g font-family="monospace" font-size="10" fill="var(--muted)">${[100,150,200,250,300,350].map(v=>`<path d="M42 ${y(v)}H380" stroke="var(--line)"/><text x="34" y="${y(v)+3}" text-anchor="end">${v}</text>`).join('')}${[0,2,4,6].map(i=>`<text x="${x(i)}" y="203" text-anchor="middle">${pad(i/2)}:00</text>`).join('')}</g><polyline points="${points(sampleActual)}" fill="none" stroke="var(--accent)" stroke-width="2.5"/><polyline points="${points(forecast)}" fill="none" stroke="#78a9ed" stroke-width="2.5" stroke-dasharray="5 3"/></svg>`;
    $('forecast-status').textContent=`Average absolute deviation: ${m.mae.toFixed(1)} MW across eight sample intervals.`;
  }
  $('bias').addEventListener('input',run);$('reset-bias').addEventListener('click',()=>{$('bias').value=0;run();});run();
}
function setLab(id){if(!['seating','booking','forecast'].includes(id))return;activeLab=id;document.querySelectorAll('[data-lab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lab===activeLab)));({seating:renderSeating,booking:renderBooking,forecast:renderForecast})[id]();}
$('lab-tabs').addEventListener('click',e=>{const b=e.target.closest('[data-lab]');if(b)setLab(b.dataset.lab);});
const dialog=$('search-dialog');
function showSearch(){if(dialog.open)return;dialog.showModal();$('search-query').focus();renderSearch();}
function renderSearch(){const q=$('search-query').value.trim();const results=searchPortfolio(q);$('search-results').innerHTML=q?(results.length?results.map(r=>`<a class="search-result" href="${escapeHTML(r.target)}"><strong>${escapeHTML(r.title)} ↗</strong><p>${escapeHTML(r.text)}</p></a>`).join(''):'<p>No matching evidence. Try a project name, skill, résumé or contact.</p>'):'<p>Try “TaskForge”, “C++”, “internship”, or “resume”.</p>';}
$('search-open').addEventListener('click',showSearch);$('search-close').addEventListener('click',()=>dialog.close());$('search-query').addEventListener('input',renderSearch);
$('search-results').addEventListener('click',e=>{const a=e.target.closest('a');if(a)dialog.close();});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();showSearch();}});
function followHash(){const hash=location.hash;if(hash.startsWith('#project-'))selectProject(hash.slice(9),true);}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#project-"]');if(a){e.preventDefault();const id=a.getAttribute('href').slice(9);if(location.hash!==`#project-${id}`)history.pushState(null,'',`#project-${id}`);selectProject(id,true);}});
window.addEventListener('hashchange',followHash);window.addEventListener('popstate',followHash);
const menu=$('menu'),nav=$('nav');
function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation menu');}
menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation menu':'Open navigation menu');});
nav.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){closeMenu();menu.focus();}});
function setTheme(theme){document.documentElement.dataset.theme=theme;$('theme').setAttribute('aria-label',`Switch to ${theme==='dark'?'light':'dark'} theme`);try{localStorage.setItem('portfolio-theme',theme);}catch{}}
try{const t=localStorage.getItem('portfolio-theme');if(t==='light'||t==='dark')setTheme(t);}catch{}
$('theme').addEventListener('click',()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark'));
$('contact-form').addEventListener('submit',async e=>{e.preventDefault();const form=e.currentTarget,button=form.querySelector('button[type=submit]'),status=$('form-status');if(button.disabled)return;button.disabled=true;status.textContent='Sending…';try{const response=await fetch(profile.form,{method:'POST',body:new FormData(form),headers:{Accept:'application/json'},signal:AbortSignal.timeout(15000)});if(!response.ok)throw new Error('Request failed');form.reset();status.textContent='Message sent. Thank you for reaching out.';}catch{status.textContent='Message could not be sent. Please retry or email me directly.';}finally{button.disabled=false;}});
$('year').textContent=new Date().getFullYear();
renderRadar();renderProjects();setLab(activeLab);followHash();
mountAmbient($('ambient-canvas'),$('ambient-toggle'));mountMotionDetails();
mountSignature({selectProject,setLab,showSearch});

// One shared tooltip for descriptive, state-aware controls. Accessible names remain on controls.
function mountControlTooltips(){
  const tip=$('control-tooltip');
  const shortcut=/Mac|iPhone|iPad/i.test(navigator.platform)?'⌘ K':'Ctrl + K';
  const controls=[...document.querySelectorAll('.header-tools button, .header-resume, #motion-toggle, #terminal-open')];
  let current=null, timer=0;
  function hide(){clearTimeout(timer);current=null;tip.dataset.visible='false';}
  function scheduleHide(){clearTimeout(timer);timer=setTimeout(()=>{if(!tip.matches(':hover')&&!current?.matches(':hover, :focus-visible'))hide();},160);}
  function show(control){
    clearTimeout(timer);current=control;
    tip.textContent=control.id==='search-open'?`Search portfolio · ${shortcut}`:control.id==='terminal-open'?'Open developer terminal · Ctrl + Shift + L':control.getAttribute('aria-label');
    if(!tip.textContent){hide();return;}
    const bounds=control.getBoundingClientRect(), width=tip.offsetWidth, height=tip.offsetHeight;
    const left=Math.max(8,Math.min(bounds.left+bounds.width/2-width/2,innerWidth-width-8));
    const below=bounds.bottom+9;
    tip.style.left=`${left}px`;
    tip.style.top=`${below+height<=innerHeight-8?below:Math.max(8,bounds.top-height-9)}px`;
    tip.dataset.visible='true';
  }
  for(const control of controls){
    control.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'||e.pointerType==='pen')show(control);});
    control.addEventListener('pointerleave',scheduleHide);
    control.addEventListener('focus',()=>{if(control.matches(':focus-visible'))show(control);});
    control.addEventListener('blur',hide);
    control.addEventListener('click',hide);
  }
  tip.addEventListener('pointerenter',()=>clearTimeout(timer));
  tip.addEventListener('pointerleave',scheduleHide);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')hide();});
  window.addEventListener('resize',hide);
  window.addEventListener('scroll',hide,{passive:true});
}
mountControlTooltips();
