'use strict';
/* ===== 共用小工具 ===== */
const TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const rand=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.random()*a.length|0];
const dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const hash=n=>{const s=Math.sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s);};
const _rgb=new Map(), _col=new Map(), _p2=new Map();
function rgb(h){let v=_rgb.get(h);if(!v){const n=parseInt(h.slice(1),16);v=[n>>16,(n>>8)&255,n&255];_rgb.set(h,v);}return v;}
function keep(k,v){if(_col.size>4000)_col.clear();_col.set(k,v);return v;}
const hex=c=>'#'+c.map(x=>Math.round(clamp(x,0,255)).toString(16).padStart(2,'0')).join('');
/* shade: 負的變暗、正的變亮 */
function shade(h,a){const k=h+a;return _col.get(k)||keep(k,hex(rgb(h).map(x=>lerp(x,a<0?0:255,Math.abs(a)))));}
function mix(a,b,t){const A=rgb(a),B=rgb(b);return hex(A.map((x,i)=>lerp(x,B[i],t)));}
function rgba(h,a){const c=rgb(h);return `rgba(${c[0]},${c[1]},${c[2]},${a})`;}
function path(s){let p=_p2.get(s);if(!p){if(_p2.size>1500)_p2.clear();p=new Path2D(s);_p2.set(s,p);}return p;}
/* F: 畫 SVG 路徑;E: 橢圓;LG: 線性漸層 */
function F(c,s,fill,stroke,lw){const p=path(s);if(fill){c.fillStyle=fill;c.fill(p);}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw||1.2;c.stroke(p);}}
function E(c,x,y,rx,ry,fill,stroke,lw,rot){c.beginPath();c.ellipse(x,y,Math.abs(rx),Math.abs(ry),rot||0,0,TAU);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw||1.2;c.stroke();}}
function LG(c,x0,y0,x1,y1,a,b){const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g;}
function star(c,x,y,r,fill,stroke){c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke();}}

/* ===== 零件 =====
 座標:fwd 零件 +x 朝前;其他零件 +x 朝「身體外面」,+y 朝前
 k={m 主色,d 深,l 亮,o 外框,b 身體色,bl 身體亮,bd 身體暗}
 st: c=細胞 a=動物 ca=都可以;w=重量 far=有另一側的一對 back=畫在身體後面 */
