// One responsive background renderer; section changes blend into one another.
export function mountAmbient(canvas, toggle) {
  const ctx = canvas.getContext('2d', {alpha:true});
  if (!ctx) return;
  const root = document.documentElement;
  const scenes = ['top','work','lab','capabilities','about','contact'];
  const sections = scenes.map(id => document.getElementById(id));
  const weights = [1,0,0,0,0,0];
  const palettes = [[166,139,255],[137,160,255],[204,154,255],[134,202,221],[243,175,148],[199,186,255]];
  let w=1,h=1,dpr=1,compact=false,particles=[],scene=0,raf=0,last=0,time=0;
  let pointer=null, glowX=0, glowY=0, glowStrength=0;
  const paused=()=>root.dataset.motion==='paused';
  const light=()=>root.dataset.theme==='light';
  const TAU=Math.PI*2;
  // Fixed seed: the static fallback is a coherent composition, not random noise.
  let seed=1109;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  function resize(){
    w=innerWidth;h=innerHeight;compact=w<=760;dpr=Math.min(devicePixelRatio||1,compact?1.25:1.5);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);seed=1109;
    particles=Array.from({length:compact?145:460},()=>({u:random(),v:random(),phase:random()*TAU,kind:Math.floor(random()*3)}));
    draw();wake();
  }
  function sectionAtViewport(){
    const marker=h*.42;
    let next=0;for(let i=1;i<sections.length;i++)if(sections[i].getBoundingClientRect().top<=marker)next=i;
    if(next!==scene){scene=next;canvas.dataset.scene=scenes[scene];if(paused()){weights.fill(0);weights[scene]=1;draw();}}
  }
  function rgb(c,a){return `rgba(${c[0]},${c[1]},${c[2]},${a})`;}
  function wash(x,y,r,c,a){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgb(c,a));g.addColorStop(1,rgb(c,0));ctx.fillStyle=g;ctx.fillRect(0,0,w,h);}
  function field(u,v,t,mode){
    // Flowing ribbons; the seed positions slide along the same analytic field.
    const x=u*w;
    const band=(v-.5)*h*.50;
    const wave=Math.sin(u*TAU*1.14+t*.36+v*1.8)*h*.13+Math.sin(u*TAU*2.1-t*.22)*h*.045;
    const centers=[.56,.55,.63,.49,.43,.57];
    let y=h*centers[mode]+band+wave;
    if(mode===5)y=h*.54+(y-h*.54)*(.28+.72*Math.abs(u-.54)*2);
    return [x,y];
  }
  function draw(){
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    const isLight=light(), color=[0,1,2].map(j=>Math.round(weights.reduce((s,a,i)=>s+a*palettes[i][j],0)));
    const projectTint=getComputedStyle(root).getPropertyValue('--active-project').trim();
    const projectRGB=/^#[0-9a-f]{6}$/i.test(projectTint)?[1,3,5].map(i=>parseInt(projectTint.slice(i,i+2),16)):palettes[1];
    const tint=isLight?[101,72,171]:color.map((v,i)=>v+(projectRGB[i]-palettes[1][i])*weights[1]);
    wash(w*(.76+.08*Math.sin(time*.21)),h*.28,Math.max(w,h)*.62,tint,isLight?.09:.145);
    wash(w*.06,h*.84,Math.max(w,h)*.45,isLight?[157,107,156]:[97,50,190],isLight?.07:.13);
    if(glowStrength>.005)wash(glowX,glowY,compact?140:270,tint,glowStrength*(isLight?.08:.12));
    // Architectural grid in the project section and data contours in the lab.
    if(weights[1]+weights[2]>.01){
      ctx.strokeStyle=rgb(tint,(isLight?.065:.075)*(weights[1]+weights[2]));ctx.lineWidth=.65;ctx.beginPath();
      const step=compact?48:64;for(let x=0;x<w;x+=step){ctx.moveTo(x,0);ctx.lineTo(x,h);}for(let y=0;y<h;y+=step){ctx.moveTo(0,y);ctx.lineTo(w,y);}ctx.stroke();
    }
    // Long, delicately lit contour threads connect the different environments.
    const lines=compact?12:24;
    for(let j=0;j<lines;j++){
      const v=j/(lines-1);ctx.beginPath();
      for(let i=0;i<=80;i++){
        const u=i/80;let x=0,y=0;
        for(let k=0;k<weights.length;k++)if(weights[k]>.001){const q=field(u,v,time,k);x+=q[0]*weights[k];y+=q[1]*weights[k];}
        if(glowStrength>.005){const dx=x-glowX,dy=y-glowY,fall=Math.exp(-(dx*dx+dy*dy)/21000);y+=dy*fall*.2*glowStrength;}
        i?ctx.lineTo(x,y):ctx.moveTo(x,y);
      }
      const fade=Math.sin(v*Math.PI);ctx.strokeStyle=rgb(tint,(isLight?.075:.115)*fade*(j%4===0?1.4:1));ctx.lineWidth=j%4===0?1:.55;ctx.stroke();
    }
    // Particles travel along the same mathematical ribbons instead of random drift.
    for(let kind=0;kind<3;kind++){
      ctx.beginPath();
      for(const p of particles){if(p.kind!==kind)continue;
        const u=(p.u+time*(.012+kind*.003))%1;const v=p.v;let x=0,y=0;
        for(let k=0;k<weights.length;k++)if(weights[k]>.001){const q=field(u,v,time,k);x+=q[0]*weights[k];y+=q[1]*weights[k];}
        const dx=x-glowX,dy=y-glowY,fall=glowStrength*Math.exp(-(dx*dx+dy*dy)/13000);x+=dx*fall*.38;y+=dy*fall*.38;
        const length=(2+kind*2)*(1+.25*Math.sin(time+p.phase));ctx.moveTo(x,y);ctx.lineTo(x+length,y+.65*Math.cos(p.phase+time));
      }
      ctx.strokeStyle=rgb(kind===2&&!isLight?[243,175,148]:tint,(isLight?.25:.44)*(kind===0?.55:1));ctx.lineWidth=kind===2?1.25:.75;ctx.lineCap='round';ctx.stroke();
    }
    // Capability section: restrained, connected nodes along the field.
    if(weights[3]>.01){ctx.strokeStyle=rgb(tint,.18*weights[3]);ctx.fillStyle=rgb(tint,.4*weights[3]);ctx.beginPath();for(let i=0;i<11;i++){const [x,y]=field(i/10,.45+.22*Math.sin(i*1.8),time,3);i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();for(let i=0;i<11;i++){const [x,y]=field(i/10,.45+.22*Math.sin(i*1.8),time,3);ctx.beginPath();ctx.arc(x,y,2.2,0,TAU);ctx.fill();}}
  }
  function tick(now){raf=0;if(paused()||document.hidden)return;const interval=compact?42:32;if(last&&now-last<interval){raf=requestAnimationFrame(tick);return;}const dt=Math.min(.07,(now-(last||now))/1000);last=now;time+=dt;for(let i=0;i<weights.length;i++)weights[i]+=((i===scene?1:0)-weights[i])*Math.min(1,dt*3);if(pointer){glowX+=(pointer.x-glowX)*.12;glowY+=(pointer.y-glowY)*.12;}glowStrength+=((pointer?1:0)-glowStrength)*.1;draw();raf=requestAnimationFrame(tick);}
  function wake(){if(!raf&&!paused()&&!document.hidden){last=0;raf=requestAnimationFrame(tick);}}
  function sync(){toggle.setAttribute('aria-pressed',String(paused()));toggle.setAttribute('aria-label',paused()?'Resume portfolio animations':'Pause portfolio animations');toggle.textContent=paused()?'▶':'Ⅱ';if(paused()){cancelAnimationFrame(raf);raf=0;pointer=null;glowStrength=0;weights.fill(0);weights[scene]=1;draw();}else wake();}
  toggle.addEventListener('click',()=>document.getElementById('motion-toggle').click());
  addEventListener('resize',()=>{resize();sectionAtViewport();},{passive:true});
  addEventListener('scroll',sectionAtViewport,{passive:true});
  addEventListener('pointermove',e=>{if(!paused()&&e.pointerType==='mouse'){pointer={x:e.clientX,y:e.clientY};}},{passive:true});
  document.addEventListener('pointerleave',()=>{pointer=null;});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;}else wake();});
  new MutationObserver(records=>{if(records.some(r=>r.attributeName==='data-motion'))sync();else draw();}).observe(root,{attributes:true,attributeFilter:['data-motion','data-theme','data-active-project']});
  canvas.dataset.scene='top';resize();sectionAtViewport();sync();
}

