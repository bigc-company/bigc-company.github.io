import{c6 as f,c7 as h}from"./index-DdqtG4FU.js";async function k(o,r=2){var c;const e=await createImageBitmap(o),i=e.width,a=e.height,t=Math.min(a-1,f(i,a,r).bh+3),n=document.createElement("canvas");return n.width=i,n.height=a-t,n.getContext("2d").drawImage(e,0,0,i,a-t,0,0,i,a-t),(c=e.close)==null||c.call(e),{blob:await new Promise((p,d)=>n.toBlob(m=>m?p(m):d(new Error("jpeg")),"image/jpeg",.86)),w:i,h:a-t,cut:t}}const s=o=>o.replace(/[&<>"']/g,r=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[r]),g=o=>new Promise((r,e)=>{const i=new FileReader;i.onload=()=>r(i.result),i.onerror=e,i.readAsDataURL(o)});function b(o,r=112){const e=h(0,"M");e.addData(o,"Byte"),e.make();const i=e.getModuleCount();let a="";for(let t=0;t<i;t++)for(let n=0;n<i;n++){if(!e.isDark(t,n))continue;let l=1;for(;n+l<i&&e.isDark(t,n+l);)l++;a+=`M${n+2} ${t+2}h${l}v1h-${l}z`,n+=l-1}return`<svg class="qr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${i+4} ${i+4}" width="${r}" height="${r}" shape-rendering="crispEdges" role="img" aria-label="QR"><rect width="100%" height="100%" fill="#fff"/><path d="${a}" fill="#000"/></svg>`}async function u(o,r="분위기 시안"){var l;const e=await createImageBitmap(o),i=Math.min(1,1200/Math.max(e.width,e.height)),a=document.createElement("canvas");a.width=Math.round(e.width*i),a.height=Math.round(e.height*i);const t=a.getContext("2d");t.drawImage(e,0,0,a.width,a.height);const n=Math.max(14,Math.round(a.width/38));return t.font=`700 ${n}px Pretendard, 'Malgun Gothic', sans-serif`,t.fillStyle="rgba(25, 28, 32, 0.82)",t.fillRect(0,0,t.measureText(r).width+n*1.2,n*1.9),t.fillStyle="#fff",t.textBaseline="middle",t.fillText(r,n*.6,n*.98),(l=e.close)==null||l.call(e),new Promise((c,p)=>a.toBlob(d=>d?c(d):p(new Error("jpeg")),"image/jpeg",.84))}const x=`.ba button,.rd button{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in;border-radius:10px}
#v{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;border:0;padding:0;background:#000;color:#fff}
#v[open]{display:grid;grid-template-rows:auto minmax(0,1fr) auto}
#v .t,#v .d{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px}
#v .d{justify-content:center;flex-wrap:wrap}#v .d p{flex-basis:100%;text-align:center;font-size:15px}#v .d small{display:none}#v.b .t,#v.b .d{visibility:hidden}
#v button,#v a{min-width:48px;min-height:48px;padding:0 16px;border:0;border-radius:12px;background:rgba(255,255,255,.16);color:#fff;font-family:inherit;font-size:15px;font-weight:700;line-height:48px;text-align:center;text-decoration:none;cursor:pointer}
#v button:disabled{opacity:.35}
#v .s{overflow:hidden;display:grid;grid-template:100%/100%;touch-action:none;user-select:none;-webkit-user-select:none}#v .s img{width:100%;height:100%;aspect-ratio:auto;max-height:none;object-fit:contain;background:none;border-radius:0;margin:auto}
@page{size:A4;margin:12mm}
@media print{body:has(#v[open])>main{display:none}#v[open]{position:static;display:block;background:#fff;color:#111}#v .t,#v .d>:not(p):not(small){display:none}#v .d small{display:block;flex-basis:100%;text-align:center;font-size:13px}#v.b .d{visibility:visible}#v .s{display:block;overflow:visible}#v .s img{width:100%;height:240mm;transform:none!important}}`,w=`(()=>{const im=[...document.querySelectorAll('figure img')],v=document.getElementById('v'),q=s=>v.querySelector(s),big=q('.s img'),name=document.title;let n=0,Z=1,X=0,Y=0;const put=()=>big.style.transform='translate('+X+'px,'+Y+'px) scale('+Z+')';
if(history.state&&history.state.v)history.back();
const word=i=>{const p=i.closest('.pair'),c=i.closest('figure').querySelector('figcaption');return [p.querySelector('.pl').textContent.trim(),c&&c.textContent].filter(Boolean).join(' · ')};
const to=k=>{n=k;big.src=im[k].src;big.alt=im[k].alt;Z=1;X=Y=0;put();q('.n').textContent=im.length>1?(k+1)+' / '+im.length:'';q('.d p').textContent=word(im[k]);q('.l').disabled=k===0;q('.r').disabled=k===im.length-1;const a=q('a');a.href=im[k].src;a.download=name+'_'+(k+1)+'.jpg'};
let step=0,going=0,gt=0;const shut=()=>{if(!v.open)return;v.close();if(step){step=0;going=1;clearTimeout(gt);gt=setTimeout(()=>{going=0},1000);history.back()}};
im.forEach((i,k)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','크게 보기 · '+word(i));i.replaceWith(b);b.append(i);b.onclick=()=>{if(going)return;to(k);v.classList.remove('b');v.showModal();try{history.pushState({v:1},'');step=1}catch(_){step=0}}});
addEventListener('popstate',()=>{clearTimeout(gt);step=going=0;v.open&&v.close()});v.addEventListener('cancel',e=>{e.preventDefault();shut()});q('.x').onclick=shut;q('.l').onclick=()=>to(n-1);q('.r').onclick=()=>to(n+1);q('.p').onclick=()=>print();
addEventListener('beforeprint',()=>{const d=new Date();q('small').textContent=name+' · '+d.getFullYear()+'년 '+(d.getMonth()+1)+'월 '+d.getDate()+'일 인쇄'});
{const s=q('.s'),P=new Map();let m='',x0=0,y0=0,X0=0,Y0=0,t0=0,lt=0,lx=0,ly=0,tm=0;
big.draggable=false;
const fit=()=>{const r=s.getBoundingClientRect(),k=Math.min(r.width/big.naturalWidth,r.height/big.naturalHeight),a=Math.max(0,(big.naturalWidth*k*Z-r.width)/2),b=Math.max(0,(big.naturalHeight*k*Z-r.height)/2);X=Math.min(a,Math.max(-a,X));Y=Math.min(b,Math.max(-b,Y))};
const at=(z,cx,cy)=>{const r=s.getBoundingClientRect(),a=cx-r.left-r.width/2,b=cy-r.top-r.height/2,k=z/Z;X=a-(a-X)*k;Y=b-(b-Y)*k;Z=z};
addEventListener('resize',()=>{if(v.open){fit();put()}});
const set=(z,cx,cy)=>{at(Math.min(6,Math.max(1,z)),cx,cy);fit();put()};
s.onpointerdown=e=>{if(e.pointerType==='mouse'&&e.button)return;try{s.setPointerCapture(e.pointerId)}catch(_){}P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size>1){m='pinch';return}m='';x0=e.clientX;y0=e.clientY;X0=X;Y0=Y;t0=performance.now();if(t0-lt<300)clearTimeout(tm)};
s.onpointermove=e=>{const w=P.get(e.pointerId);if(!w)return;const c=[e.clientX,e.clientY];
if(m==='pinch'&&P.size>1){const o=[...P].find(p=>p[0]!==e.pointerId)[1],d0=Math.hypot(w[0]-o[0],w[1]-o[1])||1,d1=Math.hypot(c[0]-o[0],c[1]-o[1]);P.set(e.pointerId,c);at(Math.min(7,Math.max(.7,Z*d1/d0)),(c[0]+o[0])/2,(c[1]+o[1])/2);put();return}
P.set(e.pointerId,c);const a=c[0]-x0,b=c[1]-y0;if(!m&&Math.hypot(a,b)<8)return;if(!m)m=Z>1.01?'pan':Math.abs(a)>=Math.abs(b)?'row':b>0?'drop':'dead';
if(m==='pan'){X=X0+a;Y=Y0+b;fit()}else if(m==='row')X=a;else if(m==='drop')Y=Math.max(0,b);put()};
s.onpointerup=s.onpointercancel=e=>{if(!P.delete(e.pointerId))return;const a=e.clientX-x0,b=e.clientY-y0,now=performance.now();
if(m==='pinch'){if(P.size){const p=[...P.values()][0];x0=p[0];y0=p[1];Z=Math.min(6,Math.max(1,Z));fit();X0=X;Y0=Y;m=Z>1.01?'pan':'dead';put()}return}
if(P.size)return;if(m==='row'||m==='drop'){const r=m;X=Y=0;put();if(e.type==='pointercancel')return;if(r==='row'){if(a<-60&&n<im.length-1)to(n+1);else if(a>60&&n>0)to(n-1)}else if(b>110)shut();return}
if(m||e.type==='pointercancel'||now-t0>500)return;
if(t0-lt<300&&Math.hypot(e.clientX-lx,e.clientY-ly)<36){lt=0;clearTimeout(tm);if(Z>1.01){Z=1;X=Y=0;put()}else set(2.5,e.clientX,e.clientY);return}
lt=now;lx=e.clientX;ly=e.clientY;if(e.pointerType!=='mouse')tm=setTimeout(()=>v.classList.toggle('b'),300)};
s.addEventListener('wheel',e=>{e.preventDefault();set(Z*Math.exp(-e.deltaY*.0018),e.clientX,e.clientY)},{passive:false})}
v.onkeydown=e=>{if(e.key==='ArrowLeft'&&n>0)to(n-1);if(e.key==='ArrowRight'&&n<im.length-1)to(n+1)}})()`,v='<dialog id="v" aria-label="그림 크게 보기"><div class="t"><button type="button" class="x">닫기</button><span class="n"></span></div><div class="s"><img alt=""></div><div class="d"><p></p><small></small><button type="button" class="l" aria-label="앞 그림">‹</button><a>저장</a><button type="button" class="p">인쇄</button><button type="button" class="r" aria-label="다음 그림">›</button></div></dialog>';async function $(o,r,e=[]){const i=await Promise.all(e.map(async t=>{const n=t.pic?`<img src="${await g(await u(t.pic,t.stamp))}" alt="분위기 시안 렌더">`:"",l=t.url?`<div class="rl">${b(t.url)}<a href="${s(t.url)}" target="_blank" rel="noopener noreferrer">렌더 크게 보기</a><small>${s(t.url)}</small></div>`:"";return`<section class="pair rd"><p class="pl"><b class="st">분위기 시안</b>${t.room?` ${s(t.room)}`:""}</p>${n?`<figure>${n}</figure>`:""}<p class="rn">${t.note?`실제 시공과 다른 점: ${s(t.note)}`:"렌더와 실제 시공이 같아요."} 렌더는 참고용 그림이에요.</p>${l}</section>`})),a=await Promise.all(r.map(async t=>{const[n,l]=await Promise.all([g(t.before),g(t.after)]);return`<section class="pair"><p class="pl">${s(t.label)}</p><div class="ba"><figure><img src="${n}" alt="공사 전"><figcaption>공사 전</figcaption></figure><figure><img src="${l}" alt="공사 뒤"><figcaption class="af">공사 뒤</figcaption></figure></div></section>`}));return`<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${s(o.title)}</title>
<style>
*{box-sizing:border-box;margin:0}
body{font-family:Pretendard,-apple-system,'Apple SD Gothic Neo','Malgun Gothic',sans-serif;background:#f2f3f5;color:#191c20;line-height:1.6;word-break:keep-all;overflow-wrap:break-word}
.w{max-width:880px;margin:0 auto;padding:28px 18px 48px}
.k{font-size:13px;font-weight:700;color:#1b64da;letter-spacing:.02em}
h1{font-size:clamp(24px,4.4vw,34px);line-height:1.3;margin:6px 0 16px;text-wrap:balance}
.card{background:#fff;border-radius:16px;padding:20px 22px;margin-bottom:14px}
.body p{margin:0 0 6px;font-size:16px}
dl{display:grid;grid-template-columns:max-content 1fr;gap:6px 18px;font-size:15px}
dt{color:#6b7280}dd{font-weight:600}
.pair{background:#fff;border-radius:16px;padding:16px;margin-bottom:14px}
.pl{font-size:14px;color:#6b7280;margin-bottom:10px}
.ba{display:grid;grid-template-columns:1fr 1fr;gap:10px}
figure{position:relative}
img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:10px;display:block;background:#e5e7eb}
figcaption{position:absolute;left:8px;top:8px;background:rgba(25,28,32,.72);color:#fff;font-size:12px;font-weight:700;padding:3px 9px;border-radius:999px}
figcaption.af{background:#1b64da}
.st{display:inline-block;background:#191c20;color:#fff;font-size:12px;font-weight:700;padding:2px 8px;border-radius:6px;margin-right:4px}
.rd img{aspect-ratio:auto;max-height:520px;object-fit:contain}
.rn{font-size:14px;margin-top:10px}
.rl{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;margin-top:10px}
.rl a{font-weight:700;color:#1b64da}.rl small{flex-basis:100%;color:#6b7280;font-size:12px;word-break:break-all}
@media (max-width:560px){.ba{grid-template-columns:1fr}}
@media print{body{background:#fff}.card,.pair{break-inside:avoid;border:1px solid #e5e7eb}}
@media (prefers-color-scheme:dark){body{background:#111316;color:#eceef1}.card,.pair{background:#1b1e22}dt,.pl{color:#9aa1ab}}
${x}
</style></head><body><main class="w">
<p class="k">시공 사례</p>
<h1>${s(o.title)}</h1>
<div class="card body">${o.body.split(`
`).filter(Boolean).map(t=>`<p>${s(t)}</p>`).join("")}</div>
${o.facts.length?`<div class="card"><dl>${o.facts.map(t=>`<dt>${s(t.label)}</dt><dd>${s(t.value)}</dd>`).join("")}</dl></div>`:""}
${a.join(`
`)}
${i.join("")}
</main>${r.length||e.some(t=>t.pic)?`${v}<script>${w}<\/script>`:""}</body></html>`}function M(o,r,e="text/html"){const i=document.createElement("a");i.href=URL.createObjectURL(new Blob([r],{type:`${e};charset=utf-8`})),i.download=o,document.body.appendChild(i),i.click(),setTimeout(()=>{URL.revokeObjectURL(i.href),i.remove()},1e3)}export{$ as caseHtml,k as cropBand,M as download,b as qrSvg};
