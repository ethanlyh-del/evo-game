'use strict';
/* ===== 雜訊 ===== */
function h3(x,y,z){let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,2147483647-982451653)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296;}
function n3(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),a=smooth(x-X),b=smooth(y-Y),c=smooth(z-Z);const q=k=>lerp(lerp(h3(X,Y,k),h3(X+1,Y,k),a),lerp(h3(X,Y+1,k),h3(X+1,Y+1,k),a),b);return lerp(q(Z),q(Z+1),c);}
function turnTo(a,b,m){let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return a+clamp(d,-m,m);}

/* 顯微鏡下的背景 */
function microBg(c,cam,A,B,tint){
 const g=c.createRadialGradient(VW*.5,VH*.4,30,VW*.5,VH*.5,Math.max(VW,VH)*.75);g.addColorStop(0,A);g.addColorStop(1,B);c.fillStyle=g;c.fillRect(0,0,VW,VH);
 for(let L=0;L<2;L++){const k=.25+L*.3,S=420;const ox=cam.x*k,oy=cam.y*k;for(let i=Math.floor(ox/S)-1;i<=(ox+VW)/S+1;i++)for(let j=Math.floor(oy/S)-1;j<=(oy+VH)/S+1;j++){const s=i*31.7+j*71.3+L*500,x=(i+hash(s))*S-ox,y=(j+hash(s+1))*S-oy,r=30+hash(s+2)*80;E(c,x,y,r,r*(.6+hash(s+3)*.4),rgba(tint,.045+L*.03),rgba(tint,.07),2,hash(s+4)*3);E(c,x+r*.2,y-r*.1,r*.3,r*.3,rgba(tint,.06));}}
 for(let i=0;i<46;i++){const k=.5+hash(i)*.7,x=((hash(i+9)*2000-cam.x*k+G.time*6)%(VW+60)+VW+60)%(VW+60)-30,y=((hash(i+33)*2000-cam.y*k+Math.sin(G.time+i)*8)%(VH+60)+VH+60)%(VH+60)-30;E(c,x,y,1+k*1.6,1+k*1.6,rgba(tint,.28));}}

/* ========================================================
   序章:怕氧氣的厭氧細胞
   ======================================================== */
