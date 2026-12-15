'use strict';
/* ===== 身體幾何:7 個骨節,0=尾巴 6=頭 =====
 設計 d={stage,size,len,wid,r[7]粗細,b[7]彎曲,c1身體,c2肚子,c3花紋,c4零件,pat,parts:[{id,t,v,s,rot,flip,col}]} */
const BASE=100,NS=30;
function cr(a,i){const n=a.length-1,k=clamp(Math.floor(i),0,n-1),t=i-k,p0=a[Math.max(0,k-1)],p1=a[k],p2=a[k+1],p3=a[Math.min(n,k+2)];return .5*(2*p1+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t*t*t);}
function geom(d,an){
 const S=d.size,L=BASE*d.len*S,W=d.wid*S,pt=[],w=an?an.wave||0:0,t=an?an.t:0;
 for(let i=0;i<=NS;i++){const u=i/NS,k=u*6,tail=Math.pow(1-u,1.6);
  pt.push({x:-L/2+L*u,y:cr(d.b,k)*S+Math.sin(t*4+u*4.2)*w*tail*S,r:Math.max(2.5*S,cr(d.r,k)*W),tx:1,ty:0});}
 for(let i=0;i<=NS;i++){const a=pt[Math.max(0,i-1)],b=pt[Math.min(NS,i+1)],m=Math.hypot(b.x-a.x,b.y-a.y)||1;pt[i].tx=(b.x-a.x)/m;pt[i].ty=(b.y-a.y)/m;}
 return pt;}
/* 身體上的位置 (t 頭尾 0~1, v 上下 -1~1) → 座標、切線角、朝外方向 */
function place(g,t,v){
 const f=clamp(t,0,1)*NS,i=Math.min(NS-1,f|0),u=f-i,a=g[i],b=g[i+1];
 const x=lerp(a.x,b.x,u),y=lerp(a.y,b.y,u),r=lerp(a.r,b.r,u),tx=lerp(a.tx,b.tx,u),ty=lerp(a.ty,b.ty,u);
 const e=t>.88?(t-.88)/.12:t<.12?-(.12-t)/.12:0,c=Math.sqrt(Math.max(0,1-v*v));
 let ox=-ty*v+tx*e*c,oy=tx*v+ty*e*c;const px=x-ty*r*v*.94+tx*r*e*c*.9,py=y+tx*r*v*.94+ty*r*e*c*.9;
 if(Math.hypot(ox,oy)<.05){ox=ty;oy=-tx;}
 return{x:px,y:py,a:Math.atan2(ty,tx),ox,oy,r};}
function bodyPath(g){
 const P=[],n=NS;for(let i=0;i<=n;i++){const p=g[i];P.push([p.x+p.ty*p.r,p.y-p.tx*p.r]);}
 const cap=(p,s)=>{const a=Math.atan2(p.ty,p.tx)+(s>0?-Math.PI/2:Math.PI/2);for(let i=1;i<6;i++){const q=a+i*Math.PI/6;P.push([p.x+Math.cos(q)*p.r,p.y+Math.sin(q)*p.r]);}};
 cap(g[n],1);for(let i=n;i>=0;i--){const p=g[i];P.push([p.x-p.ty*p.r,p.y+p.tx*p.r]);}cap(g[0],-1);
 const b=new Path2D(),N=P.length;b.moveTo((P[N-1][0]+P[0][0])/2,(P[N-1][1]+P[0][1])/2);
 for(let i=0;i<N;i++){const q=P[(i+1)%N];b.quadraticCurveTo(P[i][0],P[i][1],(P[i][0]+q[0])/2,(P[i][1]+q[1])/2);}
 b.closePath();return b;}
