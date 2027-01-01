/* The convoy band. Every truck you open adds one part to the same song. Silent until asked. */
const Band=(()=>{
 let ac,out,timer,step=0,next=0,on=false;const crew=new Set(),listeners=[];
 const SCALE=[0,3,5,7,10,12,15,17],BPM=108,S16=60/BPM/4;
 const hz=n=>110*2**(n/12);
 const euclid=(k,n,r)=>Array.from({length:n},(_,i)=>((i+r)*k)%n<k);
 const part=i=>{const v=i%8,k=[4,5,2,7,6,3,8,5][(i*3+(i>>3))%8];
  return {v,pat:v===0?euclid(4,16,0):v===1?euclid(2,16,4):euclid(k,16,(i*5)%16),notes:Array.from({length:4},(_,j)=>SCALE[(i*3+j*(1+i%3))%8])}};
 const parts=CONVOY.map((_,i)=>part(i));
 let noise;
 const env=(t,a,d,g,dst=out)=>{const n=ac.createGain();n.gain.setValueAtTime(.0001,t);n.gain.exponentialRampToValueAtTime(g,t+a);n.gain.exponentialRampToValueAtTime(.0001,t+a+d);n.connect(dst);return n};
 const osc=(type,f,t,d,g,f2)=>{const o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d*.7);o.connect(env(t,.005,d,g));o.start(t);o.stop(t+d+.05)};
 const hiss=(t,d,g,fr)=>{const s=ac.createBufferSource();s.buffer=noise;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=fr;f.Q.value=1.2;s.connect(f);f.connect(env(t,.002,d,g));s.start(t,Math.random());s.stop(t+d+.05)};
 const play=(p,s,t)=>{if(!p.pat[s%16])return;const n=p.notes[(s>>2)%4],bar=(s>>4)%4,sh=[0,0,-2,3][bar];
  [()=>osc('sine',150,t,.32,.5,48),()=>hiss(t,.13,.35,1700),()=>osc('triangle',hz(n-12+sh),t,.24,.3),()=>hiss(t,.04,.1,7600),
   ()=>osc('square',hz(n+12+sh),t,.12,.045),()=>{osc('sine',hz(n+24+sh),t,.5,.08);osc('sine',hz(n+24+sh)*2.76,t,.2,.03)},()=>osc('sawtooth',hz(n+sh),t,.16,.05),()=>osc('sine',330+20*n,t,.1,.13,170)][p.v]()};
 const tick=()=>{while(next<ac.currentTime+.12){crew.forEach(i=>play(parts[i],step,next));if(step%4===0){const d=Math.max(0,(next-ac.currentTime)*1000);setTimeout(()=>document.body.classList.toggle('beat'),d)}step=(step+1)%64;next+=S16}};
 const boot=()=>{if(ac)return;ac=new(window.AudioContext||window.webkitAudioContext)();const c=ac.createDynamicsCompressor();out=ac.createGain();out.gain.value=.55;out.connect(c);c.connect(ac.destination);noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1};
 const start=()=>{boot();ac.resume();next=ac.currentTime+.05;clearInterval(timer);timer=setInterval(tick,40)};
 const stop=()=>{clearInterval(timer);if(ac)ac.suspend()};
 document.addEventListener('visibilitychange',()=>{if(on)document.hidden?stop():start()});
 return {toggle(){on=!on;on?start():stop();document.body.classList.toggle('music',on);return on},
  join(i){crew.add(i);listeners.forEach(f=>f())},has:i=>crew.has(i),get size(){return crew.size},onjoin(f){listeners.push(f)},
  tone(a,b,d=.4,type='sine'){if(!on)return;osc(type,a,ac.currentTime,d,.16,b)},
  thud(){if(!on)return;osc('sine',120,ac.currentTime,.4,.7,36);hiss(ac.currentTime,.2,.5,500)},
  horn(){if(!on)return;const t=ac.currentTime;[[311,0],[392,0],[311,.2],[415,.38]].forEach(([f,w])=>osc('sawtooth',f,t+w,.17,.09))}};
})();
