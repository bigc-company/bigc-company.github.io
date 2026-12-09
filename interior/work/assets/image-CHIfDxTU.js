const y=4e3;const $=a=>/^image\/(jpeg|png)$/i.test(a.type)||/\.(jpe?g|png)$/i.test(a.name);function u(a,n,t=4e3){const e=Math.min(1,t/Math.max(a,n));return{w:Math.max(1,Math.round(a*e)),h:Math.max(1,Math.round(n*e)),shrunk:e<1}}function P(a,n,t){const e=+(n*.48).toFixed(2),s=+(t*.48).toFixed(2),d=new TextEncoder,h=`q ${e} 0 0 ${s} 0 0 cm /Im0 Do Q`,g=[],c=[];let i=0;const r=o=>{const m=typeof o=="string"?d.encode(o):o;g.push(m),i+=m.length},p=(o,m)=>{c[o]=i,r(`${o} 0 obj
${m}
endobj
`)};r(`%PDF-1.4
%âãÏÓ
`),p(1,"<< /Type /Catalog /Pages 2 0 R >>"),p(2,"<< /Type /Pages /Kids [3 0 R] /Count 1 >>"),p(3,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${e} ${s}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`),c[4]=i,r(`4 0 obj
<< /Type /XObject /Subtype /Image /Width ${n} /Height ${t} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${a.length} >>
stream
`),r(a),r(`
endstream
endobj
`),p(5,`<< /Length ${h.length} >>
stream
${h}
endstream`);const w=i;r(`xref
0 6
0000000000 65535 f 
${[1,2,3,4,5].map(o=>`${String(c[o]).padStart(10,"0")} 00000 n 
`).join("")}`),r(`trailer
<< /Size 6 /Root 1 0 R >>
startxref
${w}
%%EOF
`);const f=new Uint8Array(i);let l=0;for(const o of g)f.set(o,l),l+=o.length;return f}async function j(a){const n=await createImageBitmap(a,{imageOrientation:"from-image"});try{const t=u(n.width,n.height),e=document.createElement("canvas");e.width=t.w,e.height=t.h;const s=e.getContext("2d");s.fillStyle="#fff",s.fillRect(0,0,t.w,t.h),s.imageSmoothingQuality="high",s.drawImage(n,0,0,t.w,t.h);const d=await new Promise((g,c)=>e.toBlob(i=>i?g(i):c(new Error("jpeg")),"image/jpeg",.9));e.width=e.height=0;const h=P(new Uint8Array(await d.arrayBuffer()),t.w,t.h);return{pdf:new Blob([h],{type:"application/pdf"}),w:t.w,h:t.h,was:t.shrunk?{w:n.width,h:n.height}:void 0}}finally{n.close()}}export{y as IMG_MAX,u as fitPx,j as imageToPdf,$ as isImage,P as jpegPdf};