function bounds(g){let t=1e9,b=-1e9,l=1e9,r=-1e9;for(const p of g){t=Math.min(t,p.y-p.r);b=Math.max(b,p.y+p.r);l=Math.min(l,p.x-p.r);r=Math.max(r,p.x+p.r);}return{t,b,l,r};}
const legLen=(d,p)=>PARTS[p.id].len*p.s*d.size;
/* 站立時地面離身體中心多遠 */
function standG(d){const g=geom(d),b=bounds(g);let m=1e9;for(const p of d.parts)if(PARTS[p.id].leg)m=Math.min(m,place(g,p.t,p.v).y+legLen(d,p)*.97);return m>1e8?b.b:Math.max(m,b.b+2*d.size);}

/* ===== 花紋(會跟著身體彎曲) ===== */
const PATS=[['none','素色'],['grad','漸層'],['spot','斑點'],['stripe','條紋'],['leopard','豹紋'],['scale','鱗片'],['net','網紋'],['star','星空'],['band','雙色']];
function drawPattern(c,d,g){
 const S=d.size,k=d.c3,q=(t,v)=>place(g,t,v),base=c.globalAlpha;c.fillStyle=k;c.strokeStyle=k;c.lineCap='round';
 switch(d.pat){
 case'grad':{const b=bounds(g),h=c.createLinearGradient(b.l,0,b.r,0);h.addColorStop(0,rgba(k,1));h.addColorStop(.6,rgba(k,.25));h.addColorStop(1,rgba(k,0));c.fillStyle=h;c.fillRect(b.l-9,b.t-9,b.r-b.l+18,b.b-b.t+18);break;}
 case'spot':for(let i=0;i<26;i++){const p=q(.03+i/26,-.85+hash(i)*1.35),r=p.r*(.1+hash(i+50)*.15);E(c,p.x,p.y,r*1.15,r,k);}break;
 case'leopard':for(let i=0;i<26;i++){const p=q(.03+i/26,-.9+hash(i*3+1)*1.4),r=p.r*(.12+hash(i+9)*.09);c.lineWidth=r*.65;for(let j=0;j<3;j++){c.beginPath();const a=hash(i+j)*2+j*2.1;c.arc(p.x,p.y,r,a,a+1.4);c.stroke();}E(c,p.x,p.y,r*.55,r*.55,rgba(k,.35));}break;
 case'stripe':c.fillStyle=k;for(let i=0;i<11;i++){const t=.04+i/11.5,a=q(t,-1.1),b=q(t+.025,-.2),e=q(t-.01,.45+hash(i)*.35);c.beginPath();c.moveTo(a.x-3.6*S,a.y);c.quadraticCurveTo(b.x-2*S,b.y,e.x,e.y);c.quadraticCurveTo(b.x+3.6*S,b.y,a.x+3.6*S,a.y);c.fill();}break;
 case'scale':c.lineWidth=1.1*S;c.globalAlpha=base*.75;for(let i=0;i<22;i++)for(let j=0;j<6;j++){const p=q(.03+i/23+(j%2)*.022,-.85+j*.3),r=Math.max(2*S,p.r*.2);c.beginPath();c.arc(p.x,p.y,r,Math.PI*.5,Math.PI*1.5);c.stroke();}break;
 case'net':c.lineWidth=1.5*S;c.globalAlpha=base*.7;for(let i=-3;i<15;i++)for(const s of[1,-1]){c.beginPath();for(let j=0;j<=8;j++){const p=q(clamp(i/14+(s>0?j:8-j)*.03,0,1),-1+j/4);c.lineTo(p.x,p.y);}c.stroke();}break;
 case'star':for(let i=0;i<22;i++){const p=q(.04+i/23,-.85+hash(i*7+2)*1.5);star(c,p.x,p.y,p.r*(.08+hash(i)*.16),k);}break;
 case'band':for(const[a,b]of[[0,.2],[.42,.6],[.82,1]]){c.beginPath();for(let i=0;i<=6;i++){const p=q(lerp(a,b,i/6),-1.2);c.lineTo(p.x,p.y);}for(let i=6;i>=0;i--){const p=q(lerp(a,b,i/6),1.2);c.lineTo(p.x,p.y);}c.fill();}break;
 }
 c.globalAlpha=base;c.lineCap='butt';}

