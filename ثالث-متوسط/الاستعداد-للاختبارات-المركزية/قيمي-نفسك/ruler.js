/* المسطرة: تُسحب بالإصبع أو القلم، وتُدار من المقبض ⟳ أو بإصبعين.
   لما يبدأ القلم بجانب حافتها الطويلة يرسم خطًّا مستقيمًا على طولها. */
(function(){
const CH=window.RULER_CH||[5];
const L=440,HH=60,ZONE=30;
const AD='٠١٢٣٤٥٦٧٨٩',ar=n=>String(n).split('').map(c=>AD[+c]).join('');
const st=document.createElement('style');
st.textContent="#ruler{position:absolute;left:0;top:0;width:"+L+"px;height:"+HH+"px;z-index:16;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;cursor:grab;border-radius:6px;background:rgba(255,236,150,.82);border:1.5px solid #b48a10;box-shadow:0 6px 16px -8px rgba(60,40,0,.55);direction:ltr}"+
"#rulerBox{position:absolute;left:0;top:0;width:100%;overflow:hidden;overflow:clip;pointer-events:none;z-index:16}#ruler{pointer-events:auto}#ruler[hidden]{display:none!important}#ruler svg{position:absolute;inset:0;pointer-events:none}"+
"#ruler .rot{position:absolute;top:50%;width:40px;height:40px;margin-top:-20px;border-radius:50%;background:#fff;border:2px solid #b48a10;display:grid;place-items:center;font:700 20px Tahoma,sans-serif;color:#7a5a00;cursor:alias;touch-action:none}"+
"#ruler .rot.l{left:-46px}#ruler .lk{position:absolute;top:50%;right:-50px;width:44px;height:44px;margin-top:-22px;border-radius:50%;background:#fff;border:2px solid #b48a10;font:20px Tahoma,sans-serif;display:grid;place-items:center;pointer-events:auto;touch-action:manipulation;cursor:pointer;padding:0}"+"#ruler.locked{pointer-events:none;background:rgba(255,236,150,.7)}#ruler.locked .rot{display:none}#ruler.locked .lk{background:#fff4cc;border-color:#d1453b}"+
"#openRuler[hidden]{display:none!important}";
document.head.appendChild(st);
const R=document.createElement('div');R.id='ruler';R.hidden=true;R.setAttribute('aria-label','المسطرة');
let tk='';for(let x=10;x<=L-10;x+=10){const k=(x-10)/10,big=k%5===0;tk+='<line x1="'+x+'" y1="0" x2="'+x+'" y2="'+(big?18:10)+'" stroke="#6b4f00" stroke-width="1.2"/>';
 if(k%5===0)tk+='<text x="'+x+'" y="32" font-size="12" text-anchor="middle" fill="#6b4f00" font-family="Tahoma,sans-serif">'+ar(k/5)+'</text>'}
R.innerHTML='<svg width="'+L+'" height="'+HH+'">'+tk+'</svg><div class="rot l" title="اسحبي لتدوير المسطرة">⟳</div><button type="button" class="lk" aria-label="تثبيت المسطرة">🔓</button>';
const BOX=document.createElement('div');BOX.id='rulerBox';BOX.appendChild(R);document.body.appendChild(BOX);
const btn=document.createElement('button');btn.type='button';btn.id='openRuler';btn.textContent='المسطرة';btn.setAttribute('aria-pressed','false');
const dock=document.querySelector('.erDock');if(dock)dock.insertBefore(btn,document.getElementById('openWB'));
let cx=0,cy=0,th=0;const LK=R.querySelector('.lk');
function setLock(v){R.classList.toggle('locked',v);LK.textContent=v?'🔒':'🔓';LK.setAttribute('aria-label',v?'المسطرة مثبتة، اضغطي لتحريكها':'تثبيت المسطرة');LK.title=v?'مثبتة: اضغطي لتحريكها':'اضغطي لتثبيت المسطرة'}
LK.addEventListener('pointerdown',e=>e.stopPropagation());LK.addEventListener('click',e=>{e.stopPropagation();setLock(!R.classList.contains('locked'))});
function draw(){const W=document.documentElement.clientWidth,hw=Math.abs(L/2*Math.cos(th))+Math.abs(HH/2*Math.sin(th))+54;if(W>2*hw)cx=Math.min(Math.max(cx,hw),W-hw);else cx=W/2;BOX.style.height=Math.max(document.documentElement.scrollHeight,document.body.scrollHeight)+'px';R.style.transform='translate('+(cx-L/2)+'px,'+(cy-HH/2)+'px) rotate('+th+'rad)'}
function place(){cx=scrollX+document.documentElement.clientWidth/2;cy=scrollY+innerHeight/2;th=0;draw()}
function chNow(){const m=/#ch(\d+)/.exec(location.hash);return m?+m[1]:1}
function sync(){const ok=CH.indexOf(chNow())>=0;btn.hidden=!ok;if(!ok)show(false)}
function show(v){R.hidden=!v;btn.setAttribute('aria-pressed',v);btn.textContent=v?'إخفاء المسطرة':'المسطرة';if(v){place();setLock(false)}}
btn.addEventListener('click',()=>show(R.hidden));
addEventListener('hashchange',sync);document.addEventListener('click',()=>setTimeout(sync,0));sync();
/* سحب وتدوير */
const P=new Map();let mode=null,g={};
const snapA=a=>{const d=Math.PI/4,n=Math.round(a/d);return Math.abs(a-n*d)<0.04?n*d:a};
R.addEventListener('pointerdown',e=>{if(e.target===LK||R.classList.contains('locked'))return;e.preventDefault();e.stopPropagation();R.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.pageX,e.pageY]);
 if(e.target.classList.contains('rot')){mode='rot';g={a0:Math.atan2(e.pageY-cy,e.pageX-cx)-th}}
 else if(P.size===2){const[a,b]=[...P.values()];mode='two';g={a0:Math.atan2(b[1]-a[1],b[0]-a[0])-th,mx:(a[0]+b[0])/2-cx,my:(a[1]+b[1])/2-cy}}
 else{mode='move';g={dx:e.pageX-cx,dy:e.pageY-cy}}});
R.addEventListener('pointermove',e=>{if(!P.has(e.pointerId))return;e.preventDefault();P.set(e.pointerId,[e.pageX,e.pageY]);
 if(mode==='rot'){th=snapA(Math.atan2(e.pageY-cy,e.pageX-cx)-g.a0)}
 else if(mode==='two'&&P.size>=2){const[a,b]=[...P.values()];th=snapA(Math.atan2(b[1]-a[1],b[0]-a[0])-g.a0);cx=(a[0]+b[0])/2-g.mx;cy=(a[1]+b[1])/2-g.my}
 else if(mode==='move'){cx=e.pageX-g.dx;cy=e.pageY-g.dy}draw()});
['pointerup','pointercancel'].forEach(t=>R.addEventListener(t,e=>{P.delete(e.pointerId);if(!P.size){if(mode)setLock(true);mode=null}else if(P.size===1){const[a]=[...P.values()];mode='move';g={dx:a[0]-cx,dy:a[1]-cy}}}));
/* حافة المسطرة للقلم */
window.__rulerEdge=function(x,y){if(R.hidden)return null;const ux=Math.cos(th),uy=Math.sin(th),nx=-uy,ny=ux,px=x-cx,py=y-cy;
 const t=px*ux+py*uy,d=px*nx+py*ny;if(Math.abs(t)>L/2+12)return null;
 let e=null;const lk=R.classList.contains('locked');if(d<-HH/2&&d>-HH/2-ZONE)e=-HH/2-3;else if(d>HH/2&&d<HH/2+ZONE)e=HH/2+3;else if(lk&&Math.abs(d)<=HH/2)e=d<0?-HH/2-3:HH/2+3;if(e===null)return null;
 return function(qx,qy){const s=(qx-cx)*ux+(qy-cy)*uy;return[cx+ux*s+nx*e,cy+uy*s+ny*e]}};
})();
