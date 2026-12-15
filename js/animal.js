'use strict';
/* ========================================================
   動物階段:從側面看的世界。左邊是深海,右邊是陸地與雪山
   ======================================================== */
const WX=18000,SHORE=8430;
const ANCH=[[0,1750],[900,1850],[2300,1640],[3400,1150],[4600,900],[5600,640],[6600,440],[7400,230],[8200,28],[8500,-25],[8800,-60],[9600,-115],[11600,-130],[12300,-170],[15200,-230],[16000,-620],[16900,-1120],[17400,-1230],[18000,-980]];
const LAKES=[{c:10650,h:520,d:270},{c:13750,h:640,d:330}];
const BIO=[[0,'深海','#26324a','#3a4a66'],[2500,'深海','#2d3d54','#456078'],[3300,'海藻森林','#4c5a4c','#6f8a5a'],[5200,'海藻森林','#5d6448','#87975c'],[5800,'珊瑚礁','#b59a72','#e6cf9c'],[7400,'珊瑚礁','#c9ab78','#f0dcab'],[8200,'沙灘','#cfae74','#f5e0ac'],[8900,'沙灘','#c2a068','#ecd596'],[9300,'草原','#7a5a3a','#7cc04a'],[12000,'草原','#6f5236','#6db344'],[12500,'森林','#523f2e','#3f8f43'],[15100,'森林','#4d4034','#4b8f52'],[15800,'雪山','#596070','#c9d8e2'],[18000,'雪山','#626b80','#f7fcff']];
const G0=[];for(let i=0;i<=WX/20;i++){const x=i*20;let k=0;while(k<ANCH.length-2&&ANCH[k+1][0]<x)k++;const a=ANCH[k],b=ANCH[k+1],t=(x-a[0])/(b[0]-a[0]);let y=lerp(a[1],b[1],smooth(t)*.5+t*.5);const am=x<7200?62:x<8900?3:x>15400?44:16;y+=((n3(x/420,3.3,1)-.5)*2+(n3(x/130,9.1,2)-.5)*.6)*am;G0.push(y);}
for(const L of LAKES){const i0=(L.c-L.h)/20|0,i1=(L.c+L.h)/20|0,a=G0[i0],b=G0[i1];L.y=Math.max(a,b)+12;L.x0=L.c-L.h;L.x1=L.c+L.h;for(let i=i0;i<=i1;i++){const u=(i-i0)/(i1-i0),q=1-Math.abs(u*2-1);G0[i]=lerp(lerp(a,b,u),L.y+L.d,smooth(q*1.5)*(.9+.1*Math.sin(i*.6)));}}
const ground=x=>{const f=clamp(x/20,0,G0.length-1.01),i=f|0;return lerp(G0[i],G0[i+1],f-i);};
function wlev(x){if(x<SHORE)return ground(x)>0?0:null;for(const L of LAKES)if(x>L.x0&&x<L.x1&&ground(x)>L.y)return L.y;return null;}
const lakeAt=x=>LAKES.find(L=>x>L.x0-70&&x<L.x1+70);
function bio(x,k){let i=0;while(i<BIO.length-2&&BIO[i+1][0]<x)i++;const a=BIO[i],b=BIO[i+1],t=clamp((x-a[0])/(b[0]-a[0]),0,1);return k===1?(t<.5?a[1]:b[1]):mix(a[k],b[k],Math.round(t*20)/20);}

/* 植物與固定食物 */
const FLORA=[],FOODS=[],FOS=[];
(()=>{let s=1;const R=()=>hash(s++),food=(x,y,k,amt,par)=>{const f={x,y,k,amt,max:amt,t:0,par,id:FOODS.length};FOODS.push(f);return f;};
 for(let x=60;x<WX;x+=34+R()*44){const g=ground(x),w=wlev(x),n=bio(x,1),r=R(),v=R();let k=null;
  if(w!=null&&g-w>50){if(x>9000)k=r<.35?'grassw':r<.5?'rock':null;else if(n==='深海')k=r<.18?'tube':r<.34?'rock':r<.5?'glowpl':r<.56?'grassw':null;else if(n==='海藻森林')k=r<.5?'kelp':r<.7?'grassw':r<.82?'rock':r<.9?'coral':null;else k=r<.5?'coral':r<.66?'grassw':r<.75?'anem':r<.84?'rock':r<.9?'kelp':null;}
  else if(w!=null||lakeAt(x))k=x>8500&&r<.6?'reed':null;
  else if(n==='沙灘')k=x>8560?(r<.22?'palm':r<.45?'tuft':r<.55?'rock':null):null;
  else if(n==='草原')k=r<.1?'tree':r<.28?'bush':r<.7?'tuft':r<.85?'flower':r<.9?'rock':null;
  else if(n==='森林')k=r<.34?'tree':r<.46?'pine':r<.6?'bush':r<.72?'mush':r<.86?'tuft':r<.92?'rock':null;
  else if(n==='雪山')k=x<16600?(r<.4?'pine':r<.52?'bush':r<.7?'rock':r<.78?'tuft':null):(r<.3?'rock':r<.4?'tuft':null);
  if(!k)continue;const f={x,y:g,k,s:.75+v*.6,v:R(),h:R()};FLORA.push(f);
  if(k==='kelp'){f.H=Math.min(g-(w||0)-30,180+R()*420);for(let i=0;i<2;i++)food(x+6,g-f.H*(.25+.42*i+R()*.1),'leaf',4,f);}
  if(k==='grassw')food(x,g-18,'sea',3,f);
  if(k==='bush')for(let i=0;i<3;i++)food(x+(i-1)*20*f.s,g-(24+R()*18)*f.s,'berry',3,f);
  if(k==='tuft')food(x,g-12,'grass',3,f);
  if(k==='mush')food(x,g-12,'mush',4,f);
  if(k==='tree'||k==='palm'){f.s*=1.15;f.H=(k==='palm'?170:150)*f.s;const c=k==='palm'?3:4;for(let i=0;i<c;i++)food(x+(R()-.5)*(k==='palm'?40:120)*f.s,g-f.H+(k==='palm'?14:(R()-.2)*56*f.s),k==='palm'?'coco':'fruit',6,f);}}
 for(let i=0;i<150;i++){const x=200+R()*7600,g=ground(x);if(g<150)continue;food(x,40+R()*Math.min(g-100,900),'algae',3);}
 for(const L of LAKES)for(let i=0;i<9;i++){const x=L.x0+120+R()*(L.h*2-240);food(x,L.y+30+R()*Math.max(10,ground(x)-L.y-70),'algae',3);}
 [400,1100,1800,2500,3100,3900,4700,5400,6200,7000,8000].forEach((x,i)=>FOS.push({x,y:ground(x)-22}));[2000,4300].forEach(x=>FOS.push({x,y:650}));
 [9300,10650,11800,12700,13750,14900,15700,16400,17350,17850].forEach(x=>FOS.push({x,y:ground(x)-22}));[9900,12100,14300,16800].forEach((x,i)=>FOS.push({x,y:ground(x)-470}));
 FOS.forEach((f,i)=>f.id=i);})();
const DIET={leaf:['p',5,2],sea:['p',6,2],berry:['p',6,6],grass:['p',6,3],mush:['p',8,4],fruit:['p',12,10],coco:['p',10,22],algae:['p',5,2],meat:['m',13,9]};

