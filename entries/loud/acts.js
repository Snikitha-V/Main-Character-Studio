/* Each act plays out its project's idea with sample inputs. */
const h=s=>{const t=document.createElement('template');t.innerHTML=s.trim();return t.content.firstElementChild};
const svg=(vb,b,c='')=>`<svg class="${c}" viewBox="${vb}" aria-hidden="true"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${b}</g></svg>`;
const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const ACTS={
heart(el){
 const blob=(d,f,cls,s='')=>P(d,f,`class="${cls}" ${s}`);
 const RV='M250 100C150 90 92 170 102 250C112 330 176 372 252 370C214 330 196 282 198 232C200 172 216 130 250 100Z',LV='M350 165C296 165 264 204 266 250C268 302 306 336 354 334C402 332 434 296 432 246C430 198 398 165 350 165Z',MYO='M348 112C262 112 214 170 216 250C218 334 278 390 358 386C440 382 488 326 484 244C480 164 428 112 348 112Z';
 const S=[['rv','Right ventricle'],['myo','Myocardium'],['lv','Left ventricle']];
 el.innerHTML=`<div class="scan">${svg('0 0 600 470',R(0,0,600,470,'#160A24',26,N)+`<g class="beat-heart">${blob('M300 46C130 46 52 150 66 264C80 384 196 440 330 434C470 426 546 344 536 228C526 112 436 46 300 46Z','#3D2A55','',N)+blob(RV,'#8E7BA8','s rv',N)+blob(MYO+' '+LV,'#6A5488','s myo','fill-rule="evenodd"'+' '+N)+blob(LV,'#B9A6CF','s lv',N)}${blob(RV,'none','o rv')+blob(MYO,'none','o myo')+blob(LV,'none','o lv')}</g>`)}</div><div class="ctl">${S.map(s=>`<button class="b" data-h="${s[0]}" aria-pressed="false">${s[1]}</button>`).join('')}<button class="b big" data-all>Outline all three</button></div><p class="say" role="status">A painted heart, not a real scan. Outline each structure the models learn to find.</p>`;
 const box=$('.scan',el),bs=$$('[data-h]',el);
 const set=(k,on)=>{box.classList.toggle(k,on);$(`[data-h=${k}]`,el).setAttribute('aria-pressed',on)};
 const tell=()=>{const n=bs.filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.textContent);$('.say',el).textContent=n.length?`Outlined: ${n.join(', ')}.`:'No outlines yet.';Band.tone(330+n.length*110,500+n.length*150,.25)};
 bs.forEach(b=>b.onclick=()=>{set(b.dataset.h,b.getAttribute('aria-pressed')!=='true');tell()});
 $('[data-all]',el).onclick=()=>{S.forEach(s=>set(s[0],true));tell()}},