const Pro={id:'pro',W:3600,N:90,CS:40,con:null,row:0,
 start(){const S=G.S;this.con=new Float32Array(this.N*this.N);this.img=document.createElement('canvas');this.img.width=this.img.height=this.N;this.ic=this.img.getContext('2d');this.id8=this.ic.createImageData(this.N,this.N);
  this.seed=Math.random()*900|0;this.t=0;this.look=0;this.d=PRO_D;
  this.ae=[];this.safe=20;this.p={x:this.W/2,y:this.W/2};this.field(1);this.reset();this.field(1);
  toast('你是一個怕氧氣的細胞。淡藍色的氧氣泡泡一碰就死!去找橘色、會呼吸的細胞',6500);},
 reset(){this.p={x:this.W/2,y:this.W/2,vx:0,vy:0,a:0,sta:100};this.safe=20;this.an=newAnim();/* 重生點附近先清掉氧氣 */for(let j=0;j<this.N;j++)for(let i=0;i<this.N;i++)this.con[j*this.N+i]*=smooth((dist((i+.5)*40,(j+.5)*40,this.p.x,this.p.y)-300)/250);this.dead=0;this.got=0;this.ae=[];FX=[];
  for(let i=0;i<CONFIG.aerobes;i++){let x,y,k=0;do{x=rand(250,this.W-250);y=rand(250,this.W-250);}while((dist(x,y,this.p.x,this.p.y)<CONFIG.aerobeMin||this.ae.some(o=>dist(o.x,o.y,x,y)<1100))&&++k<400);this.ae.push({x,y,a:rand(0,TAU),vx:0,vy:0,t:0,hold:0,w:rand(0,9)});}
  this.oth=[];for(let i=0;i<26;i++){const o={a:rand(0,TAU),s:rand(.35,.9),k:i%3,an:newAnim(),dumb:i%4===0};this.oth.push(o);this.putOth(o,i<4);}
  this.cam={x:this.p.x-VW/2,y:this.p.y-VH/2};},
 /* 放在沒有氧氣、玩家看不到的地方(near:開場時放在附近) */
 putOth(o,near){for(let k=0;k<60;k++){o.x=near?this.p.x+rand(-420,420):rand(100,this.W-100);o.y=near?this.p.y+rand(-300,300):rand(100,this.W-100);const d=dist(o.x,o.y,this.p.x,this.p.y);if(this.at(o.x,o.y)<.15&&(near?d>120:d>Math.hypot(VW,VH)/2+80))break;}o.dead=0;},
 at(x,y){const n=this.N,f=clamp(x/this.CS-.5,0,n-1.01),g=clamp(y/this.CS-.5,0,n-1.01),i=f|0,j=g|0,a=f-i,b=g-j,c=this.con;return lerp(lerp(c[j*n+i],c[j*n+i+1],a),lerp(c[(j+1)*n+i],c[(j+1)*n+i+1],a),b);},
 /* 氧氣濃度場:慢慢飄動;會呼吸的細胞會吸光周圍,過一陣子才補回來 */
 field(dt){const n=this.N,c=this.con,z=this.t*.013+this.seed;for(let j=0;j<n;j++){const calc=(j&7)===(this.row&7);if(calc||dt>=1)for(let i=0;i<n;i++){const v=n3(i*.1+this.seed,j*.1,z)*.72+n3(i*.23,j*.23+50,z*1.5)*.28;let t=smooth((v-.5)/.08);const d=dist((i+.5)*40,(j+.5)*40,this.W/2,this.W/2);if(this.safe>0)t*=smooth((d-300)/250);const k=j*n+i,st=dt>=1?1:.14*dt*8;c[k]+=clamp(t-c[k],-st*1.5,st);}}
  this.row++;for(const a of this.ae){const R=175,i0=Math.max(0,(a.x-R)/40|0),i1=Math.min(n-1,(a.x+R)/40|0),j0=Math.max(0,(a.y-R)/40|0),j1=Math.min(n-1,(a.y+R)/40|0);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const q=smooth((dist((i+.5)*40,(j+.5)*40,a.x,a.y)-115)/60);if(c[j*n+i]>q){if(Math.random()<.02&&c[j*n+i]>.5)FX.push({x:(i+.5)*40,y:(j+.5)*40,vx:(a.x-i*40)*1.2,vy:(a.y-j*40)*1.2,t:0,l:.6,r:4,col:'rgba(200,240,255,.8)'});c[j*n+i]=q;}}}},
 update(dt){this.t+=dt;this.safe-=dt;const p=this.p;stepAnim(this.an,dt);this.field(dt);stepFX(dt);
  /* 旁邊的厭氧細胞:會躲氧氣,但被氧氣飄到一樣會死 */
  for(const o of this.oth){stepAnim(o.an,dt);if(o.dead>0){o.dead-=dt;if(o.dead<=0)this.putOth(o);continue;}
   o.a+=Math.sin(this.t*.3+o.s*50)*dt*.4;o.t=(o.t||0)-dt;if(o.t<0){o.t=.6;if(!o.dumb&&this.at(o.x+Math.cos(o.a)*70,o.y+Math.sin(o.a)*70)>.3){let b=9,ba=o.a;for(let i=0;i<8;i++){const q=i*TAU/8,v=this.at(o.x+Math.cos(q)*80,o.y+Math.sin(q)*80);if(v<b){b=v;ba=q;}}o.a=ba;}}
   const X=o.x+Math.cos(o.a)*20*dt,Y=o.y+Math.sin(o.a)*20*dt;if(X<60||Y<60||X>this.W-60||Y>this.W-60)o.a+=Math.PI;o.x=clamp(X,60,this.W-60);o.y=clamp(Y,60,this.W-60);
   if(this.at(o.x,o.y)>.5){o.dead=1.6;burst(o.x,o.y,10,'#d8f4ff',80);}}
  if(this.dead>0){this.dead-=dt;if(this.dead<=0){G.S.deaths++;this.reset();this.safe=25;}return;}
  if(this.got>0){this.got+=dt;const a=this.gotA;a.x=lerp(a.x,p.x,dt*3);a.y=lerp(a.y,p.y,dt*3);if(this.got>2.6)becomeCell();return;}
  this.look+=dt;const A=axis(),dash=IN.hold.dash&&A.m>.1&&p.sta>1;p.sta=clamp(p.sta+dt*(dash?-30:14),0,100);const v=CONFIG.proSpeed*(dash?1.75:1);this.an.dash=dash;
  p.vx+=(A.x*v-p.vx)*Math.min(1,dt*4);p.vy+=(A.y*v-p.vy)*Math.min(1,dt*4);p.x=clamp(p.x+p.vx*dt,60,this.W-60);p.y=clamp(p.y+p.vy*dt,60,this.W-60);if(A.m>.1)p.a=turnTo(p.a,Math.atan2(A.y,A.x),dt*5);this.an.wave=1+A.m*2;
  /* 會呼吸的細胞:慢慢漂,不會躲玩家。喜歡氧氣,但有時會漂出來 */
  for(const a of this.ae){a.t-=dt;a.w+=dt;const d=dist(a.x,a.y,p.x,p.y),sp=CONFIG.aerobeSpeed;
   if(a.t<0){a.t=rand(2.5,5);const like=Math.random()<.5?1:-1;let b=-9,ba=a.a;for(let i=0;i<7;i++){const q=a.a+rand(-1.3,1.3),X=a.x+Math.cos(q)*330,Y=a.y+Math.sin(q)*330,o=(X<150||Y<150||X>this.W-150||Y>this.W-150)?-5:this.at(X,Y)*like+Math.random()*.5;if(o>b){b=o;ba=q;}}a.ta=ba;}a.a=turnTo(a.a,a.ta==null?a.a:a.ta,dt*.7);
   a.x+=Math.cos(a.a)*sp*dt;a.y+=Math.sin(a.a)*sp*dt;if(a.x<90||a.x>this.W-90||a.y<90||a.y>this.W-90){a.x=clamp(a.x,90,this.W-90);a.y=clamp(a.y,90,this.W-90);a.a=a.ta=Math.atan2(this.W/2-a.y,this.W/2-a.x);}
   if(d<52){a.hold+=dt;a.x=lerp(a.x,p.x,dt*2);a.y=lerp(a.y,p.y,dt*2);this.an.bite=.8;if(a.hold>1){this.got=.01;this.gotA=a;SFX.win();burst(p.x,p.y,40,'#ffd27a',200);}}else a.hold=Math.max(0,a.hold-dt*.6);}
  const o=this.at(p.x,p.y);this.warn=clamp((o-.12)/.38,0,1);if(o>.5&&!this.got){this.dead=2.6;SFX.die();G.shake=.4;burst(p.x,p.y,30,'#d8f4ff',150);toast('💀 碰到氧氣了!厭氧細胞受不了氧氣…再試一次',3000);}
  this.cam.x=lerp(this.cam.x,clamp(p.x-VW/2,-80,Math.max(-80,this.W-VW+80)),Math.min(1,dt*5));this.cam.y=lerp(this.cam.y,clamp(p.y-VH/2,-80,Math.max(-80,this.W-VH+80)),Math.min(1,dt*5));
  setBar('sta',p.sta);},
 draw(c){const K=this.cam,n=this.N;microBg(c,K,'#3c2c4e','#150d22','#c79be0');
  const A=this.id8.data,cn=this.con;for(let i=0;i<cn.length;i++){const a=smooth((cn[i]-.3)/.22);A[i*4]=130;A[i*4+1]=205;A[i*4+2]=245;A[i*4+3]=a*125;}this.ic.putImageData(this.id8,0,0);
  c.save();c.translate(-K.x,-K.y);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(this.img,0,0,this.W,this.W);
  c.strokeStyle='rgba(200,160,230,.35)';c.lineWidth=14;c.strokeRect(0,0,this.W,this.W);
  for(const o of this.oth)if(o.x>K.x-90&&o.x<K.x+VW+90&&o.y>K.y-90&&o.y<K.y+VH+90){c.save();c.translate(o.x,o.y);c.rotate(o.a);c.globalAlpha=.75;if(o.dead>0){const q=o.dead/1.6;c.globalAlpha=q*.75;c.scale(.6+q*.4,.35+q*.65);}const s=o.s*26;if(o.k===0){E(c,0,0,s,s,'#7d6a3c','#3d3118',3);E(c,s*.2,0,s*.4,s*.4,'#b8a35c');}else if(o.k===1){E(c,0,0,s*1.5,s*.6,'#5d8a5a','#26402a',3);E(c,-s*.4,0,s*.3,s*.25,'#a6d08e');}else{for(let i=0;i<4;i++)E(c,(i-1.5)*s*.8,Math.sin(i+o.an.t)*3,s*.46,s*.46,'#9a5878','#4a2238',2.5);}c.restore();}
  const i0=Math.max(0,K.x/40|0),i1=Math.min(n-1,(K.x+VW)/40|0),j0=Math.max(0,K.y/40|0),j1=Math.min(n-1,(K.y+VH)/40|0);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const v=cn[j*n+i];if(v<.5)continue;const s=i*7.3+j*13.7,r=(3+hash(s)*8)*clamp((v-.4)*2,0,1),x=(i+hash(s+1))*40+Math.sin(this.t+s)*4,y=(j+hash(s+2))*40+Math.cos(this.t*.8+s)*5;E(c,x,y,r,r,'rgba(215,243,255,.22)','rgba(235,250,255,.75)',1.3);E(c,x-r*.3,y-r*.35,r*.25,r*.25,'rgba(255,255,255,.9)');}
  for(const a of this.ae){const g=c.createRadialGradient(a.x,a.y,8,a.x,a.y,120);g.addColorStop(0,'rgba(255,180,90,.35)');g.addColorStop(1,'rgba(255,160,70,0)');E(c,a.x,a.y,120,120,g);const s=this.got&&a===this.gotA?Math.max(.6,1.15-this.got*.3):1.15;mito(c,a.x,a.y,s*(1+Math.sin(a.w*1.5)*.03),a.a);if(a.hold>0&&!this.got){c.strokeStyle='#ffe08a';c.lineWidth=6;c.beginPath();c.arc(a.x,a.y,46,-Math.PI/2,-Math.PI/2+TAU*a.hold);c.stroke();}}
  const p=this.p;c.save();c.translate(p.x,p.y);c.rotate(p.a);if(this.dead>0){const k=this.dead/2.6;c.globalAlpha=k;c.scale(.5+k*.5,.3+k*.7);}if(this.got){c.globalAlpha=.8;const s=1+Math.sin(Math.min(1,this.got)*Math.PI)*.35;c.scale(s,s);}drawCellBody(c,this.d,this.an,this.dead>0?1:0);c.restore();
  drawFX(c,1);c.restore();
  /* 靠近氧氣的警告 */
  if(this.warn>.05&&!this.dead&&!this.got){const g=c.createRadialGradient(VW/2,VH/2,Math.min(VW,VH)*.3,VW/2,VH/2,Math.max(VW,VH)*.65);g.addColorStop(0,'rgba(255,70,90,0)');g.addColorStop(1,`rgba(255,70,90,${this.warn*.5})`);c.fillStyle=g;c.fillRect(0,0,VW,VH);}
  /* 找太久時,偶爾閃一下橘光 */
  if(this.look>CONFIG.hintAfter&&!this.got){const k=(this.look%11)/2.2;if(k<1){let b=null,bd=1e9;for(const a of this.ae){const d=dist(a.x,a.y,p.x,p.y);if(d<bd){bd=d;b=a;}}if(b&&bd>420){const a=Math.atan2(b.y-p.y,b.x-p.x),x=VW/2+Math.cos(a)*VW*.47,y=VH/2+Math.sin(a)*VH*.45,g=c.createRadialGradient(x,y,5,x,y,150);g.addColorStop(0,`rgba(255,170,70,${.6*Math.sin(k*Math.PI)})`);g.addColorStop(1,'rgba(255,170,70,0)');E(c,x,y,150,150,g);}}}
  if(this.got>1.2){c.fillStyle=`rgba(255,240,210,${clamp((this.got-1.2)/1.3,0,1)})`;c.fillRect(0,0,VW,VH);}},
};
function becomeCell(){const S=G.S;S.stage='cell';S.d=starterCell();S.pool=calc(S.d).cost+10;S.grown=0;S.hp=calc(S.d).hpMax;S.food=80;S.sta=S.water=S.air=100;save();enter(S);
 dialog('你活下來了!','<p>你把會呼吸的細胞吞了進去,但沒有消化牠。牠住在你身體裡,幫你把<b>氧氣變成能量</b>。</p><p>從現在開始,氧氣不再是毒藥了!</p><ul><li>吃東西可以得到 <b>DNA</b></li><li>點右上角 <b>🧬</b> 用 DNA 改造自己</li><li>現在游得很慢,裝上<b>鞭毛</b>或<b>纖毛</b>就會變快</li><li>綠色是植物、紅色是肉,要看你裝的是什麼嘴巴</li></ul>',[['開始長大!',null,'go']]);}