/* 野生動物 */
const D=(size,len,wid,r,b,c,pat,parts)=>({stage:'animal',size,len,wid,r,b,c1:c[0],c2:c[1],c3:c[2],c4:c[3],pat,parts:parts.map(p=>PT(...p))});
const FISHR=[4,9,16,21,21,18,13],Z7=[0,0,0,0,0,0,0];
const legs=(id,a,b,s)=>[[id,a,.45,s],[id,b,.45,s]];
const SP=[
 {n:'小亮魚',x:[2600,8100],hab:'sea',w:5,ai:'shy',grp:3,d:D(.34,1,1,[3,8,16,21,22,18,12],Z7,['#ffb52e','#fff3c0','#ffffff','#ff7a3c'],'band',[['m_herb',1,.2,.9],['e_round',.88,-.3,1.1],['b_gill',.72,0,.8],['f_tail',0,0,.9],['f_back',.5,-1,.9],['f_side',.55,.4,.8]])},
 {n:'藍帶魚',x:[3400,8000],hab:'sea',w:4,ai:'shy',grp:2,d:D(.55,1.05,1.1,[4,10,20,25,24,18,12],Z7,['#2d7fe0','#bfe8ff','#ffd84d','#ffd23c'],'stripe',[['m_herb',1,.2,.9],['e_round',.88,-.3,1],['b_gill',.72,0,.9],['f_tail',0,0,1],['f_back',.45,-1,1.2],['f_back',.6,-1,.9],['f_side',.55,.4,.9]])},
 {n:'刺刺球',x:[4800,8000],hab:'sea',w:2,ai:'brave',d:D(.6,.75,1.35,[6,14,23,27,26,21,14],Z7,['#e8c25a','#fffbe0','#a05c28','#c98432'],'spot',[['m_herb',1,.15,.9],['e_round',.9,-.35,1.2],['b_gill',.72,0,.8],['f_tail',0,0,.7],['f_side',.6,.2,.8],['h_spike',.3,-.9,.6],['h_spike',.5,-1,.6],['h_spike',.68,-.9,.6],['h_spike',.35,.9,.6],['h_spike',.55,1,.6]])},
 {n:'利齒魚',x:[2600,7200],hab:'sea',w:2.4,ai:'hunt',d:D(.95,1.25,.85,[4,9,17,22,22,18,13],[0,0,0,0,0,0,0],['#4d8a6a','#d8f0c8','#1f4d3a','#d9593c'],'stripe',[['m_carn',1,.1,1],['e_angry',.88,-.35,.9],['b_gill',.72,0,1],['f_tail',0,0,1.1],['f_back',.5,-1,1],['f_side',.6,.45,1]])},
 {n:'灰影鯊',x:[1200,6200],hab:'sea',w:1.1,min:70,ai:'hunt',d:D(1.7,1.5,.82,[4,9,17,23,23,18,11],[0,0,0,0,0,0,0],['#5f7488','#f1f5f7','#3f5163','#526678'],'grad',[['m_croc',1,.25,.75],['e_angry',.87,-.2,.6],['b_gill',.72,0,1.1],['f_tail',0,0,1.4],['f_back',.52,-1,1.5],['f_side',.62,.5,1.4]])},
 {n:'燈籠怪魚',x:[200,3000],hab:'sea',w:3,ai:'hunt',dark:1,d:D(.9,.85,1.25,[4,8,15,22,27,27,21],Z7,['#3a2d52','#7a5a8a','#18102a','#7ff0c8'],'spot',[['m_carn',1,.15,1.5],['e_round',.86,-.4,.8],['b_gill',.62,0,.9],['f_tail',0,0,.8],['f_side',.5,.3,.8],['d_lure',.88,-.9,1]])},
 {n:'深海鰻',x:[200,3600],hab:'sea',w:2.5,ai:'shy',d:D(.7,1.9,.62,[4,9,13,16,17,16,13],Z7,['#6a3d7a','#e0b8e8','#2d1640','#48d8d0'],'net',[['m_omni',1,.2,.9],['e_round',.94,-.4,.9],['b_gill',.82,0,.7],['f_back',.2,-1,.6],['f_back',.4,-1,.6],['f_back',.6,-1,.6]])},
 {n:'海底橫行蟹',x:[4600,8300],hab:'sea',w:2,ai:'brave',floor:1,d:D(.5,.7,1.1,[12,20,24,25,24,20,12],Z7,['#e0533a','#ffd0a8','#8a2414','#f07a48'],'spot',[['m_omni',1,.2,.7],['e_stalk',.85,-.7,.8],['b_gill',.5,.2,.6],['l_bug',.25,.5,1],['l_bug',.45,.5,1],['l_bug',.65,.5,1],['h_pinch',.95,.3,1]])},
 {n:'大藍鯨獸',x:[1500,6000],hab:'sea',w:.7,ai:'calm',d:D(2.9,1.6,.9,[5,10,19,27,29,27,21],Z7,['#3b6ea8','#e6f1f7','#8fc0e0','#3b6ea8'],'spot',[['m_herb',1,.35,1.5],['e_sleep',.9,.05,.5],['b_blow',.82,-1,1],['f_fluke',0,0,1.1],['f_side',.65,.55,1.3],['f_back',.28,-1,.6]])},
 {n:'湖中蝌魚',x:[10100,14400],hab:'lake',w:5,ai:'shy',grp:2,d:D(.36,.9,1,[2,4,9,18,24,24,18],Z7,['#6f8f3a','#e8f5b8','#3d5520','#b5c85a'],'spot',[['m_herb',1,.2,.9],['e_round',.85,-.4,1.1],['b_gill',.68,.1,.8],['f_tail',0,0,.8],['f_side',.6,.5,.7]])},
 {n:'綠泥蛙獸',x:[9900,14600],hab:'land',w:3,ai:'shy',hop:1,d:D(.48,.65,1.15,[12,20,25,26,25,22,18],[6,4,2,0,-3,-6,-8],['#58b04a','#f2f7c0','#2c6b2c','#f09a3c'],'spot',[['m_omni',1,.25,1.2],['e_round',.85,-.95,1.2],['b_gill',.7,.2,.5],['b_lung',1,-.35,.6],['l_frog',.2,.4,1.1],['l_frog',.8,.5,.8]])},
 {n:'絨耳兔',x:[8900,15600],hab:'land',w:5,ai:'shy',hop:1,d:D(.42,.75,1.15,[9,20,26,25,20,17,17],[8,4,0,0,-4,-12,-18],['#c9a77c','#fff5e4','#8a6238','#f0a8a8'],'none',[['m_herb',1,.3,.8],['e_round',.92,-.25,1],['b_lung',1,-.1,.5],['d_earl',.92,-1,.8],['d_tuft',.02,-.3,.5],['d_whisk',.98,.2,.8],...legs('l_paw',.22,.72,.85)])},
 {n:'斑點鹿獸',x:[9000,15700],hab:'land',w:4,ai:'shy',grp:2,d:D(1.05,1.15,.85,[10,18,21,21,16,11,15],[2,0,0,-2,-12,-34,-52],['#b8763c','#f7e3c0','#fff2d8','#8a6a48'],'spot',[['m_herb',1,.3,.9],['e_round',.95,-.2,.8],['b_lung',1,-.1,.5],['d_eart',.93,-.7,.7],['h_antler',.95,-.95,.8],['d_tuft',0,-.2,.5],...legs('l_hoof',.2,.68,1.1)])},
 {n:'條紋疾馳獸',x:[9200,12400],hab:'land',w:2.6,ai:'shy',grp:2,d:D(1.2,1.1,1,[12,20,22,21,18,13,16],[0,0,0,0,-12,-34,-48],['#f3efe4','#ffffff','#2c2a33','#3a3540'],'stripe',[['m_herb',1,.2,1],['e_round',.94,-.2,.8],['b_lung',1,-.1,.5],['d_eart',.92,-.9,.6],['d_mane',.72,-1,.7],['d_mane',.82,-1,.7],['d_tuft',0,0,.7],...legs('l_hoof',.18,.7,1.05)])},
 {n:'野豬獸',x:[11800,15800],hab:'land',w:2.5,ai:'brave',d:D(.95,1,1.1,[10,20,25,27,27,23,16],[4,0,-2,-4,-4,-2,2],['#6b4a38','#b08a6a','#3a261c','#4a342a'],'none',[['m_omni',1,.2,1.1],['e_angry',.9,-.35,.7],['b_lung',1,-.1,.6],['h_tusk',.97,.45,.9],['d_eart',.85,-.8,.8],['d_mane',.55,-1,.6],['d_mane',.68,-1,.7],...legs('l_hoof',.2,.7,.75)])},
 {n:'赤鬃獵獸',x:[9300,13500],hab:'land',w:1.6,min:30,ai:'hunt',d:D(1.1,1.15,.9,[6,15,20,22,20,17,20],[2,2,0,0,-6,-18,-26],['#d08a3a','#fbe6bd','#7a3c12','#a3481c'],'grad',[['m_carn',1,.15,1.1],['e_cat',.92,-.35,.9],['b_lung',1,-.15,.5],['d_ear',.86,-.8,.7],['d_mane',.8,-.6,1.1],['d_mane',.78,.5,1],['d_tuft',0,0,1],...legs('l_paw',.2,.72,1)])},
 {n:'豹斑潛獵獸',x:[12200,15700],hab:'land',w:1.5,min:70,ai:'hunt',d:D(1.15,1.25,.8,[6,14,19,21,18,15,19],[4,2,0,0,-5,-14,-20],['#e2b04a','#fff4d4','#3c2614','#58c08a'],'leopard',[['m_carn',1,.15,1],['e_cat',.92,-.35,.9],['b_lung',1,-.15,.5],['d_eart',.88,-.85,.7],['d_whisk',.98,.2,1],['d_tuft',0,-.2,.9],...legs('l_claw',.2,.72,.95)])},
 {n:'奔襲龍',x:[11500,16000],hab:'land',w:1,min:140,ai:'hunt',d:D(1.5,1.25,.9,[4,9,18,24,20,15,17],[-8,-4,4,8,-6,-30,-46],['#3f8a70','#e8e6b0','#173f38','#e0653a'],'stripe',[['m_croc',1,.15,.75],['e_angry',.95,-.35,.8],['b_lung',1,-.2,.4],['d_crest',.9,-.95,.8],['h_pinch',.72,.7,.4],['l_claw',.45,.4,1.35]])},
 {n:'長頸巨獸',x:[12000,15500],hab:'land',w:.7,ai:'calm',d:D(2.5,1.35,.95,[5,12,22,27,18,10,11],[6,4,0,0,-30,-78,-112],['#7c98a8','#dfe8e2','#4c6678','#4c6678'],'grad',[['m_herb',1,.25,.9],['e_sleep',.97,-.3,.6],['b_lung',1,-.2,.5],...legs('l_col',.26,.6,1.15)])},
 {n:'鎧甲慢獸',x:[9000,15200],hab:'land',w:1.2,ai:'brave',d:D(1.35,1,1.1,[7,16,25,28,26,18,15],[6,2,0,0,2,0,-2],['#8f8a55','#e9e2b8','#5a5630','#b5713a'],'scale',[['m_beak',1,.1,1],['e_sleep',.93,-.3,.8],['b_lung',1,-.3,.4],['a_plate',.3,-1,1],['a_plate',.45,-1,1.3],['a_plate',.6,-1,1.3],['a_plate',.74,-1,1],['t_club',0,0,.8],...legs('l_col',.24,.7,.75)])},
 {n:'雪絨巨獸',x:[15500,17900],hab:'land',w:2.5,ai:'brave',d:D(1.9,1,1.1,[10,20,26,28,28,25,19],[6,2,0,-4,-10,-12,-6],['#efe9df','#ffffff','#b7c5d6','#d8d4cc'],'none',[['m_trunk',1,.1,.9],['h_tusk',.96,.45,1.3],['e_sleep',.92,-.15,.6],['b_lung',1,-.4,.3],['d_ear',.84,-.2,.9],['d_mane',.5,-1,.7],['d_mane',.64,-1,.8],['d_mane',.78,-1,.8],...legs('l_col',.22,.7,1)])},
 {n:'雪地狼獸',x:[15400,17900],hab:'land',w:2,min:50,ai:'hunt',grp:1,d:D(1.0,1.1,.9,[5,14,18,21,18,15,18],[0,0,0,0,-8,-22,-30],['#aebccb','#ffffff','#5f7085','#4aa3df'],'grad',[['m_carn',1,.2,1],['e_cat',.92,-.3,.8],['b_lung',1,-.1,.5],['d_eart',.87,-.85,.8],['d_tuft',0,-.1,1.2],['d_mane',.74,-.8,.7],...legs('l_paw',.2,.72,1)])},
 {n:'彩翼鳥獸',x:[8500,16500],hab:'air',w:2.6,ai:'shy',d:D(.48,.85,1,[4,10,18,21,18,14,14],[0,0,0,0,-4,-12,-18],['#e8475c','#ffe9c2','#ffb52e','#2f8fe0'],'grad',[['m_beak',1,.1,1],['e_round',.94,-.3,1],['b_lung',1,-.45,.3],['d_crest',.92,-1,.7],['w_bird',.58,-.5,1.5],['d_crest',0,0,1],['l_claw',.45,.8,.5]])},
];
for(const s of SP)s.st=calc(s.d);

