import{al as m}from"./index-w7eOdhPs.js";async function h(a,o=2){var d;const t=await createImageBitmap(a),e=t.width,i=t.height,r=Math.min(i-1,m(e,i,o).bh+3),c=document.createElement("canvas");return c.width=e,c.height=i-r,c.getContext("2d").drawImage(t,0,0,e,i-r,0,0,e,i-r),(d=t.close)==null||d.call(t),{blob:await new Promise((s,g)=>c.toBlob(l=>l?s(l):g(new Error("jpeg")),"image/jpeg",.86)),w:e,h:i-r,cut:r}}const n=a=>a.replace(/[&<>"']/g,o=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[o]),p=a=>new Promise((o,t)=>{const e=new FileReader;e.onload=()=>o(e.result),e.onerror=t,e.readAsDataURL(a)});async function x(a,o){const t=await Promise.all(o.map(async e=>{const[i,r]=await Promise.all([p(e.before),p(e.after)]);return`<section class="pair"><p class="pl">${n(e.label)}</p><div class="ba"><figure><img src="${i}" alt="공사 전"><figcaption>공사 전</figcaption></figure><figure><img src="${r}" alt="공사 뒤"><figcaption class="af">공사 뒤</figcaption></figure></div></section>`}));return`<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${n(a.title)}</title>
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
@media (max-width:560px){.ba{grid-template-columns:1fr}}
@media (prefers-color-scheme:dark){body{background:#111316;color:#eceef1}.card,.pair{background:#1b1e22}dt,.pl{color:#9aa1ab}}
</style></head><body><main class="w">
<p class="k">시공 사례</p>
<h1>${n(a.title)}</h1>
<div class="card body">${a.body.split(`
`).filter(Boolean).map(e=>`<p>${n(e)}</p>`).join("")}</div>
${a.facts.length?`<div class="card"><dl>${a.facts.map(e=>`<dt>${n(e.label)}</dt><dd>${n(e.value)}</dd>`).join("")}</dl></div>`:""}
${t.join(`
`)}
</main></body></html>`}function u(a,o,t="text/html"){const e=document.createElement("a");e.href=URL.createObjectURL(new Blob([o],{type:`${t};charset=utf-8`})),e.download=a,document.body.appendChild(e),e.click(),setTimeout(()=>{URL.revokeObjectURL(e.href),e.remove()},1e3)}export{x as caseHtml,h as cropBand,u as download};
