'use strict';
/* ===== 可以自己調的數字 ===== */
const CONFIG={
 foodTime:230,     /* 吃飽後幾秒會餓光 */
 waterTime:210,    /* 喝飽後幾秒會渴光 */
 dayLen:360,       /* 一天幾秒 */
 cellGoal:160,     /* 細胞長大到多少可以演化成動物 */
 aerobes:2,        /* 開頭地圖上有幾隻會呼吸的細胞 */
 aerobeMin:1100,   /* 牠們離玩家至少多遠(越大越難找) */
 aerobeSpeed:20,   /* 牠們漂多快 */
 proSpeed:90,      /* 開頭的厭氧細胞游多快 */
 hintAfter:80,     /* 找幾秒後開始給微弱提示 */
 startDna:40,      /* 剛變成動物時多送的 DNA */
};
const $=s=>document.querySelector(s);
const cv=$('#cv'),C=cv.getContext('2d');let VW=0,VH=0,DPR=1;
function resize(){DPR=Math.min(2,window.devicePixelRatio||1);VW=innerWidth;VH=innerHeight;cv.width=VW*DPR|0;cv.height=VH*DPR|0;}
addEventListener('resize',resize);resize();

/* ===== 存檔:10 格 ===== */
const KEY='evogame_v1';
/* 舊存檔的細胞拿掉眼睛(DNA 會自動退回來) */
function fixSlot(s){if(s&&s.stage==='cell'&&s.d&&Array.isArray(s.d.parts))s.d.parts=s.d.parts.filter(p=>p&&p.id!=='e_round'&&p.id!=='e_stalk');return s;}
const DB=(()=>{try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&Array.isArray(d.slots)){d.slots.length=10;return{slots:Array.from(d.slots,x=>fixSlot(x||null)),mute:!!d.mute};}}catch(e){}return{slots:Array(10).fill(null),mute:false};})();
let saveOK=true;
function saveDB(){try{localStorage.setItem(KEY,JSON.stringify(DB));saveOK=true;}catch(e){if(saveOK)toast('⚠️ 這個瀏覽器沒辦法存檔(可能開了私密瀏覽)');saveOK=false;}}
const G={mode:null,slot:-1,S:null,paused:false,shake:0,time:0};
function newSlot(){return{v:1,name:'',stage:'pro',d:null,pool:0,grown:0,food:80,water:100,sta:100,hp:1,air:100,x:null,y:null,ms:{},fos:[],time:0,deaths:0,n:{}};}
function save(){if(!G.S)return;if(G.mode&&G.mode.store)G.mode.store();if(Ed.on)Ed.draft();DB.slots[G.slot]=G.S;saveDB();saveTag();}
/* 自動儲存:每 3 秒一次,離開畫面時也會存 */
function saveTag(){const e=$('#sav');e.textContent=saveOK?'💾 已自動儲存':'⚠️ 沒辦法儲存';e.classList.toggle('bad',!saveOK);}
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{});}catch(e){}
addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden){save();clearInput();}});
setInterval(()=>{if(G.S&&(!G.paused||Ed.on))save();},3000);

/* ===== 聲音 ===== */
let AC=null,master=null;
function audioOn(){if(!AC){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;AC=new A();master=AC.createGain();master.gain.value=DB.mute?0:.5;master.connect(AC.destination);}if(AC.state!=='running')AC.resume();}
addEventListener('pointerdown',audioOn,true);addEventListener('keydown',audioOn,true);
function tone(f,f2,t,type,v,delay){if(!AC||DB.mute)return;const n=AC.currentTime+(delay||0),o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),n+t);g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(v||.2,n+.012);g.gain.exponentialRampToValueAtTime(.0008,n+t);o.connect(g);g.connect(master);o.start(n);o.stop(n+t+.03);}
function noise(t,fr,v){if(!AC||DB.mute)return;const n=AC.currentTime,b=AC.createBuffer(1,AC.sampleRate*t|0,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length);const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=fr;g.gain.value=v;s.connect(f);f.connect(g);g.connect(master);s.start(n);}
const SFX={eat(){tone(320,620,.11,'sine',.25);tone(520,880,.09,'sine',.14,.06);},drink(){tone(500,300,.12,'sine',.2);tone(420,260,.12,'sine',.18,.1);},bite(){noise(.1,1800,.35);tone(180,90,.1,'square',.08);},hurt(){tone(240,90,.22,'sawtooth',.14);},die(){tone(300,60,.8,'triangle',.3);},dna(){[660,880,1180].forEach((f,i)=>tone(f,f,.16,'sine',.16,i*.07));},win(){[523,659,784,1047].forEach((f,i)=>tone(f,f*1.005,.4,'triangle',.18,i*.12));},pop(){tone(440,700,.07,'sine',.16);},off(){tone(500,260,.09,'sine',.14);},splash(){noise(.35,900,.3);},jump(){tone(220,440,.13,'sine',.14);},zap(){tone(1200,200,.2,'sawtooth',.12);noise(.15,5000,.2);}};
/* 輕輕的背景音樂:五聲音階 */
setInterval(()=>{if(!AC||DB.mute||AC.state!=='running'||document.hidden)return;const s=G.mode&&G.mode.id==='pro'?[110,131,147,165,196]:[220,247,294,330,392,440];const f=pick(s);tone(f,f,3.6,'sine',.05);tone(f*1.5,f*1.5,3,'sine',.022,.5);if(Math.random()<.4)tone(f*2,f*2,2.4,'triangle',.02,1);},1900);