class Ent{
 constructor(sp,x,y){this.sp=sp;this.d=sp.d;this.st=sp.st||calc(sp.d);this.x=x;this.y=y;this.vx=this.vy=0;this.face=Math.random()<.5?-1:1;this.fs=this.face;this.tilt=0;this.an=newAnim();this.hp=this.st.hpMax;this.hit=0;this.cd=0;this.poi=0;this.t=0;this.rest=rand(0,5);this.chase=0;this.mad=0;this.ix=0;this.iy=0;this.look=0;this.shape();}
 shape(){const g=geom(this.d),b=bounds(g);this.G=standG(this.d);this.hw=(b.r-b.l)/2;this.top=b.t;this.bot=b.b;this.rad=Math.max(12,(this.hw+(b.b-b.t)/2)/2);this.hd=place(g,1,0);this.hr=g[NS].r;}
 head(){const a=this.tilt*this.face,c=Math.cos(a),s=Math.sin(a),x=this.hd.x*this.face;return{x:this.x+x*c-this.hd.y*s,y:this.y+x*s+this.hd.y*c};}
 /* 移動:水裡游泳、陸地走路、天上飛 */
 move(dt,ix,iy,dash,jump){const st=this.st,wl=wlev(this.x),k=dash?1.65:1;let gy=ground(this.x);const inW=wl!=null&&this.y>wl;this.inW=inW;
  if(inW){const feet=gy-this.y<this.G+5,V=(st.legs&&feet?Math.max(st.swimV,st.walkV*.6):st.swimV)*k,a=Math.min(1,dt*3.2);let ty=iy*V;if(!iy&&st.lung&&!st.gill&&this.auto)ty=-45;this.vx+=(ix*V-this.vx)*a;this.vy+=(ty-this.vy)*a;this.y+=this.vy*dt;if(this.y<wl+1&&!(dash&&this.vy<-130)){if(this.vy<0)this.vy=0;this.y=wl+1;}this.gnd=feet;this.swim=!feet||!st.legs;if(jump&&this.y<wl+14){this.vy=-st.jumpV*.8;this.y=wl-1;}}
  else{const was=this.gnd,fly=st.canFly,V=(this.gnd||!fly?st.walkV:Math.max(st.walkV,300*Math.pow(st.mass/20,-.1)))*k;this.swim=false;const slope=(ground(this.x+14*(this.face))-gy)/14;const up=this.gnd&&slope<0?clamp(1+slope*.45,.5,1):1;
   this.vx+=(ix*V*up-this.vx)*Math.min(1,dt*(this.gnd?8:fly?2.6:1.4));
   if(this.gnd&&jump){this.vy=-st.jumpV;this.gnd=false;this.jmp=1;SFXat(this,'jump');}
   else if(fly&&!this.gnd&&this.flapOn){this.vy=Math.max(-270,this.vy-1700*dt);}
   this.vy+=1250*dt;if(fly&&!this.gnd&&this.vy>110&&!this.flapOn)this.vy=lerp(this.vy,iy>.4?330:110,Math.min(1,dt*6));
   this.y+=this.vy*dt;}
  this.x=clamp(this.x+this.vx*dt,90,WX-90);if(this.y<-2600){this.y=-2600;this.vy=Math.max(0,this.vy);}gy=ground(this.x);const w2=wlev(this.x),lim=gy-this.G;
  const nowW=w2!=null&&this.y>w2;
  if(!nowW){if(this.y>=lim||(this.gnd&&this.vy>=0&&lim-this.y<16&&!inW)){this.y=lim;this.vy=0;this.gnd=true;}else this.gnd=false;}
  else if(this.y>lim){this.y=lim;if(this.vy>0)this.vy=0;}
  if(nowW!==inW&&Math.abs(this.vy)>150&&w2!=null){burst(this.x,w2,14,'rgba(230,248,255,.9)',140,{g:300});SFXat(this,'splash');}
  if(Math.abs(ix)>.12)this.face=ix>0?1:-1;this.fs=lerp(this.fs,this.face,Math.min(1,dt*10));
  const sp=Math.hypot(this.vx,this.vy),an=this.an;let tt=0;if(nowW&&this.swim)tt=clamp(Math.atan2(this.vy,Math.abs(this.vx)+50),-.8,.8);else if(this.gnd)tt=clamp(Math.atan2(ground(this.x+this.face*40)-ground(this.x-this.face*40),80)*1,-.6,.6)*(st.legs?.75:1);else tt=clamp(this.vy/900,-.35,.4);
  this.tilt=lerp(this.tilt,tt,Math.min(1,dt*7));const legsDown=this.gnd&&st.legs;an.ground=legsDown?this.G:(!nowW&&!this.gnd&&st.legs?null:null);an.move=lerp(an.move,legsDown?clamp(Math.abs(this.vx)/(st.walkV*.8+1),0,1.15):0,Math.min(1,dt*9));an.walk-=this.vx*this.face*dt/(13*this.d.size+5);
  an.wave=lerp(an.wave,nowW&&this.swim?2+sp/st.swimV*5:(this.gnd&&!st.legs?Math.min(5,Math.abs(this.vx)/20):.6),Math.min(1,dt*5));stepAnim(an,dt,nowW&&this.swim?.8+sp/st.swimV*1.6:this.gnd&&!st.legs?1.8:1);
  an.flap=st.fly?(!this.gnd&&!nowW?(this.flapOn?Math.sin(an.t*17)*.75:-.1+Math.sin(an.t*2)*.08):.75):0;}
 draw(c,al){c.save();c.translate(this.x,this.y);const f=Math.abs(this.fs)<.18?.18*(this.fs<0?-1:1):this.fs;c.scale(f,1);c.rotate(this.tilt);if(al!=null)c.globalAlpha=al;drawAnimal(c,this.d,this.an,this.hit);c.restore();}
}
function SFXat(e,s){if(e.pl)SFX[s]();}