function partCols(d,p,far){const m0=p.col||d.c4,m=far?shade(m0,-.3):m0,b=far?shade(d.c1,-.32):d.c1;
 return{m,d:shade(m,-.35),l:shade(m,.42),o:shade(m,-.62),b,bl:shade(b,.22),bd:shade(b,-.25)};}
function partXf(d,p,g,far){const P=PARTS[p.id],q=place(g,p.t,p.v);let fl=P.fwd?1:(q.oy>.02?-1:1);if(p.flip)fl=-fl;
 return{x:q.x+(far?7*d.size:0),y:q.y-(far?2*d.size:0),a:(P.fwd?q.a:Math.atan2(q.oy,q.ox))+(p.rot||0),s:p.s*d.size,fl};}
function drawPart(c,d,p,g,an,far){
 const q=partXf(d,p,g,far);c.save();c.translate(q.x,q.y);c.rotate(q.a);c.scale(q.s,q.s*q.fl);c.lineJoin='round';PARTS[p.id].draw(c,partCols(d,p,far),an);c.restore();}
/* 腿:兩節骨頭 + 腳掌 */
function limb(x1,y1,r1,x2,y2,r2){const a=Math.atan2(y2-y1,x2-x1),z=new Path2D();z.arc(x1,y1,r1,a+Math.PI/2,a-Math.PI/2);z.arc(x2,y2,r2,a-Math.PI/2,a+Math.PI/2);z.closePath();return z;}
function drawLeg(c,d,p,g,an,far){
 const P=PARTS[p.id],q=place(g,p.t,p.v),k=partCols(d,p,far),S=d.size*Math.pow(p.s,.8),L=legLen(d,p),hx=q.x+(far?7*d.size:0),hy=q.y;
 const rot=p.rot||0,ph=an.walk+(far?Math.PI:0)+(p.t>.5?Math.PI*.9:0)+p.t*2;let fx,fy;
 if(an.ground!=null){fx=hx+Math.sin(rot)*L*.6+Math.cos(ph)*L*.3*an.move;fy=an.ground-Math.max(0,Math.sin(ph))*L*.22*an.move;}
 else{const a=Math.PI/2+.75+Math.sin(an.t*4+ph)*.45-rot;fx=hx+Math.cos(a)*L*.82;fy=hy+Math.sin(a)*L*.82;}
 let dx=fx-hx,dy=fy-hy,D=Math.hypot(dx,dy)||1;const A=L*.506,mx=A*1.99;if(D>mx){dx*=mx/D;dy*=mx/D;D=mx;fx=hx+dx;fy=hy+dy;}
 const h=Math.sqrt(Math.max(0,A*A-D*D/4)),sd=(p.t>.5?-1:1)*(p.flip?-1:1),bx=hx+dx/2+dy/D*h*sd,by=hy+dy/2-dx/D*h*sd;
 const th=P.th*S,tl=P.tl*S,bug=P.foot==='bug',fill=bug?k.m:k.b,o=shade(d.c1,far?-.65:-.5),t=P.tl;
 c.lineJoin='round';c.lineWidth=2.4*d.size;c.strokeStyle=o;
 const z2=limb(bx,by,lerp(th,tl,.55),fx,fy-tl*.6,tl),z1=limb(hx,hy,th,bx,by,lerp(th,tl,.5));
 c.stroke(z2);c.fillStyle=far?fill:LG(c,bx-th,0,bx+th,0,shade(fill,-.12),shade(fill,.12));c.fill(z2);
 c.save();c.translate(fx,fy);c.scale(S,S);
 if(P.foot==='paw'){F(c,`M${-t-1} 0C${-t-2} -9 ${t+6} -9 ${t+8} -2Q${t+8} 1 ${t+5} 1H${-t}Z`,k.b,o);F(c,`M${t+2} -5v5M${t+5} -4v4`,null,o,1);}
 else if(P.foot==='hoof')F(c,`M${-t-.6} -7H${t+.6}L${t+3} 1H${-t-1.5}Z`,k.m,k.o);
 else if(P.foot==='claw'){F(c,`M${-t-2} 0Q${-t} -8 ${t+4} -7L${t+8} -1L${t+6} 1H${-t-2}Z`,k.b,o);F(c,`M${t+5} -5q7 1 8 6q-5 -2 -9 -2zM${t} -3q6 1 6 4.6q-4 -1 -7 -1zM${-t-1} -3q-6 1 -6 4.4q4 -1 7 -1z`,k.l,k.o,.8);}
 else if(P.foot==='web')F(c,`M${-t} -5L${t+14} -1L${t+10} 1L${t+12} 3L${t+3} 2L${t+4} 4L${-t-2} 1Z`,k.m,k.o);
 else if(P.foot==='col'){F(c,`M${-t} -5H${t}L${t+2} 1H${-t-2}Z`,k.b,o);for(let i=-1;i<=1;i++)E(c,i*t*.65+1,-.6,2.4,2.2,k.l,k.o,.7);}
 else F(c,`M${-t} -6L1 2L${t} -6Z`,k.d,k.o);
 c.restore();
 c.lineWidth=2.4*d.size;c.strokeStyle=o;c.stroke(z1);c.fillStyle=far?fill:LG(c,bx-th,0,bx+th,0,shade(fill,-.06),shade(fill,.1));c.fill(z1);}
