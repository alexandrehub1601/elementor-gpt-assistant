// Layout da página de projeto, no mesmo visual da home (menu, rodapé e fundo branco).
// Monta a página de cada case com os dados salvos no painel.
const CSS = "\n@font-face{font-family:Passeio;src:url(/assets/fonts/Passeio-Light.ttf) format(\"truetype\");font-weight:300;font-display:swap}\n@font-face{font-family:Passeio;src:url(/assets/fonts/Passeio-Regular.ttf) format(\"truetype\");font-weight:400;font-display:swap}\n@font-face{font-family:Passeio;src:url(/assets/fonts/Passeio-ExtraBold.ttf) format(\"truetype\");font-weight:800;font-display:swap}\n:root{color-scheme:light;--bg:#fff;--ink:#1D1D1D;--soft:#5d5b57;--line:#e6e3de;--mist:#f6f5f2;--wine:#7A1531;--beige:#ECE6DA;--gold:#C59A45;--g:max(5vw,16px,env(safe-area-inset-left,0px));--gr:max(5vw,16px,env(safe-area-inset-right,0px))}\n*{box-sizing:border-box;min-width:0}\nhtml{scroll-behavior:smooth}\nbody{margin:0;background:var(--bg);color:var(--ink);font:300 17px/1.6 Passeio,\"Helvetica Neue\",Arial,sans-serif;overflow-x:clip;-webkit-font-smoothing:antialiased}\nimg{max-width:100%;display:block}\na{color:inherit}\nh1,h2,h3{font-weight:800;line-height:1.04;letter-spacing:-.025em;margin:0;text-wrap:balance}\n.wrap{max-width:1240px;margin-inline:auto}\n.band{padding-left:var(--g);padding-right:var(--gr)}\n.skip{position:absolute;left:-999px}.skip:focus{left:16px;top:16px;z-index:99;background:var(--ink);color:#fff;padding:10px 14px}\n.btn{display:inline-flex;align-items:center;gap:.6em;background:var(--ink);color:#fff;text-decoration:none;font:400 16px/1 Passeio,sans-serif;padding:18px 26px;border-radius:999px;border:0;cursor:pointer;transition:background .25s}\n.btn:hover,.btn:focus-visible{background:var(--wine)}\n.btn span{transition:transform .25s}.btn:hover span{transform:translateX(4px)}\n:focus-visible{outline:2px solid var(--wine);outline-offset:3px}\n.draft-banner{background:var(--gold);color:var(--ink);text-align:center;font-size:14px;padding:8px 16px}\n\n.nav{position:sticky;top:0;z-index:20;background:rgba(255,255,255,.88);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid transparent;transition:border-color .3s;padding-left:var(--g);padding-right:var(--gr)}\n.nav.is-scrolled{border-color:var(--line)}\n.nav__in{max-width:1240px;margin:auto;display:flex;align-items:center;gap:32px;height:76px}\n.nav__logo{width:132px;color:var(--ink);display:block}\n.nav__logo svg{width:100%;height:auto;display:block}\n.nav ul{display:flex;gap:28px;list-style:none;margin:0 0 0 auto;padding:0}\n.nav ul a{text-decoration:none;font-weight:400;color:var(--soft);transition:color .2s}\n.nav ul a:hover{color:var(--ink)}\n.nav ul a,.nav .btn{text-transform:uppercase;letter-spacing:.08em;font-size:13px}\n.nav .btn{padding:13px 20px;white-space:nowrap;background:var(--wine);color:#fff;animation:pulso 5s ease-out 2s infinite}\n.nav .btn:hover{background:var(--gold);color:var(--ink);animation:none}\n@keyframes pulso{0%,62%{box-shadow:0 0 0 0 rgba(197,154,69,.75)}80%{box-shadow:0 0 0 12px rgba(197,154,69,0)}100%{box-shadow:0 0 0 0 rgba(197,154,69,0)}}\n@media(max-width:900px){.nav ul{display:none}.nav .btn{margin-left:auto}}\n@media(max-width:420px){.nav .btn{padding:12px 14px;font-size:12px;letter-spacing:.05em}.nav__logo{width:112px}}\n\n.case-intro{padding-top:clamp(48px,7vw,112px);padding-bottom:clamp(40px,5vw,72px)}\n.crumb{display:flex;gap:10px;align-items:center;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:var(--soft);margin-bottom:28px}\n.crumb a{text-decoration:none;color:var(--wine)}.crumb a:hover{text-decoration:underline}\n.case-head{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(32px,6vw,100px);align-items:end}\n.case-title{font-size:clamp(44px,6.4vw,96px)}\n.case-desc p{margin:0 0 16px;font-size:clamp(17px,1.3vw,20px);color:var(--soft);max-width:36em}\n.case-desc p:first-child{color:var(--ink);font-size:clamp(19px,1.6vw,24px);line-height:1.45}\n.case-desc p:last-child{margin-bottom:0}\n@media(max-width:800px){.case-head{grid-template-columns:1fr;align-items:start}}\n.case-gallery{display:grid;gap:16px;padding-bottom:clamp(56px,7vw,104px)}\n.case-row{display:grid;gap:16px}\n.case-row--2{grid-template-columns:1fr 1fr}\n@media(max-width:700px){.case-row--2{grid-template-columns:1fr}}\n.case-media{margin:0;overflow:hidden;border-radius:6px;background:var(--mist)}\n.case-media img{width:100%;height:auto}\n\n.more{padding-block:clamp(64px,8vw,120px);border-top:1px solid var(--line)}\n.more__head{display:flex;justify-content:space-between;align-items:end;gap:24px;flex-wrap:wrap;margin-bottom:clamp(28px,4vw,48px)}\n.more__head h2{font-size:clamp(32px,4.2vw,58px)}\n.more__head h2 span{color:var(--wine)}\n.more__all{color:var(--wine);text-decoration:none;font-weight:400;font-size:15px;display:inline-flex;align-items:center;gap:8px;white-space:nowrap}\n.more__all:hover{text-decoration:underline}\n.more__all svg{width:14px;height:14px}\n.work-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}\n@media(max-width:900px){.work-grid{grid-template-columns:1fr 1fr}}\n.project{text-decoration:none;display:block}\n.project figure{margin:0;overflow:hidden;border-radius:6px;background:var(--mist);aspect-ratio:4/3}\n.project img{width:100%;height:100%;object-fit:cover;transition:transform .8s cubic-bezier(.2,.7,.2,1)}\n.project:hover img{transform:scale(1.035)}\n.project h3{font-size:15px;font-weight:400;letter-spacing:0;padding:14px 2px 0}\n\n.cta{background:var(--ink);color:#fff;padding-block:clamp(72px,9vw,136px)}\n.cta__in{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:clamp(32px,6vw,100px);align-items:center}\n.cta h2{font-size:clamp(34px,4.2vw,60px)}\n.cta h2 span{display:block;color:var(--gold)}\n.cta p{margin:0 0 28px;color:rgba(255,255,255,.72);font-size:clamp(17px,1.25vw,20px);max-width:32em}\n.cta .btn{background:#fff;color:var(--ink)}\n.cta .btn:hover{background:var(--gold)}\n@media(max-width:800px){.cta__in{grid-template-columns:1fr}}\n\n.foot{padding-block:40px calc(40px + env(safe-area-inset-bottom,0px));font-size:14px;color:var(--soft)}\n.foot__in{max-width:1240px;margin:auto;display:flex;flex-wrap:wrap;gap:16px 32px;align-items:center;justify-content:space-between}\n.foot__logo{width:96px;color:var(--ink);display:block}\n.foot__logo svg{width:100%;height:auto;display:block}\n\n.notfound{padding-block:clamp(96px,12vw,180px)}\n.notfound h1{font-size:clamp(40px,5vw,72px);margin-bottom:20px}\n.notfound p{color:var(--soft);margin:0 0 28px}\n@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important;scroll-behavior:auto!important}}\n";
const SPRITE = "<svg width=\"0\" height=\"0\" style=\"position:absolute\" aria-hidden=\"true\" focusable=\"false\"><defs><symbol id=\"logo-fale\" viewBox=\"0 0 511.75 78.96\"><g fill=\"currentColor\"><path d=\"M190.59,0h46.04v7.4h-33.34v26.67h29.48v7.5h-29.48v32.09h-12.71V0Z\"/><path d=\"M280.87,0h4.58l-23.38,78.96h-4.67L280.87,0Z\"/><path d=\"M331.53,0h10.83l29.48,73.65h-13.96l-7.08-18.34h-33.13l-7.19,18.34h-8.33L331.53,0ZM347.99,47.92l-13.65-35.11-13.75,35.11h27.4Z\"/><path d=\"M392.99,0h12.71v66.26h33.75v7.4h-46.46V0Z\"/><path d=\"M463.62,0h47.09v7.4h-34.38v24.59h30.52v7.5h-30.52v26.77h35.42v7.4h-48.13V0Z\"/><path d=\"M0,31.48h13.63v2.14H3.68v7.12h8.84v2.17H3.68v7.75h10.25v2.14H0v-21.32Z\"/><path d=\"M20.72,51.05v-4.74h1.81c0,1.67.43,2.89,1.28,3.67.85.77,2.12,1.16,3.79,1.16,1.51,0,2.67-.37,3.5-1.1.82-.73,1.24-1.65,1.24-2.76,0-.95-.29-1.66-.86-2.14s-1.45-.87-2.64-1.18l-2.84-.75c-3.5-.86-5.25-2.77-5.25-5.73,0-1.19.31-2.25.94-3.2.62-.94,1.51-1.69,2.65-2.23,1.15-.54,2.48-.81,4.01-.81,1.13,0,2.24.14,3.33.42,1.1.28,2.1.68,3,1.21v4.52h-1.78c0-1.47-.38-2.54-1.15-3.23-.76-.68-1.89-1.02-3.38-1.02-1.37,0-2.42.33-3.15,1-.73.66-1.1,1.5-1.1,2.5,0,.86.26,1.53.77,1.99.51.46,1.25.82,2.22,1.09l2.83.72c1.83.5,3.25,1.19,4.27,2.07,1.02.87,1.52,2.18,1.52,3.91,0,1.29-.33,2.43-1,3.44-.66,1.01-1.6,1.79-2.82,2.35-1.22.56-2.64.84-4.27.84-2.59,0-4.91-.66-6.94-1.99Z\"/><path d=\"M48.59,33.62h-7.69v-2.14h19.06v2.14h-7.69v19.18h-3.68v-19.18Z\"/><path d=\"M70.21,52c-1.35-.69-2.41-1.72-3.2-3.09-.78-1.37-1.18-3.02-1.18-4.95v-12.49h3.68v12.52c0,2.29.54,4.03,1.61,5.22,1.08,1.19,2.48,1.78,4.21,1.78s3.17-.59,4.25-1.78c1.09-1.19,1.63-2.93,1.63-5.22v-12.52h2.2v12.52c0,1.89-.36,3.51-1.07,4.87-.71,1.36-1.72,2.39-3.03,3.11s-2.82,1.07-4.55,1.07-3.21-.35-4.55-1.04ZM76.31,25.93h4.58l-6.27,3.89h-2.02l3.71-3.89Z\"/><path d=\"M91.2,31.48h7.81c2.03,0,3.85.45,5.44,1.34,1.6.89,2.84,2.15,3.72,3.77.88,1.62,1.33,3.47,1.33,5.56s-.44,3.91-1.33,5.52c-.89,1.61-2.13,2.87-3.72,3.77-1.6.9-3.41,1.36-5.44,1.36h-7.81v-21.32ZM98.9,50.66c1.37,0,2.57-.35,3.6-1.04,1.03-.69,1.83-1.68,2.4-2.96.56-1.28.84-2.78.84-4.51s-.28-3.27-.84-4.55c-.56-1.29-1.36-2.27-2.4-2.96-1.04-.68-2.24-1.03-3.6-1.03h-4.01v17.04h4.01Z\"/><path d=\"M116.66,31.48h3.68v21.32h-3.68v-21.32Z\"/><path d=\"M132.76,51.67c-1.59-.91-2.86-2.2-3.82-3.86-.96-1.66-1.43-3.55-1.43-5.69s.48-4,1.43-5.66c.95-1.66,2.23-2.94,3.82-3.86,1.59-.91,3.31-1.37,5.16-1.37s3.57.46,5.17,1.37c1.6.92,2.88,2.2,3.83,3.86.95,1.66,1.43,3.55,1.43,5.69s-.48,4-1.43,5.65c-.96,1.66-2.23,2.95-3.83,3.86-1.6.92-3.31,1.37-5.14,1.37s-3.6-.46-5.19-1.37ZM132.31,46.9c.58,1.36,1.37,2.4,2.35,3.12s2.08,1.09,3.29,1.09,2.3-.35,3.29-1.06c.98-.7,1.76-1.73,2.34-3.08.57-1.35.86-2.96.86-4.83s-.29-3.42-.88-4.78c-.58-1.36-1.37-2.4-2.37-3.12-1-.72-2.09-1.09-3.27-1.09s-2.3.35-3.29,1.06-1.76,1.73-2.34,3.09-.86,2.96-.86,4.81.29,3.42.88,4.78Z\"/></g></symbol><symbol id=\"simbolo-fale\" viewBox=\"0 0 366.03 369.8\"><g fill=\"currentColor\"><path d=\"M81.81,75.91c-.98-23.98-.42-45.59,19.01-62.17,25.34-21.61,72.55-18.55,81.66,17.75,1.36.19.76-.16.99-.74,1.14-2.86,1.9-5.73,3.37-8.48,17.53-32.68,72.33-27.45,89.98,2.96,9.87,17.01,6.71,35.37,7.53,54.15.4.57,11.69.74,13.84.96,27.99,2.84,65.01,19.49,67.39,51.55,2.63,35.55-29.01,55.44-60.95,57.04-67.36,3.38-105.78-36.37-121.16-98.51-.21-.83.49-1.44-1-1.2,0,.86.06,1.73-.13,2.59-10.1,45.45-41.27,86.32-88.61,95.96l-9.47,1.63c43.75,4.31,77.59,35.81,92.65,75.88l6.3,20.35c8.02-38.23,32.93-74.71,70.2-89.2,34.58-13.44,104.76-9.81,112.02,36.77,5.9,37.87-34.68,58.59-66.75,60.32-2.19.12-13.7-.45-14.34.47.33,17.18-.68,33.03-9.69,48.05-21.55,35.96-79.01,39.73-91.45-5.08-1.77,3.76-2.86,7.72-4.93,11.36-14.61,25.67-49.59,27.17-71.77,10.56-36.25-27.15-21.83-77.45-24.7-116.44-.55-7.51-3.52-13.17-9.73-17.41-2.27-1.55-5.84-2.68-7.73-4.11-.56-.43-1.01-.51-.82-1.4h59.71v1.47c-8.86,1.9-16.07,6.68-17.71,16.1-2.2,12.59-.68,34.75-.57,48.33.12,14.22-1.05,29.87,3.12,43.76,14.12,47,70.3,35.97,71.44-12.67,1.21-51.5-49.59-115.52-101.5-122.1-57.47-7.28-75.56,59.47-27.16,86.38,9.07,5.05,19.1,7.34,29.45,7.82l-.49,4.44c-27.18,1.9-58.89-6.73-73.3-31.58-20.11-34.67,9.45-65.21,43.17-70.84l10.38-1.7c-32.03-.63-65.25-25.2-59.08-60.32,5.19-29.59,38.62-45.42,65.75-48.25,28.27-2.94,61.05,6.44,84.63-13.33v47.87c-1.76-2.18-2.63-5.1-4.05-7.55-8.05-13.89-19.88-19.69-35.69-21.07h-6.42s-.25,49.12-.25,49.12c.47,1.85.35,3.83.73,5.68,1.9,9.1,8.92,13.52,17.55,15.28v1.47h-59.71v-1.47c6.73-2,13.63-6.77,16.37-13.5.56-1.37,1.89-5.75,1.89-7v-50.09c-28.04-.57-56.65,21.77-58.75,50.56-2.71,37.3,30.45,54.96,63.68,45.42,52.93-15.2,96.82-80,92.77-134.72-3.24-43.82-61.78-48.89-72.5-6.38-2.84,11.26-1.75,23.7-2.01,35.25h-23.19ZM284.15,86.02v47.38c0,1.61.68,5.56,1.13,7.26,2.02,7.57,9.69,13.33,16.84,15.64l.29,1.52h-59.71v-1.47c10.26-2.05,17.28-7.61,18.25-18.52,1.53-17.17-.45-37.84-.53-55.26-.07-13.82,2.07-28.01-1.18-41.71-10.02-42.21-69.75-38.58-72.82,7.14-3.65,54.35,40.1,118.19,92.42,133.64,34.15,10.09,66.87-8.3,64.06-46.29-2.05-27.73-30.86-49.92-57.74-49.87-.58,0-.64.03-1.01.54ZM219.99,310.81v-43.92l6.16,8.4c9.57,10.08,26.65,12.66,39.96,13.33,20.28,1.02,37.34.58,54.41-11.26,40.39-28.01,23.27-86.14-27.25-83.51-55.38,2.88-112.72,74.78-106.29,128.98,4.77,40.19,51.66,51.14,68.62,12.49,6.03-13.74,5.52-28.05,5.35-42.78-4.57.22-8.99-.76-13.57-.49-8.42.5-16.08,3.51-21.73,9.86l-5.67,8.89Z\"/><path d=\"M144,310.81l-4.73-7.85c-3.3-4.86-12.8-11.39-18.71-11.39h-13.57l.29-4.5c8.41-1.16,17.34-2.66,24.54-7.44,5.07-3.37,8.51-8.01,12.18-12.74v43.92Z\"/><path d=\"M215.06,67.02c5.99,4.79,12.59,8.83,20.13,10.72,8.06,2.01,16.52,1.88,24.78,2.11v5.15c-.08.53-6.2.71-7.1.83-14.16,1.96-25.76,6.87-33.28,19.53l-4.54,9.03v-47.38Z\"/><path d=\"M302.41,219.51c1.06.92-5.75,3.84-6.38,4.23-6.99,4.36-11.88,10.48-11.88,19.21v41.21h-23.19v-45.16c0-1.04-1.14-4.61-1.6-5.8-2.52-6.65-9.86-11.02-16.66-12.22v-1.47h59.71Z\"/></g></symbol></defs></svg>";
const HEADER = "<header class=\"nav\" id=\"nav\">\n  <div class=\"nav__in\">\n    <a class=\"nav__logo\" href=\"/\" aria-label=\"Estúdio F/Ale, início\"><svg viewBox=\"0 0 511.75 78.96\" aria-hidden=\"true\" focusable=\"false\"><use href=\"#logo-fale\"/></svg></a>\n    <ul>\n      <li><a href=\"/#dores\">Para quem é</a></li>\n      <li><a href=\"/#processo\">Como funciona</a></li>\n      <li><a href=\"/#projetos\">Projetos</a></li>\n      <li><a href=\"/#quem\">Quem faz</a></li>\n    </ul>\n    <a class=\"btn\" href=\"/#contato\">Vamos conversar <span aria-hidden=\"true\">→</span></a>\n  </div>\n</header>";
const FOOTER = "<footer class=\"foot band\">\n  <div class=\"foot__in\">\n    <a class=\"foot__logo\" href=\"/\" aria-label=\"Estúdio F/Ale\"><svg viewBox=\"0 0 511.75 78.96\" aria-hidden=\"true\" focusable=\"false\"><use href=\"#logo-fale\"/></svg></a>\n    <span>© <span id=\"year\">2026</span> Estúdio F/Ale</span>\n  </div>\n</footer>";
const CTA = "  <section class=\"cta band\" aria-labelledby=\"cta-title\">\n    <div class=\"wrap cta__in\">\n      <h2 id=\"cta-title\">Gostou deste projeto? <span>Vamos construir a sua marca.</span></h2>\n      <div>\n        <p>Conte um pouco sobre o seu negócio e o momento em que ele está. A gente responde em até 2 dias úteis.</p>\n        <a class=\"btn\" href=\"/#contato\">Quero dar o próximo passo <span aria-hidden=\"true\">→</span></a>\n      </div>\n    </div>\n  </section>";
const SCRIPT = "<script>\n(function(){\n  var y=document.getElementById('year'); if(y) y.textContent=new Date().getFullYear();\n  var nav=document.getElementById('nav');\n  var on=function(){nav.classList.toggle('is-scrolled',scrollY>8)};\n  addEventListener('scroll',on,{passive:true}); on();\n})();\n</script>";
const SITE = (process.env.SITE_URL || "https://www.estudiofale.com.br").replace(/\/$/, "");

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const abs = (u) => (u && u.startsWith("/") ? SITE + u : u);
const paragraphs = (t) => String(t || "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

function img(i, eager) {
  return `<img src="${esc(i.url)}" alt="${esc(i.alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}
function gallery(imagens) {
  const rows = [];
  for (let k = 0; k < imagens.length; k++) {
    const a = imagens[k], b = imagens[k + 1];
    if (a.largura === "metade" && b && b.largura === "metade") { rows.push([a, b]); k++; }
    else rows.push([a]);
  }
  return rows.map((r, n) => r.length === 2
    ? `<div class="case-row case-row--2"><figure class="case-media">${img(r[0])}</figure><figure class="case-media">${img(r[1])}</figure></div>`
    : `<div class="case-row case-row--1"><figure class="case-media">${img(r[0], n === 0)}</figure></div>`).join("\n      ");
}
function tiles(others) {
  return others.map((o) => `<a class="project" href="/projetos/${esc(o.slug)}"><figure><img src="${esc(o.capa.url)}" alt="${esc(o.capa.alt)}" width="1200" height="800" loading="lazy" decoding="async"></figure><h3>${esc(o.titulo)}</h3></a>`).join("\n      ");
}
function page({ title, description, canonical, image, ld, body, robots, draft }) {
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${canonical ? `<link rel="canonical" href="${esc(canonical)}">` : ""}
<meta name="robots" content="${robots || "index, follow, max-image-preview:large"}">
<meta name="theme-color" content="#7A1531">
<meta property="og:type" content="article">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="Estúdio F/Ale">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
${canonical ? `<meta property="og:url" content="${esc(canonical)}">` : ""}
${image ? `<meta property="og:image" content="${esc(abs(image))}">` : ""}
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/logo/simbolo-fale.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>` : ""}
<style>${CSS}</style>
</head>
<body>
${SPRITE}
<a class="skip" href="#conteudo">Pular para o conteúdo</a>
${draft ? '<div class="draft-banner">Rascunho: só você vê esta página enquanto estiver logado no painel.</div>' : ""}
${HEADER}
<main id="conteudo">
${body}
</main>
${FOOTER}
${SCRIPT}
</body>
</html>`;
}

export function renderCase(c, others, { draft } = {}) {
  const ps = paragraphs(c.descricao);
  const description = (ps[0] || c.titulo).slice(0, 160);
  const canonical = `${SITE}/projetos/${c.slug}`;
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "CreativeWork", name: c.titulo, url: canonical, inLanguage: "pt-BR", description, image: abs(c.capa?.url),
        creator: { "@type": "Organization", name: "Estúdio F/Ale", url: SITE + "/" } },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Início", item: SITE + "/" },
        { "@type": "ListItem", position: 2, name: "Projetos", item: SITE + "/#projetos" },
        { "@type": "ListItem", position: 3, name: c.titulo, item: canonical } ] },
    ],
  };
  const body = `  <article>
    <section class="case-intro band" aria-labelledby="case-title">
      <div class="wrap">
        <nav class="crumb" aria-label="Você está em"><a href="/#projetos">Projetos</a><span aria-hidden="true">/</span><span>${esc(c.titulo)}</span></nav>
        <div class="case-head">
          <h1 class="case-title" id="case-title">${esc(c.titulo)}</h1>
          <div class="case-desc">
            ${ps.map((p) => `<p>${esc(p).replace(/\n/g, "<br>")}</p>`).join("\n            ")}
          </div>
        </div>
      </div>
    </section>
    ${c.imagens.length ? `<section class="band" aria-label="Imagens do projeto"><div class="wrap case-gallery">
      ${gallery(c.imagens)}
    </div></section>` : ""}
  </article>
  ${others.length ? `<section class="more band" aria-labelledby="more-title">
    <div class="wrap">
      <div class="more__head">
        <h2 id="more-title"><span>Mais marcas</span> que saíram do nosso estúdio.</h2>
        <a class="more__all" href="/#projetos">Ver todos os projetos <svg viewBox="0 0 14 14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M1 7h11M8 3l4 4-4 4"/></svg></a>
      </div>
      <div class="work-grid">
      ${tiles(others)}
      </div>
    </div>
  </section>` : ""}
${CTA}`;
  return page({ title: `${c.titulo} | Estúdio F/Ale`, description, canonical, image: c.capa?.url, ld, body, draft,
    robots: draft ? "noindex, nofollow" : undefined });
}

export function renderNotFound() {
  const body = `<section class="notfound band"><div class="wrap">
    <h1>Projeto não encontrado.</h1>
    <p>Esse endereço não existe ou o projeto ainda não foi publicado.</p>
    <p><a class="btn" href="/#projetos">Ver todos os projetos <span aria-hidden="true">→</span></a></p>
  </div></section>`;
  return page({ title: "Projeto não encontrado | Estúdio F/Ale", description: "Projeto não encontrado.", body, robots: "noindex" });
}
