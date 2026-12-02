// Procedural fiber sculpture. Five parametric surfaces, no images or libraries.
export function mountSculpture(canvas, toggle) {
  const ctx = canvas.getContext('2d');
  if (!ctx) { toggle.hidden = true; return {select(){}}; }
  const TAU = Math.PI * 2, N = 192, F = 44;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = motion.matches, visible = true, raf = 0, last = 0, angle = 0.48;
  let width = 1, height = 1, ratio = 1, chosen = 0, from = 0, blend = 1;
  let pointerX = 0, pointerY = 0;
  // Build coherent surfaces by wrapping a tube around a closed 3D curve.
  const curves = [
    t => [(1.02+.44*Math.cos(3*t))*Math.cos(2*t),(1.02+.44*Math.cos(3*t))*Math.sin(2*t),.53*Math.sin(3*t)],
    t => [1.21*Math.cos(t),1.21*Math.sin(t),.32*Math.sin(4*t)],
    t => [1.32*Math.cos(t),.75*Math.sin(t),.65*Math.sin(3*t)],
    t => [(1+.38*Math.cos(5*t))*Math.cos(3*t),(1+.38*Math.cos(5*t))*Math.sin(3*t),.46*Math.sin(5*t)],
    t => [1.06*Math.cos(2*t),1.06*Math.sin(2*t),.62*Math.sin(t)]
  ];
  const thickness = [.34,.43,.31,.25,.36];
  const norm = v => { const n=Math.hypot(...v)||1; return v.map(x=>x/n); };
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const surfaces=curves.map((curve,k)=>Array.from({length:F},(_,f)=>Array.from({length:N+1},(_,i)=>{
    const t=i/N*TAU, c=curve(t), a=curve(t-.001), b=curve(t+.001);
    const tangent=norm(b.map((x,j)=>x-a[j])), radial=norm(cross(tangent,[0,0,1])), binormal=cross(tangent,radial);
    const phase=f/F*TAU+0.52*Math.sin(t*(k===3?3:2)), r=thickness[k]*(1+.13*Math.cos(t*5));
    return c.map((x,j)=>x+r*(Math.cos(phase)*radial[j]+Math.sin(phase)*binormal[j]));
  })));
  function resize(){
    const box=canvas.getBoundingClientRect(); ratio=Math.min(devicePixelRatio||1,1.75); width=Math.max(1,box.width);height=Math.max(1,box.height);
    canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);draw();
  }
  function draw(){
    ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,width,height);
    const light=document.documentElement.dataset.theme==='light';
    const cx=width*.52, cy=height*.48, scale=Math.min(width*.29,height*.265);
    const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(width,height)*.58);
    glow.addColorStop(0,light?'rgba(114,84,255,.17)':'rgba(77,57,193,.31)');glow.addColorStop(.55,light?'rgba(177,151,255,.10)':'rgba(53,28,123,.16)');glow.addColorStop(1,'transparent');ctx.fillStyle=glow;ctx.fillRect(0,0,width,height);
    ctx.strokeStyle=light?'#7668ac26':'#b6a5ff23';ctx.lineWidth=.75;
    for(const r of [1.04,1.38,1.72]){ctx.beginPath();ctx.ellipse(cx,cy,scale*r,scale*r*.77,-.44,0,TAU);ctx.stroke();}
    ctx.setLineDash([2,7]);ctx.beginPath();ctx.moveTo(0,cy);ctx.lineTo(width,cy);ctx.moveTo(cx,0);ctx.lineTo(cx,height);ctx.stroke();ctx.setLineDash([]);
    const ry=angle+pointerX*.36, rx=.55+pointerY*.3, cosY=Math.cos(ry),sinY=Math.sin(ry),cosX=Math.cos(rx),sinX=Math.sin(rx);
    const easing=blend*blend*(3-2*blend);
    const strips=[];
    for(let f=0;f<F;f++){
      const points=[];
      for(let i=0;i<=N;i++){
        const a=surfaces[from][f][i],b=surfaces[chosen][f][i];
        const x=a[0]+(b[0]-a[0])*easing,y=a[1]+(b[1]-a[1])*easing,z=a[2]+(b[2]-a[2])*easing;
        const X=x*cosY+z*sinY,Z=z*cosY-x*sinY,Y=y*cosX-Z*sinX,D=y*sinX+Z*cosX;
        const perspective=4.7/(4.7-D);points.push([cx+X*scale*perspective,cy+Y*scale*perspective,D]);
      }
      for(let i=0;i<N;i+=8){const segment=points.slice(i,i+9);strips.push({segment,depth:segment[4][2],f,i});}
    }
    strips.sort((a,b)=>a.depth-b.depth);
    ctx.lineCap='round';ctx.lineJoin='round';
    for(const {segment,depth,f,i} of strips){
      const v=Math.max(0,Math.min(1,(depth+1.8)/3.6));
      const stripe=.5+.5*Math.sin(f/F*TAU*2+i/N*TAU+chosen*.7);
      const hue=light?245+23*stripe:213+58*stripe;
      ctx.strokeStyle=`hsla(${hue},${light?72:92}%,${light?35+v*16:49+v*44}%,${.24+v*.70})`;
      ctx.lineWidth=(.55+v*.55)*Math.max(.7,Math.min(1.2,width/650));
      ctx.beginPath();segment.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
    }
    // A small constellation of deterministic accent particles, not a random starfield.
    for(let i=0;i<26;i++){const a=i*2.39996,r=scale*(1.65+(i%7)*.09);const x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r*.68;ctx.fillStyle=light?'#6745ba70':'#ded7ff75';ctx.beginPath();ctx.arc(x,y,i%5===0?1.7:.7,0,TAU);ctx.fill();}
  }
  function tick(now){raf=0;if(paused||!visible||document.hidden)return;if(last&&now-last<30){raf=requestAnimationFrame(tick);return;}const dt=Math.min(65,now-(last||now));last=now;angle+=dt*.00019;blend=Math.min(1,blend+dt/850);draw();raf=requestAnimationFrame(tick);}
  function wake(){if(!raf&&!paused&&visible&&!document.hidden){last=0;raf=requestAnimationFrame(tick);}}
  function sync(){document.documentElement.dataset.motion=paused?'paused':'running';toggle.textContent=paused?'▶':'Ⅱ';toggle.setAttribute('aria-pressed',String(paused));toggle.setAttribute('aria-label',paused?'Resume portfolio animations':'Pause portfolio animations');if(paused){cancelAnimationFrame(raf);raf=0;blend=1;draw();}else wake();}
  toggle.addEventListener('click',()=>{paused=!paused;sync();});
  motion.addEventListener('change',e=>{paused=e.matches;sync();});
  canvas.addEventListener('pointermove',e=>{if(paused||e.pointerType==='touch')return;const r=canvas.getBoundingClientRect();pointerX=(e.clientX-r.left)/r.width-.5;pointerY=(e.clientY-r.top)/r.height-.5;});
  canvas.addEventListener('pointerleave',()=>{pointerX=pointerY=0;});
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(!visible){cancelAnimationFrame(raf);raf=0;}else wake();}).observe(canvas);
  new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;}else wake();});
  resize();sync();
  return {select(index){if(index===chosen)return;from=chosen;chosen=index;blend=paused?1:0;draw();wake();}};
}