/* ===== 輸入:左半邊任意處是搖桿 ===== */
const IN={id:null,bx:0,by:0,x:0,y:0,mag:0,keys:{},hold:{},hit:{}};
function clearInput(){IN.id=null;joyShow(false);IN.x=IN.y=IN.mag=0;IN.keys={};IN.hold={};IN.hit={};document.querySelectorAll('.act.on').forEach(b=>b.classList.remove('on'));}
/* 搖桿跟「荒野求生」一樣:底座出現在手指按下的地方,之後固定不動;沒按時左下角有虛線圈提示 */
const JR=60,JTOP=120,JW=.52;
function joyShow(on){$('#joyBase').style.display=$('#joyKnob').style.display=on?'block':'none';$('#joyHint').style.display=on?'none':'flex';}
function joyPos(e){let dx=e.clientX-IN.bx,dy=e.clientY-IN.by;const m=Math.hypot(dx,dy);if(m>JR){dx*=JR/m;dy*=JR/m;}IN.x=dx/JR;IN.y=dy/JR;const b=$('#joyBase').style,k=$('#joyKnob').style;b.left=IN.bx+'px';b.top=IN.by+'px';k.left=IN.bx+dx+'px';k.top=IN.by+dy+'px';}
cv.addEventListener('pointerdown',e=>{if(!G.mode||G.paused||IN.id!==null||e.clientX>VW*JW||e.clientY<JTOP)return;e.preventDefault();IN.id=e.pointerId;IN.bx=clamp(e.clientX,75,VW*JW-75);IN.by=clamp(e.clientY,JTOP+75,VH-75);try{cv.setPointerCapture(e.pointerId);}catch(_){}joyShow(true);joyPos(e);});
cv.addEventListener('pointermove',e=>{if(e.pointerId===IN.id)joyPos(e);});
const jEnd=e=>{if(e.pointerId===IN.id){IN.id=null;IN.x=IN.y=0;joyShow(false);}};cv.addEventListener('pointerup',jEnd);cv.addEventListener('pointercancel',jEnd);cv.addEventListener('lostpointercapture',jEnd);
document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('dblclick',e=>e.preventDefault());document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('touchmove',e=>{if(!e.target.closest('.scroll,textarea,input'))e.preventDefault();},{passive:false});
const KM={j:'atk',k:'eat',' ':'jump',shift:'dash',e:'eat'};
addEventListener('keydown',e=>{if(/INPUT|TEXTAREA/.test(e.target.tagName))return;const k=e.key.toLowerCase();if(k===' '||k.startsWith('arrow'))e.preventDefault();if(!IN.keys[k]&&KM[k]){IN.hit[KM[k]]=1;IN.hold[KM[k]]=1;}IN.keys[k]=1;});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();IN.keys[k]=0;if(KM[k])IN.hold[KM[k]]=0;});
document.querySelectorAll('.act').forEach(b=>{const n=b.dataset.b;b.addEventListener('pointerdown',e=>{e.preventDefault();IN.hold[n]=1;IN.hit[n]=1;b.classList.add('on');try{b.setPointerCapture(e.pointerId);}catch(_){}});const u=()=>{IN.hold[n]=0;b.classList.remove('on');};b.addEventListener('pointerup',u);b.addEventListener('pointercancel',u);b.addEventListener('lostpointercapture',u);});
function axis(){let x=IN.x,y=IN.y;const K=IN.keys;const kx=(K.d||K.arrowright?1:0)-(K.a||K.arrowleft?1:0),ky=(K.s||K.arrowdown?1:0)-(K.w||K.arrowup?1:0);if(kx||ky){const m=Math.hypot(kx,ky);x=kx/m;y=ky/m;}return{x,y,m:Math.min(1,Math.hypot(x,y))};}
function took(b){const h=IN.hit[b];IN.hit[b]=0;return h;}