const Ani={id:'animal',
 start(){const S=G.S;this.drops=[];this.es=[];FX=[];this.dead=0;this.cdA=0;this.sg=0;
  this.p=new Ent({n:S.name,d:S.d},S.x==null?6500:S.x,S.y==null?200:S.y);this.p.pl=1;this.p.inv=3;this.auto=1;this.p.auto=1;this.fit();this.fosOK=new Set(S.fos);
  this.friends=DB.slots.map((s,i)=>s&&i!==G.slot&&s.stage==='animal'&&s.d?{n:s.name,d:s.d,st:calc(s.d),mine:1}:null).filter(Boolean);
  for(const f of this.friends){const s=f.st;f.ai=s.meat>.8?'hunt':s.atk>7?'brave':'shy';f.w=2.2;if(s.canFly&&s.lung){f.hab='air';f.x=[8700,17000];}else if(s.lung&&s.legs){f.hab='land';f.x=[8900,17000];}else if(s.gill||s.swim>0&&s.lung){f.hab='sea';f.x=[2600,7800];}else{f.hab='land';f.x=[8900,15000];}f.st=s;}
  this.z=this.zoom();this.cam={x:this.p.x,y:this.p.y};for(let i=0;i<16;i++)this.spawn(true);},
 store(){if(this.dead>0)return;G.S.x=this.p.x;G.S.y=this.p.y;},
 refit(){const S=G.S,k=S.hp/this.p.st.hpMax;this.p.d=S.d;this.p.st=calc(S.d);this.p.shape();this.p.inv=3;S.hp=k*this.p.st.hpMax;this.fit();},
 /* 換身體後如果在原地會窒息,就移到適合的地方 */
 fit(){const p=this.p,st=p.st,wl=wlev(p.x);if(st.lung&&!st.gill){if(wl!=null&&p.y>wl+60){p.y=wl+2;}G.S.air=100;}else if(st.gill&&!st.lung&&(wl==null||ground(p.x)-wl<p.G*1.3)){let b=7200;for(const L of LAKES)if(Math.abs(L.c-p.x)<Math.abs(b-p.x))b=L.c;p.x=b;p.y=wlev(b)+60;G.S.air=100;}
  p.y=Math.min(p.y,ground(p.x)-p.G);p.gnd=false;if(this.cam)this.cam={x:p.x,y:p.y};},
 zoom(){const p=this.p,e=Math.max(60,p.hw+p.rad);return clamp(Math.min(VW,VH*1.4)/1000,.55,1.4)*Math.pow(66/e,.5);},
 spawn(near){const p=this.p,hw=VW/2/this.z,g=G.S.grown;const side=Math.random()<.5?-1:1,x=clamp(p.x+side*(near?rand(350,hw*1.8):rand(hw+260,hw*1.8+300)),120,WX-120);if(Math.abs(x-p.x)<(near?320:hw+160))return;
  const wl=wlev(x),inS=x<SHORE&&wl===0&&ground(x)>170,inL=x>SHORE&&wl!=null&&ground(x)-wl>120,L=SP.concat(this.friends).filter(s=>x>=s.x[0]&&x<=s.x[1]&&!(s.min>g)&&(s.hab==='sea'?inS:s.hab==='lake'?inL:wl==null));if(!L.length)return;
  let t=0;for(const s of L)t+=s.w;t*=Math.random();let s=L[0];for(const q of L){t-=q.w;if(t<=0){s=q;break;}}
  /* 新手期附近的掠食者少一點 */if(s.ai==='hunt'&&this.es.filter(e=>e.sp.ai==='hunt').length>=(g<80?1:g<250?2:4))return;
  if(this.es.filter(e=>e.sp===s).length>=(s.mine?1:s.ai==='hunt'||s.st.mass>150?2:5))return;
  const n=1+(s.grp?Math.random()*(s.grp+1)|0:0);for(let i=0;i<n;i++){const X=clamp(x+i*rand(40,90),120,WX-120),w=wlev(X);if((s.hab==='sea'||s.hab==='lake')&&(w==null||ground(X)-w<90))continue;const e=new Ent(s,X,0);const gy=ground(X);
   e.y=s.hab==='sea'||s.hab==='lake'?(s.floor?gy-e.G:clamp(near||Math.random()<.5?rand(w+50,gy-e.G-10):p.y+rand(-400,400),w+40,gy-e.G-10)):s.hab==='air'?gy-rand(160,420):gy-e.G;e.hy=e.y;this.es.push(e);}},
 drop(x,y,k,n,sp){for(let i=0;i<n;i++)this.drops.push({x:x+rand(-sp,sp),y:y+rand(-sp/2,sp/4),k,vx:rand(-70,70),vy:rand(-150,-20),t:75,a:rand(0,TAU),amt:1});},
 hurt(e,dm,src){dm*=e.st.def;e.hp-=dm;e.hit=1;e.an.bite=e.an.bite||0;const P=src===this.p;burst(e.x,e.y,6,'#ff8f8f',110);if(P){floater(e.x,e.y+e.top-10,'-'+Math.max(1,Math.round(dm)),'#ffe08a');SFX.bite();e.mad=e.sp.ai==='shy'?0:8;e.scare=6;}if(src)e.foe=src;
  if(e.hp<=0&&!e.gone){e.gone=1;burst(e.x,e.y,20,e.d.c1,170);this.drop(e.x,e.y,'meat',clamp(Math.round(Math.pow(e.st.mass,.42)),1,9),e.rad);if(P){gain(Math.round(3+Math.pow(e.st.mass,.5)*1.4),e.x,e.y-30);count('kill',1,'kill');}}},
 hurtP(dm,e){const p=this.p,S=G.S;if(p.inv>0||this.dead>0)return;dm*=p.st.def;S.hp-=dm;p.hit=1;p.inv=.25;G.shake=.22;SFX.hurt();floater(p.x,p.y+p.top-8,'-'+Math.max(1,Math.round(dm)),'#ff8080');burst(p.x,p.y,6,'#ff8f8f',110);if(e){p.vx+=Math.sign(p.x-e.x)*90;if(p.st.thorn)this.hurt(e,p.st.thorn*1.6*Math.sqrt(p.d.size),p);}if(S.hp<=0)this.die('被'+(e?'「'+e.sp.n+'」打倒了':'打倒了'));},
 die(w){this.dead=2.8;G.S.deaths++;SFX.die();toast('💀 你'+w+'!從蛋裡孵出新的一隻…',3000);burst(this.p.x,this.p.y,30,G.S.d.c1,170);},
 reborn(){const S=G.S,p=this.p,st=p.st;S.hp=st.hpMax;S.food=Math.max(S.food,60);S.water=Math.max(S.water,70);S.sta=st.staMax;S.air=100;p.x=st.gill||!st.legs&&st.swim?(p.x>SHORE&&st.gill?LAKES.reduce((a,b)=>Math.abs(a.c-p.x)<Math.abs(b.c-p.x)?a:b).c:clamp(p.x+rand(-700,700),5200,7300)):Math.max(9300,p.x+rand(-600,600));const w=wlev(p.x);if(st.lung&&st.legs&&!st.gill)while(wlev(p.x)!=null)p.x+=60;p.y=wlev(p.x)!=null?wlev(p.x)+(st.gill?70:2):ground(p.x)-p.G;p.vx=p.vy=0;p.inv=4;this.es=[];this.cam={x:p.x,y:p.y};for(let i=0;i<14;i++)this.spawn(true);},
 /* 嘴巴附近的食物 */
 near(bad){const p=this.p,st=p.st,h=p.head(),R=p.hr+34+st.reach+10*p.d.size;let b=null,bd=1e9;const t=f=>{const ty=DIET[f.k][0];if(!!(ty==='p'?st.plant:st.meat)===!!bad)return;const d=Math.min(dist(f.x,f.y,h.x,h.y)-R,dist(f.x,f.y,p.x,p.y)-p.rad*1.25-20);if(d<0&&d<bd){bd=d;b=f;}};for(const f of FOODS)if(f.amt>0&&Math.abs(f.x-p.x)<400)t(f);for(const f of this.drops)if(!f.gone)t(f);return b;},
 canDrink(){const p=this.p;const L=lakeAt(p.x);return L&&p.y+p.G>L.y-34&&p.y<L.y+400?L:null;},
 update(dt){const S=G.S,p=this.p,st=p.st;stepFX(dt);S.time+=dt;this.z=lerp(this.z,this.zoom(),dt*2);
  for(const f of FOODS)if(f.amt<f.max){f.t+=dt;if(f.t>26){f.t=0;f.amt=f.max;}}
  if(this.dead>0){this.dead-=dt;if(this.dead<=0)this.reborn();}
  else{
   const A=axis(),dash=IN.hold.dash&&A.m>.1&&S.sta>1,jmp=took('jump');p.flapOn=st.canFly&&(IN.hold.jump||(!p.gnd&&!p.inW&&A.y<-.5))&&S.sta>1&&!p.gnd;
   p.hit=Math.max(0,p.hit-dt*4);p.inv-=dt;this.cdA-=dt;if(jmp&&p.gnd&&!p.inW)S.sta=Math.max(0,S.sta-5);
   p.move(dt,A.x,A.y,dash,jmp);
   const wl=wlev(p.x),head=p.head(),above=wl==null||p.y+p.top<wl+10||head.y-p.hr<wl+8,under=p.inW;
   const br=st.lung&&above||st.gill&&under;if(br&&!st.gill&&st.lung&&S.air<60&&this.wasU){burst(p.x,wl||p.y,10,'rgba(235,250,255,.9)',120,{g:200});}this.wasU=!br;
   if(!br&&S.air<35)toastEvery('air',under?'🫧 快沒氣了!往上游到水面呼吸!':'🫧 鰓在陸地上不能呼吸!快回水裡!',6);
   if(under&&!above&&Math.random()<dt*2.5)FX.push({x:head.x,y:head.y,vx:rand(-8,8),vy:-60,t:0,l:1.3,r:rand(2,4),col:'rgba(225,245,255,.65)'});
   const wat=under&&(st.gill||wl!==0)?0:under?.7:1;
   const why=tickNeeds(st,dt,{water:wat,breath:br,air:st.airMax,drown:under?'淹死了':'離開水太久,缺氧死了',dash:dash?24:p.flapOn?11:0});
   if(S.water<22)toastEvery('thirst',p.x<SHORE?'💧 好渴!海水太鹹不能喝,吃東西可以補水,或去湖邊':'💧 好渴!去找湖喝水',25);
   if(why)this.die(why);else this.act(dt,A);
   if(p.gnd&&!p.inW&&p.x>8600&&st.legs)done('land');if(st.lung&&st.legs)done('lung');if(p.x>16700&&p.gnd)done('snow');if(p.x<3000&&p.y>1150)done('deep');if(S.ms.land&&!st.legs&&st.swim>.5&&p.inW)done('back');if(st.canFly&&!p.gnd&&!p.inW&&ground(p.x)-p.y>320)done('fly');
   for(const f of FOS)if(!this.fosOK.has(f.id)&&dist(f.x,f.y,p.x,p.y)<p.rad+46){this.fosOK.add(f.id);S.fos.push(f.id);gain(25,f.x,f.y-20);burst(f.x,f.y,26,'#8ff7d2',190);SFX.dna();toast(`🧬 找到 DNA 化石!(${S.fos.length}/${FOS.length})`);done('fossil');}
  }
  this.ai(dt);
  for(const f of this.drops){f.t-=dt;const w=wlev(f.x),inW=w!=null&&f.y>w;f.vy+=(inW?50:900)*dt;if(inW){f.vy*=1-2.5*dt;f.vx*=1-2*dt;}f.x+=f.vx*dt;f.y+=f.vy*dt;const g=ground(f.x)-7;if(f.y>g){f.y=g;f.vy=0;f.vx*=1-8*dt;}if(f.t<0)f.gone=1;}
  this.drops=this.drops.filter(f=>!f.gone);
  const far=VW/2/this.z*2+600;this.es=this.es.filter(e=>!e.gone&&Math.abs(e.x-p.x)<far);if(this.es.length<17&&Math.random()<dt*2.2)this.spawn();
  const K=this.cam;K.x=lerp(K.x,clamp(p.x+p.vx*.35,VW/2/this.z,WX-VW/2/this.z),Math.min(1,dt*4));K.y=lerp(K.y,p.y+p.vy*.12-(p.inW?0:VH*.1/this.z),Math.min(1,dt*4));
  hud(dt,st);this.btnT=(this.btnT||0)-dt;if(this.btnT<0){this.btnT=.15;const f=this.near(),d=!f&&this.canDrink();$('#aEat').innerHTML=f?'🍽️<i>吃</i>':d?'💧<i>喝水</i>':'🍽️<i>吃</i>';$('#aEat').classList.toggle('dim',!f&&!d);$('#aJump').innerHTML=st.canFly?'🪽<i>飛</i>':'⤴️<i>跳</i>';}},
 act(dt){const S=G.S,p=this.p,st=p.st;
  if((took('atk')||IN.hold.atk)&&st.canAtk&&this.cdA<=0){if(S.sta<4){toastEvery('tired','⚡ 太累了,先休息一下',6);}else{this.cdA=.5;S.sta-=4;p.an.bite=1;const h=p.head();let b=null,bd=1e9;for(const e of this.es){const d=Math.min(dist(e.x,e.y,h.x,h.y),dist(e.x,e.y,p.x,p.y)-p.hw*.6)-e.rad,q=d+((e.x-p.x)*p.face<-10?30:0);if(d<42+26*p.d.size+st.reach*.5&&q<bd){bd=q;b=e;}}
   if(b){if((b.x-p.x)*p.face<0)p.face*=-1;p.vx+=p.face*110;this.hurt(b,st.dmg*rand(.85,1.15),p);if(st.venom)b.poi=5;b.vx+=Math.sign(b.x-p.x)*120*Math.min(1,st.mass/b.st.mass);}
   else{tone(260,180,.08,'sine',.08);for(const t of FLORA)if((t.k==='tree'||t.k==='palm')&&Math.abs(t.x-p.x)<p.hw+46&&Math.abs(p.y-t.y)<260){const f=FOODS.find(f=>f.par===t&&f.amt>0);if(f){f.amt=0;f.t=0;t.sh=1;this.drops.push({x:f.x,y:f.y,k:f.k,vx:rand(-30,30),vy:0,t:60,a:0});SFX.pop();break;}}}}}
  if((took('eat')||IN.hold.eat)&&!(this.eatT>G.time)){const f=this.near();if(f){const q=DIET[f.k],ok=q[0]==='p'?st.plant:st.meat;this.eatT=G.time+.36;p.an.bite=1;if(f.max){f.amt--;f.t=0;}else f.gone=1;const big=Math.pow(Math.max(1,st.mass/20),-.22);S.food=Math.min(100,S.food+q[1]*ok*big);S.water=Math.min(100,S.water+q[2]);/* 植物每兩口 1 DNA,肉和果實每口都有 */S.n.bite=(S.n.bite||0)+1;if(q[0]==='m')gain(2,f.x,f.y);else if(f.k==='fruit'||f.k==='coco'||S.n.bite%2===0)gain(1,f.x,f.y);burst(f.x,f.y,7,q[0]==='m'?'#ff8f8f':'#b5ef7a',90);SFX.eat();count('eat',8,'eat8');}
   else if(this.canDrink()){this.eatT=G.time+.3;p.an.bite=.6;S.water=Math.min(100,S.water+11);SFX.drink();burst(p.head().x,this.canDrink().y,5,'#bfeaff',70,{g:200});done('drink');}
   else{this.eatT=G.time+.5;const b=this.near(true);if(b)toastEvery('diet',!st.plant&&!st.meat?'你沒有嘴巴,不能吃東西,去 🧬 裝一個':DIET[b.k][0]==='p'?'你的嘴巴不能吃植物,去 🧬 換嘴巴':'你的嘴巴不能吃肉,去 🧬 換嘴巴',5);else if(p.inW&&wlev(p.x)===0&&!st.gill)toastEvery('salt','海水太鹹了,不能喝!',5);}}},
 ai(dt){const p=this.p,pm=p.st.mass,alive=!(this.dead>0);
  for(const e of this.es){const s=e.sp,d=dist(e.x,e.y,p.x,p.y),water=s.hab==='sea'||s.hab==='lake';e.hit=Math.max(0,e.hit-dt*4);e.cd-=dt;e.t-=dt;e.rest-=dt;e.mad-=dt;e.scare=(e.scare||0)-dt;
   if(e.poi>0){e.poi-=dt;e.hp-=dt*p.st.venom*2;if(Math.random()<dt*5)burst(e.x,e.y,1,'#b6f53c',40);if(e.hp<=0){this.hurt(e,1,p);continue;}}
   const pIn=p.inW,reach=water?pIn||wlev(p.x)!=null:s.hab==='air'?1:!pIn||ground(p.x)-wlev(p.x)<e.G;
   let mode='roam',T=null;
   if(e.mad>0&&alive&&reach&&d<700&&e.st.mass>pm*.35){mode='hunt';T=p;}
   else if(s.ai==='hunt'&&e.rest<=0){if(alive&&p.inv<=0&&reach&&d<430+e.rad&&e.st.mass>pm*.5){mode='hunt';T=p;}else{if(!e.tg||e.tg.gone||Math.random()<dt*.3){e.tg=null;if(Math.random()<dt*.5)for(const o of this.es)if(o!==e&&o.sp.ai!=='hunt'&&o.sp!==s&&o.st.mass<e.st.mass*1.1&&dist(o.x,o.y,e.x,e.y)<420&&(o.sp.hab===s.hab)){e.tg=o;break;}}if(e.tg){mode='hunt';T=e.tg;}}}
   if(mode!=='hunt'){if(e.scare>0&&(s.ai==='shy'||e.st.mass<=pm*.35)||alive&&s.ai==='shy'&&p.st.meat&&pm>e.st.mass*.5&&d<190+p.rad){mode='flee';T=p;}else if(e.foe&&e.foe!==p&&!e.foe.gone&&dist(e.foe.x,e.foe.y,e.x,e.y)<320){mode=s.ai==='shy'?'flee':'hunt';T=e.foe;}}
   let ix=0,iy=0,fast=false,jump=false;
   if(T){const dx=T.x-e.x,dy=T.y-e.y,m=Math.hypot(dx,dy)||1,q=mode==='flee'?-1:1;ix=dx/m*q;iy=dy/m*q;if(!water&&Math.abs(dx)>e.hw*.5)ix=Math.sign(dx)*q;fast=mode==='flee'?d<260:m>180;
    if(mode==='hunt'){e.chase+=dt;if(e.chase>6.5){e.chase=0;e.rest=rand(8,15);e.mad=0;e.foe=null;e.tg=null;}if(m<e.hw*.55+T.rad+26){ix*=.15;if(e.cd<=0&&e.st.canAtk){e.cd=1.15;e.an.bite=1;if(T===p)this.hurtP(e.st.dmg*lerp(.34,.58,clamp(G.S.grown/300,0,1)),e);else{this.hurt(T,e.st.dmg*.9,e);if(T.gone){e.rest=rand(8,14);e.tg=null;}}}}}}
   else{if(e.t<0){e.t=rand(2,5);const a=rand(0,TAU);e.ix=Math.random()<.35?0:Math.cos(a)<0?-.45:.45;e.iy=Math.sin(a)*.3;if(s.mine&&d<600)e.ix=Math.sign(p.x-e.x)*.4;}ix=e.ix;iy=e.iy;}
   /* 待在自己的環境 */
   const nx=e.x+Math.sign(ix||e.face)*(e.hw+50),w2=wlev(nx);
   if(water){const gy=ground(nx);if(w2==null||gy-w2<e.G+e.rad*.7+20){ix=-Math.sign(ix||e.face)*.6;e.ix=ix;e.t=2;}const w=wlev(e.x);if(w!=null){if(e.y<w+e.rad*.6+14)iy=Math.max(iy,.4);if(e.y>ground(e.x)-e.G-14&&!s.floor)iy=Math.min(iy,-.25);if(e.st.lung&&!e.st.gill&&!T)iy=clamp((w+150-e.y)/300,-.4,.4);}if(s.floor){iy=1;}}
   else{if(w2!=null&&ground(nx)-w2>e.G*.8){ix=0;e.ix=-Math.sign(e.face)*.45;e.t=2;if(!T)ix=e.ix;else if(mode==='flee')ix=-Math.sign(e.face);}
    if(s.hab==='air'){const al=ground(e.x)-e.y,want=T&&mode==='hunt'?ground(e.x)-T.y:230+60*Math.sin(G.time*.4+e.hw);e.flapOn=al<want;if(Math.abs(ix)<.3)ix=e.face*.5;if(e.gnd)jump=true;}
    else if(s.hop&&Math.abs(ix)>.1&&e.gnd&&Math.random()<dt*5)jump=.6;else if(T&&mode==='hunt'&&e.gnd&&T.y<e.y-90&&Math.random()<dt*1.5)jump=true;}
   const jv=e.st.jumpV;if(jump===.6){e.vy=-jv*.55;e.gnd=false;e.y-=1;jump=false;}
   if(e.x<200)ix=1;if(e.x>WX-200)ix=-1;
   const k=T?(fast?.92:.7):.6;e.move(dt,ix*k,iy*k,false,jump);
   if(!e.gone)for(const o of this.es)if(o!==e&&Math.abs(o.x-e.x)<(e.rad+o.rad)*.55&&Math.abs(o.y-e.y)<(e.rad+o.rad)*.5)e.vx+=Math.sign(e.x-o.x||1)*60*dt;}},

 /* ---------- 畫面 ---------- */
 draw(c){const z=this.z,K=this.cam,S=G.S,p=this.p,hw=VW/2/z,hh=VH/2/z,X0=K.x-hw,X1=K.x+hw,Y0=K.y-hh,Y1=K.y+hh,sx=x=>(x-X0)*z,sy=y=>(y-Y0)*z;
  const dt0=((S.time-(S.day0||0))/CONFIG.dayLen)%1,day=.5+.5*Math.cos(dt0*TAU),lit=smooth(day*2.3-.12),dusk=clamp(1-Math.abs(day-.27)*5,0,1);this.lit=lit;
  /* 天空 */
  const top=mix('#0a1030','#3f9fe8',lit),bot=mix(mix('#24305c','#cdeeff',lit),'#ff9f6b',dusk*.7),hor=clamp(sy(0),0,VH*1.6);
  const g=c.createLinearGradient(0,hor-VH*1.1,0,hor);g.addColorStop(0,top);g.addColorStop(1,bot);c.fillStyle=g;c.fillRect(0,0,VW,VH);
  if(hor>0){if(lit<.6){c.fillStyle='#fff';for(let i=0;i<60;i++){c.globalAlpha=(1-lit*1.6)*(.3+hash(i)*.6);c.fillRect(hash(i+1)*VW,hash(i+2)*hor*.9,2,2);}c.globalAlpha=1;}
   const a=dt0*TAU,ux=VW*.5+Math.sin(a)*VW*.42,uy=hor-Math.cos(a)*VH*.55-VH*.12;const sun=c.createRadialGradient(ux,uy,10,ux,uy,130);sun.addColorStop(0,'rgba(255,245,200,.95)');sun.addColorStop(.25,'rgba(255,235,160,.5)');sun.addColorStop(1,'rgba(255,230,150,0)');E(c,ux,uy,130,130,sun);const mx=VW-ux,my=hor+Math.cos(a)*VH*.55-VH*.12;if(lit<.7){c.globalAlpha=1-lit;c.beginPath();c.arc(mx,my,26,.9,-2.2);c.quadraticCurveTo(mx-8,my+10,mx+26*Math.cos(.9),my+26*Math.sin(.9));c.fillStyle='#f3f1dc';c.fill();c.globalAlpha=1;}
   for(let i=0;i<8;i++){const x=((hash(i+70)*2600-K.x*.08*z+G.time*5)%(VW+400)+VW+400)%(VW+400)-200,y=hor-VH*(.35+hash(i+80)*.5),r=26+hash(i)*28;c.fillStyle=`rgba(255,255,255,${.15+lit*.6})`;c.beginPath();c.ellipse(x,y,r*1.9,r*.6,0,0,TAU);c.ellipse(x-r*.7,y-r*.3,r*.8,r*.6,0,0,TAU);c.ellipse(x+r*.5,y-r*.45,r,r*.75,0,0,TAU);c.fill();}
   /* 遠山(兩層) */
   for(let L=0;L<2;L++){const k=.12+L*.16,col=mix(mix('#141d3a',L?'#6fa39a':'#9cc3d8',lit),'#b9607a',dusk*.3);c.fillStyle=col;c.beginPath();c.moveTo(0,VH);for(let x=0;x<=VW+20;x+=20){const w=(x+K.x*z*k)/(L?240:340);c.lineTo(x,hor+30-(L?60:130)-(n3(w,L*9,4)*(L?150:250)+n3(w*3,L*9,8)*34)*Math.min(1.2,z)+(K.y<-200?(K.y+200)*-.1*z*(1-L*.3):0));}c.lineTo(VW,VH);c.fill();}}
  c.save();c.scale(z,z);c.translate(-X0,-Y0);
  /* 水(後面) */
  const waters=[];if(X0<SHORE)waters.push({a:-50,b:SHORE,y:0,sea:1});for(const L of LAKES)if(L.x1>X0&&L.x0<X1)waters.push({a:L.x0-10,b:L.x1+10,y:L.y});
  const seaC=d=>d<700?mix('#37b6d0','#1668a8',d/700):d<1500?mix('#1668a8','#0a2350',(d-700)/800):mix('#0a2350','#050d26',Math.min(1,(d-1500)/500));
  const dl=t=>mix('#071330',t,.35+lit*.65);
  for(const w of waters){const a=Math.max(w.a,X0-10),b=Math.min(w.b,X1+10);if(Y1<w.y)continue;const y0=Math.max(w.y,Y0-5),g=c.createLinearGradient(0,y0,0,Y1+5);for(let i=0;i<=4;i++){const d=lerp(y0,Y1+5,i/4)-w.y;g.addColorStop(i/4,dl(w.sea?seaC(d):mix('#58c3c9','#1d6a7c',clamp(d/330,0,1))));}c.fillStyle=g;c.fillRect(a,y0,b-a,Y1+10-y0);}
  if(X0<SHORE&&Y1>0){/* 水中遠景與光線 */
   c.save();c.beginPath();c.rect(X0-5,Math.max(0,Y0-5),Math.min(X1+5,SHORE)-X0+5,Y1-Math.max(0,Y0-5)+10);c.clip();
   for(let L=0;L<2;L++){const k=.45+L*.2;c.fillStyle=`rgba(4,22,52,${.16+L*.1})`;c.beginPath();c.moveTo(X0-9,Y1+9);for(let x=X0-9;x<X1+40;x+=40){const u=x-K.x*(1-k)*1;c.lineTo(x,ground(clamp(x-hw*(L?.35:.7),0,SHORE-800))-120+L*70-n3(u/210,L*7,3)*240);}c.lineTo(X1+40,Y1+9);c.fill();}
   if(Y0<900)for(let i=0;i<9;i++){const x=Math.floor(X0/260)*260+i*260+Math.sin(G.time*.25+i)*50,al=.1*lit*(.6+.4*Math.sin(G.time*.6+i*2));const g=c.createLinearGradient(0,0,0,900);g.addColorStop(0,`rgba(225,255,250,${al})`);g.addColorStop(1,'rgba(225,255,250,0)');c.fillStyle=g;c.beginPath();c.moveTo(x,0);c.lineTo(x+70,0);c.lineTo(x-120,900);c.lineTo(x-330,900);c.fill();}
   c.restore();}
  /* 植物(後排) */
  const fl=FLORA.filter(f=>f.x>X0-170&&f.x<X1+170&&f.y>Y0-30&&f.y-640<Y1);for(const f of fl)if(f.h<.6)this.flora(c,f);
  /* 地面 */
  const gx=[];for(let x=Math.floor((X0-20)/20)*20;x<=X1+40;x+=20)gx.push(x);const gr=c.createLinearGradient(X0,0,X1,0),gt=c.createLinearGradient(X0,0,X1,0);const nl=.45+lit*.55;for(let i=0;i<=6;i++){const x=lerp(X0,X1,i/6);gr.addColorStop(i/6,mix('#0c1024',bio(x,2),nl));gt.addColorStop(i/6,mix('#0c1024',bio(x,3),nl));}
  const poly=(o,f)=>{c.fillStyle=f;c.beginPath();c.moveTo(gx[0],Y1+30);for(const x of gx)c.lineTo(x,Math.min(Y1+30,ground(x)+o+(o?(n3(x/90,o,5)-.5)*24:0)));c.lineTo(gx[gx.length-1],Y1+30);c.fill();};
  poly(0,gt);poly(13,gr);poly(70,'rgba(15,10,25,.16)');poly(170,'rgba(15,10,25,.18)');poly(330,'rgba(15,10,25,.25)');
  c.lineWidth=2.5;c.strokeStyle='rgba(255,255,255,.28)';c.beginPath();for(const x of gx)c.lineTo(x,ground(x)+1);c.stroke();
  for(let i=Math.floor(X0/90);i<X1/90;i++){const x=(i+hash(i))*90,y=ground(x)+30+hash(i+5)*130;E(c,x,y,5+hash(i+2)*9,4+hash(i+3)*5,'rgba(255,255,255,.09)','rgba(10,10,20,.15)',1);}
  for(const f of fl)if(f.h>=.6)this.flora(c,f);
  /* 食物 */
  const cf=p.st;for(const f of FOODS)if(f.amt>0&&f.x>X0-20&&f.x<X1+20&&f.y>Y0-20&&f.y<Y1+20)this.foodDraw(c,f,cf);
  for(const f of this.drops)this.foodDraw(c,f,cf);
  for(const f of FOS)if(!this.fosOK.has(f.id)&&f.x>X0-60&&f.x<X1+60){const y=f.y+Math.sin(G.time*2+f.id)*5,g=c.createRadialGradient(f.x,y,3,f.x,y,48);g.addColorStop(0,'rgba(143,247,210,.75)');g.addColorStop(1,'rgba(143,247,210,0)');E(c,f.x,y,48,48,g);c.save();c.translate(f.x,y);c.rotate(.4);c.lineCap='round';for(const s of[1,-1]){c.beginPath();for(let i=-8;i<=8;i++)c.lineTo(Math.sin(i*.55+G.time*2)*8*s,i*2.3);c.strokeStyle=s>0?'#e9fff6':'#39c79b';c.lineWidth=3.4;c.stroke();}c.restore();}
  /* 動物 */
  for(const e of this.es){if(e.x+e.hw<X0-60||e.x-e.hw>X1+60||e.y+e.rad*2+e.G<Y0-60||e.y+e.top>Y1+60)continue;e.draw(c);const y=e.y+e.top-e.rad*.3-16/z;if(e.sp.mine)label(c,e.x,y-8/z,'★ '+e.sp.n,z,'#ffe08a');else if(Math.abs(e.x-p.x)<330&&Math.abs(e.y-p.y)<260)label(c,e.x,y-8/z,e.sp.n,z,e.sp.ai==='hunt'?'#ffb3a8':'#fff');if(e.hp<e.st.hpMax)hpBar(c,e.x,y,54/z,e.hp/e.st.hpMax,z);}
  if(!(this.dead>0))p.draw(c,p.inv>.3&&Math.sin(G.time*18)>0?.55:1);
  /* 水(前面薄薄一層)與水面 */
  for(const w of waters){const a=Math.max(w.a,X0-10),b=Math.min(w.b,X1+10);if(Y1<w.y-20)continue;c.save();if(!w.sea){c.beginPath();c.moveTo(a,w.y-8);for(const x of gx)if(x>=w.a&&x<=w.b)c.lineTo(x,ground(x));c.lineTo(b,w.y-8);c.clip();}
   if(Y0<w.y+20){c.beginPath();c.moveTo(a,w.y+60);const wy=x=>w.y+Math.sin(x*.021+G.time*1.6)*(w.sea?4:1.6)+Math.sin(x*.05-G.time*2.1)*(w.sea?2:.8);let last=a;for(let x=a;x<=b;x+=14){if(w.sea&&ground(x)<-1)break;c.lineTo(x,wy(x));last=x;}c.lineTo(last,w.y+60);const g=c.createLinearGradient(0,w.y-5,0,w.y+60);g.addColorStop(0,'rgba(210,250,255,.38)');g.addColorStop(1,'rgba(120,215,235,0)');c.fillStyle=g;c.fill();c.beginPath();for(let x=a;x<=last;x+=14)c.lineTo(x,wy(x));c.strokeStyle='rgba(240,255,255,.85)';c.lineWidth=2.6;c.stroke();}c.restore();}
  /* 懸浮微粒、下雪 */
  if(K.y>0&&K.x<SHORE){for(let i=0;i<34;i++){const x=X0+((hash(i)*3000-X0*1+G.time*5)%(hw*2)+hw*2)%(hw*2),y=Y0+((hash(i+40)*3000-Y0+G.time*7)%(hh*2)+hh*2)%(hh*2);if(y>6&&x<SHORE-200)E(c,x,y,1.6,1.6,'rgba(225,250,255,.35)');}}
  if(K.x>15300){const n=clamp((K.x-15300)/900,0,1)*70|0;for(let i=0;i<n;i++){const x=X0+((hash(i)*3000-X0+Math.sin(G.time+i)*20+G.time*-30)%(hw*2)+hw*2)%(hw*2),y=Y0+((hash(i+40)*3000-Y0+G.time*(50+hash(i)*40))%(hh*2)+hh*2)%(hh*2);E(c,x,y,2+hash(i)*2,2+hash(i)*2,'rgba(255,255,255,.85)');}}
  drawFX(c,z);c.restore();
  /* 黑暗:夜晚、深海、沒有眼睛 */
  const dep=p.inW&&wlev(p.x)===0?clamp((K.y-850)/800,0,1)*.9:0,v=p.st.vis,nt=(1-lit)*.34,dd=v?Math.max(dep,nt):.93;const H=[{x:sx(p.x),y:sy(p.y),r:(v?170+Math.pow(v,.7)*130:150)*(1+p.st.light*.75)*Math.max(.75,z)}];for(const e of this.es)if(e.st.light)H.push({x:sx(e.x+e.face*e.hw),y:sy(e.y),r:120*z,a:.8});for(const f of FOS)if(!this.fosOK.has(f.id)&&f.x>X0&&f.x<X1)H.push({x:sx(f.x),y:sy(f.y),r:80*z,a:.8});darkness(c,dd,H,'#020818');
  this.map(c);},
 map(c){const w=Math.min(300,VW*.28),h=40,x0=VW/2-w/2,y0=mapTop;if(!this.mp||this.mp.w0!==w){const m=this.mp=document.createElement('canvas');m.w0=w;m.width=w*2;m.height=h*2;const q=m.getContext('2d');q.scale(2,2);const Y=y=>12+y/1900*h*.68;q.beginPath();q.roundRect?q.roundRect(0,0,w,h,10):q.rect(0,0,w,h);q.clip();q.fillStyle='rgba(8,24,44,.62)';q.fillRect(0,0,w,h);q.fillStyle='rgba(60,170,215,.75)';q.fillRect(0,Y(0),SHORE/WX*w,h);for(let i=0;i<w;i++){const x=i/w*WX;q.fillStyle=bio(x,3);const g=ground(x);q.fillRect(i,Y(g)-(g<0?g/-1900*-4:0),1.2,h);const l=wlev(x);if(l!=null&&x>SHORE){q.fillStyle='#5fd0e8';q.fillRect(i,Y(l)-1,1.2,3);}}}
  c.drawImage(this.mp,x0,y0,w,h);const px=x0+this.p.x/WX*w,py=clamp(y0+12+this.p.y/1900*h*.68,y0+4,y0+h-4);E(c,px,py,4.5,4.5,'#ff5d6c','#fff',2);label(c,VW/2,y0+h+15,bio(this.p.x,1),1);},
 foodDraw(c,f,st){const ok=DIET[f.k][0]==='p'?st.plant:st.meat,w=Math.sin(G.time*1.6+f.x)*2,x=f.x,y=f.y,n=f.max?f.amt/f.max:1;c.globalAlpha=ok?1:.6;
  switch(f.k){case'leaf':E(c,x+6+w,y,13*n+3,6,'#a8d048','#3f6a22',1.4,-.4);E(c,x-10+w,y+8,12*n+3,5.5,'#90bf3c','#3f6a22',1.4,.5);break;case'sea':break;case'berry':E(c,x,y,6,6,'#e8375a','#7a1230',1.2);E(c,x-2,y-2,1.7,1.7,'#ffd0da');break;case'grass':break;
   case'mush':F2(c,x,y,n);break;case'fruit':E(c,x,y,9,9.5,'#ff8a2c','#8c3a08',1.4);E(c,x-3,y-3,2.4,2.4,'#ffe2b8');E(c,x+3,y-10,4.5,2.4,'#58b040',null,0,-.5);break;case'coco':E(c,x,y,9,9.5,'#8a5a34','#44260f',1.5);E(c,x-3,y-3,2.4,2.4,'#c99a6a');break;
   case'algae':for(let i=0;i<5;i++){const a=i*TAU/5+f.x;E(c,x+Math.cos(a)*8*n+w,y+Math.sin(a)*6*n+w,6.5,6,'#6cc653','#25682c',1.2);E(c,x+Math.cos(a)*8*n+w-2,y+Math.sin(a)*6*n+w-2,2,1.6,'#d4ffb0');}break;
   case'meat':c.save();c.translate(x,y);c.rotate(Math.sin(f.a)*.5);E(c,0,0,12,8.5,'#e2525f','#7c1c2c',1.6);E(c,-2,-2,7,4,'#ff9a9a');c.lineCap='round';c.strokeStyle='#7c6a55';c.lineWidth=6;c.beginPath();c.moveTo(9,3);c.lineTo(18,7);c.stroke();c.strokeStyle='#fff6e2';c.lineWidth=4;c.stroke();E(c,19,5,3,3,'#fff6e2');E(c,18,9.5,3,3,'#fff6e2');c.restore();break;}
  c.globalAlpha=1;},
 flora(c,f){const s=f.s,x=f.x,y=f.y,t=G.time,nl=.5+this.lit*.5,q=h=>mix('#0c1430',h,Math.round((f.y>0&&f.x<SHORE?Math.max(nl,.6):nl)*12)/12);c.lineCap='round';f.sh=Math.max(0,(f.sh||0)-.03);const sh=f.sh*Math.sin(t*50)*4;
  switch(f.k){
  case'kelp':{const H=f.H,n=Math.max(4,H/46|0),pt=i=>[x+Math.sin(t*.9+i*.55+f.v*9)*i*2.6,y-H*i/n];c.beginPath();for(let i=0;i<=n;i++)c.lineTo(...pt(i));c.strokeStyle=q('#3c5a1e');c.lineWidth=8;c.stroke();c.strokeStyle=q('#7d9a35');c.lineWidth=4.5;c.stroke();for(let i=1;i<=n;i++){const[a,b]=pt(i),d=i%2?1:-1,w=Math.sin(t*1.2+i+f.v*5)*.2;E(c,a+d*17,b,20,6.5,q(i%3?'#86a83c':'#9cbc4a'),q('#3c5a1e'),1.3,d*(-.35)+w);}break;}
  case'grassw':{const a=FOODS.find(o=>o.par===f);f.fd=f.fd||a;const n=f.fd&&f.fd.amt<=0?.35:1;for(let i=-4;i<=4;i++){const h=(30+hash(f.v*50+i)*34)*s*n;c.beginPath();c.moveTo(x+i*5,y+4);c.quadraticCurveTo(x+i*6,y-h*.5,x+i*7+Math.sin(t*1.3+i*.4+f.v*9)*9,y-h);c.strokeStyle=q(i%2?'#3fae62':'#57c878');c.lineWidth=4;c.stroke();}break;}
  case'coral':{const col=q(pick2(['#ff6f7d','#ff9d4d','#c76ae0','#ffcf4d','#ff86c0'],f.v)),dk=shade(col,-.4);const ty=f.h*5%3|0;if(ty===0){const br=(X,Y,a,l,w,k)=>{const u=X+Math.cos(a)*l,v=Y+Math.sin(a)*l;c.beginPath();c.moveTo(X,Y);c.lineTo(u,v);c.strokeStyle=dk;c.lineWidth=w+3;c.stroke();c.strokeStyle=col;c.lineWidth=w;c.stroke();if(k){br(u,v,a-.45,l*.72,w*.74,k-1);br(u,v,a+.45,l*.72,w*.74,k-1);}else E(c,u,v,w*.7,w*.7,shade(col,.4));};br(x,y+4,-Math.PI/2,26*s,11*s,2);}else if(ty===1){for(const[a,b,r]of[[-16,-10,17],[14,-9,15],[0,-22,20]]){E(c,x+a*s,y+b*s,r*s,r*s*.9,col,dk,2);for(let i=0;i<5;i++)E(c,x+(a+Math.cos(i*1.3)*r*.5)*s,y+(b+Math.sin(i*1.3)*r*.45)*s,2.4,2.4,shade(col,.4));}}else{c.beginPath();c.moveTo(x,y+4);c.bezierCurveTo(x-60*s,y-30*s,x-46*s,y-78*s,x,y-74*s);c.bezierCurveTo(x+46*s,y-78*s,x+60*s,y-30*s,x,y+4);c.fillStyle=rgba(col,.75);c.fill();c.strokeStyle=dk;c.lineWidth=2.4;c.stroke();for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+i*13*s,y-30*s,x+i*12*s,y-(68-Math.abs(i)*8)*s);c.lineWidth=1.6;c.stroke();}}break;}
  case'anem':for(let i=-5;i<=5;i++){const w=Math.sin(t*1.6+i*.6)*6;c.beginPath();c.moveTo(x+i*3,y+3);c.quadraticCurveTo(x+i*5,y-16*s,x+i*7+w,y-(38-Math.abs(i)*2.5)*s);c.strokeStyle=q(f.v<.5?'#f28ac0':'#8ee0c0');c.lineWidth=6;c.stroke();E(c,x+i*7+w,y-(38-Math.abs(i)*2.5)*s,3.6,3.6,q('#fff0c8'));}break;
  case'tube':for(let i=-1;i<=1;i++){const h=(40+hash(f.v*9+i)*50)*s;c.fillStyle='#cfc4b8';c.strokeStyle='#4d4650';c.lineWidth=2;c.beginPath();c.rect(x+i*15-5,y-h,10,h+5);c.fill();c.stroke();for(let j=-2;j<=2;j++)E(c,x+i*15+j*3.2,y-h-7-(2-Math.abs(j))*3,3,8,'#e8304a','#7a0f24',1,j*.25);}break;
  case'glowpl':for(let i=-2;i<=2;i++){const h=(34+hash(f.v*30+i)*34)*s,X=x+i*10+Math.sin(t+i)*4;c.beginPath();c.moveTo(x+i*4,y+3);c.quadraticCurveTo(x+i*9,y-h*.5,X,y-h);c.strokeStyle='#2b5f86';c.lineWidth=3;c.stroke();const g=c.createRadialGradient(X,y-h,1,X,y-h,16);g.addColorStop(0,'rgba(120,255,240,.95)');g.addColorStop(1,'rgba(80,220,255,0)');E(c,X,y-h,16,16,g);}break;
  case'rock':{const col=q(f.x<SHORE?'#6b7686':f.x>15500?'#8f9bad':'#8b8478');c.beginPath();c.moveTo(x-34*s,y+6);c.quadraticCurveTo(x-36*s,y-22*s,x-12*s,y-30*s*(.7+f.v*.5));c.quadraticCurveTo(x+16*s,y-40*s*(.7+f.v*.4),x+30*s,y-12*s);c.quadraticCurveTo(x+38*s,y,x+34*s,y+6);c.closePath();c.fillStyle=LG(c,0,y-34*s,0,y+6,shade(col,.22),shade(col,-.25));c.fill();c.strokeStyle=shade(col,-.5);c.lineWidth=2;c.stroke();if(f.x>16000)E(c,x-2*s,y-27*s,18*s,6*s,'#f7fcff');break;}
  case'reed':for(let i=-2;i<=2;i++){const h=(52+hash(f.v*9+i)*40)*s,w=Math.sin(t*1.1+i+x)*4;c.beginPath();c.moveTo(x+i*6,y+3);c.quadraticCurveTo(x+i*7,y-h*.6,x+i*9+w,y-h);c.strokeStyle=q(i%2?'#5f9a3c':'#7bb44a');c.lineWidth=3.4;c.stroke();if(i%2===0)E(c,x+i*9+w,y-h-7,3.6,10,q('#7a4a24'));}break;
  case'tuft':{const a=f.fd=f.fd||FOODS.find(o=>o.par===f),n=a.amt<=0?.3:1,sn=f.x>15800;for(let i=-4;i<=4;i++){const h=(20+hash(f.v*40+i)*18)*s*n;c.beginPath();c.moveTo(x+i*4-2,y+3);c.quadraticCurveTo(x+i*5,y-h*.6,x+i*7+Math.sin(t*1.5+i+x)*2.5,y-h);c.quadraticCurveTo(x+i*5+3,y-h*.4,x+i*4+3,y+3);c.fillStyle=q(sn?(i%2?'#9cc0a8':'#b8d4c2'):f.x<8950?(i%2?'#a8b050':'#c0c468'):i%2?'#4c9a34':'#66b844');c.fill();}break;}
  case'flower':{const col=pick2(['#ff7aa8','#ffd84d','#b78cff','#ffffff','#ff8a5c'],f.v);for(let i=-1;i<=1;i++){const X=x+i*13+Math.sin(t*1.4+i+x)*2,Y=y-(22+hash(f.v*7+i)*16);c.beginPath();c.moveTo(x+i*9,y+2);c.lineTo(X,Y);c.strokeStyle=q('#4c9a34');c.lineWidth=2.4;c.stroke();for(let j=0;j<5;j++)E(c,X+Math.cos(j*1.256)*4.6,Y+Math.sin(j*1.256)*4.6,3.6,3.6,q(col));E(c,X,Y,3,3,q('#f0a020'));}break;}
  case'mush':break;
  case'bush':{const b=q(f.x>15500?'#6a9a86':f.x>12300?'#3a8044':'#55a53e');for(const[a,h,r]of[[-24,-16,20],[24,-16,20],[0,-26,26]])E(c,x+a*s+sh,y+h*s,r*s,r*s*.88,b,shade(b,-.45),2);for(const[a,h,r]of[[-26,-21,11],[18,-22,11],[-5,-35,14]])E(c,x+a*s,y+h*s,r*s,r*s*.6,shade(b,.16));break;}
  case'tree':{const H=f.H,b=q(f.x>12300?pick2(['#2f7a40','#3f8f48','#4a9440'],f.v):pick2(['#58a83c','#6cb844','#8abf48'],f.v)),w=q('#6e4a2c');c.beginPath();c.moveTo(x-13*s,y+6);c.quadraticCurveTo(x-7*s,y-H*.4,x-8*s,y-H);c.lineTo(x+8*s,y-H);c.quadraticCurveTo(x+7*s,y-H*.4,x+15*s,y+6);c.closePath();c.fillStyle=LG(c,x-12*s,0,x+12*s,0,shade(w,.15),shade(w,-.25));c.fill();c.strokeStyle=shade(w,-.5);c.lineWidth=2;c.stroke();const k=Math.sin(t*.7+x)*2+sh;const bl=[[-52,-4,40],[52,-4,40],[-28,-38,44],[30,-40,44],[0,-12,52],[0,-62,38]];for(const[a,h,r]of bl)E(c,x+a*s+k,y-H+h*s,r*s+2.5,r*s*.86+2.5,shade(b,-.45));for(const[a,h,r]of bl)E(c,x+a*s+k,y-H+h*s,r*s,r*s*.86,b);for(const[a,h,r]of bl)E(c,x+(a-7)*s+k,y-H+(h-11)*s,r*s*.6,r*s*.42,shade(b,.13));break;}
  case'palm':{const H=f.H,w=q('#a37c4c'),X=x+22*s;c.beginPath();c.moveTo(x,y+6);c.quadraticCurveTo(x-6*s,y-H*.5,X,y-H);c.strokeStyle=shade(w,-.45);c.lineWidth=15*s;c.stroke();c.strokeStyle=w;c.lineWidth=11*s;c.stroke();for(let i=0;i<7;i++){const a=-2.95+i*.46+Math.sin(t*.8+i)*.04,L=86*s,ex=X+Math.cos(a)*L+sh,ey=y-H+Math.sin(a)*L*.55+30*s;c.beginPath();c.moveTo(X,y-H);c.quadraticCurveTo(X+Math.cos(a)*L*.6,y-H+Math.sin(a)*L*.95,ex,ey);c.quadraticCurveTo(X+Math.cos(a)*L*.5,y-H+Math.sin(a)*L*.5+6,X,y-H+7);c.fillStyle=q(i%2?'#4fa03e':'#68b84a');c.fill();c.strokeStyle=q('#2a6428');c.lineWidth=1.6;c.stroke();}break;}
  case'pine':{const H=(130+f.v*90)*s,b=q('#2f6b55'),sn=f.x>15500;c.fillStyle=q('#5a4030');c.fillRect(x-6*s,y-28*s,12*s,34*s);for(let i=0;i<4;i++){const w=(54-i*11)*s,Y=y-18*s-i*H*.21;c.beginPath();c.moveTo(x-w,Y);c.quadraticCurveTo(x,Y+9*s,x+w,Y);c.lineTo(x,Y-H*.36);c.closePath();c.fillStyle=LG(c,x-w,0,x+w,0,shade(b,.16),shade(b,-.2));c.fill();c.strokeStyle=shade(b,-.5);c.lineWidth=1.8;c.stroke();if(sn){c.beginPath();c.moveTo(x-w*.55,Y-H*.17);c.lineTo(x,Y-H*.36);c.lineTo(x+w*.55,Y-H*.17);c.quadraticCurveTo(x+w*.2,Y-H*.2,x,Y-H*.14);c.quadraticCurveTo(x-w*.2,Y-H*.2,x-w*.55,Y-H*.17);c.fillStyle=q('#f4faff');c.fill();}}break;}
  }c.lineCap='butt';},
};
/* 小地圖放在目標文字的下面 */
let mapTop=70;setInterval(()=>{if(G.mode===Ani&&!Ed.on)mapTop=$('#goal').getBoundingClientRect().bottom+8;},500);
const pick2=(a,v)=>a[Math.min(a.length-1,v*a.length|0)];
function F2(c,x,y,n){c.fillStyle='#fff3dc';c.strokeStyle='#7a5a40';c.lineWidth=1.4;c.beginPath();c.rect(x-4,y-4,8,16);c.fill();c.stroke();c.beginPath();c.moveTo(x-17*n,y-2);c.quadraticCurveTo(x-13*n,y-21,x,y-21);c.quadraticCurveTo(x+13*n,y-21,x+17*n,y-2);c.quadraticCurveTo(x,y+4,x-17*n,y-2);c.fillStyle='#e2503c';c.fill();c.strokeStyle='#7c1c14';c.stroke();E(c,x-6*n,y-10,3,2.4,'#fff');E(c,x+5*n,y-13,2.6,2,'#fff');E(c,x+9*n,y-6,2,1.6,'#fff');}