function newAnim(){return{t:Math.random()*9,walk:0,move:0,bite:0,wave:0,flap:0,blink:0,nb:2,ground:null,dash:0};}
function stepAnim(an,dt,sp){an.t+=dt*(sp||1);an.bite=Math.max(0,an.bite-dt*4);an.nb-=dt;if(an.nb<0){an.blink=.13;an.nb=rand(2,6);}an.blink=Math.max(0,an.blink-dt);}

/* 身體上的一條帶子 (v0~v1) */
function strip(c,g,v0,v1,col){c.beginPath();for(let i=0;i<=NS;i++){const a=g[i];c.lineTo(a.x-a.ty*a.r*v0,a.y+a.tx*a.r*v0);}
 const h=g[NS];c.lineTo(h.x+h.tx*h.r*1.2-h.ty*h.r*v0,h.y+h.ty*h.r*1.2+h.tx*h.r*v0);c.lineTo(h.x+h.tx*h.r*1.2-h.ty*h.r*v1,h.y+h.ty*h.r*1.2+h.tx*h.r*v1);
 for(let i=NS;i>=0;i--){const a=g[i];c.lineTo(a.x-a.ty*a.r*v1,a.y+a.tx*a.r*v1);}
 const e=g[0];c.lineTo(e.x-e.tx*e.r*1.2-e.ty*e.r*v1,e.y+e.tx*e.r*v1);c.lineTo(e.x-e.tx*e.r*1.2-e.ty*e.r*v0,e.y+e.tx*e.r*v0);c.closePath();c.fillStyle=col;c.fill();}
/* ===== 畫動物(側面,面向右) ===== */
function drawAnimal(c,d,an,hit){
 const g=geom(d,an),S=d.size,b=bounds(g),legs=[],fars=[],backs=[],fr=[];
 for(const p of d.parts){const P=PARTS[p.id];if(!P)continue;if(P.leg)legs.push(p);else{if(P.far)fars.push(p);(P.back?backs:fr).push(p);}}
 for(const p of fars)drawPart(c,d,p,g,an,true);
 for(const p of legs)drawLeg(c,d,p,g,an,true);
 for(const p of backs)drawPart(c,d,p,g,an,false);
 for(const p of legs)drawLeg(c,d,p,g,an,false);
 const B=bodyPath(g);c.lineJoin='round';c.strokeStyle=shade(d.c1,-.5);c.lineWidth=3*S;c.stroke(B);c.fillStyle=d.c1;c.fill(B);
 c.save();c.clip(B);
 strip(c,g,.34,1.5,rgba(d.c2,.45));strip(c,g,.5,1.5,d.c2);
 if(d.pat!=='none')drawPattern(c,d,g);
 strip(c,g,.5,1.5,'rgba(20,10,40,.09)');strip(c,g,.7,1.5,'rgba(20,10,40,.11)');strip(c,g,.86,1.5,'rgba(20,10,40,.13)');
 strip(c,g,-1.5,-.3,'rgba(255,255,255,.08)');strip(c,g,-.84,-.5,'rgba(255,255,255,.16)');strip(c,g,-.76,-.6,'rgba(255,255,255,.2)');
 if(hit>0){c.fillStyle=`rgba(255,60,60,${hit*.6})`;c.fillRect(b.l-5,b.t-5,b.r-b.l+10,b.b-b.t+10);}
 c.restore();c.lineCap='butt';
 for(const p of fr)drawPart(c,d,p,g,an,false);
 return g;}