painting(el,it,t){
 el.innerHTML=`<button class="big-em" aria-label="Spin the painting">${emblem(it.em,t)}</button>`;const b=$('.big-em',el);
 b.onclick=()=>{Band.horn();if(still())return;b.animate([{transform:'none'},{transform:'scale(.9) rotate(-8deg)',offset:.2},{transform:'scale(1.06) rotate(378deg)',offset:.8},{transform:'rotate(360deg)'}],{duration:1100,easing:'cubic-bezier(.3,0,.2,1)'});
  for(let i=0;i<14;i++){const p=h(svg('-20 -20 40 40',P('M0 -16C12 -6 12 8 0 16C-12 8 -12 -6 0 -16Z',[t.a,t.b,t.c,CREAM][i%4]),'petal'));el.append(p);const a=Math.PI*2*i/14,r=el.clientWidth*.55;p.animate([{transform:'translate(-50%,-50%) scale(.3)'},{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r*.8}px) rotate(${i*90}deg) scale(1.2)`,opacity:1,offset:.6},{transform:`translate(${Math.cos(a)*r*1.1}px,${Math.sin(a)*r*.8+160}px) rotate(${i*140}deg)`,opacity:0}],{duration:1300,easing:'cubic-bezier(.1,.7,.3,1)'}).onfinish=()=>p.remove()}}},

mixer(el){
 const K=[['Enrolment velocity',.30],['Update velocity',.25],['Demographic anomaly',.20],['Geographic outlier',.15],['Temporal spike',.10]],v=[4,3,5,2,3];
 el.innerHTML=`<div class="desk"><div class="faders">${K.map((k,i)=>`<label class="fader"><output></output><input type="range" min="0" max="10" step=".1" value="${v[i]}" aria-label="${k[0]}"><b>${k[0]}</b></label>`).join('')}</div>
 <div class="score"><output class="num"></output><b class="lvl"></b><span class="todo"></span></div></div><div class="pins" aria-hidden="true">${'<i></i>'.repeat(72)}</div><div class="ctl"><button class="b" data-s="1,1.5,1,.5,2">Low-risk sample</button><button class="b" data-s="5,4.5,4,3,3">Medium-risk sample</button><button class="b" data-s="9,8,7,6,9">High-risk sample</button></div><p class="say">Move the five signals to see how a sample risk score changes.</p>`;
 const f=$$('input',el),pins=$$('.pins i',el),seed=pins.map((_,i)=>((i*7919)%97)/97);let last='';
 const upd=()=>{const s=f.reduce((a,x,i)=>a+x.value*K[i][1],0),l=s>=6?'High':s>=3?'Medium':'Low';f.forEach((x,i)=>{x.style.setProperty('--v',x.value/10);$$('.fader output',el)[i].textContent=(+x.value).toFixed(1)});$('.num',el).textContent=s.toFixed(2);$('.lvl',el).textContent=l+' risk';$('.todo',el).textContent={High:'Priority investigation',Medium:'Scheduled audit',Low:'Routine monitoring'}[l];$('.desk',el).dataset.l=l;pins.forEach((p,i)=>{const z=s+(seed[i]-.5)*4.5;p.style.background=z>=6?RED:z>=3?GOLD:GREEN});if(l!==last){if(last)Band.tone({Low:220,Medium:330,High:520}[l],{Low:180,Medium:330,High:900}[l],.3,'square');last=l}};
 f.forEach(x=>x.oninput=upd);$$('[data-s]',el).forEach(b=>b.onclick=()=>{b.dataset.s.split(',').forEach((q,i)=>f[i].value=q);upd()});upd()},

gates(el){
 const G=[['Analysis','Gather what many scanners report into one picture.'],['Classification','Judge how serious each finding is.'],['Validation','Test whether it is real, and set false alarms aside.'],['Correlation','Add context about this class of vulnerability.'],['Remediation','Write the fix.'],['Reporting','Hand over a report.']],TOT=2190;
 el.innerHTML=`<div class="flowbox"><canvas></canvas><div class="six">${G.map((g,i)=>`<button aria-pressed="false">${svg('-50 -90 100 180',P('M-42 88V-30C-42 -86 42 -86 42 -30V88H24V-24C24 -58 -24 -58 -24 -24V88Z',[PINK,GOLD,GREEN,ORANGE,RED,LIME][i])+C(0,-62,9,CREAM))}<b>${g[0]}</b></button>`).join('')}</div></div><div class="ctl"><button class="b big" data-go1>Send all 2,190</button><button class="b" data-fp>Send one false positive</button></div><p class="say" role="status">Each dot is one documented finding. Select a stage to see what it does.</p>`;
 const cv=$('canvas',el),g=cv.getContext('2d'),say=s=>$('.say',el).textContent=s,bs=$$('.six button',el);let W,H,D,raf=0,t0=0,mode='',pts=[];
 bs.forEach((b,i)=>b.onclick=()=>{bs.forEach(z=>z.setAttribute('aria-pressed',z===b));say(`${G[i][0]}. ${G[i][1]}`)});
 const COL=[PINK,GOLD,SKY,LIME,ORANGE,CREAM];
 const size=()=>{D=Math.min(devicePixelRatio,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*D;cv.height=H*D;let q=11;const rn=()=>(q=q*16807%2147483647)/2147483647;pts=Array.from({length:TOT},(_,i)=>({d:i/TOT*3.4+rn()*.4,y:rn(),z:rn(),c:COL[i%6],s:1.5+(i%4)*.55,fp:i%11===5}));if(!raf)paintAt(0)};
 const yy=(x,y)=>{const u=((x/W*6)%1+1)%1,p=Math.pow(Math.abs(u-.5)*2,1.4);return H*.6+(y-.5)*H*(.14+.26*p)};
 const paintAt=t=>{g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);if(mode==='fp'){const u=Math.min(1,t/3.2),a=2.5/6,x=u*W;let y=H*.6;if(u>a)y=H*.6-Math.sin((u-a)/(1-a)*Math.PI*.98)*H*.55;g.fillStyle='#fff';g.beginPath();g.arc(x,y,13,0,7);g.fill();g.fillStyle=RED;g.beginPath();g.arc(x,y,9,0,7);g.fill();return u<1}
  let alive=false;for(const p of pts){let u=(t-p.d)/4.4;if(mode===''){u=-.0}if(u<0){const q=W*.075*(p.z);g.fillStyle=p.c;g.beginPath();g.arc(4+q,H*.2+p.y*H*.75,p.s,0,7);g.fill();if(mode)alive=true;continue}if(u<1)alive=true;const f=Math.min(1,u),x=f<1?W*(.04+f*.92):W*(.925+.07*(p.z));
   /* false positives leave at validation and arc over correlation and remediation to the report */
   const k=(x/W-2.5/6)/.5,lift=p.fp&&f<1&&k>0&&k<1?Math.sin(k*Math.PI)*H*.5:0;g.fillStyle=p.fp?RED:p.c;g.beginPath();g.arc(x,f<1?yy(x,p.y)-lift:H*.2+p.y*H*.75,p.s,0,7);g.fill()}return alive};
 const lp=n=>{const more=paintAt((n-t0)/1000);if(more)raf=requestAnimationFrame(lp);else{raf=0;if(mode==='all')say('2,190 documented findings processed. A six-stage pipeline.')}};
 const st=m=>{cancelAnimationFrame(raf);mode=m;t0=performance.now();if(still()){raf=0;paintAt(99);say(m==='fp'?'Validation detects the false positive and sends it straight to the report.':'2,190 documented findings processed. A six-stage pipeline.')}else raf=requestAnimationFrame(lp)};
 $('[data-go1]',el).onclick=()=>{say('Processing 2,190 documented findings.');st('all')};$('[data-fp]',el).onclick=()=>{say('Validation detects the false positive and sends it straight to the report.');st('fp')};
 size();addEventListener('refit',size);return()=>{cancelAnimationFrame(raf);removeEventListener('refit',size)}},

tiny(el){
 el.innerHTML=`<div class="tiny"><canvas></canvas><div class="mini">${vehicle({...CONVOY.find(x=>x.id==='tiny-llm'),kind:'lorry',lines:['28.9M','parameters']}).svg}</div></div><div class="legend"><span><i style="background:${SKY}"></i>Lookup table</span><span><i style="background:${GOLD}"></i>Rest of the model</span></div><div class="ctl"><button class="b big" data-w>Fetch the next word</button></div><p class="say" role="status">The dots stand for the 28.9M parameters. Fetch a word to see which parts of the lookup table are read.</p>`;
 const cv=$('canvas',el),g=cv.getContext('2d');let W,H,D,cols,cell,hot=[],n=0,raf=0,t0=0;const TOT=2890,TAB=2500;
 const size=()=>{D=Math.min(devicePixelRatio,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*D;cv.height=H*D;cell=Math.sqrt(W*H/TOT)*.985;cols=Math.floor(W/cell);while(Math.ceil(TOT/cols)*cell>H){cell*=.99;cols=Math.floor(W/cell)}draw(1)};
 const draw=k=>{g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);for(let i=0;i<TOT;i++){const x=(i%cols+.5)*cell,y=((i/cols|0)+.5)*cell,core=i>=TAB;g.globalAlpha=core?(n&&k<.8?1:.85):.5;g.fillStyle=core?GOLD:SKY;g.beginPath();g.arc(x,y,cell*(core&&n?.3+.12*Math.sin(Math.PI*k):.32),0,7);g.fill()}g.globalAlpha=1;hot.forEach((i,j)=>{const x=(i%cols+.5)*cell,y=((i/cols|0)+.5)*cell,r=cell*(.7+1.6*Math.sin(Math.PI*Math.min(1,k)));g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=3;g.beginPath();for(let q=0;q<10;q++){const a=Math.PI*q/5-1.57,z=(q%2?.5:1)*r;g.lineTo(x+Math.cos(a)*z,y+Math.sin(a)*z)}g.closePath();g.fill();g.stroke()})};
 const lp=t=>{const k=Math.min(1,(t-t0)/800);draw(k);raf=k<1?requestAnimationFrame(lp):0};
 $('[data-w]',el).onclick=()=>{n++;hot=Array.from({length:6},()=>Math.random()*TAB|0);cancelAnimationFrame(raf);t0=performance.now();still()?draw(.5):raf=requestAnimationFrame(lp);Band.tone(440+60*(n%8),880,.2,'triangle');$('.say',el).textContent=`Word ${n}: only a few rows of the lookup table are read. The rest stay unused.`};
 size();addEventListener('refit',size);return()=>{cancelAnimationFrame(raf);removeEventListener('refit',size)}},

drift(el){
 const K=[['Biggest shift (PSI)',0,.6,.01,.1,v=>(+v).toFixed(2)],['Features badly shifted',0,12,1,2,v=>v],['AUC drop',0,.05,.001,.004,v=>(+v).toFixed(3)],['Windows in a row',1,4,1,1,v=>v]];
 el.innerHTML=`<div class="sea">${svg('0 0 760 330',`<rect x="0" y="0" width="760" height="330" fill="#1B2A9A" stroke="none"/>${C(640,70,40,GOLD)}<path class="w1" fill="${GREEN}"/><g class="boat"><g transform="scale(1.2) translate(0 -46)">${P('M-4 -72V20L-58 12C-46 -20 -30 -50 -4 -72Z',PINK)+P('M6 -60V18L48 12C40 -14 26 -40 6 -60Z',CREAM)+P('M-70 22H66C58 50 38 58 0 58C-40 58 -62 50 -70 22Z',RED)+eye(36,36,.6)}</g></g><path class="w2" fill="${BLUE}"/>`)}<b class="flag"></b></div><div class="knobs">${K.map((k,i)=>`<label class="rng">${k[0]} <output></output><input type="range" min="${k[1]}" max="${k[2]}" step="${k[3]}" value="${k[4]}"></label>`).join('')}</div><p class="say" role="status"></p>`;
 const f=$$('input',el),o=$$('output',el);let a=8,ta=8,raf;
 const upd=()=>{const v=f.map(x=>+x.value);f.forEach((x,i)=>o[i].textContent=K[i][5](x.value));const c=[v[0]>.25,v[1]>=5,v[2]>=.01,v[3]>=2],ok=c.every(Boolean);ta=6+v[0]*95;$('.flag',el).textContent=ok?'Retrain':'No retrain';$('.flag',el).classList.toggle('go',ok);$('.say',el).textContent=ok?'The drift is large, widespread, repeated and lowers performance, so the model is retrained.':'No retrain: '+['the shift is mild','only a few features moved','performance is fine','it has only happened once'].filter((_,i)=>!c[i]).slice(0,2).join(', and ')+'.';if(still()){a=ta;draw(800)}};
 const wv=(ph,y,m,t)=>{let d='M-10 340';for(let x=-10;x<=770;x+=18)d+=`L${x} ${(y+Math.sin(x*.016+t+ph)*a*m).toFixed(1)}`;return d+'L770 340Z'};
 const draw=n=>{const t=n/700;a+=(ta-a)*.06;$('.w1',el).setAttribute('d',wv(1.4,216,.8,t*.8));$('.w2',el).setAttribute('d',wv(0,262,1,t));const y=250+Math.sin(300*.016+t)*a,sl=Math.cos(300*.016+t)*a*.016*50;$('.boat',el).setAttribute('transform',`translate(300 ${y}) rotate(${sl})`)};
 const lp=n=>{draw(n);raf=requestAnimationFrame(lp)};f.forEach(x=>x.oninput=upd);upd();if(!still())raf=requestAnimationFrame(lp);return()=>cancelAnimationFrame(raf)},

allnight(el){
 el.innerHTML=`<div class="belt">${svg('0 0 760 400',`<clipPath id="bw"><rect width="760" height="400" rx="16"/></clipPath><g clip-path="url(#bw)"><rect class="day" width="760" height="400" fill="#7FD6F7" ${N}/><g class="orb">${C(380,-190,40,GOLD)}${`<g transform="translate(380 570)">${C(0,0,36,CREAM)}${C(-10,-8,7,'#E5CF9D',N)}${C(12,10,9,'#E5CF9D',N)}</g>`}</g>${P('M0 260C160 190 300 230 420 215C560 190 680 220 760 200V400H0Z','#0B5E53',N)}</g>`
  +R(18,130,150,170,ORANGE,8)+P('M8 130L93 70L178 130Z',GOLD)+R(36,150,30,54,CREAM)+R(78,150,30,54,CREAM)+R(120,150,30,54,CREAM)+R(66,226,54,74,PINK)+T(93,122,'web',26,INK,N)
  +R(300,96,160,204,PINK,14)+C(380,166,44,GOLD)+eye(380,166,1.7,GREEN)+dia(300,110,160,8,7,GOLD,CREAM)+R(330,230,100,46,'#1D0729',8)+T(380,262,'clean',28,GOLD,N)
  +R(598,120,140,180,GREEN,8)+[0,1,2].map(i=>R(612,136+i*52,112,40,CREAM,4)+[0,1,2,3,4,5].map(j=>R(619+j*17,143+i*52,11,28,[RED,BLUE,GOLD,PINK][(i+j)%4],1,'stroke-width="2"')).join('')).join('')
  +`<g class="parcels">${[0,1,2,3,4,5,6].map(i=>`<g class="pc" data-i="${i}">${R(-19,-46,38,46,CREAM,4)}<g class="msy">${P('M-10 -36L2 -30M-8 -24L10 -28M-12 -14L4 -10')}</g><g class="tdy">${R(-12,-39,24,8,GREEN,1,N)}${R(-12,-28,24,8,PINK,1,N)}${R(-12,-17,24,8,GOLD,1,N)}</g></g>`).join('')}</g>`+R(-10,300,780,26,'#1D0729')+P('M0 313H760','none',`class="flow" stroke="${GOLD}" stroke-width="7" stroke-dasharray="14 22"`)+[60,190,320,450,580,710].map(x=>C(x,338,14,GOLD)).join(''))}</div>
 <div class="knobs one"><label class="rng">Time of day <output></output><input type="range" min="0" max="1439" step="10" value="540"></label></div><p class="say" role="status"></p>`;
 const f=$('input',el),pc=$$('.pc',el);let raf=0,last=performance.now(),off=0;
 const up=()=>{const m=+f.value,h=m/60|0,a=(m/1440)*360+180,l=Math.max(0,Math.min(1,.5-Math.cos(m/1440*Math.PI*2)*1.1));$('output',el).textContent=String(h).padStart(2,'0')+':'+String(m%60).padStart(2,'0');$('.day',el).style.fill=`color-mix(in srgb,#7FD6F7 ${l*100}%,#1B0F4A)`;$('.orb',el).setAttribute('transform',`rotate(${a} 380 190) translate(0 ${170})`.replace(/ translate.*/,'')+' translate(0 230)');$('.say',el).textContent='University web pages are scraped, cleaned and normalised into course records.'};
 const draw=()=>pc.forEach((p,i)=>{const x=(off+i*112)%784-12;p.setAttribute('transform',`translate(${x} 300)`);p.classList.toggle('ok',x>380);p.style.visibility=x<150||x>322&&x<440||x>610?'hidden':'visible'});
 const lp=t=>{off+=(t-last)*.09;last=t;draw();raf=requestAnimationFrame(lp)};f.oninput=up;up();draw();if(!still())raf=requestAnimationFrame(lp);return()=>cancelAnimationFrame(raf)},

hybrid(el){
 const D=[['Binary search trees',[.9,.1,.1]],['Sorting with quicksort',[.8,.2,0]],['How the heart pumps blood',[0,.05,1]],['Finding shortest paths',[.6,.7,0]],['Newton and falling bodies',[.05,1,.15]]],Q=[['quicksort',[.8,.2,0]],['what keeps us alive',[0,.1,1]],['fastest way through a maze',[.55,.75,0]]];
 el.innerHTML=`<div class="ctl">${Q.map((q,i)=>`<button class="b" data-q="${i}" aria-pressed="false">${q[0]}</button>`).join('')}</div><div class="duo"><section><h3>Vector search</h3><ol></ol></section><section><h3>Keyword search</h3><ol></ol></section><section class="best"><h3>Combined result</h3><ol></ol></section></div><p class="say" role="status"></p>`;
 const cos=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)/Math.hypot(...a)/Math.hypot(...b),ol=$$('ol',el);
 const ask=i=>{$$('[data-q]',el).forEach((b,j)=>b.setAttribute('aria-pressed',i===j));const q=Q[i],A=D.map((d,k)=>[k,cos(q[1],d[1])]).sort((a,b)=>b[1]-a[1]),B=D.map((d,k)=>[k,q[0].split(' ').filter(w=>w.length>3&&d[0].toLowerCase().includes(w)).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
  const M=D.map((_,k)=>{const a=A.findIndex(x=>x[0]===k),b=B.findIndex(x=>x[0]===k);return[k,1/(a+2)+(b<0?0:1/(b+2))]}).sort((a,b)=>b[1]-a[1]);
  [A.slice(0,3),B,M.slice(0,1)].forEach((l,c)=>{ol[c].innerHTML=l.length?l.map((x,n)=>`<li style="--n:${n}"><i style="--w:${c===0?x[1]:1}"></i><span>${D[x[0]][0]}</span></li>`).join(''):'<li class="none"><span>No matching words</span></li>'});$('.say',el).textContent=B.length?'Keyword and vector search both find it. Their rankings are merged.':'No keyword match. Vector search finds it by meaning.';Band.tone(440,660,.2)};
 $$('[data-q]',el).forEach((b,i)=>b.onclick=()=>ask(i));ask(0)},

more(el){
 el.innerHTML=`<ul class="more">${EXTRAS.map(x=>`<li><a href="${GH+x.repo}" target="_blank" rel="noopener"><span class="medal" aria-hidden="true">${emblem(x.em,THEMES[x.theme])}</span><span><b>${x.name.replace(/([a-z])(?=[A-Z])/g,'$1<wbr>')}</b><span>${x.hook}</span><i>GitHub</i></span></a></li>`).join('')}</ul>`},

trophies(el){
 const cup=f=>P('M-34 -50C-74 -52 -66 4 -22 8M34 -50C74 -52 66 4 22 8','none','stroke-width="10"')+P('M-36 -62H36C36 0 24 20 0 22C-24 20 -36 0 -36 -62Z',f)+P('M-8 22H8L12 48H-12Z',f)+R(-34,48,68,18,RED,3)+star(0,-26,17,CREAM),F={gold:GOLD,sky:SKY,orange:ORANGE};
 el.innerHTML=`<div class="cups">${AWARDS.map(a=>`<div class="cup"><button aria-label="Play a sound for ${a.name}">${svg('-80 -80 160 150',a.cup?cup(F[a.cup]):`<g transform="translate(0 -4) scale(.76)">${EMBLEM[a.em]()}</g>`)}</button><h3>${a.name}</h3><p>${a.what}</p>${a.when?`<small>${a.when}</small>`:''}${a.go?`<a href="#${a.go}">Open its truck</a>`:a.repo?`<a href="${GH+a.repo}" target="_blank" rel="noopener">GitHub</a>`:''}</div>`).join('')}</div>`;
 $$('.cup button',el).forEach((b,i)=>b.onclick=()=>{Band.tone(520+i*130,1040+i*130,.9,'triangle');if(!still())b.animate([{transform:'none'},{transform:'translateY(-22px) rotate(-9deg)'},{transform:'rotate(7deg)'},{transform:'none'}],{duration:620,easing:'ease-out'})});
 $$('a[href^="#"]',el).forEach(a=>a.onclick=e=>{e.preventDefault();nextTruck(CONVOY.findIndex(c=>'#'+c.id===a.getAttribute('href')))})}
};