/* ========================================================
   細胞階段
   ======================================================== */
const CCOL=[['#e0637a','#ffc4c8','#8a2346','#ffd166'],['#3fae8a','#c3f5d8','#1c6650','#ff9a5c'],['#d98c2b','#ffe6a8','#8a4a10','#5cc8ff'],['#7c63d8','#d8ccff','#3d2a94','#7ff0c0'],['#3f86c9','#bfe4ff','#1d3f82','#ffc94d'],['#b7569c','#f7c6ea','#6b1f5a','#9be53c'],['#7a9a35','#e6f5ae','#3f5a12','#e8557a']];
function genCell(role,size){const k=pick(CCOL),f=rand(.8,1.25),d={stage:'cell',size,len:.8*f,wid:rand(.8,1.15),r:[rand(8,20),rand(16,24),rand(22,30),rand(24,32),rand(22,30),rand(18,26),rand(12,20)],b:[0,0,0,0,0,0,0],c1:k[0],c2:k[1],c3:k[2],c4:k[3],pat:pick(['none','none','spot','stripe','net','grad','star']),mito:1,parts:[]};const P=d.parts;
 P.push(PT(role==='hunt'?'c_jaw':role==='both'?'c_prob':'c_filter',1,0,role==='hunt'?1.2:1));if(Math.random()<.4)P.push(PT('c_spot',rand(.78,.9),rand(.3,.55),rand(.8,1.1)));if(Math.random()<.3)P.push(PT(pick(['c_fat','c_mito']),rand(.2,.6),rand(-.6,.6)));P.push(PT(pick(['c_flag','c_cilia','c_flag','c_jet']),0,0));
 if(Math.random()<.5)P.push(PT(pick(['c_cilia','c_tent','c_fan']),rand(.2,.5),1));if(role==='spike')for(const t of[.25,.5,.75])P.push(PT('h_spike',t,1,1.1));else if(Math.random()<.35)P.push(PT(pick(['h_spike','c_plate','c_poison']),rand(.4,.7),1));if(Math.random()<.4)P.push(PT(pick(['d_star','c_pearl','d_ant','c_fan','c_chlor']),rand(.2,.6),rand(-.5,.5)));return d;}