/* 真核細胞:細胞核+核仁、內質網、高基氏體、粒線體 */
function organelles(c,d,an,q,w,S){
 const n=q(.45+w(4)*.4,w(1)),nr=Math.min(13*S,n.r*.48);c.lineCap='round';
 for(let i=0;i<3;i++){const R=nr*(1.36+i*.27);c.beginPath();for(let k=0;k<=18;k++){const a=1.9+k/18*2.7,z=R+Math.sin(k*1.5+i*2+an.t*.8)*nr*.06;c.lineTo(n.x+Math.cos(a)*z,n.y+Math.sin(a)*z);}c.strokeStyle='#2f7d5c';c.lineWidth=3.1*S;c.stroke();c.strokeStyle='#8fdcae';c.lineWidth=1.7*S;c.stroke();}
 const g=q(.74+w(2)*.3,.42);c.save();c.translate(g.x,g.y);c.rotate(.5);for(let i=0;i<4;i++){const l=(9-i*1.3)*S,y=(i*3.1-5)*S;c.beginPath();c.moveTo(-l,y);c.quadraticCurveTo(0,y+3.4*S,l,y);c.strokeStyle='#7d2464';c.lineWidth=2.8*S;c.stroke();c.strokeStyle='#e58ac6';c.lineWidth=1.5*S;c.stroke();}E(c,11*S,-3*S,1.7*S,1.7*S,'#e58ac6');E(c,-10*S,3*S,1.4*S,1.4*S,'#e58ac6');c.restore();c.lineCap='butt';
 for(const[t,v,a]of[[.73,-.48,.35],[.2,.46,2.4]]){const p=q(t+w(t*9)*.5,v);mito(c,p.x,p.y,.46*S,a+Math.sin(an.t*.5+t*9)*.2);}
 const ng=c.createRadialGradient(n.x-nr*.3,n.y-nr*.3,nr*.1,n.x,n.y,nr);ng.addColorStop(0,shade(d.c3,.45));ng.addColorStop(1,shade(d.c3,-.1));E(c,n.x,n.y,nr,nr,ng,shade(d.c3,-.45),2.6*S);c.setLineDash([3*S,2*S]);E(c,n.x,n.y,nr,nr,null,shade(d.c3,.35),1*S);c.setLineDash([]);
 const kx=n.x+nr*.22,ky=n.y+nr*.2;E(c,kx,ky,nr*.36,nr*.36,shade(d.c3,-.5));E(c,kx-nr*.1,ky-nr*.1,nr*.12,nr*.12,shade(d.c3,0));}
/* 原核細胞:一團捲捲的 DNA(擬核) */
function nucleoid(c,d,an,q,S){const n=q(.5,0),R=n.r;c.beginPath();for(let i=0;i<=90;i++){const a=i/90*TAU,x=Math.cos(a)*R*(1.05+.26*Math.sin(a*7+an.t*.5)),y=Math.sin(a)*R*(.36+.2*Math.sin(a*5+an.t*.4));c.lineTo(n.x+x,n.y+y);}c.closePath();c.fillStyle=rgba(shade(d.c3,.55),.45);c.fill();c.lineJoin='round';c.strokeStyle=shade(d.c3,-.1);c.lineWidth=2.6*S;c.stroke();
 c.beginPath();for(let i=0;i<=70;i++){const u=i/70*2-1;c.lineTo(n.x+u*R*.95+Math.cos(i*.9)*R*.1,n.y+Math.sin(i*.75)*R*.24);}c.strokeStyle=shade(d.c3,.3);c.lineWidth=1.7*S;c.stroke();}
