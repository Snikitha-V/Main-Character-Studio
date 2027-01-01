const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const root=document.documentElement,body=document.body;
const field=$('#field'),stage=$('#stage'),cover=$('#cover'),fx=$('#fx'),track=$('#track'),poster=$('#poster'),wheelIn=$('#wheel');
const paint=(el,t)=>{const s=strips(t);const v={p:t.p,sign:t.sign,sink:t.ink,w:t.on==='#fff'?GOLD:'#fff',a:t.a,b:t.b,c:t.c,on:t.on,petals:s.petals,petalsv:s.petalsV,gems:s.gems,scallop:s.scallop};for(const k in v)el.style.setProperty('--'+k,v[k])};
const css=t=>{const d=document.createElement('div');paint(d,t);return d.getAttribute('style').replace(/"/g,'&quot;')};
const frame='<i class="fr t"></i><i class="fr b"></i><i class="fr l"></i><i class="fr r"></i>';

/* ---------- the tailgate: cover, and the signature transition ---------- */
const gate=(t,l,r,wl='',wr='')=>`<div class="gate" style="${css(t)}">
 <div class="door L">${frame}<div class="med">${emblem(l,t)}</div><b class="word">${wl}</b><u class="bolt"></u></div>
 <div class="door R">${frame}<div class="med">${emblem(r,t)}</div><b class="word">${wr}</b><u class="bolt"></u></div></div>`;
const chassis=`<svg class="chassis" viewBox="0 0 1000 260" preserveAspectRatio="none" aria-hidden="true"><g stroke="${INK}" stroke-width="6">${R(-10,0,1020,80,BLUE)}${zig(0,0,1000,24,36,GOLD,PINK)}${R(60,70,150,190,'#1B0727',20)}${R(790,70,150,190,'#1B0727',20)}${R(330,60,340,90,CREAM,8)}</g><text x="500" y="126" font-size="50" text-anchor="middle" font-family="Shrikhand" fill="${INK}">PORTFOLIO</text>${[120,880].map(x=>`<circle class="tail" cx="${x}" cy="38" r="28" fill="#FF3B2E" stroke="${INK}" stroke-width="6"/>`).join('')}</svg>`;

cover.innerHTML=gate(THEMES.pink,'peacock','peacock','Port','folio')+
 `<div class="plate"><h1>Snikitha Vippagunta</h1><p>Final-year Computer Science student at Manipal (GPA 9.51), specialising in AI, and Software Engineering Intern at Leap Finance. I build agent pipelines, retrieval systems and the backends that carry them.</p>
 <div class="row"><button id="start" class="b big">Open the tailgate</button><button class="b ghost" id="skip">See the whole line-up</button></div>
 <p class="contact"><a href="mailto:${ME.mail}">Email</a><a href="${ME.li}" target="_blank" rel="noopener">LinkedIn</a><a href="${ME.gh}" target="_blank" rel="noopener">GitHub</a></p></div>`;
$('.gate',cover).setAttribute('aria-hidden','true');
$$('.emb path,.emb circle,.emb rect,.emb ellipse',cover).forEach((e,i)=>{e.setAttribute('pathLength',1);e.style.setProperty('--d',(i%150)*9+'ms')});

/* ---------- field scenery ---------- */
$('#moon').innerHTML=`<svg viewBox="-110 -110 220 220"><g stroke="${INK}" stroke-width="4">${halo(24,78,106,13,GOLD,PINK)}${C(0,0,82,CREAM)}${eye(-28,-8,1.25,BLUE)}${eye(28,-8,1.25,BLUE)}${P('M-26 34C-10 50 14 50 28 32C14 38 -10 40 -26 34Z',RED)}${P('M0 -10C-8 8 -8 18 4 18')}${C(-48,22,11,'#FFB7CF',N)}${C(48,22,11,'#FFB7CF',N)}${P('M0 -62L10 -50L0 -38L-10 -50Z',RED)}</g></svg>`;
$('#hills').innerHTML=`<svg viewBox="0 0 1600 300" preserveAspectRatio="xMidYMax slice"><path d="M0 190C160 60 300 80 430 170C560 60 760 20 930 150C1080 60 1300 40 1600 170V300H0Z" fill="#7A1C7E"/><path d="M0 240C220 130 380 170 560 230C760 140 960 170 1120 235C1300 150 1450 180 1600 225V300H0Z" fill="#4C1468"/>${Array.from({length:46},(_,i)=>{const x=(i*137)%1600,y=236+((i*53)%34);return `<rect x="${x}" y="${y}" width="7" height="9" fill="${[GOLD,PINK,SKY,LIME][i%4]}"/>`}).join('')}</svg>`;
$('#wire').innerHTML=`<svg viewBox="0 0 1600 150" preserveAspectRatio="xMidYMin slice"><g fill="none" stroke="${INK}" stroke-width="3">${[0,1,2,3].map(i=>`<path d="M${i*400} 0Q${i*400+200} 150 ${i*400+400} 0"/>`).join('')}</g>${Array.from({length:44},(_,i)=>{const u=(i%11+.5)/11,x=(i/11|0)*400+u*400,y=300*u*(1-u);return `<g class="bulb" style="--i:${i%4}"><circle cx="${x}" cy="${y+8}" r="7"/></g>`}).join('')}</svg>`;
{const head=(x,h,arm,f)=>`<g transform="translate(${x} ${h})"><circle r="21"/><path d="M-36 120C-36 34 -24 24 0 24C24 24 36 34 36 120Z"/>${arm?`<path d="M${22*arm} 40Q${50*arm} 10 ${40*arm} -44" fill="none" stroke="${f}" stroke-width="13" stroke-linecap="round"/><circle cx="${40*arm}" cy="-50" r="9"/>`:''}</g>`;
 const row=(f,o)=>Array.from({length:15},(_,i)=>head(i*56+o,64+((i*37)%19),[1,0,-1,1,0,0,-1][i%7],f)).join('');
 const mk=(f,o)=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="840" height="170" viewBox="0 0 840 170"><g fill="${f}">${row(f,o)}${head(o-56,64,0,f)}</g></svg>`)}")`;
 const c=$('.crowd');c.style.setProperty('--c1',mk('#7A2390',28));c.style.setProperty('--c2',mk('#33104A',0))}
const drawStars=()=>{const c=$('#stars'),d=Math.min(devicePixelRatio,2),w=c.width=innerWidth*d,h=c.height=innerHeight*.7*d,g=c.getContext('2d');let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<150;i++){const x=r()*w,y=r()*h*(.3+.7*r()),z=(1+r()*3.4)*d;g.fillStyle=[CREAM,GOLD,'#FF9CC4',SKY][i%4];g.beginPath();g.moveTo(x,y-z);g.lineTo(x+z*.3,y-z*.3);g.lineTo(x+z,y);g.lineTo(x+z*.3,y+z*.3);g.lineTo(x,y+z);g.lineTo(x-z*.3,y+z*.3);g.lineTo(x-z,y);g.lineTo(x-z*.3,y-z*.3);g.fill()}};

/* ---------- convoy ---------- */
const rigs=CONVOY.map((it,i)=>{const v=vehicle(it),b=document.createElement('button');b.className='rig';b.tabIndex=-1;b.setAttribute('aria-label',`Open ${it.name}`);b.innerHTML=v.svg;b.w=v.w;track.append(b);b.onclick=()=>{if(moved>8)return;i===cur?openTruck(i,b):goTo(i)};return b});
let S=1,xs=[],cur=0,x=0,target=0,vel=0,raf=0,moved=0;
wheelIn.max=CONVOY.length-1;
const layout=()=>{const H=innerHeight,W=innerWidth;S=Math.min(H*(W>820?.36:.43)/326,W*.93/690,1.35);let p=0;xs=rigs.map(b=>{const w=Math.min(b.w*S*(CONVOY[rigs.indexOf(b)].big||1),W*.96);b.pw=w;b.style.width=w+'px';b.style.left=p+'px';b.x=p;const c=p+w/2;p+=w+46*S;return c});x=target=xs[cur]-W/2;drawStars();render(true);if($('#lead').textContent||$('#pitch').textContent)fitPitch()};
function render(force){track.style.transform=`translate3d(${-x}px,0,0)`;const W=innerWidth;rigs.forEach((b,i)=>{const vis=b.x+b.pw>x-120&&b.x<x+W+120;if(vis!==b.vis||force){b.style.visibility=vis?'visible':'hidden';b.vis=vis}if(vis){b.style.setProperty('--rot',(x/(38*S)*57.3).toFixed(1)+'deg');b.style.setProperty('--lean',Math.max(-3,Math.min(3,vel*.05)).toFixed(2)+'deg')}});
 $('#hills').style.transform=`translate3d(${-(x*.012)%60}px,0,0)`}
const loop=()=>{const nx=x+(target-x)*.13;vel=nx-x;x=nx;if(Math.abs(target-x)<.4&&!drag){x=target;vel=0;render();raf=0;return}render();raf=requestAnimationFrame(loop)};
const run=()=>{if(calm.matches){x=target;vel=0;return render()}if(!raf)raf=requestAnimationFrame(loop)};
const label=()=>{const it=CONVOY[cur];
 $('#pitch').textContent=it.hook;$('#pitch').classList.remove('wipe');void $('#pitch').offsetWidth;$('#pitch').classList.add('wipe');
 $('#lead').textContent=it.lead||'';$('#lead').hidden=!it.lead;
 $('#pitch2').textContent=[it.ch,it.name,it.award||it.role].filter(Boolean).join('. ')+'.';
 $('#count').textContent=`Stop ${cur+1} of ${CONVOY.length}: ${it.ch}`;wheelIn.value=cur;wheelIn.setAttribute('aria-valuetext',it.name);
 wheelIn.style.setProperty('--at',cur/(CONVOY.length-1)*100+'%');
 $('#open').setAttribute('aria-label',`Open this truck: ${it.name}`);rigs.forEach((b,i)=>b.classList.toggle('cur',i===cur));$('#back1').disabled=cur===0;$('#next1').disabled=cur===CONVOY.length-1;fitPitch()};
/* shrink the headline until the button clears the truck's roof; drop the caption last */
const fitPitch=()=>{const h=$('#pitch'),sub=$('#pitch2'),r=rigs[cur];h.style.fontSize=sub.style.display='';const roof=()=>$('#track').offsetParent&&track.getBoundingClientRect().top-r.offsetWidth/r.w*(CONVOY[cur].kind==='toy'?318:326),top=roof();if(!top)return;const over=()=>$('#open').getBoundingClientRect().bottom>top+4;
 for(let f=parseFloat(getComputedStyle(h).fontSize);over()&&f>22;f-=2)h.style.fontSize=f-2+'px';if(over())sub.style.display='none'};
const goTo=(i,jump)=>{i=Math.max(0,Math.min(CONVOY.length-1,i));const ch=i!==cur;cur=i;target=xs[i]-innerWidth/2;if(jump){x=target;render()}else run();if(ch||jump)label()};
const nearest=()=>{const c=target+innerWidth/2;return xs.reduce((b,v,i)=>Math.abs(v-c)<Math.abs(xs[b]-c)?i:b,0)};
let drag=null;
field.addEventListener('pointerdown',e=>{if(e.target.closest('.drive,.pitch button'))return;drag={x:e.clientX,t:target,from:cur};moved=0});
addEventListener('pointermove',e=>{if(!drag)return;const d=e.clientX-drag.x;moved=Math.max(moved,Math.abs(d));drag.d=d;if(moved>4){const at=k=>xs[Math.max(0,Math.min(xs.length-1,drag.from+k))]-innerWidth/2;target=Math.max(at(-1),Math.min(at(1),drag.t-d*1.15));run();const n=nearest();if(n!==cur){cur=n;label()}}});
/* one swipe, one truck; the slider is there for long jumps */
const drop=()=>{if(!drag)return;const{from,d}=drag;drag=null;if(moved>4){goTo(Math.abs(d)>40?from-Math.sign(d):from);label()}};
addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
/* a trackpad swipe keeps sending events while it coasts, so move once, then wait for the next swipe */
let wt=0,wa=0,lt=0,ld=0,used=false;field.addEventListener('wheel',e=>{e.preventDefault();const n=performance.now(),d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
 if(n-lt>180||d*ld<0||(n-wt>300&&Math.abs(d)>Math.abs(ld)*1.6+6)){wa=0;used=false}lt=n;ld=d;wa+=d;if(!used&&Math.abs(wa)>24){goTo(cur+Math.sign(wa));used=true;wt=n}},{passive:false});
wheelIn.oninput=()=>goTo(+wheelIn.value);
$('#back1').onclick=()=>goTo(cur-1);$('#next1').onclick=()=>goTo(cur+1);$('#open').onclick=()=>openTruck(cur,rigs[cur]);

/* ---------- stages ---------- */
let cleanup=null,where='cover',busy=false;
/* long names count as wider words, so the sign stays a few lines tall */
const nameSize=n=>Math.max(...n.split(' ').map(w=>w.length+(w.length>10)),5,Math.ceil(n.length*.38));
const link=it=>`<p class="links">${it.repo?`<a class="b" href="${GH+it.repo}" target="_blank" rel="noopener">View on GitHub</a>`:''}${it.credit?`<small>${it.creditUrl?`<a href="${it.creditUrl}" target="_blank" rel="noopener">${it.credit}</a>`:it.credit}</small>`:''}</p>`;
/* the architecture: formula if there is one, numbered steps, then the clever bit */
const formula=it=>`<p class="formula"><b>${it.formula[0]}</b><span>${it.formula[1]}</span></p>`;
const small=it=>`${it.proof?`<p class="proof">${it.proof}</p>`:''}${it.facts?`<ul>${it.facts.map(f=>`<li>${f}</li>`).join('')}</ul>`:''}${it.stack?`<p class="stack">${it.stack}</p>`:''}`;
const how=it=>it.arch?`<h3 class="hh">The architecture</h3><ol class="how n${it.arch.length}">${it.arch.map(s=>`<li><b>${s[0]}</b><span>${s[1]}</span></li>`).join('')}</ol>${it.twist?`<p class="twist">${it.twist}</p>`:''}`:'';
function setStage(i){
 if(cleanup){cleanup();cleanup=null}
 stage.hidden=false;const it=CONVOY[i],t=THEMES[it.theme],pv=CONVOY[i-1],nx=CONVOY[i+1];cur=i;paint(stage,t);stage.className='kind-'+(it.act||'painting')+(it.arch?' has-arch':'');
 stage.innerHTML=`<div class="wall" aria-hidden="true"><svg viewBox="-120 -120 240 240">${halo(28,60,118,13,'#fff',INK)}</svg></div><div class="canopy" aria-hidden="true"><i></i><s>${'<b></b>'.repeat(24)}</s></div>
 <div class="set"><header class="sign"><p class="ch">${it.ch}</p>${it.lead?`<p class="lead">${it.lead}</p>`:''}<h2 tabindex="-1" style="--n:${nameSize(it.name)}">${it.name}</h2><p class="hook">${it.hook}</p>${it.award||it.role?`<p class="ribbon">${it.award||it.role}</p>`:''}</header>
 ${it.nums?`<ul class="nums">${it.nums.map(n=>`<li><b${n[0].length>8?' class="long"':''}>${n[0]}</b><span>${n[1]}</span></li>`).join('')}</ul>`:''}
 ${it.idea||it.repo?`<div class="info">${it.idea?`<p class="idea">${it.idea}</p>`:''}${it.formula?formula(it):''}${it.work?`<p class="work">${it.work}</p>`:''}${it.variants?`<ul class="variants">${it.variants.map(v=>`<li>${v}</li>`).join('')}</ul>`:''}${it.arch?'':small(it)}${link(it)}</div>`:''}
 <div class="act"></div>${it.arch?`<div class="info deep">${how(it)}${small(it)}</div>`:''}</div>
 <nav class="apron" aria-label="Convoy">${pv?`<button class="b" data-go="${i-1}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4L7 12L15 20"/></svg><span>${pv.name}</span></button>`:'<span></span>'}<button class="b mid" data-field>Back to the convoy</button>${nx?`<button class="b nx" data-go="${i+1}"><span>${nx.name}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4L17 12L9 20"/></svg></button>`:'<span></span>'}</nav>`;
 $$('[data-go]',stage).forEach(b=>b.onclick=()=>nextTruck(+b.dataset.go));$('[data-field]',stage).onclick=toField;
 cleanup=(ACTS[it.act]||ACTS.painting)($('.act',stage),it,t)||null;stage.scrollTop=0}
const show=w=>{where=w;if(w==='field')requestAnimationFrame(fitPitch);body.className=body.className.replace(/at-\w+/,'at-'+w);stage.hidden=w!=='stage';field.inert=w!=='field';cover.hidden=w!=='cover';$('.top').hidden=w==='cover'};
const enter=i=>{Band.join(i);rigs[i].classList.add('lit');document.title=`${CONVOY[i].name}, portfolio of Snikitha Vippagunta`;$('.sign h2',stage)?.focus({preventScroll:true})};
const hash=h=>{if(location.hash.slice(1)!==h)history.pushState(null,'','#'+h)};

/* The tailgate transition. Doors slam, the truck pulls away, the next one brakes and drops its painted side. */
let live=[];const fast=()=>live.forEach(a=>a.finish());
const go=(el,kf,ms,easing='cubic-bezier(.3,0,.2,1)',delay=0)=>{const a=el.animate(kf,{duration:ms,easing,delay,fill:'both'});live.push(a);return a.finished.finally(()=>live=live.filter(z=>z!==a))};
const panelHTML=it=>`<div class="panel" style="${css(THEMES[it.theme])}">${frame}<div class="med">${emblem(it.em,THEMES[it.theme])}</div><b class="word" style="--n:${Math.max(...(it.lines||[it.name]).map(l=>l.length))}">${(it.lines||[it.name]).join('<br>')}</b></div>`;
const FAR=`<svg viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice"><path d="M0 440C200 360 380 400 560 450C760 360 1000 380 1280 430V520H0Z" fill="#7A1C7E"/><path d="M0 496H1280V800H0Z" fill="#33104A"/><path d="M634 496H646L1180 800H100Z" fill="#1D0729"/>${[[500,2],[516,4],[542,7],[584,12],[652,20],[754,32]].map(([y,w],k)=>P(`M${640-w/2} ${y}H${640+w/2}L${640+w*.75} ${y+w*2}H${640-w*.75}Z`,CREAM)).join('')}${[1,1.7,2.9,5,8.5].map((s,k)=>[-1,1].map(d=>{const X=640+d*(14+60*s),Y=498+17*s;return P(`M${X} ${Y}V${Y-22*s}`,'none',`stroke="${GOLD}" stroke-width="${1.4*s}"`)+C(X,Y-24*s,4.2*s,[PINK,GOLD,SKY,LIME,ORANGE][k])}).join('')).join('')}</svg>`;
const slam=async(t,em)=>{fx.innerHTML=`<div class="farroad">${FAR}</div><div class="rear">${gate(t,em,em)}${chassis}</div>`;const g=$('.gate',fx),far=$('.farroad',fx);far.style.opacity=0;
 await Promise.all([go($('.L',g),[{transform:'rotateY(-104deg)'},{transform:'rotateY(0)'}],430,'cubic-bezier(.6,0,.9,.5)'),go($('.R',g),[{transform:'rotateY(104deg)'},{transform:'rotateY(0)'}],430,'cubic-bezier(.6,0,.9,.5)')]);
 Band.thud();await go($('.rear',fx),[{transform:'none'},{transform:'translate(9px,-7px) rotate(.5deg)'},{transform:'translate(-7px,5px) rotate(-.4deg)'},{transform:'translate(3px,-2px)'},{transform:'none'}],210,'linear')};
const pullAway=()=>go($('.rear',fx),[{transform:'translateY(0) scale(1)'},{transform:'translateY(3vh) scale(.42) rotate(-.6deg)',offset:.45},{transform:'translateY(10vh) scale(.03) rotate(0)'}],900,'cubic-bezier(.35,.1,.4,1)');
const dropSide=async p=>{Band.horn();await go(p,[{transform:'rotateX(0)'},{transform:'rotateX(-9deg)',offset:.25},{transform:'rotateX(-97deg)'}],620,'cubic-bezier(.55,0,.85,.6)');Band.thud();fx.innerHTML='';if(where==='stage')go($('.apron',stage),[{transform:'translateY(18px) scaleY(1.25)'},{transform:'translateY(-7px)'},{transform:'none'}],340,'ease-out')};
async function wrap(fn){if(busy)return fast();busy=true;body.classList.add('moving');try{await fn()}finally{fx.innerHTML='';busy=false;body.classList.remove('moving')}}
const openTruck=(i,rig)=>wrap(async()=>{const it=CONVOY[i];hash(it.id);
 if(calm.matches){setStage(i);show('stage');return enter(i)}
 fx.innerHTML=panelHTML(it);const p=$('.panel',fx);
 if(rig){const r=rig.getBoundingClientRect(),W=innerWidth,H=innerHeight;const sy=r.height*.62/H;await go(p,[{transform:`translate(${r.left+r.width*.4-W/2}px,${r.top+r.height*.44-H+sy*H/2}px) scale(${r.width*.74/W},${sy})`,opacity:0},{opacity:1,offset:.12},{transform:'none',opacity:1}],520,'cubic-bezier(.7,0,.2,1)')}
 setStage(i);show('stage');await dropSide(p);enter(i)});
const nextTruck=i=>wrap(async()=>{const it=CONVOY[i],old=CONVOY[cur];hash(it.id);
 if(calm.matches){setStage(i);show('stage');return enter(i)}
 const dir=i>cur?1:-1;await slam(THEMES[old.theme],old.em);$('.farroad',fx).style.opacity=1;setStage(i);
 const away=pullAway();fx.insertAdjacentHTML('beforeend',panelHTML(it));const p=$('.panel',fx);
 await Promise.all([away,go(p,[{transform:`translateX(${dir*115}%) skewX(0)`},{transform:`translateX(${dir*-1.5}%) skewX(${dir*4}deg)`,offset:.72},{transform:`translateX(${dir*.6}%) skewX(${dir*-1.5}deg)`,offset:.88},{transform:'none'}],820,'cubic-bezier(.2,.6,.3,1)',560)]);
 show('stage');$('.farroad',fx).remove();$('.rear',fx).remove();await dropSide(p);enter(i)});
const toField=()=>wrap(async()=>{hash('convoy');const it=CONVOY[cur];document.title='Snikitha Vippagunta, Portfolio';
 const land=()=>{show('field');goTo(cur,true);if(cleanup){cleanup();cleanup=null}stage.innerHTML='';$('#open').focus({preventScroll:true})};
 if(calm.matches||where==='cover')return land();
 await slam(THEMES[it.theme],it.em);land();const r=rigs[cur].getBoundingClientRect(),H=innerHeight,s=r.height/H*.8;await go($('.rear',fx),[{transform:'none',opacity:1},{transform:`translate(${(r.left+r.width*.42-innerWidth/2)}px,${r.top+r.height*.46-H*(.58-.08*s)}px) scale(${s})`,opacity:1,offset:.85},{transform:`translate(${(r.left+r.width*.42-innerWidth/2)}px,${r.top+r.height*.46-H*(.58-.08*s)}px) scale(${s})`,opacity:0}],760,'cubic-bezier(.5,0,.15,1)')});
const leaveCover=()=>wrap(async()=>{hash('convoy');field.inert=false;goTo(cur,true);
 if(!calm.matches){Band.thud();cover.classList.add('done');await go($('.plate',cover),[{transform:'none',opacity:1},{transform:'translateY(85vh) rotate(5deg)',opacity:1}],380,'cubic-bezier(.6,0,.9,.4)');
  await Promise.all([go($('.L',cover),[{transform:'rotateY(0)'},{transform:'rotateY(5deg)',offset:.12},{transform:'rotateY(-108deg)'}],1000,'cubic-bezier(.6,0,.2,1)'),go($('.R',cover),[{transform:'rotateY(0)'},{transform:'rotateY(-5deg)',offset:.12},{transform:'rotateY(108deg)'}],1000,'cubic-bezier(.6,0,.2,1)'),go(field,[{transform:'scale(.84)'},{transform:'none'}],1050),go(track,[{translate:'70vw 0'},{translate:'0 0'}],1300,'cubic-bezier(.15,.7,.2,1)')])}
 show('field');field.getAnimations().forEach(a=>a.cancel());track.getAnimations().forEach(a=>a.cancel());$('#open').focus({preventScroll:true})});
$('#start').onclick=leaveCover;$('#skip').onclick=()=>openPoster();

/* ---------- line-up poster ---------- */
{const ext=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`,leap=CONVOY.find(x=>x.id==='leap'),drift=CONVOY.find(x=>x.id==='drift'),edu=CONVOY.find(x=>x.id==='campus');
 paint(poster,THEMES.gold);
 const five=PROJECTS.filter(x=>x.tier===1);
 const card=x=>`<article class="${x.id==='pentest'?'flag1':''}"><h4><a href="#${x.id}">${x.name}</a></h4>${x.lead?`<p class="lead">${x.lead}</p>`:''}<p class="hk">${x.hook}</p><p>${x.idea}</p>${x.formula?formula(x):''}${how(x)}${x.work?`<p>${x.work}</p>`:''}${x.variants?`<p>${x.variants.join(', ')}.</p>`:''}<p class="pf">${x.nums.map(n=>`<b>${n[0]}</b> ${n[1]}`).join('. ')}.</p>${x.proof?`<p>${x.proof}</p>`:''}${x.stack?`<small>${x.stack}</small>`:''}<p><a class="gh" href="${GH+x.repo}" target="_blank" rel="noopener" aria-label="${x.name} on GitHub">GitHub</a>${x.creditUrl?` <a class="gh" href="${x.creditUrl}" target="_blank" rel="noopener">${x.credit}</a>`:''}</p></article>`;
 poster.innerHTML=`<div class="sheet"><i class="fr t"></i><button class="b close" data-x>Close</button>
 <p class="reach"><a href="mailto:${ME.mail}">${ME.mail}</a>${ext(ME.li,'LinkedIn')}${ext(ME.gh,'GitHub')}</p>
 <h2>Portfolio</h2><p class="with">${$('.plate p',cover).textContent}</p>
 <section class="ch1"><h3>Experience</h3><p><a href="#leap">${leap.name}</a>${leap.role}. ${leap.idea}</p><ul>${leap.facts.map(f=>`<li>${f}</li>`).join('')}</ul></section>
 <section class="ch1"><h3>Projects</h3>${five.map(card).join('')}</section>
 <section class="ch1"><h3>Research</h3>${card(drift)}</section>
 <section class="ch1"><h3>Hackathons and awards</h3>${AWARDS.map(a=>`<p><b>${a.name}</b>: ${a.what}${a.when?`, ${a.when}`:''}${a.go?` <a class="gh" href="#${a.go}">Open its truck</a>`:a.repo?` <a class="gh" href="${GH+a.repo}" target="_blank" rel="noopener" aria-label="${a.name} on GitHub">GitHub</a>`:''}</p>`).join('')}</section>
 <div class="crew rest"><h3>Other projects</h3>${EXTRAS.map(x=>`<p><a href="${GH+x.repo}" target="_blank" rel="noopener">${x.name}</a>${x.hook}</p>`).join('')}</div>
 <div class="crew two"><section><h3>Education</h3><p>${edu.hook} ${edu.role}.</p><p>${edu.idea}</p></section>
 <section><h3>Skills</h3>${SKILLS.map(k=>`<p>${k}</p>`).join('')}</section></div><i class="fr b"></i></div>`}
const openPoster=()=>{if(!poster.open){poster.showModal();poster.scrollTop=0}};
$('#lineup').onclick=openPoster;
poster.addEventListener('click',e=>{if(e.target===poster||e.target.closest('[data-x]'))return poster.close();const a=e.target.closest('a[href^="#"]');if(a){e.preventDefault();poster.close();const i=CONVOY.findIndex(c=>'#'+c.id===a.getAttribute('href'));jump(i)}});
const jump=i=>{if(where==='stage')return i===cur?0:nextTruck(i);if(where==='cover'){field.inert=false}goTo(i,true);openTruck(i,where==='field'?rigs[i]:null)};
$('.me').onclick=e=>{e.preventDefault();where==='stage'?toField():goTo(0)};
$('#band').onclick=e=>{const on=Band.toggle();e.currentTarget.setAttribute('aria-pressed',on);if(on&&!Band.size)Band.join(cur);crewNote()};
const crewNote=()=>{const s=$('#band span'),on=body.classList.contains('music');s.textContent=on?(innerWidth>820?`${Band.size} of ${CONVOY.length} playing`:`${Band.size} of ${CONVOY.length}`):'Music'};Band.onjoin(crewNote);

addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||poster.open)return;const typing=e.target.matches('input,textarea,select');
 if(busy){if(['Enter',' ','ArrowRight','ArrowLeft','Escape'].includes(e.key)){e.preventDefault();if(!e.repeat)fast()}return}
 if(e.key==='l'&&!typing)return openPoster();
 if(where==='field'&&e.target!==wheelIn){if(e.key==='ArrowRight'){e.preventDefault();goTo(cur+1)}if(e.key==='ArrowLeft'){e.preventDefault();goTo(cur-1)}if(e.key==='Home')goTo(0);if(e.key==='End')goTo(CONVOY.length-1);if(e.key==='Enter'&&e.target===body)openTruck(cur,rigs[cur])}
 else if(where==='stage'&&!typing&&!e.defaultPrevented){if(e.key==='Escape')toField();if(e.key==='ArrowRight'&&cur<CONVOY.length-1)nextTruck(cur+1);if(e.key==='ArrowLeft'&&cur>0)nextTruck(cur-1)}});
let sx=null;stage.addEventListener('touchstart',e=>{sx=e.target.closest('input,.act,textarea')?null:[e.touches[0].clientX,e.touches[0].clientY]},{passive:true});
stage.addEventListener('touchend',e=>{if(!sx)return;const dx=e.changedTouches[0].clientX-sx[0],dy=e.changedTouches[0].clientY-sx[1];if(Math.abs(dx)>70&&Math.abs(dx)>2*Math.abs(dy)){const i=cur+(dx<0?1:-1);if(CONVOY[i])nextTruck(i)}sx=null},{passive:true});
const route=()=>{const h=location.hash.slice(1),i=CONVOY.findIndex(c=>c.id===h);if(i>=0){if(where==='stage'&&i===cur)return;cur=i;setStage(i);show('stage');goTo(i,true);enter(i)}else if(h==='convoy'){if(where!=='field'){show('field');goTo(cur,true)}}else if(where!=='cover'){show('cover');cover.classList.remove('done');cover.querySelectorAll('*').forEach(n=>n.getAnimations().forEach(a=>a.cancel()))}};
addEventListener('popstate',()=>{fast();setTimeout(()=>{if(where==='stage'&&cleanup&&!CONVOY.some(c=>'#'+c.id===location.hash)){cleanup();cleanup=null;stage.innerHTML=''}route()},busy?60:0)});
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{layout();dispatchEvent(new Event('refit'))},120)});
layout();label();if(location.hash)route();
