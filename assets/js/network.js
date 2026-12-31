/* A small, deterministic 3D peer graph. No WebGL, libraries or network calls.
   Coordinates, the connections and the travelling pulses are illustrative. */
(() => {
  'use strict';
  const TAU = Math.PI * 2, W = 680, H = 568;
  const turn = (angle, x, y) => [
    x * Math.cos(angle) - y * Math.sin(angle),
    x * Math.sin(angle) + y * Math.cos(angle)
  ];
  const clamp = (t, min, max) => Math.min(max, Math.max(min, t));

  function scene() {
    let seed = 953673;
    const rand = () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
    // A perturbed Fibonacci sphere. Connections are built once, in object space.
    const points = [], edges = [], triangles = [], pairs = new Set();
    const N = 145;
    for(let i = 0; i < N; ++i) {
      const h = 1 - 2 * (i + 0.5) / N;
      const t = i * Math.PI * (3 - Math.sqrt(5)) + (rand() - .5) * .28;
      const a = Math.acos(h) + (rand() - .5) * .18;
      const r = 216 + 12 * (rand() - .5);
      const x = r * Math.sin(a) * Math.cos(t);
      const z = r * Math.sin(a) * Math.sin(t);
      const y = r * Math.cos(a);
      const level = rand(), c = rand();
      points.push({
        x,y,z, size:level > .935 ? 8.5 : level > .79 ? 5.1 : level > .4 ? 3 : 1.65,
        hue:c>.91 ? 1 : c>.72 ? 2 : 0, halo:level>.961, id:i
      });
    }
    const key=(i,j)=>Math.min(i,j)*N+Math.max(i,j);
    const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
    function join(a,b,long=false) {
      const id=key(a.id,b.id);
      if(pairs.has(id)) return;
      pairs.add(id);
      edges.push({a:a.id,b:b.id,weight:rand(),long});
    }
    points.forEach(p=>{
      const nearest=points.slice().sort((a,b)=>dist(p,a)-dist(p,b));
      const n=5+Math.floor(rand()*3);
      for(let i=1;i<=n;i++)join(p,nearest[i]);
      if(rand()>.32)join(p,nearest[10+Math.floor(rand()*70)],true);
    });
    points.forEach((p,i)=>{
      const near=points.filter(q=>q.id>i && pairs.has(key(i,q.id)) && dist(p,q)<96);
      near.forEach((a,n)=>near.slice(n+1).forEach(b=>{
        if(pairs.has(key(a.id,b.id)) && dist(a,b)<100 && rand()>.47)
          triangles.push({i,j:a.id,k:b.id,strength:rand()});
      }));
    });
    const dust=Array.from({length:270},()=>{
      const t=TAU*rand(), r=210+rand()*134;
      return {x:Math.cos(t)*r, y:Math.sin(t)*r*.83, size:.3+rand()**4*1.65,alpha:.08+rand()*.47, t};
    });
    const orbits=[
      {r:316, ry:95, rotation:-.39, phase:1.8, speed:.086, dash:false},
      {r:280, ry:137, rotation:.63, phase:3.68, speed:-.063, dash:true},
      {r:267, ry:91, rotation:-1.13, phase:2.73, speed:.078, dash:true},
      {r:257, ry:235, rotation:-.98, phase:4.81, speed:-.044, dash:true}
    ];
    const sparks=Array.from({length:23},()=>({step:Math.floor(rand()*edges.length), t:rand(),speed:.28+rand()*.36}));
    const dot=(ctx,x,y,r,col,alpha=1)=>{
      ctx.beginPath(); ctx.fillStyle=col; ctx.globalAlpha=alpha;
      ctx.arc(x,y,r,0,TAU); ctx.fill();
    };
    const line=(ctx,x,y,x2,y2,c,w,a)=>{
      ctx.beginPath(); ctx.strokeStyle=c; ctx.lineWidth=w;ctx.globalAlpha=a;
      ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke();
    };
    return function paint(ctx,width,height,time,yaw,pitch,dark) {
      ctx.setTransform(1,0,0,1,0,0);
      ctx.clearRect(0,0,width,height);
      ctx.save();
      const zoom=Math.min(width/W,height/H);
      ctx.translate(width/2,height/2); ctx.scale(zoom,zoom);
      const blue=dark?'#609cff':'#194fe4', pale=dark?'#7adbf9':'#529cfb';
      const bg=dark?'#0b1424':'#ffffff';
      const ink=dark?'#d3edff':'#0e3abd';
      const web=dark?'#6ba7ff':'#295fd8';
      const coords=points.map(p=>{
        let [x,z]=turn(yaw,p.x,p.z);
        let y;
        [y,z]=turn(pitch,p.y,z);
        [x,y]=turn(-.185,x,y);
        const f=1020/(1020-z);
        return {x:x*f,y:y*f,z,d:clamp((z+222)/444,0,1),size:p.size,hue:p.hue,halo:p.halo};
      });
      // Fine flecks around the edges, printed like stipple on a diagram.
      for(const p of dust) {
        const fade=clamp((279-Math.abs(p.y))/64,0,1)*clamp((333-Math.abs(p.x))/55,0,1);
        dot(ctx,p.x+1.6*Math.cos(p.t+time*.25),p.y+2*Math.sin(time*.3+p.t),p.size,web,p.alpha*fade);
      }
      const cloud=ctx.createRadialGradient(26,25,8,0,0,260);
      cloud.addColorStop(0,dark?'#2959bf42':'#cfe4ff73');
      cloud.addColorStop(.63,dark?'#3058a629':'#9ccaff45');
      cloud.addColorStop(.90,dark?'#285dcc33':'#a2ccff46');
      cloud.addColorStop(1,dark?'#285dcc00':'#a2ccff00');
      ctx.fillStyle=cloud;ctx.globalAlpha=1; ctx.fillRect(-277,-277,554,554);
      function drawOrbits(front) {
        orbits.forEach((o,i)=>{
          const rot=o.rotation+.04*Math.sin(time*.13+i);
          ctx.beginPath();
          ctx.ellipse(0,0,o.r,o.ry,rot,front?0:Math.PI,front?Math.PI:TAU);
          ctx.setLineDash(o.dash?i===3?[1.7,5.5]:[3.5,5]:[]);
          ctx.strokeStyle=web;ctx.lineWidth=o.dash?.94:1.02;ctx.globalAlpha=o.dash?.36:.5;ctx.stroke();
          ctx.setLineDash([]);
          const angle=o.phase+o.speed*time;
          if((Math.sin(angle)>0)===front){
            const [x,y]=turn(rot,o.r*Math.cos(angle),o.ry*Math.sin(angle));
            dot(ctx,x,y,7,blue,.08);dot(ctx,x,y,3.5,blue,.92);
          }
        });
      }
      drawOrbits(false);
      // Sort in depth so that nearer vertices stay visually distinct.
      for (const {i,j,k,strength} of triangles) {
        const p=coords[i],q=coords[j],r=coords[k];
        const d=(p.d+q.d+r.d)/3;
        ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.lineTo(r.x,r.y);ctx.closePath();
        ctx.fillStyle=strength>.75?blue:pale;
        ctx.globalAlpha=(.017+strength*.078)*(.39+d*.63);ctx.fill();
      }
      for(const e of edges){
        const a=coords[e.a], b=coords[e.b], dep=(a.d+b.d)/2;
        const opacity=e.long ? .07+.17*e.weight : (.12+dep*.5)*(.5+e.weight*.67);
        line(ctx,a.x,a.y,b.x,b.y,e.weight>.6?web:blue,e.long?.56:.53+dep*.62,opacity);
      }
      for(const p of sparks) {
        const tick=p.t+p.speed*time, t=tick%1;
        const e=edges[(p.step+Math.floor(tick)*37)%edges.length];
        const a=coords[e.a],b=coords[e.b];
        const x=a.x+(b.x-a.x)*t, y=a.y+(b.y-a.y)*t;
        const intensity=Math.sin(t*Math.PI)*(.3+.7*a.d);
        line(ctx,a.x,a.y,x,y,blue,1.85,intensity*.7);
        dot(ctx,x,y,5,blue,.18*intensity);dot(ctx,x,y,2.2,blue,intensity);dot(ctx,x,y,.94,'#fff',intensity);
      }
      const ordered=coords.slice().sort((a,b)=>a.z-b.z);
      for(const p of ordered) {
        const {x,y,d}=p;
        const r=p.size*(.53+.67*d);
        const c=p.hue===1?pale:p.hue===2?ink:blue;
        if(p.halo && d>.25) {
          dot(ctx,x,y,r*2.28,c,.085);
          ctx.strokeStyle=c;ctx.lineWidth=.82;ctx.globalAlpha=.36;ctx.stroke();
        }
        if(r>=4.1)dot(ctx,x,y,r+1.65,bg,.65);
        if(r>3.5){
          const g=ctx.createRadialGradient(x-r*.35,y-r*.43,0,x,y,r*1.2);
          g.addColorStop(0,p.hue===1?'#b0eeff':dark?'#d4edff':'#74aeff');
          g.addColorStop(.62,c);g.addColorStop(1,p.hue===1?'#1474ed':dark?'#3165fc':'#1133af');
          dot(ctx,x,y,r,g,.45+.55*d);
        }else dot(ctx,x,y,r,c,.38+.62*d);
      }
      drawOrbits(true);
      ctx.restore();
    };
  }
  if(typeof document==='undefined'){if(typeof module!=='undefined')module.exports=scene;return;}
  const host=document.querySelector('[data-network]');
  if(!host)return;
  const canvas=host.querySelector('canvas');
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const draw=scene(), motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const pause=host.querySelector('.motion');
  let running=!motion.matches,visible=true,raf=0,previous=0, t=0, yaw=.42, pitch=.08, drag=null;
  let dark=document.documentElement.dataset.theme==='dark';
  const render=()=>draw(ctx,canvas.width,canvas.height,t,yaw,pitch+Math.sin(t*.14)*.072,dark);
  function animate(ms){
    raf=0;
    if(!running||!visible||document.hidden||drag) return;
    if(ms-previous>=32 || !previous) {
      const dt=previous?Math.min((ms-previous)*.001,.065):0;
      previous=ms; t+=dt; yaw-=dt*.048;render();
    }
    raf=requestAnimationFrame(animate);
  }
  function sync(){
    cancelAnimationFrame(raf);previous=0;
    const label=running?'Pause network animation':'Play network animation';
    pause.setAttribute('aria-label',label);pause.title=label;
    host.classList.toggle('is-paused',!running);
    if(visible && running && !document.hidden && !drag)raf=requestAnimationFrame(animate);
  }
  function resize(){
    const ratio=Math.min(window.devicePixelRatio||1,2);
    const width=Math.round(canvas.clientWidth*ratio),height=Math.round(canvas.clientHeight*ratio);
    if(!width || !height)return;
    canvas.width=width;canvas.height=height;render();
    host.classList.add('loaded');
  }
  function stopDrag(e){
    if(!drag||drag.id!==e.pointerId)return;
    drag=null;host.classList.remove('grabbing');sync();
  }
  canvas.addEventListener('pointerdown',e=>{
    if(drag||e.button!==0)return;
    drag={x:e.clientX,y:e.clientY,id:e.pointerId};
    canvas.setPointerCapture(e.pointerId);host.classList.add('grabbing');sync();
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    yaw-=(e.clientX-drag.x)*.008;pitch-=(e.clientY-drag.y)*.008;
    drag.x=e.clientX;drag.y=e.clientY;render();
  });
  ['lostpointercapture','pointerup','pointercancel'].forEach(ev=>canvas.addEventListener(ev,stopDrag));
  canvas.addEventListener('keydown',e=>{
    const deltas={ArrowLeft:[.14,0],ArrowRight:[-.14,0],ArrowUp:[0,.14],ArrowDown:[0,-.14]};
    if(e.key===' '||e.key==='Enter'){e.preventDefault();pause.click();return}
    if(!Object.hasOwn(deltas,e.key)) return;
    e.preventDefault();yaw+=deltas[e.key][0];pitch+=deltas[e.key][1];render();
  });
  pause.addEventListener('click',()=>{running=!running;sync()});
  document.addEventListener('visibilitychange',sync);
  document.addEventListener('site-theme',()=>{dark=document.documentElement.dataset.theme==='dark';render()});
  if(motion.addEventListener)motion.addEventListener('change',e=>{running=!e.matches;sync()});
  if('ResizeObserver' in window)new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize',resize);
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting;sync();
  }).observe(host);
  resize();sync();
})();
