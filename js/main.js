'use strict';
/* ===== 選單、切換階段、主迴圈 ===== */
function enter(S){clearInput();G.S=S;G.paused=false;G.mode=S.stage==='pro'?Pro:S.stage==='cell'?Cell:Ani;G.mode.start();hudT=0;$('#menu').classList.add('hide');$('#hud').classList.remove('hide');document.body.dataset.stage=S.stage;
 if(S.stage!=='pro')S.hp=clamp(S.hp,1,calc(S.d).hpMax);else{$('#goal').textContent='🎯 找到橘色、會呼吸的細胞,貼住牠把牠吞進來';$('#bEvo').classList.add('hide');}}
function toMenu(){save();G.S=null;G.mode=null;G.slot=-1;$('#hud').classList.add('hide');$('#menu').classList.remove('hide');menu();}
function menu(){const b=$('#slots');b.innerHTML='';DB.slots.forEach((s,i)=>{const e=document.createElement('div');e.className='slot'+(s?'':' empty');
  if(!s){e.innerHTML=`<div class="plus">＋</div><div class="nm">空位 ${i+1}</div><div class="sub">開始新的生命</div>`;e.onclick=()=>newGame(i);}
  else{const q=document.createElement('canvas');q.width=360;q.height=230;const c=q.getContext('2d');if(s.d){const st=calc(s.d),an={...newAnim(),t:1.1};if(st.legs)an.ground=standG(s.d);const g=geom(s.d),bb=bounds(g),lo=st.legs?an.ground:bb.b,k=Math.min(290/(bb.r-bb.l+60*s.d.size),180/(lo-bb.t+46*s.d.size));const w=st.fly?.62:1;c.translate(180,(st.fly?140:118)-(lo+bb.t)/2*k*w);c.scale(k*w,k*w);drawAny(c,s.d,an,0);}else{c.translate(180,115);c.scale(1.6,1.6);drawCellBody(c,{stage:'cell',size:.8,len:.75,wid:1,r:[17,23,27,28,27,24,19],b:[0,0,0,0,0,0,0],c1:'#6a4aa5',c2:'#b79be8',c3:'#3e2a75',c4:'#e8a0d8',pat:'none',parts:[PT('c_cilia',0,0),PT('e_round',.84,.5,.85)]},newAnim(),0);}
   e.append(q);const st=s.d&&calc(s.d),m=Math.floor(s.time/60);const t=document.createElement('div');t.innerHTML=`<div class="nm">${esc(s.name)}</div><div class="sub">${s.d?kindName(st,s.d)+'・'+massTxt(st.mass,s.d):'怕氧氣的細胞'}${m?`・${m} 分鐘`:''}</div>`;e.append(t);
   const x=document.createElement('button');x.className='del';x.textContent='🗑️';x.setAttribute('aria-label','刪除');x.onclick=v=>{v.stopPropagation();dialog('要刪掉「'+s.name+'」嗎?','<p>刪掉之後就找不回來了。</p>',[['不要刪',null,'go'],['刪掉',()=>{DB.slots[i]=null;saveDB();menu();},'bad']]);};e.append(x);e.onclick=()=>{SFX.pop();G.slot=i;enter(s);};}
  b.append(e);});}
function newGame(i){const w=document.createElement('div');w.innerHTML='<p>幫你的物種取個名字:</p>';const n=document.createElement('input');n.className='name';n.maxLength=12;n.value='物種 '+(i+1);w.append(n);const p=document.createElement('div');p.innerHTML='<p>很久很久以前,地球上幾乎沒有氧氣。你是一個<b>厭氧細胞</b>,<b>碰到氧氣就會死</b>。</p><ul><li>淡藍色有泡泡的地方就是<b>氧氣</b>,不要碰到</li><li>找到<b>橘色、會呼吸的細胞</b>。牠會把身邊的氧氣吸光,跟在牠旁邊就安全</li><li>貼住牠 1 秒把牠吞進來,真正的演化才會開始</li></ul><p class="hint">手指在畫面左邊滑動 = 移動。按住 💨 = 衝刺</p>';w.append(p);
 dialog('新的生命',w,[['取消',null],['開始',()=>{G.slot=i;const S=newSlot();S.name=n.value.trim()||'物種 '+(i+1);DB.slots[i]=S;enter(S);save();},'go']]);}