const cellR=d=>{const b=bounds(geom(d));return(b.r-b.l+b.b-b.t)/4.4;};
const Cell={id:'cell',
 start(){const S=G.S;this.st=calc(S.d);this.r=cellR(S.d);this.p={x:S.x||0,y:S.y||0,vx:0,vy:0,a:0,hit:0,cd:0,inv:2};this.an=newAnim();this.es=[];this.fs=[];FX=[];this.dead=0;this.poi=0;this.z=this.zoom();this.cam={x:this.p.x,y:this.p.y};for(let i=0;i<46;i++)this.food(true);for(let i=0;i<9;i++)this.spawn(true);},
 refit(){const S=G.S,k=S.hp/this.st.hpMax;this.st=calc(S.d);this.r=cellR(S.d);S.hp=k*this.st.hpMax;this.p.inv=2;},
 store(){G.S.x=this.p.x;G.S.y=this.p.y;},
 zoom(){return clamp(Math.min(VW,VH*1.35)/880,.6,1.5)*Math.pow(.8/G.S.d.size,.6);},
 ring(near){const a=rand(0,TAU),R=Math.hypot(VW,VH)/2/this.z,d=near?rand(160,R*1.3):rand(R+80,R*1.5+100);return{x:this.p.x+Math.cos(a)*d,y:this.p.y+Math.sin(a)*d,R};},
 food(near){const q=this.ring(near);this.fs.push({x:q.x,y:q.y,k:Math.random()<.68?'p':'m',r:rand(6,10),s:Math.random()*99,vx:0,vy:0});},
 spawn(near){const q=this.ring(near);if(near&&dist(q.x,q.y,this.p.x,this.p.y)<420)return;const g=G.S.grown,ps=G.S.d.size,role=pick(g<15?['graze','graze','graze','spike','hunt']:['graze','graze','spike','hunt','hunt','both']);let s=ps*(role==='hunt'?rand(.7,g<15?.95:1.5):rand(.45,1.35));if(Math.random()<.07&&g>25)s=ps*rand(1.9,2.4);const d=genCell(role,clamp(s,.35,2.8)),st=calc(d);this.es.push({x:q.x,y:q.y,vx:0,vy:0,a:rand(0,TAU),ta:rand(0,TAU),d,st,hp:st.hpMax,r:cellR(d),role,an:newAnim(),hit:0,cd:0,t:0,rest:rand(0,4),chase:0,poi:0});},
 hurt(e,dm,byP){dm*=e.st.def;e.hp-=dm;e.hit=1;e.mad=5;burst(e.x,e.y,5,shade(e.d.c2,.2),90);floater(e.x,e.y-e.r,'-'+Math.max(1,Math.round(dm)),'#ffd0d0');if(byP)SFX.bite();if(e.hp<=0&&!e.gone){e.gone=1;e.byP=byP;burst(e.x,e.y,22,e.d.c1,170);for(let i=0;i<clamp(Math.round(e.st.mass/4),2,7);i++)this.fs.push({x:e.x+rand(-30,30)*e.d.size,y:e.y+rand(-30,30)*e.d.size,k:'m',r:rand(7,11),s:Math.random()*99,vx:rand(-60,60),vy:rand(-60,60)});if(byP){gain(Math.round(3+Math.sqrt(e.st.mass)),e.x,e.y-20);count('kill',1,'kill');}}},
 hurtP(dm,e){const S=G.S;if(this.p.inv>0||this.dead)return;dm*=this.st.def;S.hp-=dm;this.p.hit=1;G.shake=.2;SFX.hurt();floater(this.p.x,this.p.y-this.r,'-'+Math.max(1,Math.round(dm)),'#ff8080');if(this.st.thorn&&e)this.hurt(e,this.st.thorn*1.3*Math.sqrt(G.S.d.size),true);if(S.hp<=0)this.die('被 '+(e?'別的細胞吃掉了':'毒死了'));},
 die(w){this.dead=2.4;G.S.deaths++;SFX.die();burst(this.p.x,this.p.y,40,G.S.d.c2,190);toast('💀 你'+w+'!你的後代會繼續活下去…',2800);},
 update(dt){const S=G.S,p=this.p,st=this.st;stepAnim(this.an,dt);stepFX(dt);S.time+=dt;this.z=lerp(this.z,this.zoom(),dt*2);
  if(this.dead>0){this.dead-=dt;if(this.dead<=0){S.hp=st.hpMax;S.food=Math.max(S.food,60);S.sta=st.staMax;S.air=100;p.x+=rand(-900,900);p.y+=rand(-900,900);p.inv=4;this.es=[];this.fs=[];for(let i=0;i<46;i++)this.food(true);for(let i=0;i<6;i++)this.spawn(true);}return;}
  const A=axis(),dash=IN.hold.dash&&A.m>.1&&S.sta>1;let v=st.swimV*(dash?1.7+st.jet*.25:1);this.an.dash=dash;this.an.wave=1+A.m*3;
  p.vx+=(A.x*v-p.vx)*Math.min(1,dt*3.5);p.vy+=(A.y*v-p.vy)*Math.min(1,dt*3.5);p.x+=p.vx*dt;p.y+=p.vy*dt;if(A.m>.1)p.a=turnTo(p.a,Math.atan2(A.y,A.x),dt*6);p.hit=Math.max(0,p.hit-dt*4);p.cd-=dt;p.inv-=dt;
  if(st.photo)S.food=Math.min(100,S.food+st.photo*.6*dt);
  const why=tickNeeds(st,dt,{water:0,breath:true,air:30,dash:dash?28/(1+st.jet*.5):0});if(why)return this.die(why);
  /* 攻擊:往前衝咬 */
  if(took('atk')&&st.canAtk&&p.cd<=0&&S.sta>6){p.cd=.45;S.sta-=6;this.an.bite=1;p.vx+=Math.cos(p.a)*210;p.vy+=Math.sin(p.a)*210;let any=false;for(const e of this.es){const d=dist(e.x,e.y,p.x,p.y)-e.r-this.r;if(st.elec&&d<130*S.d.size+40){this.hurt(e,4*st.elec,true);FX.push({x:e.x,y:e.y,vx:0,vy:0,t:0,l:.35,r:e.r,ring:1,col:'#aef6ff'});any='z';}if(d<26*S.d.size&&Math.cos(Math.atan2(e.y-p.y,e.x-p.x)-p.a)>.2){this.hurt(e,st.dmg,true);if(st.venom)e.poi=4;any=any||1;}}if(any==='z')SFX.zap();else if(!any)tone(260,180,.08,'sine',.08);}
  /* 食物 */
  for(const f of this.fs){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=1-2*dt;f.vy*=1-2*dt;const d=dist(f.x,f.y,p.x,p.y);if(d<this.r*1.5+12){const ok=f.k==='p'?st.plant:st.meat;if(ok){f.vx+=(p.x-f.x)*9*dt*4;f.vy+=(p.y-f.y)*9*dt*4;if(d<this.r*.85+f.r){f.gone=1;this.an.bite=1;S.food=Math.min(100,S.food+(f.k==='p'?5:8)*ok);gain(f.k==='p'?1:2,f.x,f.y);burst(f.x,f.y,6,f.k==='p'?'#9df06a':'#ff8f9a',70);SFX.eat();count('eat',10,'eat10');}}else if(d<this.r)toastEvery('diet',f.k==='p'?'你的嘴巴不能吃植物,裝「濾食口」或「吸管口」':'你的嘴巴不能吃肉,裝「大顎」或「吸管口」',40);}}
  const lim=Math.hypot(VW,VH)/this.z*1.05;
  for(const e of this.es){stepAnim(e.an,dt);e.hit=Math.max(0,e.hit-dt*4);e.cd-=dt;e.t-=dt;e.rest-=dt;e.mad=(e.mad||0)-dt;const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||1,big=e.st.mass>st.mass*.62;let sp=.42;
   if(e.poi>0){e.poi-=dt;e.hp-=dt*st.venom*2;if(Math.random()<dt*5)burst(e.x,e.y,1,'#b6f53c',40);if(e.hp<=0&&!e.gone)this.hurt(e,1,true);}
   const aggr=(e.role==='hunt'||e.role==='both')&&big&&p.inv<=0;
   if((aggr&&e.rest<=0||e.mad>0&&big)&&d<370/Math.pow(this.z,.5)){e.chase+=dt;e.ta=Math.atan2(dy,dx);sp=.82;if(e.chase>5){e.chase=0;e.rest=rand(4,7);}}
   else if(d<240&&(st.meat&&!big||e.mad>0)){e.ta=Math.atan2(-dy,-dx);sp=.78;}
   else if(e.t<0){e.t=rand(1.5,4);let b=null,bd=260;for(const f of this.fs){const q=dist(f.x,f.y,e.x,e.y);if((f.k==='p'?e.st.plant:e.st.meat)&&q<bd){bd=q;b=f;}}e.ta=b?Math.atan2(b.y-e.y,b.x-e.x):rand(0,TAU);}
   e.a=turnTo(e.a,e.ta,dt*2.6);const V=e.st.swimV*sp*lerp(.5,1,clamp(S.grown/60,0,1));/* 剛開始大家都游得慢 */e.vx+=(Math.cos(e.a)*V-e.vx)*dt*3;e.vy+=(Math.sin(e.a)*V-e.vy)*dt*3;e.x+=e.vx*dt;e.y+=e.vy*dt;e.an.wave=1+sp*3;
   for(const f of this.fs)if(!f.gone&&(f.k==='p'?e.st.plant:e.st.meat)&&Math.abs(f.x-e.x)<e.r&&Math.abs(f.y-e.y)<e.r){f.gone=1;e.an.bite=1;}
   const ov=e.r+this.r-d;if(ov>0){const m=st.mass/(st.mass+e.st.mass);e.x-=dx/d*ov*m*.5;e.y-=dy/d*ov*m*.5;p.x+=dx/d*ov*(1-m)*.5;p.y+=dy/d*ov*(1-m)*.5;
    if(e.cd<=0&&e.st.canAtk&&(aggr||e.mad>0||e.st.thorn>1)&&(Math.cos(Math.atan2(dy,dx)-e.a)>.35||e.st.thorn>1)){e.cd=.9;e.an.bite=1;this.hurtP(e.st.dmg*(e.role==='hunt'?.75:.45),e);if(this.dead)return;}}
   if(d>lim)e.gone=1;}
  for(let i=0;i<this.es.length;i++)for(let j=i+1;j<this.es.length;j++){const a=this.es[i],b=this.es[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,o=a.r+b.r-d;if(o>0){a.x-=dx/d*o*.3;a.y-=dy/d*o*.3;b.x+=dx/d*o*.3;b.y+=dy/d*o*.3;}}
  this.es=this.es.filter(e=>!e.gone);this.fs=this.fs.filter(f=>!f.gone&&dist(f.x,f.y,p.x,p.y)<lim);if(this.fs.length<62)this.food();if(this.es.length<11&&Math.random()<dt*1.5)this.spawn();
  this.cam.x=lerp(this.cam.x,p.x+p.vx*.25,Math.min(1,dt*5));this.cam.y=lerp(this.cam.y,p.y+p.vy*.25,Math.min(1,dt*5));hud(dt,st);},
 draw(c){const z=this.z,K=this.cam,p=this.p;microBg(c,{x:K.x*z,y:K.y*z},'#2f9fb0','#0b3558','#d8fff6');
  c.save();c.globalAlpha=.07;c.fillStyle='#fff';for(let i=0;i<5;i++){const x=((i*330-K.x*.2+Math.sin(G.time*.2+i)*60)%(VW+400)+VW+400)%(VW+400)-200;c.beginPath();c.moveTo(x,0);c.lineTo(x+90,0);c.lineTo(x-160,VH);c.lineTo(x-330,VH);c.fill();}c.restore();
  c.save();c.translate(VW/2,VH/2);c.scale(z,z);c.translate(-K.x,-K.y);const hw=VW/2/z+90,hh=VH/2/z+90;
  for(const f of this.fs){if(Math.abs(f.x-K.x)>hw||Math.abs(f.y-K.y)>hh)continue;const w=Math.sin(G.time*1.4+f.s)*2;if(f.k==='p'){for(let i=0;i<4;i++){const a=i*TAU/4+f.s,x=f.x+Math.cos(a)*f.r*.62+w,y=f.y+Math.sin(a)*f.r*.62;E(c,x,y,f.r*.62,f.r*.62,'#5fc04a','#236b2c',1.2);E(c,x-1.5,y-1.5,f.r*.2,f.r*.2,'#d6ffb0');}}else{c.save();c.translate(f.x+w,f.y);c.rotate(f.s);E(c,0,0,f.r*1.1,f.r*.8,'#ff7f8c','#8e2238',1.4);E(c,-f.r*.3,-f.r*.25,f.r*.35,f.r*.2,'#ffd3d3');c.restore();}}
  const list=this.es.filter(e=>Math.abs(e.x-K.x)<hw+e.r*2&&Math.abs(e.y-K.y)<hh+e.r*2);
  for(const e of list){c.save();c.translate(e.x,e.y);c.rotate(e.a);drawCellBody(c,e.d,e.an,e.hit);c.restore();if(e.hp<e.st.hpMax)hpBar(c,e.x,e.y-e.r-18/z,46/z,e.hp/e.st.hpMax,z);}
  if(!(this.dead>0)){c.save();c.translate(p.x,p.y);c.rotate(p.a);if(p.inv>0&&Math.sin(G.time*18)>0)c.globalAlpha=.55;drawCellBody(c,G.S.d,this.an,p.hit);c.restore();}
  drawFX(c,z);c.restore();
  const v=this.st.vis;darkness(c,v?clamp(.2-v*.12,0,.2):.36,[{x:VW/2+(p.x-K.x)*z,y:VH/2+(p.y-K.y)*z,r:(290+v*160)*Math.max(1,z)}],'#04202e');},
};