/* ===== 小特效 ===== */
let FX=[];
function burst(x,y,n,col,sp,o){for(let i=0;i<n&&FX.length<260;i++){const a=rand(0,TAU),v=rand(.3,1)*(sp||90);FX.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,l:rand(.4,.9),r:rand(2,5),col,...o});}}
function floater(x,y,txt,col){FX.push({x,y,vx:0,vy:-42,t:0,l:1.3,txt,col:col||'#fff'});}
function stepFX(dt){for(const f of FX){f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;if(!f.txt){f.vx*=1-2*dt;f.vy*=1-2*dt;f.vy+=(f.g||0)*dt;}}FX=FX.filter(f=>f.t<f.l);}
function drawFX(c,z){for(const f of FX){const a=1-f.t/f.l;c.globalAlpha=Math.min(1,a*1.6);if(f.txt){c.font=`800 ${17/z}px "PingFang TC","Microsoft JhengHei",sans-serif`;c.textAlign='center';c.lineWidth=4/z;c.strokeStyle='rgba(8,20,36,.8)';c.lineJoin='round';c.strokeText(f.txt,f.x,f.y);c.fillStyle=f.col;c.fillText(f.txt,f.x,f.y);}else if(f.ring)E(c,f.x,f.y,f.r*(1+f.t*3),f.r*(1+f.t*3),null,f.col,2);else E(c,f.x,f.y,f.r*a+.5,f.r*a+.5,f.col);}c.globalAlpha=1;}
function label(c,x,y,t,z,col){c.font=`700 ${13/z}px "PingFang TC","Microsoft JhengHei",sans-serif`;c.textAlign='center';c.lineJoin='round';c.lineWidth=3.5/z;c.strokeStyle='rgba(8,20,36,.75)';c.strokeText(t,x,y);c.fillStyle=col||'#fff';c.fillText(t,x,y);}
function hpBar(c,x,y,w,k,z){const h=5/z;c.fillStyle='rgba(8,20,36,.7)';c.fillRect(x-w/2-1/z,y-1/z,w+2/z,h+2/z);c.fillStyle=k>.5?'#63e08a':k>.25?'#ffc94d':'#ff6464';c.fillRect(x-w/2,y,w*clamp(k,0,1),h);}

/* ===== 黑暗與視野 ===== */
const dk=document.createElement('canvas'),dkc=dk.getContext('2d');
function darkness(c,a,holes,col){if(a<.02)return;const w=Math.max(1,VW/6|0),h=Math.max(1,VH/6|0);if(dk.width!==w||dk.height!==h){dk.width=w;dk.height=h;}
 dkc.globalCompositeOperation='source-over';dkc.clearRect(0,0,w,h);dkc.fillStyle=rgba(col||'#020612',a);dkc.fillRect(0,0,w,h);dkc.globalCompositeOperation='destination-out';
 for(const o of holes){const x=o.x/6,y=o.y/6,r=o.r/6,g=dkc.createRadialGradient(x,y,r*.15,x,y,r);g.addColorStop(0,`rgba(0,0,0,${o.a||1})`);g.addColorStop(.5,`rgba(0,0,0,${(o.a||1)*.75})`);g.addColorStop(1,'rgba(0,0,0,0)');dkc.fillStyle=g;dkc.fillRect(x-r,y-r,r*2,r*2);}
 c.imageSmoothingEnabled=true;c.drawImage(dk,0,0,VW,VH);}

/* ===== 介面 ===== */
let toastT=0;function toast(m,t){const e=$('#toast');e.textContent=m;e.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('show'),t||3200);}
const _once={};function toastEvery(k,m,s){const n=performance.now();if(_once[k]&&n-_once[k]<s*1000)return;_once[k]=n;toast(m);}
function dialog(title,body,btns){const d=$('#dlg');G.paused=true;clearInput();d.querySelector('h2').textContent=title;const b=d.querySelector('.body');if(typeof body==='string')b.innerHTML=body;else{b.innerHTML='';b.append(body);}const f=d.querySelector('.foot');f.innerHTML='';for(const[t,fn,cls]of btns){const x=document.createElement('button');x.className='btn '+(cls||'');x.textContent=t;x.onclick=()=>{SFX.pop();d.classList.add('hide');G.paused=false;fn&&fn();};f.append(x);}d.classList.remove('hide');}
const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
function setBar(id,v){const e=$('#b_'+id);v=clamp(v,0,100);e.firstElementChild.style.transform=`scaleX(${v/100})`;e.parentElement.classList.toggle('low',v<25);}