/* ===== 畫細胞(俯視,面向右,零件左右對稱) ===== */
const mirror=p=>({...p,v:-p.v,rot:-(p.rot||0)});
function drawCellBody(c,d,an,hit){
 const g=geom(d,an),S=d.size,b=bounds(g),backs=[],fr=[];
 for(const p of d.parts){const P=PARTS[p.id];if(P)(P.back?backs:fr).push(p);}
 const both=p=>{if(Math.abs(p.v)<.15){drawPart(c,d,{...p,v:0},g,an);return;}drawPart(c,d,p,g,an);drawPart(c,d,mirror(p),g,an);};
 backs.forEach(both);
 const B=bodyPath(g);if(!d.mito){/* 莢膜與細胞壁 */c.lineJoin='round';c.strokeStyle=rgba(d.c1,.35);c.lineWidth=15*S;c.stroke(B);c.strokeStyle=shade(d.c1,.25);c.lineWidth=9*S;c.stroke(B);}
 c.strokeStyle=shade(d.c1,-.45);c.lineWidth=5*S;c.stroke(B);
 const R=Math.max(b.r,b.b),gr=c.createRadialGradient(-R*.15,-R*.2,R*.05,0,0,R*1.05);
 gr.addColorStop(0,rgba(shade(d.c2,.35),.96));gr.addColorStop(.45,rgba(d.c2,.93));gr.addColorStop(1,rgba(d.c1,.97));c.fillStyle=gr;c.fill(B);
 c.save();c.clip(B);if(d.pat!=='none'){c.globalAlpha=.8;drawPattern(c,d,g);c.globalAlpha=1;}
 const q=(t,v)=>place(g,t,v),w=i=>Math.sin(an.t*1.3+i)*.05;
 /* 核糖體 */
 for(let i=0;i<26;i++){const p=q(.04+i/27+w(i)*.3,-.86+hash(i+3)*1.72);E(c,p.x,p.y,1.5*S,1.5*S,rgba(shade(d.c1,-.35),.55));}
 if(d.mito)organelles(c,d,an,q,w,S);else nucleoid(c,d,an,q,S);
 if(hit>0){c.fillStyle=`rgba(255,50,50,${hit*.6})`;c.fillRect(b.l-5,b.t-5,b.r-b.l+10,b.b-b.t+10);}
 c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=4*S;c.stroke(B);c.restore();
 const h=q(.5,-.66);E(c,h.x,h.y,(b.r-b.l)*.17,h.r*.1,'rgba(255,255,255,.55)',null,0,h.a);
 fr.forEach(both);return g;}
/* 粒線體的祖先:會呼吸的細胞 */
function mito(c,x,y,s,a){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);E(c,0,0,21,11.5,LG(c,0,-11,0,11,'#ffcf7a','#f07a2c'),'#8c3510',2);F(c,'M-16 0C-15 -8 -12 -9 -11 0S-7 10 -5.5 0S-2 -11 0 0S4 10 5.5 0S9 -9 11 0S15 6 16 0',null,'#a8401a',2.2);E(c,-6,-6.5,7,2,'rgba(255,255,255,.55)');c.restore();}
const drawAny=(c,d,an,hit)=>d.stage==='cell'?drawCellBody(c,d,an,hit):drawAnimal(c,d,an,hit);