/* 細胞 → 動物 */
function evolve(){const S=G.S;dialog('要演化成動物嗎?','<p>你的細胞會變成很多很多細胞,長成一隻<b>水裡的動物</b>!</p><p>⚠️ 變成動物之後,就<b>不能再變回細胞</b>了。</p>',[['再等一下',null],['演化!',()=>{const st=calc(S.d),left=Math.max(0,S.pool-st.cost),d=starterFish(S.d,st.plant&&st.meat?'both':st.meat?'meat':'plant');S.cellD=S.d;S.d=d;S.stage='animal';S.pool=calc(d).cost+CONFIG.startDna+Math.round(left*.5);S.grown=0;S.ms={};S.n={};S.x=S.y=null;S.day0=S.time;S.food=85;S.water=S.sta=S.air=100;S.hp=calc(d).hpMax;SFX.win();enter(S);save();Ed.open(()=>{S.hp=calc(S.d).hpMax;enter(S);dialog('歡迎來到大海!','<ul><li>靠近食物按 <b>🍽️ 吃</b>,得到 DNA</li><li>按 <b>⚔️ 咬</b> 可以打獵或保護自己</li><li>點 <b>🧬</b> 隨時可以改造身體</li><li>想上岸,要先裝上<b>肺</b>和<b>腿</b>,然後一直往<b>右邊</b>游</li><li>只有肺、沒有鰓的動物,在水裡要<b>浮上來換氣</b>,不然會淹死</li></ul>',[['出發!',null,'go']]);},true);},'go']]);}
$('#bEdit').onclick=()=>{const S=G.S;if(!S||!S.d||G.mode.dead>0||G.paused)return;SFX.pop();G.mode.store();Ed.open(()=>G.mode.refit());};
$('#bEvo').onclick=()=>{if(!G.paused)evolve();};
$('#bHome').onclick=()=>{if(G.paused)return;SFX.off();toMenu();};
const snd=()=>{$('#bSnd').textContent=$('#mSnd').textContent=DB.mute?'🔇':'🔊';if(master)master.gain.value=DB.mute?0:.5;};for(const i of['#bSnd','#mSnd'])$(i).onclick=()=>{DB.mute=!DB.mute;snd();saveDB();};snd();
$('#mBak').onclick=()=>{const w=document.createElement('div');w.innerHTML='<p>把下面的文字複製到備忘錄就是備份。要還原時,把備份貼進來再按「還原」。</p>';const t=document.createElement('textarea');t.value=JSON.stringify(DB.slots);w.append(t);dialog('備份存檔',w,[['關閉',null],['複製',()=>{const v=t.value;(navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).then(()=>toast('已複製'),()=>toast('沒辦法自動複製,請長按文字全選'));}],['還原',()=>{try{const a=JSON.parse(t.value);if(!Array.isArray(a)||!a.every(okSlot))throw 0;dialog('要用備份蓋掉現在的存檔嗎?','<p>現在的 10 格會全部換成備份裡的內容。</p>',[['不要',null],['蓋掉',()=>{DB.slots=Array.from({length:10},(_,i)=>a[i]||null);saveDB();menu();toast('還原好了');},'bad']]);}catch(e){toast('這段文字不是正確的備份');}},'go']]);};
/* 檢查備份內容,避免壞資料讓遊戲當掉 */
const HEX=/^#[0-9a-f]{6}$/i,num=v=>typeof v==='number'&&isFinite(v);
function okSlot(s){if(s===null)return true;if(typeof s!=='object'||!['pro','cell','animal'].includes(s.stage)||typeof s.name!=='string'||!['pool','grown','food','water','sta','hp','air','time'].every(k=>num(s[k]))||!Array.isArray(s.fos)||typeof s.ms!=='object'||typeof s.n!=='object')return false;if(s.stage==='pro')return true;const d=s.d;return!!d&&d.stage===s.stage&&['size','len','wid'].every(k=>num(d[k]))&&[d.r,d.b].every(a=>Array.isArray(a)&&a.length===7&&a.every(num))&&['c1','c2','c3','c4'].every(k=>HEX.test(d[k]))&&Array.isArray(d.parts)&&d.parts.every(p=>p&&Object.hasOwn(PARTS,p.id)&&num(p.t)&&num(p.v)&&num(p.s)&&(p.col==null||HEX.test(p.col)));}

/* 選單背景 */
const mz={es:null};
function menuBg(c,dt){if(!mz.es)mz.es=SP.filter(s=>s.hab==='sea').slice(0,8).map((s,i)=>({d:s.d,an:newAnim(),x:Math.random()*1400,y:hash(i+4),v:(i%2?1:-1)*rand(16,46)}));const g=c.createLinearGradient(0,0,0,VH);g.addColorStop(0,'#2ca3c4');g.addColorStop(.5,'#145e9c');g.addColorStop(1,'#071c42');c.fillStyle=g;c.fillRect(0,0,VW,VH);
 for(let i=0;i<7;i++){const x=i*VW/5-60+Math.sin(G.time*.25+i)*40;c.fillStyle=`rgba(225,255,250,${.05+.03*Math.sin(G.time*.7+i*2)})`;c.beginPath();c.moveTo(x,0);c.lineTo(x+80,0);c.lineTo(x-140,VH);c.lineTo(x-380,VH);c.fill();}
 for(const e of mz.es){stepAnim(e.an,dt);e.an.wave=3;e.x+=e.v*dt;const w=VW+500;const x=((e.x%w)+w)%w-250;c.save();c.globalAlpha=.55;c.translate(x,VH*(.12+e.y*.8)+Math.sin(G.time*.5+e.y*9)*12);c.scale(e.v<0?-.8:.8,.8);drawAnimal(c,e.d,e.an,0);c.restore();}
 for(let i=0;i<24;i++){const y=VH-((hash(i)*1200+G.time*(18+hash(i+3)*30))%(VH+60))+30;E(c,hash(i+9)*VW+Math.sin(G.time+i)*8,y,2+hash(i+2)*7,2+hash(i+2)*7,'rgba(255,255,255,.08)','rgba(255,255,255,.3)',1);}}

let last=0;
function frame(t){requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000||0);last=t;tick(dt);}
function tick(dt){G.time+=dt;C.setTransform(DPR,0,0,DPR,0,0);
 if(Ed.on){Ed.draw(dt);return;}
 if(!G.mode){menuBg(C,dt);return;}
 if(!G.paused)G.mode.update(dt);IN.hit={};if(!G.mode)return;
 C.save();if(G.shake>0){G.shake-=dt;C.translate(rand(-7,7)*G.shake*4,rand(-7,7)*G.shake*4);}G.mode.draw(C);C.restore();drawStick(C);}
menu();requestAnimationFrame(frame);
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