/* ===== 目標 ===== */
const GOALS={
 cell:[['eat10','吃 10 份食物,累積 DNA',10],['part','點右上角 🧬,幫自己裝一個新零件',10],['kill','打敗一個別的細胞',15],['grow','繼續吃,長大到 100% 就能演化成動物',0]],
 animal:[['eat8','吃 8 份食物(食物在旁邊時按「吃」)',15],['fossil','找到一塊發光的 DNA 化石',15],['kill','打敗一隻別的動物',15],['lung','打開 🧬 裝上「肺」和「腿」,準備上岸',20],['land','往右游到沙灘,爬上陸地',30],['drink','走到湖邊喝淡水',20],['snow','爬上最右邊的雪山',40],['deep','潛到最左邊的深海底',40],['back','退化回水裡:拿掉腿,裝上鰭回到大海',40],['fly','裝上翅膀飛上天空(身體要夠輕)',40]]};
function goal(){const S=G.S,l=S&&GOALS[S.stage];return l&&l.find(g=>!S.ms[g[0]]);}
function done(k){const S=G.S;if(!S||S.ms[k])return;const g=GOALS[S.stage]&&GOALS[S.stage].find(x=>x[0]===k);if(!g)return;S.ms[k]=1;if(g[2]){S.pool+=g[2];S.grown+=g[2];}SFX.win();toast(`🎯 達成:${g[1]}${g[2]?`　+${g[2]} DNA`:''}`,4200);}
function count(k,n,id){const S=G.S;S.n[k]=(S.n[k]||0)+1;if(S.n[k]>=n)done(id);}
function gain(n,x,y){const S=G.S;S.pool+=n;S.grown+=n;if(x!=null)floater(x,y,`+${n} DNA`,'#8ff7d2');}
const sizeCap=S=>S.stage==='cell'?clamp(.9+S.grown*.008,.9,1.7):clamp(.9+Math.sqrt(S.grown)*.055,.9,3);

/* 食物、水、體力、血量。f={water:水會不會消耗, breath:能不能呼吸, dash:正在用力, air:憋氣秒數} 回傳死因 */
function tickNeeds(st,dt,f){const S=G.S;
 S.food=Math.max(0,S.food-dt*100/CONFIG.foodTime*(f.dash?1.5:1));
 if(f.water>0)S.water=Math.max(0,S.water-dt*100/CONFIG.waterTime*f.water);else S.water=Math.min(100,S.water+dt*12);
 if(f.dash)S.sta=Math.max(0,S.sta-dt*f.dash);else S.sta=Math.min(st.staMax,S.sta+dt*(S.food>0?16:5)*st.staMax/100);
 if(f.breath)S.air=Math.min(100,S.air+dt*70);else S.air=Math.max(0,S.air-dt*100/f.air);
 let dm=0,why='';const M=st.hpMax;if(S.food<=0){dm+=M*.02;why='餓死了';}if(S.water<=0){dm+=M*.025;why='渴死了';}if(S.air<=0){dm+=M*.14;why=f.drown||'缺氧死了';}
 if(dm)S.hp-=dm*dt;else if(S.food>25&&S.water>25)S.hp=Math.min(M,S.hp+M*.018*dt);
 return S.hp<=0?why:null;}
let hudT=0;
function hud(dt,st){hudT-=dt;if(hudT>0)return;hudT=.12;const S=G.S;
 setBar('hp',S.hp/st.hpMax*100);$('#v_hp').textContent=Math.ceil(Math.max(0,S.hp))+'/'+st.hpMax;setBar('food',S.food);setBar('water',S.water);setBar('sta',S.sta/st.staMax*100);$('#v_sta').textContent=Math.ceil(S.sta)+'/'+st.staMax;setBar('air',S.air);
 $('#r_air').classList.toggle('hide',S.air>=99.5);$('#aAtk').classList.toggle('hide',!st.canAtk);$('#dna').textContent=S.pool-calc(S.d).cost;$('#kg').textContent=massTxt(st.mass,S.d);
 const g=goal();$('#goal').innerHTML=g?`🎯 ${g[1]}${g[0]==='grow'?`　<b>${Math.min(100,S.grown/CONFIG.cellGoal*100|0)}%</b>`:''}`:'🌟 所有目標都完成了,自由探索吧!';
 $('#bEvo').classList.toggle('hide',!(S.stage==='cell'&&S.grown>=CONFIG.cellGoal));}
const massTxt=(m,d)=>d.stage==='cell'?m.toFixed(1)+' 奈克':m<10?m.toFixed(1)+' 公斤':Math.round(m)+' 公斤';