/* ===== 能力計算:越大、零件越多 → 越重 → 血越多、跑越慢 ===== */
const SUMS=['atk','swim','walk','jump','fly','arm','thorn','venom','light','jet','elec','photo','vis','sta'];
function calc(d){
 const s={plant:0,meat:0,gill:0,lung:0,air:1,reach:0,legs:0,cost:0};for(const k of SUMS)s[k]=0;
 let pm=0;const cell=d.stage==='cell',S=d.size;
 for(const p of d.parts){const P=PARTS[p.id];if(!P)continue;s.cost+=P.cost;pm+=P.w*p.s*p.s*(cell&&Math.abs(p.v)>=.15?2:1);
  for(const k of SUMS)if(P[k])s[k]+=P[k]*Math.pow(p.s,.7);
  for(const k of['plant','meat','air','gill','lung'])if(P[k])s[k]=Math.max(s[k],P[k]);
  if(P.reach)s.reach=Math.max(s.reach,P.reach*p.s*S);if(P.leg)s.legs++;}
 const R=d.r.reduce((a,b)=>a+b,0)/7,m0=cell?10:20;
 s.mass=cell?10*Math.pow(S,2.4)*d.len/.8*Math.pow(d.wid*R/23,1.5)+pm*Math.pow(S,1.6):20*Math.pow(S,2.6)*d.len*Math.pow(d.wid*R/15,1.6)+pm*Math.pow(S,2);
 const rel=s.mass/m0,slow=Math.pow(rel,-.17),sat=(x,k)=>1-Math.exp(-x/k);
 s.hpMax=Math.round((cell?30:42)+28*Math.pow(rel,.72));
 s.swimV=(cell?225:290)*(.38+.8*sat(s.swim,1.5))*slow;
 s.walkV=290*(.2+.95*sat(s.walk,1.7))*slow;
 s.jumpV=(380+330*sat(s.jump,1.2))*Math.pow(rel,-.05);
 s.dmg=(3+s.atk*1.15)*Math.pow(rel,.27);
 s.staMax=Math.round(100+s.sta);
 /* 沒有嘴巴也沒有武器就不能攻擊 */
 s.canAtk=d.parts.some(p=>PARTS[p.id]&&(PARTS[p.id].cat==='mouth'||PARTS[p.id].cat==='weapon'));if(!s.canAtk)s.dmg=0;
 s.def=1/(1+s.arm*.28);
 s.canFly=s.fly>0&&s.fly*70>s.mass;
 s.airMax=(22+Math.min(45,Math.pow(s.mass,.6)))*s.air;
 return s;}
function kindName(s,d){if(d.stage==='cell')return'細胞';if(s.gill&&s.lung)return'兩棲動物';if(s.gill)return'水生動物';if(s.canFly)return'飛行動物';if(s.legs)return'陸地動物';return s.swim>0?'靠肺呼吸的海獸':'爬行動物';}

/* ===== 初始造型 ===== */
const PT=(id,t,v,s=1,rot=0,x)=>({id,t,v,s,rot,...x});
/* 開頭的厭氧細胞:原核細胞,沒有細胞核 */
const PRO_D={stage:'cell',size:.62,len:.95,wid:.82,r:[22,26,27,27,27,26,22],b:[0,0,0,0,0,0,0],c1:'#7a58b8',c2:'#cdb6f2',c3:'#3e2a75',c4:'#e8a0d8',pat:'none',parts:[PT('c_flag',0,0)]};
function starterCell(c){return{stage:'cell',size:.8,len:.8,wid:1,r:[14,22,27,28,27,23,15],b:[0,0,0,0,0,0,0],c1:'#4d8fd6',c2:'#a9e0f5',c3:'#7a4fc0',c4:'#ff9a5c',pat:'none',mito:1,parts:[PT('c_filter',1,0),PT('c_flag',0,0)],...c};}
function starterFish(o,diet){const m=diet==='meat'?'m_carn':diet==='both'?'m_omni':'m_herb';
 return{stage:'animal',size:.8,len:1,wid:1,r:[4,9,16,21,21,18,13],b:[0,0,0,0,0,0,0],c1:o.c1,c2:o.c2,c3:o.c3,c4:o.c4,pat:o.pat==='none'?'grad':o.pat,parts:[PT(m,1,.2,.9),PT('e_round',.9,-.35,.95),PT('b_gill',.72,0,.9),PT('f_side',.58,.45),PT('f_back',.5,-1),PT('f_tail',0,0)]};}
