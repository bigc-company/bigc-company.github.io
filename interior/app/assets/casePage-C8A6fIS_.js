import{aV as m,aW as h}from"./index-BgVfKSAY.js";async function w(r,a=2){var d;const o=await createImageBitmap(r),t=o.width,n=o.height,e=Math.min(n-1,m(t,n,a).bh+3),i=document.createElement("canvas");return i.width=t,i.height=n-e,i.getContext("2d").drawImage(o,0,0,t,n-e,0,0,t,n-e),(d=o.close)==null||d.call(o),{blob:await new Promise((g,f)=>i.toBlob(p=>p?g(p):f(new Error("jpeg")),"image/jpeg",.86)),w:t,h:n-e,cut:e}}const c=r=>r.replace(/[&<>"']/g,a=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[a]),s=r=>new Promise((a,o)=>{const t=new FileReader;t.onload=()=>a(t.result),t.onerror=o,t.readAsDataURL(r)});function b(r,a=112){const o=h(0,"M");o.addData(r,"Byte"),o.make();const t=o.getModuleCount();let n="";for(let e=0;e<t;e++)for(let i=0;i<t;i++){if(!o.isDark(e,i))continue;let l=1;for(;i+l<t&&o.isDark(e,i+l);)l++;n+=`M${i+2} ${e+2}h${l}v1h-${l}z`,i+=l-1}return`<svg class="qr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${t+4} ${t+4}" width="${a}" height="${a}" shape-rendering="crispEdges" role="img" aria-label="QR"><rect width="100%" height="100%" fill="#fff"/><path d="${n}" fill="#000"/></svg>`}async function u(r){var n;const a=await createImageBitmap(r),o=Math.min(1,1200/Math.max(a.width,a.height)),t=document.createElement("canvas");return t.width=Math.round(a.width*o),t.height=Math.round(a.height*o),t.getContext("2d").drawImage(a,0,0,t.width,t.height),(n=a.close)==null||n.call(a),new Promise((e,i)=>t.toBlob(l=>l?e(l):i(new Error("jpeg")),"image/jpeg",.84))}async function $(r,a,o=[]){const t=await Promise.all(o.map(async e=>{const i=e.pic?`<img src="${await s(await u(e.pic))}" alt="분위기 시안 렌더">`:"",l=e.url?`<div class="rl">${b(e.url)}<a href="${c(e.url)}" target="_blank" rel="noopener noreferrer">렌더 크게 보기</a><small>${c(e.url)}</small></div>`:"";return`<section class="pair rd"><p class="pl"><b class="st">분위기 시안</b>${e.room?` ${c(e.room)}`:""}</p>${i?`<figure>${i}</figure>`:""}<p class="rn">${e.note?`실제 시공과 다른 점: ${c(e.note)}`:"렌더와 실제 시공이 같아요."} 렌더는 참고용 그림이에요.</p>${l}</section>`})),n=await Promise.all(a.map(async e=>{const[i,l]=await Promise.all([s(e.before),s(e.after)]);return`<section class="pair"><p class="pl">${c(e.label)}</p><div class="ba"><figure><img src="${i}" alt="공사 전"><figcaption>공사 전</figcaption></figure><figure><img src="${l}" alt="공사 뒤"><figcaption class="af">공사 뒤</figcaption></figure></div></section>`}));return`<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${c(r.title)}</title>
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
</style></head><body><main class="w">
<p class="k">시공 사례</p>
<h1>${c(r.title)}</h1>
<div class="card body">${r.body.split(`
`).filter(Boolean).map(e=>`<p>${c(e)}</p>`).join("")}</div>
${r.facts.length?`<div class="card"><dl>${r.facts.map(e=>`<dt>${c(e.label)}</dt><dd>${c(e.value)}</dd>`).join("")}</dl></div>`:""}
${n.join(`
`)}
${t.join("")}
</main></body></html>`}function k(r,a,o="text/html"){const t=document.createElement("a");t.href=URL.createObjectURL(new Blob([a],{type:`${o};charset=utf-8`})),t.download=r,document.body.appendChild(t),t.click(),setTimeout(()=>{URL.revokeObjectURL(t.href),t.remove()},1e3)}export{$ as caseHtml,w as cropBand,k as download,b as qrSvg};
