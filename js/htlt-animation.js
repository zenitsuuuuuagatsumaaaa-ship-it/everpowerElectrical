/*
  HT/LT section animation (canvas, no libraries)
  ------------------------------------------------
  Story: HT pole -> transformer -> LT panel boards -> building floors.
  The energize sequence plays ONCE when scrolled into view; after that
  only the power-flow pulses keep moving (see draw(t, flow) below).
  The whole slab + objects float gently together (bob/tilt).
  Status text follows site language via copy[] in content.js.
  Edit positions with tx/bx/gx (transformer / panels / building x).
*/
(()=>{'use strict';
const root=document.querySelector('#htlt .htlt-animation');if(!root)return;
const c=root.querySelector('canvas'),g=c.getContext('2d'),status=root.querySelector('[data-htlt-status]');
if(!g)return;
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
let playing=false,raf=0,last=null,elapsed=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function box(x,y,w,h,depth,col,edge){g.beginPath();g.moveTo(x,y);g.lineTo(x+depth,y-depth*.55);g.lineTo(x+w+depth,y-depth*.55);g.lineTo(x+w,y);g.closePath();g.fillStyle=shade(col,1.18);g.fill();
g.beginPath();g.moveTo(x+w,y);g.lineTo(x+w+depth,y-depth*.55);g.lineTo(x+w+depth,y+h-depth*.55);g.lineTo(x+w,y+h);g.closePath();g.fillStyle=shade(col,.68);g.fill();
g.fillStyle=col;g.fillRect(x,y,w,h);if(edge){g.strokeStyle=edge;g.lineWidth=1.2;g.strokeRect(x,y,w,h)}}
function shade(hex,f){const n=parseInt(hex.slice(1),16);return `rgb(${Math.min(255,((n>>16&255)*f)|0)},${Math.min(255,((n>>8&255)*f)|0)},${Math.min(255,((n&255)*f)|0)})`}
function line(x1,y1,x2,y2,col,w){g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.stroke()}
function pulse(x1,y1,x2,y2,t,col){const u=(t*.45)%1,x=x1+(x2-x1)*u,y=y1+(y2-y1)*u;const gr=g.createRadialGradient(x,y,0,x,y,16);gr.addColorStop(0,col);gr.addColorStop(1,'transparent');g.fillStyle=gr;g.fillRect(x-16,y-16,32,32);g.beginPath();g.arc(x,y,3,0,7);g.fillStyle='#fff3cf';g.fill()}
function glow(x,y,r,col){const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col);gr.addColorStop(1,'transparent');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}
function label(x,y,text,col){g.fillStyle=col||'#a9a9a1';g.font='600 11px Inter,system-ui,sans-serif';g.textAlign='center';g.fillText(text,x,y)}
function draw(t,flow){flow=flow===undefined?t:flow;
 const w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;
 const dpr=Math.min(devicePixelRatio||1,2);
 if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)}
 g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);
 const u=Math.min(w/980,h/600),ox=(w-980*u)/2,oy=(h-600*u)/2;
 g.save();g.translate(ox,oy);g.scale(u,u);
 // floating wave: whole slab + objects bob together, soft shadow below
 const bob=Math.sin(flow*1.4)*7,tilt=Math.sin(flow*1.4+0.6)*0.004;
 g.save();g.translate(490,560);g.scale(1-bob*0.004,1);g.beginPath();g.ellipse(0,0,430,26,0,0,7);
 g.fillStyle='rgba(0,0,0,.38)';g.fill();g.restore();
 g.translate(490,300+bob);g.rotate(tilt);g.translate(-490,-300);
 const ht=ease(t/1.2),tr=ease((t-1.1)/1),panel=ease((t-2.1)/1),riser=ease((t-3)/1.6);
 // ground
 // one continuous ground slab: proper cuboid, all faces share edges
 const A=[120,452],B=[940,452],C=[880,528],D=[40,528],th=14;
 // side face (right)
 g.beginPath();g.moveTo(...B);g.lineTo(...C);g.lineTo(C[0],C[1]+th);g.lineTo(B[0],B[1]+th);g.closePath();g.fillStyle='#101114';g.fill();g.strokeStyle='#3a3d43';g.lineWidth=1.2;g.stroke();
 // front face
 g.beginPath();g.moveTo(...D);g.lineTo(...C);g.lineTo(C[0],C[1]+th);g.lineTo(D[0],D[1]+th);g.closePath();g.fillStyle='#151619';g.fill();g.stroke();
 // top face
 g.beginPath();g.moveTo(...A);g.lineTo(...B);g.lineTo(...C);g.lineTo(...D);g.closePath();g.fillStyle='#1c1e21';g.fill();g.stroke();
 // grid clipped exactly inside top face, lines end on borders
 g.save();g.beginPath();g.moveTo(...A);g.lineTo(...B);g.lineTo(...C);g.lineTo(...D);g.closePath();g.clip();
 for(let i=1;i<11;i++){const u=i/11;line(A[0]+(B[0]-A[0])*u,452,D[0]+(C[0]-D[0])*u,528,'#282a2f',1)}
 for(let j=1;j<4;j++){const v=j/4,yy=452+(528-452)*v;line(A[0]+(D[0]-A[0])*v,yy,B[0]+(C[0]-B[0])*v,yy,'#282a2f',1)}
 g.restore();
 g.beginPath();g.moveTo(...A);g.lineTo(...B);g.lineTo(...C);g.lineTo(...D);g.closePath();g.strokeStyle='#45484d';g.lineWidth=1.4;g.stroke();
 // HT pole + lines
 const px=130,py=478;
 // concrete base + danger plate + climbing pegs
 g.beginPath();g.ellipse(px,py+2,34,8,0,0,7);g.fillStyle='rgba(0,0,0,.45)';g.fill();
 line(px,py,px,180,'#7d838a',8);line(px-2,py,px-2,182,'#9aa0a6',2);
 g.fillStyle='#14161a';g.fillRect(px-11,py-92,22,28);g.strokeStyle=ht>.5?'#e8cb84':'#45484d';g.strokeRect(px-11,py-92,22,28);
 g.beginPath();g.moveTo(px,py-88);g.lineTo(px+7,py-72);g.lineTo(px-7,py-72);g.closePath();g.fillStyle=ht>.5?'#e8cb84':'#55595f';g.fill();
 g.fillStyle='#141310';g.font='700 10px Inter,sans-serif';g.textAlign='center';g.fillText('!',px,py-74);
 for(let i=0;i<5;i++)line(px-9,py-40-i*34,px+9,py-40-i*34,'#565b62',3);
 // crossarms + braces
 line(px-62,205,px+62,205,'#6d7378',7);line(px-46,240,px+46,240,'#6d7378',6);
 line(px,252,px-54,208,'#565b62',3.5);line(px,252,px+54,208,'#565b62',3.5);
 line(px,282,px-40,243,'#565b62',3);line(px,282,px+40,243,'#565b62',3);
 for(const bx2 of[px-62,px+62,px-46,px+46]){g.beginPath();g.arc(bx2,bx2===px-46||bx2===px+46?240:205,3,0,7);g.fillStyle='#a8adb3';g.fill()}
 // pin insulators with sheds
 for(const dx of[-52,0,52]){line(px+dx,205,px+dx,192,'#8a8f94',4);
  for(let sh=0;sh<3;sh++){g.beginPath();g.ellipse(px+dx,200-sh*6,8-sh*1.5,3,0,0,7);g.fillStyle=ht>.5?'#7a6a42':'#3c3f44';g.fill()}
  g.beginPath();g.arc(px+dx,184,6,0,7);g.fillStyle=ht>.5?'#f3d98b':'#4a4d52';g.fill();
  if(ht>.5)glow(px+dx,184,20,'rgba(243,217,139,.42)')}
 // sagging incoming lines
 g.strokeStyle='#5b6066';g.lineWidth=2;
 for(const [y0,dx] of[[138,-52],[166,0],[194,52]]){g.beginPath();g.moveTo(14,y0);g.quadraticCurveTo((14+px+dx)/2,(y0+184)/2+16,px+dx,184);g.stroke()}
 // outgoing to transformer (sag)
 g.strokeStyle=ht>.2?'#c9a84c':'#45484d';g.lineWidth=2.5;
 for(const [dx,ex,ey] of[[-52,276,298],[0,310,298],[52,344,298]]){g.beginPath();g.moveTo(px+dx,184);g.quadraticCurveTo((px+dx+ex)/2,(184+ey)/2+22,ex,ey);g.stroke()}
 if(ht>0)pulse(px,184,310,298,flow,'rgba(243,217,139,.55)');
 label(px,568,'HT SUPPLY',ht>.5?'#e8cb84':'#a9a9a1');
 // transformer
 const tx=252,ty=346,bx=462,by=325;
 // plinth + wheels
 box(tx-12,ty+132,154,12,30,'#2a2c30','#45484d');
 for(const wx of[tx+18,tx+104]){g.beginPath();g.arc(wx,ty+136,10,0,7);g.fillStyle='#17181b';g.fill();g.strokeStyle='#565b62';g.lineWidth=2;g.stroke();g.beginPath();g.arc(wx,ty+136,3.5,0,7);g.fillStyle='#8a8f94';g.fill()}
 // main tank
 box(tx,ty,138,136,36,tr>.3?'#41454e':'#2b2e33',tr>.5?'#c9a84c':'#45484d');
 // cooling fins front + side
 for(let i=0;i<6;i++){const fx=tx+10+i*20;g.fillStyle=tr>.3?'#2e3239':'#22242a';g.fillRect(fx,ty+16,11,98);
  g.fillStyle=tr>.5?'rgba(232,201,106,.35)':'#33363c';g.fillRect(fx,ty+16,2.5,98)}
 for(let i=0;i<3;i++){g.beginPath();const sx=tx+130+5+i*10;g.moveTo(sx,ty+14-i*3);g.lineTo(sx+8,ty+9-i*3);g.lineTo(sx+8,ty+105-i*3);g.lineTo(sx,ty+110-i*3);g.closePath();g.fillStyle='#26292f';g.fill()}
 // top cover bolts
 for(let i=0;i<7;i++){g.beginPath();g.arc(tx+10+i*18,ty+5,2.4,0,7);g.fillStyle='#8a8f94';g.fill()}
 // conservator tank on supports + connecting pipe
 line(tx+92,ty,tx+92,ty-34,'#565b62',5);line(tx+122,ty-8,tx+122,ty-34,'#565b62',5);
 box(tx+66,ty-58,78,26,18,tr>.3?'#3a3e46':'#2b2e33',tr>.5?'#a68c46':'#45484d');
 g.beginPath();g.arc(tx+144,ty-45,9,0,7);g.fillStyle='#101114';g.fill();g.strokeStyle=tr>.5?'#c9a84c':'#45484d';g.stroke();
 line(tx+144,ty-45,tx+144+(tr>.5?5:-4),ty-45+(tr>.5?-5:4),tr>.5?'#f3d98b':'#55595f',2);
 // HT bushings with sheds + caps
 for(const dx of[24,58,92]){line(tx+dx,ty,tx+dx,ty-42,'#8a8f94',5);
  for(let sh=0;sh<4;sh++){g.beginPath();g.ellipse(tx+dx,ty-10-sh*9,9-sh,3.2,0,0,7);g.fillStyle=tr>.4?'#7a6a42':'#3c3f44';g.fill()}
  g.beginPath();g.arc(tx+dx,ty-48,6.5,0,7);g.fillStyle=tr>.4?'#f3d98b':'#4a4d52';g.fill();
  if(tr>.4)glow(tx+dx,ty-48,20,'rgba(243,217,139,.40)')}
 // nameplate + warning sign
 g.fillStyle='#14161a';g.fillRect(tx+44,ty+52,42,30);g.strokeStyle=tr>.5?'#c9a84c':'#45484d';g.strokeRect(tx+44,ty+52,42,30);
 g.fillStyle=tr>.5?'#e8cb84':'#55595f';g.fillRect(tx+50,ty+58,30,3);g.fillRect(tx+50,ty+66,22,2.4);g.fillRect(tx+50,ty+73,26,2.4);
 g.beginPath();g.moveTo(tx+112,ty+92);g.lineTo(tx+124,ty+114);g.lineTo(tx+100,ty+114);g.closePath();
 g.fillStyle=tr>.5?'#e8cb84':'#45484d';g.fill();g.fillStyle='#141310';g.font='700 13px Inter,sans-serif';g.textAlign='center';g.fillText('!',tx+112,ty+110);
 // earthing strip to ground pit
 line(tx+8,ty+118,tx-26,ty+150,tr>.6?'#9fd7ad':'#45484d',3);
 g.fillStyle='#1e2023';g.fillRect(tx-44,ty+148,36,10);g.strokeStyle=tr>.6?'#9fd7ad':'#45484d';g.strokeRect(tx-44,ty+148,36,10);
 if(tr>0)glow(tx+65,ty+60,100,`rgba(232,201,106,${.16*tr})`);
 label(tx+72,568,'TRANSFORMER',tr>.5?'#e8cb84':'#a9a9a1');
 // cable trench transformer -> panel
 // LT cable: transformer side -> trench -> panel bottom, 3 cores
 for(let core=0;core<3;core++){const off=core*7-7;
  g.beginPath();g.moveTo(tx+138,ty+96+off);g.quadraticCurveTo(tx+168,ty+128+off,bx-34,by+150+off);g.quadraticCurveTo(bx-12,by+158+off,bx+8,by+158+off);
  g.strokeStyle=panel>.2?['#d96a5a','#e8cb84','#6a9fd9'][core]:'#45484d';g.lineWidth=2.6;g.stroke()}
 if(panel>0)pulse(tx+150,ty+118,bx-20,by+152,flow+.4,'rgba(243,217,139,.5)');
 // LT panel boards
 for(let i=0;i<3;i++){const x=bx+i*62,on=panel>i/3;
  box(x,by-10,52,175,20,on?'#383c44':'#26282c',on?'#c9a84c':'#45484d');
  // door frame + hinges + handle
  g.strokeStyle=on?'rgba(232,201,106,.5)':'#3a3d43';g.lineWidth=1.2;g.strokeRect(x+5,by+6,42,153);
  g.fillStyle='#14161a';g.fillRect(x+2,by+24,4,14);g.fillRect(x+2,by+126,4,14);
  g.fillStyle=on?'#e8cb84':'#55595f';g.fillRect(x+42,by+76,4,18);
  // meter with needle sweep
  g.fillStyle='#101114';g.beginPath();g.arc(x+26,by+30,15,0,7);g.fill();
  g.strokeStyle=on?'#c9a84c':'#45484d';g.lineWidth=1.6;g.stroke();
  for(let tk=0;tk<7;tk++){const a=Math.PI*.75+tk*Math.PI*1.5/6;line(x+26+Math.cos(a)*11,by+30+Math.sin(a)*11,x+26+Math.cos(a)*14,by+30+Math.sin(a)*14,tk>4?'#d96a5a':'#8a8f94',1)}
  const na=Math.PI*.75+(on?panel:0)*Math.PI*1.35;
  line(x+26,by+30,x+26+Math.cos(na)*11,by+30+Math.sin(na)*11,on?'#f3d98b':'#55595f',2);
  g.beginPath();g.arc(x+26,by+30,2.6,0,7);g.fillStyle='#e8cb84';g.fill();
  // R/Y/B phase lamps
  ['#d96a5a','#e8cb84','#6a9fd9'].forEach((col,j)=>{const lit=on&&panel>(i+j*.12)/3;
   g.beginPath();g.arc(x+14+j*12,by+56,4,0,7);g.fillStyle=lit?col:'#33363c';g.fill();
   if(lit)glow(x+14+j*12,by+56,11,col+'55')});
  // breaker rows with ON levers + labels
  for(let r=0;r<3;r++){const lit=on&&panel>(i+r*.2)/3,ry2=by+72+r*30;
   g.fillStyle='#17181b';g.fillRect(x+10,ry2,32,22);
   g.strokeStyle=lit?'rgba(159,215,173,.6)':'#33363c';g.lineWidth=1;g.strokeRect(x+10,ry2,32,22);
   g.fillStyle=lit?'#9fd7ad':'#3c3f44';g.fillRect(x+15,ry2+(lit?4:12),7,9);
   g.fillStyle=lit?'#e8cb84':'#45484d';g.fillRect(x+27,ry2+6,11,2);g.fillRect(x+27,ry2+12,8,2)}
  // vents at bottom
  for(let v=0;v<4;v++)line(x+12,by+142+v*5,x+40,by+142+v*5,'#17181b',2.4);
  // busbar glow on top
  if(on)glow(x+26,by-4,30,'rgba(232,201,106,.30)')}
 label(bx+95,568,'LT PANEL BOARDS',panel>.5?'#e8cb84':'#a9a9a1');
 // building riser + floors
 const gx=718,gy=490,fh=62;
 g.beginPath();g.moveTo(bx+186,by+140);g.quadraticCurveTo(bx+220,by+162,gx-16,gy-8);g.strokeStyle=riser>.1?'#c9a84c':'#45484d';g.lineWidth=4;g.stroke();
 g.beginPath();g.moveTo(bx+186,by+150);g.quadraticCurveTo(bx+220,by+170,gx-16,gy+2);g.strokeStyle=riser>.1?'#9fd7ad':'#3a3d43';g.lineWidth=2.6;g.stroke();
 if(riser>0)pulse(bx+200,by+152,gx-16,gy-8,flow+.8,'rgba(159,215,173,.5)');
 for(let f=0;f<6;f++){const y=gy-(f+1)*fh,on=riser>f/6;
  box(gx,y,140,fh,32,on?'#33363e':'#24262a',on?'#a68c46':'#3d4046');
  // balcony slab + railing
  g.fillStyle=on?'#454a53':'#2e3036';g.fillRect(gx-4,y+fh-5,148,5);
  g.strokeStyle=on?'rgba(232,201,106,.55)':'#3a3d43';g.lineWidth=1;
  for(let r=0;r<9;r++)line(gx+2+r*15,y+fh-5,gx+2+r*15,y+fh-16,g.strokeStyle,1);
  line(gx-2,y+fh-16,gx+130,y+fh-16,g.strokeStyle,1.2);
  // side windows (depth face)
  for(let win=0;win<2;win++){const lit=on&&riser>(f+.15+win*.2)/6;
   g.beginPath();const sx=gx+146+win*13,sy=y+10-win*7;g.moveTo(sx,sy);g.lineTo(sx+10,sy-5.5);g.lineTo(sx+10,sy+22.5);g.lineTo(sx,sy+28);g.closePath();
   g.fillStyle=lit?'#d9b95f':'#14161a';g.fill()}
  // front glass windows with mullions + warm interior
  for(let win=0;win<3;win++){if(f===0&&win===1)continue;const lit=on&&riser>(f+win*.22)/6,wx=gx+16+win*42,wy=y+13;
   g.fillStyle=lit?'#f3d98b':'#14161a';g.fillRect(wx,wy,30,30);
   if(lit){glow(wx+14,wy+14,30,'rgba(243,217,139,.30)');
    g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.moveTo(wx+3,wy+28);g.lineTo(wx+15,wy);g.lineTo(wx+21,wy);g.lineTo(wx+9,wy+28);g.closePath();g.fill()}
   g.strokeStyle=on?'#6b5d33':'#33363c';g.lineWidth=1.4;g.strokeRect(wx,wy,30,30);
   line(wx+15,wy,wx+15,wy+30,g.strokeStyle,1);line(wx,wy+15,wx+30,wy+15,g.strokeStyle,.8)}}
 // rooftop: parapet, water tank, lightning rod with earthing glow
 const ry=gy-6*fh;box(gx-3,ry-10,146,10,34,riser>.9?'#3c4048':'#2a2c31',riser>.9?'#c9a84c':'#45484d');
 box(gx+82,ry-42,34,32,16,'#2f333a','#565b62');line(gx+99,ry-42,gx+99,ry-58,'#8a8f94',2);
 line(gx+18,ry-10,gx+18,ry-52,'#a8adb3',2);g.beginPath();g.arc(gx+18,ry-56,4,0,7);g.fillStyle=riser>.95?'#f3d98b':'#4a4d52';g.fill();
 if(riser>.95)glow(gx+18,ry-56,26,'rgba(243,217,139,.45)');
 // entrance canopy + door light
 // front door: double glass door in middle bay, canopy above, steps below
 g.fillStyle=riser>.1?'#454a53':'#2e3036';g.fillRect(gx+48,gy-50,44,6);
 g.fillStyle=riser>.1?'#f3d98b':'#14161a';g.fillRect(gx+55,gy-44,30,44);
 g.strokeStyle=riser>.1?'#6b5d33':'#33363c';g.lineWidth=1.6;g.strokeRect(gx+55,gy-44,30,44);
 line(gx+70,gy-44,gx+70,gy,g.strokeStyle,1.4);
 g.fillStyle='#141310';g.fillRect(gx+64,gy-24,3,10);g.fillRect(gx+73,gy-24,3,10);
 g.fillStyle='#33363c';g.fillRect(gx+50,gy,40,5);g.fillRect(gx+45,gy+5,50,5);
 if(riser>.1)glow(gx+70,gy-22,36,'rgba(243,217,139,.35)');
 line(gx+8,gy,gx+8,gy-6*fh,riser>.1?'#e8cb84':'#45484d',3);
 if(riser>0&&riser<1)pulse(gx+8,gy,gx+8,gy-6*fh*riser,t,'rgba(243,217,139,.6)');
 label(gx+78,568,'BUILDING',riser>.8?'#e8cb84':'#a9a9a1');
 g.restore();
 const key=t<1.1?'htltStatusHt':t<2.1?'htltStatusTransformer':t<3?'htltStatusLt':t<4.6?'htltStatusFloors':'htltStatusBuilding';
 const en={htltStatusHt:'HT SUPPLY',htltStatusTransformer:'TRANSFORMER ENERGIZED',htltStatusLt:'LT DISTRIBUTION',htltStatusFloors:'FLOORS ENERGIZING',htltStatusBuilding:'BUILDING ENERGIZED ✓'}[key];
 const stage=(typeof language!=='undefined'&&language!=='en'&&typeof copy!=='undefined'&&copy[key])?copy[key][language==='ta'?0:1]:en;
 if(status.textContent!==stage)status.textContent=stage;
}
function frame(now){if(!playing)return;if(last===null)last=now;elapsed+=(now-last)/1000;last=now;draw(Math.min(elapsed,7),elapsed);raf=requestAnimationFrame(frame)}
const io=new IntersectionObserver(es=>{for(const e of es){if(e.isIntersecting&&!reduced){if(!playing){playing=true;last=null;raf=requestAnimationFrame(frame)}}else{playing=false;cancelAnimationFrame(raf);if(reduced)draw(7)}}},{threshold:.25});
io.observe(root);draw(reduced?7:0);
})();