// Progressive enhancement: never hide content waiting for an observer or animation.
export function mountMotionDetails(){
  const root=document.documentElement;
  const allowed=()=>root.dataset.motion!=='paused'&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animations=new Set();
  function animate(el,keyframes,options){if(!allowed()||!el.animate)return;const a=el.animate(keyframes,options);animations.add(a);a.onfinish=a.oncancel=()=>animations.delete(a);}
  const observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){animate(e.target,[{opacity:.55,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:650,easing:'cubic-bezier(.2,.75,.2,1)'});observer.unobserve(e.target);}}, {threshold:.13});
  document.querySelectorAll('.section-heading,.about-layout,.contact-layout').forEach(el=>observer.observe(el));
  const detail=document.getElementById('project-detail');
  new MutationObserver(()=>{const art=detail.querySelector('.project-art');if(art)animate(art,[{opacity:.45,clipPath:'inset(0 0 8% 0)'},{opacity:1,clipPath:'inset(0)'}],{duration:420,easing:'ease-out'});}).observe(detail,{childList:true});
  let tilted=null;
  function reset(){if(tilted){tilted.style.removeProperty('--mx');tilted.style.removeProperty('--my');tilted=null;}}
  document.addEventListener('pointermove',e=>{if(!allowed()||e.pointerType!=='mouse')return;const b=e.target.closest('.hero .button');if(b!==tilted)reset();if(!b)return;tilted=b;const r=b.getBoundingClientRect();b.style.setProperty('--mx',`${(e.clientX-r.left-r.width/2)*.045}px`);b.style.setProperty('--my',`${(e.clientY-r.top-r.height/2)*.10}px`);},{passive:true});
  new MutationObserver(()=>{if(!allowed()){for(const a of animations)a.cancel();reset();}}).observe(root,{attributes:true,attributeFilter:['data-motion']});
}