function blinkEye(c,an,r,k){if(!(an.blink>0))return false;E(c,0,0,r,r,k.b,k.o,1);F(c,`M${-r*.7} 1Q0 ${r*.7} ${r*.7} 1`,null,k.o,1.4);return true;}
const TOOTH='#fffdf0',TEDGE='#8a7f66',MOUTH='#7c2433';
const PARTS={
/* ---- 動物:嘴 ---- */
m_herb:{n:'草食嘴',cat:'mouth',st:'a',cost:8,w:.6,fwd:1,plant:1,atk:1,draw(c,k,an){const o=an.bite*5;E(c,0,5+o,9,5.5,k.bd,k.o);E(c,1,0,12,8.5,LG(c,0,-9,0,8,k.bl,k.b),k.o);F(c,'M-7 4Q3 9 11 3',null,k.o,1.5);F(c,'M5 5.5h3.4v4h-3.4zM8.8 4.6h3v3.6h-3z',TOOTH,TEDGE,.7);E(c,7,-3,1.5,1.1,k.o);}},
m_omni:{n:'雜食嘴',cat:'mouth',st:'a',cost:15,w:.7,fwd:1,plant:.8,meat:.8,atk:3,draw(c,k,an){const o=an.bite*6;F(c,`M-9 2Q0 ${14+o*1.4} 12 ${4+o}Q4 ${6+o} -9 2Z`,k.bd,k.o);F(c,`M-8 1L11 1L9 ${3+o}Q0 ${7+o} -8 2Z`,MOUTH);F(c,'M-9 2C-11 -8 4 -11 11 -5Q15 -1 12 3Q2 7 -9 2Z',LG(c,0,-9,0,5,k.bl,k.b),k.o);F(c,'M4 4.6l1.8 5 1.8-5.6zM-3 5l1.4 3 1.5-3z',TOOTH,TEDGE,.6);E(c,9,-3,1.3,1,k.o);}},
m_carn:{n:'肉食顎',cat:'mouth',st:'a',cost:18,w:1,fwd:1,meat:1,atk:6,draw(c,k,an){const a=.16+an.bite*.5;c.save();c.rotate(a);F(c,'M-8 1Q6 12 19 4L18 1Z',k.bd,k.o);F(c,'M2 3l1.6-5 2 5zM7 3.4l1.6-5 2 5zM12 3l1.6-5 2 4.6z',TOOTH,TEDGE,.6);c.restore();F(c,'M-6 2L14 1L10 6Q2 7 -6 2Z',MOUTH);c.save();c.rotate(-a*.35);F(c,'M1 1l2 6 2.2-6zM7 1l2 6 2.2-6zM13 0l2 5.6 2-5.8z',TOOTH,TEDGE,.6);F(c,'M-9 2C-11 -10 6 -13 18 -5Q22 -1 19 1Q6 4 -9 2Z',LG(c,0,-10,0,3,k.bl,k.b),k.o);E(c,15,-3.6,1.5,1.1,k.o);c.restore();}},
m_croc:{n:'長吻巨顎',cat:'mouth',st:'a',cost:32,w:2.2,fwd:1,meat:1.1,atk:10,draw(c,k,an){const a=.1+an.bite*.5;c.save();c.rotate(a);F(c,'M-8 0Q14 12 38 4Q40 2 37 0Z',k.bd,k.o);for(let i=0;i<7;i++)F(c,`M${4+i*4.6} 1l1.5-4.6 1.6 4.6z`,TOOTH,TEDGE,.5);c.restore();c.save();c.rotate(-a*.5);for(let i=0;i<7;i++)F(c,`M${6+i*4.4} 0l1.6 5 1.6-5z`,TOOTH,TEDGE,.5);F(c,'M-10 1C-11 -11 6 -11 14 -6Q28 -5 36 -7Q43 -5 40 0Q14 4 -10 1Z',LG(c,0,-10,0,3,k.bl,k.b),k.o);E(c,36,-5,1.8,1.2,k.o);c.restore();}},
m_beak:{n:'鳥喙',cat:'mouth',st:'a',cost:16,w:.4,fwd:1,plant:.9,meat:.6,atk:4,draw(c,k,an){const a=an.bite*.45;c.save();c.rotate(a+.06);F(c,'M-4 -1Q4 9 15 4L4 0Z',k.d,k.o);c.restore();c.save();c.rotate(-a*.6);F(c,'M-6 2C-8 -9 8 -11 20 1Q23 6 20 8Q16 2 -6 2Z',LG(c,0,-8,0,5,k.l,k.m),k.o);E(c,3,-3,1.5,.9,k.o,null,0,-.3);c.restore();}},
m_trunk:{n:'長鼻子',cat:'mouth',st:'a',cost:24,w:1.4,fwd:1,plant:1.2,atk:2,reach:40,draw(c,k,an){const s=Math.round(Math.sin(an.t*1.6)*4-an.bite*14);E(c,-1,6,8,5,k.bd,k.o);const p=`M-6 -6C14 -12 22 4 ${18+s*.4} 22Q${17+s} 36 ${26+s} 37`;c.lineCap='round';F(c,p,null,k.o,13);F(c,p,null,k.b,10.4);F(c,p,null,k.bl,3);for(let i=0;i<4;i++)F(c,`M${11+i*.8} ${6+i*6}q5 1 9 -1`,null,k.bd,1.2);E(c,28+s,37,2.5,4.8,k.bd,k.o,1);c.lineCap='butt';}},
/* ---- 眼睛 ---- */
e_round:{n:'圓圓眼',cat:'eye',st:'a',cost:5,w:.1,fwd:1,vis:1,draw(c,k,an){if(blinkEye(c,an,7,k))return;E(c,0,0,7,7,'#fff',k.o,1.2);E(c,1.6,.4,4.4,4.6,k.m,k.d,.6);E(c,2,.4,2.6,2.8,'#16121c');E(c,.8,-1.6,1.5,1.5,'#fff');E(c,3.2,1.9,.7,.7,'#fff');}},
e_cat:{n:'貓眼',cat:'eye',st:'a',cost:9,w:.1,fwd:1,vis:1.4,draw(c,k,an){if(blinkEye(c,an,7,k))return;F(c,'M-8 1Q-1 -8 8 -2Q4 7 -8 1Z',LG(c,0,-6,0,5,k.l,k.m),k.o,1.5);E(c,1,-.6,1.5,3.8,'#16121c');E(c,-1.2,-2,1.2,1,'#fff');}},
e_angry:{n:'兇狠眼',cat:'eye',st:'a',cost:9,w:.1,fwd:1,vis:1.2,draw(c,k,an){if(blinkEye(c,an,7,k))return;E(c,0,0,7,6.6,'#fff7d8',k.o,1.2);E(c,2,.6,3.6,3.8,k.m);E(c,2.4,.8,2,2.2,'#16121c');E(c,1.2,-.4,1,1,'#fff');F(c,'M-9 -8Q4 -8 9 1L8 -5Q2 -11 -8 -10Z',k.bd,k.o,1);}},
e_sleep:{n:'愛睏眼',cat:'eye',st:'a',cost:6,w:.1,fwd:1,vis:.9,draw(c,k,an){if(blinkEye(c,an,7,k))return;E(c,0,0,7.4,7,'#fff',k.o,1.2);E(c,1.4,1.8,4,4,k.m);E(c,1.6,2,2.4,2.4,'#16121c');E(c,.4,.6,1.2,1.2,'#fff');F(c,'M-7.6 .4C-8 -10 8 -10 7.6 .4Q0 -2 -7.6 .4Z',k.b,k.o,1);F(c,'M-6 -4l-4 -2M-2 -7l-2 -4',null,k.o,1);}},
e_stalk:{n:'長柄眼',cat:'eye',st:'a',cost:12,w:.3,vis:1.6,draw(c,k,an){const s=Math.round(Math.sin(an.t*2+1)*8)/4;c.lineCap='round';const p=`M-2 0Q10 ${-s} 18 ${s}`;F(c,p,null,k.o,7);F(c,p,null,k.b,4.8);E(c,21,s,7,7,'#fff',k.o,1.2);E(c,22,s+2,4.2,4,k.m);E(c,22.4,s+2.4,2.4,2.3,'#16121c');E(c,23,s,1.2,1.2,'#fff');c.lineCap='butt';}},
e_bug:{n:'複眼',cat:'eye',st:'a',cost:14,w:.2,fwd:1,vis:1.9,draw(c,k){E(c,0,0,9,10,LG(c,-5,-9,5,9,k.l,k.d),k.o,1.3,.2);for(let y=-6;y<=6;y+=4)for(let x=-6;x<=6;x+=4)if(x*x/60+y*y/75<.8)E(c,x,y,1.5,1.5,'rgba(22,18,28,.35)');E(c,-3,-5,2.6,1.7,'rgba(255,255,255,.75)',null,0,-.5);}},
/* ---- 呼吸 ---- */
b_gill:{n:'鰓',cat:'breath',st:'a',cost:8,w:.2,fwd:1,gill:1,desc:'在水裡呼吸,上岸會缺氧',draw(c,k,an){const o=Math.round(4+Math.sin(an.t*3)*3)/4;for(let i=0;i<3;i++)F(c,`M${-i*5+4} -9Q${-i*5-4-o} 0 ${-i*5+4} 9Q${-i*5+1} 0 ${-i*5+4} -9Z`,'#a83a4e',k.o,1);}},
b_lung:{n:'肺(鼻孔)',cat:'breath',st:'a',cost:20,w:.8,fwd:1,lung:1,sta:8,desc:'呼吸空氣,在水裡要浮上來換氣',draw(c,k,an){const o=.4*Math.sin(an.t*2);E(c,-3,0,2.3+o,1.7+o*.6,'#2b1a22',k.bd,1,-.5);E(c,3.4,-1,2.3+o,1.7+o*.6,'#2b1a22',k.bd,1,-.5);}},
b_blow:{n:'噴氣孔',cat:'breath',st:'a',cost:38,w:1.2,lung:1,air:1.5,desc:'像鯨魚:呼吸空氣,憋氣時間多 1.5 倍',draw(c,k){E(c,0,0,2.4,6.5,k.bd,k.o,1);E(c,.6,0,1.3,4,'#22141c');}},
/* ---- 移動 ---- */
l_paw:{n:'肉掌腿',cat:'move',st:'a',cost:14,w:2,leg:1,far:1,len:58,th:8,tl:4.6,foot:'paw',walk:1,jump:.5},
l_hoof:{n:'蹄腿',cat:'move',st:'a',cost:20,w:1.8,leg:1,far:1,len:70,sta:5,th:7.5,tl:3.4,foot:'hoof',walk:1.4,jump:.6},
l_claw:{n:'利爪腿',cat:'move',st:'a',cost:24,w:2.2,leg:1,far:1,len:62,th:9.5,tl:4,foot:'claw',walk:1.2,jump:.7,atk:2},
l_frog:{n:'蹼腿',cat:'move',st:'a',cost:20,w:1.6,leg:1,far:1,len:50,th:8,tl:4,foot:'web',walk:.8,swim:.6,jump:1,desc:'走路、游泳都可以'},
l_bug:{n:'昆蟲腿',cat:'move',st:'a',cost:12,w:.8,leg:1,far:1,len:54,th:4,tl:2.4,foot:'bug',walk:.7,jump:.5},
l_col:{n:'柱子腿',cat:'move',st:'a',cost:18,w:5,leg:1,far:1,len:54,th:12,tl:9,foot:'col',walk:.9,jump:.1},
f_side:{n:'胸鰭',cat:'move',st:'a',cost:8,w:.5,fwd:1,far:1,swim:.6,draw(c,k,an){c.rotate(Math.sin(an.t*3.2)*.28);F(c,'M5 -4C2 8 -12 24 -26 26C-24 14 -16 0 -5 -6Z',LG(c,0,-4,-18,24,k.m,k.l),k.o);F(c,'M0 0Q-8 12 -20 21M-3 -2Q-12 6 -22 17',null,k.d,1);}},
f_back:{n:'背鰭',cat:'move',st:'a',cost:8,w:.5,back:1,swim:.4,draw(c,k){F(c,'M-5 16Q10 8 28 -14Q14 -12 -5 -20Z',LG(c,0,0,26,0,k.m,k.l),k.o);F(c,'M0 8Q10 2 20 -8M0 0Q8 -4 16 -9M0 -8Q5 -10 10 -11',null,k.d,1);}},
f_tail:{n:'魚尾鰭',cat:'move',st:'a',cost:10,w:.7,back:1,swim:1.1,draw(c,k,an){c.rotate(Math.sin(an.t*4-1)*.16);F(c,'M-8 -4C10 -8 20 -24 34 -26C28 -12 26 -4 27 0C26 4 28 12 34 26C20 24 10 8 -8 4Z',LG(c,-4,0,32,0,k.m,k.l),k.o);F(c,'M4 -3Q18 -10 28 -20M6 0H23M4 3Q18 10 28 20',null,k.d,1);}},
f_fluke:{n:'鯨尾',cat:'move',st:'a',cost:28,w:2,back:1,swim:1.9,draw(c,k,an){c.scale(1,.8+Math.sin(an.t*4)*.25);F(c,'M-10 -5C6 -4 12 -20 32 -32C32 -16 24 -6 20 0C24 6 32 16 32 32C12 20 6 4 -10 5Z',LG(c,0,-30,0,30,k.l,k.m),k.o);F(c,'M0 0H16',null,k.d,1.2);}},
w_bird:{n:'羽毛翅膀',cat:'move',st:'a',cost:45,w:1.2,far:1,wing:1,fly:1,desc:'太重就飛不起來',draw(c,k,an){c.rotate(an.flap);F(c,'M-4 8C10 18 34 8 60 -22C62 -32 52 -30 46 -27C48 -38 38 -36 33 -32C33 -41 22 -38 18 -32C14 -38 2 -30 -4 -10Z',LG(c,0,10,30,-34,k.m,k.l),k.o);F(c,'M44 -25Q34 -12 22 -6M32 -30Q24 -16 12 -9M18 -31Q12 -20 4 -12M2 4Q20 8 40 -8',null,k.d,1.1);}},
w_bat:{n:'膜翼',cat:'move',st:'a',cost:45,w:1,far:1,wing:1,fly:1,desc:'太重就飛不起來',draw(c,k,an){c.rotate(an.flap);F(c,'M-4 6C12 12 34 4 62 -6Q50 -12 50 -28Q36 -22 32 -36Q18 -24 8 -32Q8 -18 -4 -8Z',LG(c,0,6,30,-34,k.m,k.l),k.o);F(c,'M-2 4C12 10 34 3 60 -6M10 6Q30 -6 49 -26M6 5Q20 -10 31 -34M2 3Q8 -14 8 -30',null,k.d,1.8);}},
/* ---- 武器 ---- */
h_horn:{n:'尖角',cat:'weapon',st:'a',cost:14,w:.8,atk:3,draw(c,k){F(c,'M-3 -6C12 -6 24 0 32 14C18 10 6 10 -3 6Z',LG(c,0,0,30,10,k.m,k.l),k.o);F(c,'M5 -5q3 5 1 11M11 -4q3 5 1 11M17 -1q2 4 0 9',null,k.d,1);}},
h_antler:{n:'鹿角',cat:'weapon',st:'a',cost:22,w:1.4,far:1,atk:3.5,draw(c,k){c.lineCap=c.lineJoin='round';const p='M-2 0Q14 -4 22 -16Q30 -24 44 -22M14 -5Q22 4 34 4M24 -18Q26 -30 34 -36M34 -22Q42 -14 48 -12';F(c,p,null,k.o,6);F(c,p,null,k.m,3.8);F(c,p,null,k.l,1.2);c.lineCap='butt';}},
h_ram:{n:'捲角',cat:'weapon',st:'a',cost:22,w:2,atk:3.5,arm:.4,draw(c,k){c.lineCap='round';const p='M-2 -4C16 -20 36 -4 28 12C20 28 2 20 8 8Q12 2 17 8';F(c,p,null,k.o,11);F(c,p,null,k.m,8.6);F(c,p,null,k.l,2.4);c.lineCap='butt';}},
h_tusk:{n:'獠牙',cat:'weapon',st:'a',cost:16,w:.7,fwd:1,atk:3.5,draw(c,k){F(c,'M-5 -2C2 12 16 12 24 -8C18 2 8 2 4 -5Z','#fff8e2','#8a7a55',1.2);F(c,'M0 2Q10 8 19 -1',null,'#d9c79a',1.2);}},
h_spike:{n:'尖刺',cat:'weapon',st:'ca',cost:10,w:.4,atk:2,thorn:1.5,desc:'咬你的敵人會被刺傷',draw(c,k){F(c,'M-3 -5L24 0L-3 5Z',LG(c,0,0,22,0,k.m,k.l),k.o);F(c,'M0 1.5L18 .3',null,k.d,1);}},
t_club:{n:'尾槌',cat:'weapon',st:'a',cost:26,w:4,back:1,atk:5,draw(c,k){F(c,'M-6 -4H14V4H-6Z',k.b,k.o);F(c,'M18 -9l3 -10 6 8zM30 -8l9 -6 -2 10zM18 9l3 10 6 -8zM30 8l9 6 -2 -10z',k.l,k.o,1);E(c,24,0,14,11,LG(c,0,-12,0,12,k.l,k.d),k.o);}},
t_sting:{n:'毒刺',cat:'weapon',st:'a',cost:30,w:.6,back:1,atk:2,venom:3,desc:'攻擊會讓敵人中毒',draw(c,k,an){E(c,6,0,9,7,LG(c,0,-7,0,7,k.l,k.m),k.o);F(c,'M12 -4Q24 -4 30 6Q20 4 12 4Z',k.d,k.o);E(c,31,8+Math.sin(an.t*3)*1.5,2,2.6,'#9be53c');}},
h_pinch:{n:'大鉗子',cat:'weapon',st:'a',cost:28,w:2.4,far:1,atk:6,draw(c,k,an){const a=.18+an.bite*.35;c.lineCap='round';F(c,'M-4 0L18 4',null,k.o,10);F(c,'M-4 0L18 4',null,k.m,7.5);c.translate(18,4);c.save();c.rotate(-a);F(c,'M-4 2C0 -16 22 -16 34 -2Q20 -4 12 4Z',LG(c,0,-12,0,4,k.l,k.m),k.o);c.restore();c.save();c.rotate(a);F(c,'M-4 0C2 14 20 12 28 2Q16 2 10 -2Z',k.d,k.o);c.restore();c.lineCap='butt';}},
/* ---- 防禦 ---- */
a_plate:{n:'背板',cat:'armor',st:'a',cost:12,w:1.4,back:1,arm:.7,draw(c,k){F(c,'M-5 -11C6 -18 18 -10 28 0C18 10 6 18 -5 11Z',LG(c,0,0,26,0,k.m,k.l),k.o);F(c,'M0 -6Q10 -8 19 0Q10 8 0 6',null,k.d,1);}},
a_scute:{n:'甲片',cat:'armor',st:'a',cost:10,w:1.6,fwd:1,arm:.8,draw(c,k){F(c,'M-11 0L-5 -9H6L12 0L6 9H-5Z',LG(c,-8,-9,8,9,k.l,k.d),k.o,1.4);F(c,'M-6 0L-3 -5H4L7 0L4 5H-3Z',null,k.l,1);}},
a_shell:{n:'硬殼',cat:'armor',st:'a',cost:45,w:9,arm:2.6,draw(c,k){F(c,'M-12 -46C8 -44 28 -24 30 0C28 24 8 44 -12 46Q-4 0 -12 -46Z',LG(c,28,0,-10,0,k.l,k.d),k.o,1.6);F(c,'M15 -11L23 0L15 12L2 8V-8ZM15 -11L17 -27M23 0H30M15 12L17 28M2 8L-8 22M2 -8L-8 -22',null,k.o,1.4);}},
a_quill:{n:'刺毛',cat:'armor',st:'a',cost:20,w:.9,back:1,arm:.3,thorn:4,desc:'咬你的敵人會很痛',draw(c,k){for(let i=-4;i<=4;i++)F(c,`M-3 ${i*2.4-1.4}L${26-Math.abs(i)*1.6} ${i*5-6}L-3 ${i*2.4+1.4}Z`,i%2?k.m:k.l,k.o,.8);}},
/* ---- 體力 ---- */
p_heart:{n:'強力心臟',cat:'power',st:'a',cost:30,w:1,fwd:1,sta:50,desc:'體力變多很多',draw(c,k,an){const b=1+Math.max(0,Math.sin(an.t*6))*.13;c.scale(b,b);F(c,'M0 11C-16 0 -13 -11 -6 -11C-2 -11 0 -8 0 -6C0 -8 2 -11 6 -11C13 -11 16 0 0 11Z',LG(c,0,-11,0,11,'#ff8a98','#d02848'),'#6e1226',1.6);F(c,'M-7 -7Q-10 -4 -8 0',null,'rgba(255,255,255,.75)',2);}},
p_hump:{n:'駝峰',cat:'power',st:'a',cost:20,w:3.5,back:1,sta:35,desc:'存著脂肪,體力變多',draw(c,k){F(c,'M-9 -27C4 -24 10 -15 20 -8Q27 0 20 8C10 15 4 24 -9 27Z',LG(c,20,0,-8,0,k.bl,k.b),k.o,1.5);F(c,'M19 -7l7 -3 -2 6 6 2 -6 3 1 6 -6 -4',k.bd,k.o,.8);}},
c_mito:{n:'粒線體',cat:'power',st:'c',cost:12,w:.5,fwd:1,sta:30,desc:'製造能量,體力變多',draw(c,k,an){mito(c,0,0,.62,Math.sin(an.t)*.15);}},
c_fat:{n:'油滴',cat:'power',st:'c',cost:7,w:.5,fwd:1,sta:15,desc:'存著能量,體力變多',draw(c){for(const[x,y,q]of[[-4,-2,6.5],[5,-4,4.5],[3,5,5]]){E(c,x,y,q,q,LG(c,x,y-q,x,y+q,'#fff6b0','#f2b92e'),'#9a6a10',1.1);E(c,x-q*.3,y-q*.35,q*.28,q*.22,'#fff');}}},
/* ---- 裝飾 ---- */
d_ear:{n:'圓耳朵',cat:'deco',st:'a',cost:4,w:.2,far:1,draw(c,k){E(c,9,0,11,10,k.b,k.o);E(c,9,1,7,6.4,k.l);}},
d_eart:{n:'貓耳朵',cat:'deco',st:'a',cost:4,w:.2,far:1,draw(c,k){F(c,'M-4 -10Q12 -9 25 0Q10 10 -4 9Z',k.b,k.o);F(c,'M1 -5Q11 -5 19 0Q10 6 1 5Z',k.l);}},
d_earl:{n:'長耳朵',cat:'deco',st:'a',cost:5,w:.3,far:1,draw(c,k,an){c.rotate(Math.sin(an.t*2)*.08-.1);F(c,'M-4 -5C10 -12 36 -14 46 -4C40 8 12 8 -4 5Z',k.b,k.o);F(c,'M4 -3Q24 -9 39 -4Q24 4 4 2Z',k.l);}},
d_mane:{n:'鬃毛',cat:'deco',st:'a',cost:8,w:.5,back:1,draw(c,k,an){const s=Math.round(Math.sin(an.t*2)*4)/2;for(let i=-3;i<=3;i++)F(c,`M-6 ${i*5-5}Q14 ${i*7-6} ${25-Math.abs(i)*2} ${i*8-9+s}Q14 ${i*7+3} -6 ${i*5+5}Z`,i%2?k.m:k.l,k.o,.9);}},
d_crest:{n:'羽冠',cat:'deco',st:'a',cost:8,w:.2,back:1,draw(c,k,an){for(let i=-1;i<=1;i++){c.save();c.rotate(i*.42-.15+Math.sin(an.t*2+i)*.05);F(c,'M-2 -2Q18 -10 34 0Q18 8 -2 2Z',k.m,k.o,1);E(c,27,0,5,3.4,k.l,k.d,.8);c.restore();}}},
d_frill:{n:'頸盾',cat:'deco',st:'a',cost:18,w:2,back:1,arm:.5,draw(c,k){F(c,'M-8 -20C10 -38 30 -22 32 0C30 22 10 34 -8 20Z',LG(c,0,0,32,0,k.m,k.l),k.o);for(let i=-2;i<=2;i++)E(c,22-Math.abs(i)*3,i*10,3,3.6,k.d);}},
d_ant:{n:'觸角',cat:'deco',st:'ca',cost:4,w:.1,far:1,draw(c,k,an){const s=Math.round(Math.sin(an.t*2.4)*8)/2;F(c,`M0 0Q16 -4 28 ${8+s}`,null,k.o,2.4);E(c,29,9+s,4,4,k.m,k.o,1);E(c,28,8+s,1.4,1.4,'#fff');}},
d_whisk:{n:'鬍鬚',cat:'deco',st:'a',cost:3,w:.1,fwd:1,draw(c,k,an){const s=Math.round(Math.sin(an.t*2)*4)/4;F(c,`M0 -2Q-12 -6 -24 ${-7+s}M0 0Q-12 1 -25 ${1+s}M0 2Q-12 7 -23 ${10+s}`,null,k.m,1.4);}},
d_lure:{n:'發光燈籠',cat:'deco',st:'a',cost:20,w:.3,light:1,desc:'在黑暗的深海照亮四周',draw(c,k,an){const s=Math.round(Math.sin(an.t*1.8)*6)/2;F(c,`M0 0C22 -2 32 10 28 ${24+s}`,null,k.o,2.6);const g=c.createRadialGradient(28,27+s,1,28,27+s,20);g.addColorStop(0,rgba(k.l,.9));g.addColorStop(1,rgba(k.l,0));E(c,28,27+s,20,20,g);E(c,28,27+s,5,5,'#fffef0',k.m,1.4);}},
d_tuft:{n:'毛球尾',cat:'deco',st:'a',cost:5,w:.3,back:1,draw(c,k,an){c.rotate(Math.sin(an.t*2)*.2);F(c,'M-4 -3L14 -2V2L-4 3Z',k.b,k.o);F(c,'M10 0C10 -12 24 -14 40 -3C32 -2 32 2 40 5C24 14 10 10 10 0Z',LG(c,10,0,38,0,k.m,k.l),k.o);}},
d_flower:{n:'小花',cat:'deco',st:'ca',cost:3,w:.1,fwd:1,draw(c,k){for(let i=0;i<5;i++){const a=i*TAU/5-.3;E(c,Math.cos(a)*6,Math.sin(a)*6,5,4,k.m,k.o,.8,a);}E(c,0,0,3.6,3.6,'#ffd84d','#a8741a',.8);}},
d_gem:{n:'寶石',cat:'deco',st:'ca',cost:6,w:.3,fwd:1,draw(c,k){F(c,'M0 -9L8 -2L0 10L-8 -2Z',LG(c,-6,-8,6,8,k.l,k.d),k.o,1.2);F(c,'M-8 -2H8M0 -9L-3 -2L0 10L3 -2Z',null,'rgba(255,255,255,.65)',.9);}},
d_star:{n:'星星',cat:'deco',st:'ca',cost:3,w:.1,fwd:1,draw(c,k){star(c,0,0,9,k.m,k.o);star(c,-.6,-.8,4.4,k.l);}},
d_bow:{n:'蝴蝶結',cat:'deco',st:'ca',cost:4,w:.1,fwd:1,draw(c,k){F(c,'M0 0C-6 -12 -16 -10 -15 0C-16 10 -6 10 0 0ZM0 0C6 -12 16 -10 15 0C16 10 6 10 0 0Z',k.m,k.o);E(c,0,0,3.6,4,k.l,k.o,1);}},
d_crown:{n:'皇冠',cat:'deco',st:'ca',cost:15,w:.5,draw(c,k){F(c,'M-2 -12L16 -15L9 -6L20 0L9 6L16 15L-2 12Z',LG(c,0,-12,0,12,'#ffe98a','#e09a1c'),'#7a4c0a',1.3);E(c,3,0,2.6,2.6,k.m,'#7a4c0a',.8);E(c,3,-7,1.6,1.6,'#fff');E(c,3,7,1.6,1.6,'#fff');}},
c_pearl:{n:'珍珠',cat:'deco',st:'ca',cost:4,w:.2,fwd:1,draw(c,k){const g=c.createRadialGradient(-2,-3,1,0,0,7);g.addColorStop(0,'#fff');g.addColorStop(1,k.l);E(c,0,0,6.5,6.5,g,k.d,1);}},
/* ---- 細胞(真的細胞沒有眼睛,有些有感光的「眼點」) ---- */
c_spot:{n:'眼點',cat:'eye',st:'c',cost:5,w:.1,fwd:1,vis:1,desc:'感覺光線,看得更遠更清楚',draw(c){E(c,0,0,6,4.6,LG(c,0,-5,0,5,'#ff8050','#b81e1e'),'#5e0c0c',1.1);for(const[x,y]of[[-2.6,-.6],[.6,1.4],[2.4,-1.2]])E(c,x,y,1.1,1,'#ffc08a');}},
c_filter:{n:'濾食口',cat:'mouth',st:'c',cost:5,w:.5,fwd:1,plant:1,atk:.5,draw(c,k,an){const w=Math.round(Math.sin(an.t*9)*2);F(c,'M-8 -10Q8 -13 10 0Q8 13 -8 10Q0 0 -8 -10Z',LG(c,-6,0,10,0,k.m,k.l),k.o);for(let i=-3;i<=3;i++)F(c,`M${8-Math.abs(i)} ${i*3}q5 ${i+w} 10 ${i*1.5+w}`,null,k.l,1.6);E(c,4,0,2.6,5+an.bite*2,'#571f3c');}},
c_jaw:{n:'大顎',cat:'mouth',st:'c',cost:10,w:.8,fwd:1,meat:1,atk:4,draw(c,k,an){const a=.18+an.bite*.4+Math.sin(an.t*3)*.06;for(const s of[-1,1]){c.save();c.scale(1,s);c.rotate(a);F(c,'M-6 2C4 16 20 14 25 1Q16 5 10 2L8 6L5 1Z',LG(c,0,0,22,8,k.m,k.l),k.o);c.restore();}}},
c_prob:{n:'吸管口',cat:'mouth',st:'c',cost:15,w:.6,fwd:1,plant:.8,meat:.8,atk:3,draw(c,k,an){const l=Math.round(22+an.bite*9);F(c,`M-5 -7Q8 -4 ${l} -2V2Q8 4 -5 7Z`,LG(c,0,-6,0,6,k.l,k.m),k.o);F(c,'M3 -4v8M9 -3v6',null,k.d,1.2);E(c,l,0,2,3,'#571f3c',k.o,1);}},
c_flag:{n:'鞭毛',cat:'move',st:'c',cost:8,w:.3,back:1,swim:1,draw(c,k,an){c.beginPath();c.moveTo(-4,0);for(let i=1;i<=14;i++)c.lineTo(i*4,Math.sin(an.t*9-i*.75)*(1+i*.6));c.lineCap=c.lineJoin='round';c.strokeStyle=k.o;c.lineWidth=5;c.stroke();c.strokeStyle=k.m;c.lineWidth=3.2;c.stroke();c.lineCap='butt';}},
c_cilia:{n:'纖毛',cat:'move',st:'c',cost:6,w:.2,back:1,swim:.6,draw(c,k,an){c.lineCap='round';for(let i=-3;i<=3;i++){const s=Math.round(Math.sin(an.t*10+i*.9)*4);F(c,`M-2 ${i*4}Q6 ${i*4} 13 ${i*4+s}`,null,k.l,2);}c.lineCap='butt';}},
c_jet:{n:'噴射管',cat:'move',st:'c',cost:14,w:.6,back:1,swim:.5,jet:1,desc:'衝刺更快、更省體力',draw(c,k,an){F(c,'M-6 -8Q8 -7 15 -10V10Q8 7 -6 8Z',LG(c,0,-8,0,8,k.l,k.d),k.o);E(c,15,0,3,9.5,'#25304c',k.o,1.2);if(an.dash)for(let i=0;i<4;i++)E(c,20+((an.t*60+i*9)%34),Math.sin(i*5+an.t*9)*5,2.4,2.4,'rgba(220,245,255,.7)');}},
c_poison:{n:'毒囊',cat:'weapon',st:'c',cost:16,w:.6,venom:2,thorn:.6,desc:'攻擊會讓敵人中毒',draw(c,k,an){const r=8+Math.sin(an.t*2.5);E(c,5,0,r,r,LG(c,0,-8,0,8,'#d8ff74','#5fa61f'),'#2f5a10',1.4);E(c,3,-3,2.5,2,'rgba(255,255,255,.8)');E(c,13,0,2.4,2.4,'#2f5a10');}},
c_elec:{n:'放電器',cat:'weapon',st:'c',cost:24,w:.7,elec:1,desc:'攻擊會電到四周所有敵人',draw(c,k,an){E(c,4,0,8,8,LG(c,0,-8,0,8,'#fff6a0','#f0b400'),'#6b4b00',1.4);F(c,'M5 -6L0 1H4L2 7L9 -1H5Z','#6b4b00');if(Math.sin(an.t*7)>.5)F(c,'M12 -4l4 -3 1 4 5 -3M12 4l5 1 0 3 5 1',null,'#aef6ff',1.5);}},
c_plate:{n:'細胞甲',cat:'armor',st:'c',cost:9,w:1.2,arm:.8,draw(c,k){F(c,'M-6 -13Q8 -10 8 0Q8 10 -6 13Q-1 0 -6 -13Z',LG(c,0,-12,0,12,k.l,k.d),k.o,1.4);F(c,'M2 -5Q4 0 2 5',null,k.l,1.2);}},
c_chlor:{n:'葉綠體',cat:'armor',st:'c',cost:18,w:.4,fwd:1,photo:1,desc:'曬太陽,自己慢慢長出食物',draw(c,k){E(c,0,0,9,6,LG(c,0,-6,0,6,'#9df06a','#2f9a3a'),'#1c5e24',1.2);F(c,'M-5 -3V3M-2 -4V4M1 -4V4M4 -3.4V3.4',null,'#1c6e2a',1.6);}},
c_tent:{n:'觸手',cat:'deco',st:'c',cost:5,w:.3,back:1,draw(c,k,an){c.lineCap='round';for(let i=-1;i<=1;i++){const p=`M-3 ${i*4}Q10 ${i*7} 24 ${i*9+Math.round(Math.sin(an.t*2.6+i)*6)}`;F(c,p,null,k.o,5);F(c,p,null,k.m,3.2);}c.lineCap='butt';}},
c_fan:{n:'薄紗',cat:'deco',st:'c',cost:6,w:.2,back:1,draw(c,k,an){const s=Math.round(Math.sin(an.t*2)*6)/2;F(c,`M-5 -9C12 -24 30 ${-18+s} 32 ${-6+s}Q24 ${s} 32 ${7+s}C30 18 12 24 -5 9Z`,rgba(k.m,.5),k.l,1.2);F(c,`M0 -5Q14 -12 27 ${-9+s}M0 0H24M0 5Q14 12 27 ${9+s}`,null,rgba(k.l,.7),1);}},
};
for(const id in PARTS)PARTS[id].id=id;
const CATS=[['mouth','嘴巴','👄'],['eye','眼睛','👁️'],['breath','呼吸','🫁'],['move','移動','🦵'],['weapon','武器','⚔️'],['armor','防禦','🛡️'],['power','體力','⚡'],['deco','裝飾','🎀']];
