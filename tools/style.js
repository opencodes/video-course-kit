// Shared look for every video. Colors come from channel.json and course.json (BRAND is set by page.js).
const C={deep:'#071A21',ink:'#050E12',panel:'#0D2832',line:'#1C4350',teal:'#1FD6C1',amber:'#FFB224',ice:'#EAF7F5',mute:'#8FB0B5',
 blue:'#5AA2FF',green:'#62DC7A',red:'#FF6464',...BRAND.theme};
const tint=(hex,a)=>`rgba(${[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)).join(',')},${a})`;
const D='Montserrat',P='Poppins',M='"Red Hat Mono"';
let c; // 2d context
const fz=sz=>sz;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), L=(a,b,k)=>a+(b-a)*k;
const io=x=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}, out=x=>1-Math.pow(1-cl(x),4);
const back=x=>{x=cl(x);const s=1.5;return 1+(s+1)*Math.pow(x-1,3)+s*Math.pow(x-1,2)};
const sg=(t,a,d)=>cl((t-a)/d);
function T(s,x,y,sz,col=C.ice,o={}){c.save();c.globalAlpha*=o.a??1;c.fillStyle=col;c.textAlign=o.al||'left';c.textBaseline='alphabetic';
 c.font=`${o.i?'italic ':''}${o.w||700} ${fz(sz,o)}px ${o.f||D}`;if(o.ls)c.letterSpacing=o.ls+'px';c.fillText(s,x,y);const w=c.measureText(s).width;c.restore();return w}
function W(s,sz,o={}){c.save();c.font=`${o.i?'italic ':''}${o.w||700} ${fz(sz,o)}px ${o.f||D}`;if(o.ls)c.letterSpacing=o.ls+'px';const w=c.measureText(s).width;c.restore();return w}
// text revealed upward from behind its own baseline
function R(s,x,y,sz,col,k,o={}){if(k<=0)return;c.save();const w=W(s,sz,o);const x0=o.al==='center'?x-w/2:o.al==='right'?x-w:x;
 c.beginPath();c.rect(x0-20,y-sz*1.02,w+40,sz*1.36);c.clip();T(s,x,y+(1-out(k))*sz*1.35,sz,col,o);c.restore()}
function box(x,y,w,h,r,fill,stroke,lw=3){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}}
function dot(x,y,r,col,stroke,lw=4){if(r<=0)return;c.beginPath();c.arc(x,y,r,0,7);if(col){c.fillStyle=col;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}}
function ln(x1,y1,x2,y2,col,lw=4,k=1,dash){if(k<=0)return;c.save();c.strokeStyle=col;c.lineWidth=lw;if(dash)c.setLineDash(dash);c.beginPath();c.moveTo(x1,y1);c.lineTo(L(x1,x2,k),L(y1,y2,k));c.stroke();c.restore()}
function arrow(x1,y1,x2,y2,col,lw,k){if(k<=0)return;const x=L(x1,x2,k),y=L(y1,y2,k),a=Math.atan2(y2-y1,x2-x1),h=lw*4;
 ln(x1,y1,x-Math.cos(a)*h*.7,y-Math.sin(a)*h*.7,col,lw);c.fillStyle=col;c.beginPath();c.moveTo(x,y);
 for(const s of[2.65,-2.65])c.lineTo(x+Math.cos(a+s)*h,y+Math.sin(a+s)*h);c.fill()}
function tick(x,y,s,col,k=1,lw=6){c.save();c.strokeStyle=col;c.lineWidth=lw;c.lineJoin='round';c.lineCap='round';c.beginPath();c.moveTo(x-s*.5,y);
 c.lineTo(L(x-s*.5,x-s*.1,cl(k*2.5)),L(y,y+s*.4,cl(k*2.5)));if(k>.4)c.lineTo(L(x-s*.1,x+s*.55,cl((k-.4)/.6)),L(y+s*.4,y-s*.42,cl((k-.4)/.6)));c.stroke();c.restore()}
// The channel logo, never recolored or stretched. It fits inside w x h. Without a logo file the channel name is written.
const LOGO=BRAND.logo?Object.assign(new Image(),{src:BRAND.logo}):null;
function logo(x,y,w,h,right){
 if(!LOGO){T(BRAND.name,right?x+w:x,y+h*.72,Math.min(h*.6,h*.6*w/W(BRAND.name,h*.6,{w:800})),C.ice,{w:800,al:right?'right':'left'});return}
 const k=Math.min(w/LOGO.naturalWidth,h/LOGO.naturalHeight),lw=LOGO.naturalWidth*k,lh=LOGO.naturalHeight*k;
 c.save();c.imageSmoothingQuality='high';c.drawImage(LOGO,right?x+w-lw:x,y+(h-lh)/2,lw,lh);c.restore()}
// Line waves: 44 lines blended between two curves, drifting slowly
function wave(cx,cy,s,rot,col,t,a){if(a<=0)return;c.save();c.translate(cx,cy);c.rotate(rot);c.scale(s,s);c.strokeStyle=col;c.lineWidth=1.1/s;
 for(let j=0;j<44;j++){const v=j/43;c.globalAlpha=a*L(.95,.28,v);c.beginPath();for(let i=0;i<=72;i++){const u=i/72*Math.PI*2;
  const r1=230+70*Math.sin(2*u+.6+t*.12)+34*Math.sin(3*u-t*.17),r2=120+95*Math.sin(2*u+2.2+t*.1)+40*Math.cos(3*u+t*.14);const r=L(r1,r2,v);
  const x=Math.cos(u+v*.75)*r*1.5+v*150,y=Math.sin(u+v*.75)*r*.72+v*50;i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}c.restore()}
const waves=(t,a,ur=1)=>{wave(1790,60,1.0,1.05,C.teal,t,a*ur);wave(110,1030,.95,4.15,C.amber,t+9,a*.8)};
const DUST=[...Array(170)].map((_,i)=>{const h=n=>{const x=Math.sin(i*127.1+n*311.7)*43758.5;return x-Math.floor(x)};return[h(1)*1920,h(2)*1080,.6+h(3)*h(3)*2.4,h(4)*6.28,.08+h(5)*.25]});
function dust(t){c.save();for(const[x,y,r,p,a]of DUST){c.globalAlpha=a*(.6+.4*Math.sin(t*.9+p));dot((x+t*2)%1920,y,r,C.ice)}c.restore()}
function grad(x0,x1){const g=c.createLinearGradient(x0,0,x1,0);g.addColorStop(0,C.blue);g.addColorStop(1,C.teal);return g}

