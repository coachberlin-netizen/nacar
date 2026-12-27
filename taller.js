// Ajustes, pantalla de prueba, voz y charla. mundo.js escucha el evento "ajustes".
const $ = i => document.getElementById(i);
const LETRAS = [['Jura','Futurista'],['Figtree','Limpia'],['Marcellus','Clásica'],['Cormorant Garamond','Fina'],['Audiowide','Nave'],['JetBrains Mono','Código'],['Caveat','A mano'],['Atkinson Hyperlegible','Muy legible']];
const PALS = {nacar:['Nácar','#f0a9bd','#7fd6c6','#f8e9cf','#06191c'],luna:['Luna','#aebfd0','#dfe5ea','#ffffff','#0e1114'],coral:['Coral','#ff8a70','#f7b7a3','#ffe9dc','#1f0c10'],alga:['Alga','#8fd46a','#3fa98b','#eef7c8','#07170f'],hielo:['Hielo','#8ecbff','#a9f0ee','#f1fbff','#071626']};
const PIEZAS = {texto:'Letras',perla:'Perla',caja:'Caja de escribir',reloj:'Reloj',tareas:'Tareas'};
const sitio = (x,y,on=true,k=100,op=100) => ({x,y,on,k,op});
const PRES = {
  'Esquinas':{perla:sitio(96,6),texto:sitio(5,48),caja:sitio(50,96),reloj:sitio(5,6),tareas:sitio(96,66,true,85)},
  'En el centro':{perla:sitio(50,8,true,150),texto:sitio(50,62),caja:sitio(50,96),reloj:sitio(4,5,false),tareas:sitio(96,5,false)},
  'A un lado':{perla:sitio(97,4,true,80),texto:sitio(97,42),caja:sitio(97,96),reloj:sitio(4,5,false),tareas:sitio(4,96,false)},
  'Casi nada':{perla:sitio(98,97,true,60,60),texto:sitio(50,95),caja:sitio(50,4,false),reloj:sitio(4,5,false),tareas:sitio(96,5,false)}};
const copia = o => JSON.parse(JSON.stringify(o));
const BASE = {nombre:'Nácar',saludo:'Buenas. ¿Por dónde empezamos?',letra:'Jura',tam:19,peso:500,esp:1,tinta:'auto',voz:'',vel:100,hablar:true,inv:35,esconder:0,fondo:'noche',pal:'nacar',color:'#f0a9bd',modo:'directo',largo:'corto',solo:false,p:PRES['Esquinas']};
if (innerWidth < 600) BASE.p = {...copia(BASE.p),tareas:{...BASE.p.tareas,on:false}};
const CLAVE = 'nacar-ajustes';
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
let S = copia(BASE), pieza = 'texto', atras = [], claroFoto = false, foto = '';
try { const g = JSON.parse(localStorage.getItem(CLAVE)); if (g) S = {...S,...g,p:{...S.p,...g.p}}; } catch {}
if (S.fondo === 'foto') S.fondo = 'noche';
let previo = JSON.stringify(S);

const mezcla = (h,g,t) => '#'+[1,3,5].map(i => Math.round(parseInt(h.slice(i,i+2),16)*(1-t)+parseInt(g.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const colores = () => S.pal === 'propio' ? ['',S.color,mezcla(S.color,'#9fe8e0',.45),mezcla(S.color,'#ffffff',.75),mezcla(S.color,'#040b0d',.9)] : PALS[S.pal] || PALS.nacar;

function pinta() {
  const r = document.documentElement.style, [,a,b,c,bg] = colores();
  r.setProperty('--a',a); r.setProperty('--b',b); r.setProperty('--c',c); r.setProperty('--bg',bg);
  const nom = S.nombre.trim() || 'Nácar';
  document.querySelectorAll('[data-n]').forEach(e => e.textContent = nom);
  const p = $('pantalla'), claro = (S.fondo === 'papel' || S.fondo === 'foto' && claroFoto) && S.inv > 50;
  const tinta = {auto:claro ? '#0d1f20' : '#f6f4ee',clara:'#f6f4ee',oscura:'#0d1f20',color:a}[S.tinta];
  for (const [k,v] of [['--letra',`"${S.letra}",sans-serif`],['--tam',S.tam+'px'],['--peso',S.peso],['--esp',S.esp/100+'em'],['--vis',1-S.inv/100],['--tinta',tinta],['--halo',(S.tinta === 'auto' ? claro : S.tinta === 'oscura') ? '#fffc' : '#0009']]) p.style.setProperty(k,v);
  p.dataset.fondo = S.fondo; p.querySelector('.fondo').style.backgroundImage = S.fondo === 'foto' ? `url(${foto})` : '';
  for (const k in PIEZAS) {
    const e = $('z-'+k), q = S.p[k]; e.hidden = !q.on; e.classList.toggle('sel',k === pieza);
    e.style.setProperty('--x',q.x); e.style.setProperty('--y',q.y); e.style.setProperty('--k',q.k/100); e.style.setProperty('--op',q.op/100);
  }
  $('z-texto').style.setProperty('--al',S.p.texto.x < 34 ? 'left' : S.p.texto.x > 66 ? 'right' : 'center');
  for (const k of ['tam','peso','esp','vel','inv','nombre','saludo','color']) if ($(k) !== document.activeElement || $(k).type === 'range') $(k).value = S[k];
  $('hablar').checked = S.hablar; $('solo').checked = S.solo; const q = S.p[pieza]; $('pon').checked = q.on; $('pk').value = q.k; $('pop').value = q.op;
  for (const [k,v] of [['tam',S.tam+' px'],['peso',S.peso],['esp',S.esp+' %'],['vel',(S.vel/100).toLocaleString('es')+' ×'],['inv',S.inv+' %'],['pk',q.k+' %'],['pop',q.op+' %']]) $('o'+k).textContent = v;
  document.querySelectorAll('.ops [data-k]').forEach(e => e.setAttribute('aria-pressed',String(e.dataset.k === 'pieza' ? pieza : S[e.dataset.k]) === e.dataset.v));
  document.querySelectorAll('#rej button').forEach(e => e.setAttribute('aria-pressed',Math.abs(q.x-e.dataset.x) < 9 && Math.abs(q.y-e.dataset.y) < 9));
  if (!hist.length) $('resp').textContent = S.saludo;
  $('des').disabled = !atras.length;
  dispatchEvent(new CustomEvent('ajustes',{detail:{cols:[a,b,c,bg],letra:S.letra,nombre:nom}}));
}
function guarda() { // cierra un cambio: lo apunta para deshacer y lo guarda
  const n = JSON.stringify(S); if (n !== previo) { atras.push(previo); if (atras.length > 60) atras.shift(); previo = n; }
  try { localStorage.setItem(CLAVE,n); } catch {}
  pinta(); despierta();
}
let hist = [];

// Botones de opciones
const ops = (id,k,l) => { $(id).innerHTML = l.map(([v,t,x='']) => `<button type="button" data-k="${k}" data-v="${v}" ${x}>${t}</button>`).join(''); };
ops('letras','letra',LETRAS.map(([f,t]) => [f,t,`style="font-family:'${f}'"`]));
ops('tintas','tinta',[['auto','Automático'],['clara','Claras'],['oscura','Oscuras'],['color','De la perla']]);
ops('voces','voz',[['','La de mi cuenta'],['buttery','Suave'],['airy','Ligera'],['glassy','Clara'],['rounded','Redonda']]);
ops('esconder','esconder',[[0,'Nunca'],[4,'A los 4 s'],[10,'A los 10 s'],[30,'A los 30 s']]);
ops('fondos','fondo',[['noche','Noche'],['papel','Documento'],['mar','Atardecer']]);
ops('pals','pal',Object.entries(PALS).map(([k,v]) => [k,`<i style="background:radial-gradient(circle at 35% 30%,${v[3]},${v[1]} 55%,${v[2]})"></i>${v[0]}`]));
ops('modos','modo',[['directo','Directo'],['cercano','Cercano'],['elegante','Muy formal'],['ironico','Con ironía'],['profe','Como un profe']]);
ops('largos','largo',[['corto','Corto'],['normal','Normal'],['largo','Con detalle']]);
ops('piezas','pieza',Object.entries(PIEZAS));
$('pres').innerHTML = Object.keys(PRES).map(n => `<button type="button" data-pre="${n}">${n}</button>`).join('');
$('rej').innerHTML = [['arriba',4],['en medio',50],['abajo',96]].flatMap(([v,y]) => [['izquierda',4],['centro',50],['derecha',96]].map(([h,x]) => `<button type="button" data-x="${x}" data-y="${y}" aria-label="${v}, ${h}"></button>`)).join('');
$('varillas').innerHTML = Array.from({length:19},(_,i) => { const a = (i-9)/9*1.25, R = 62*Math.cos(a*.55), x = 60+Math.sin(a)*R, y = 82-Math.cos(a)*R; return `<path d="M60 92Q${60+Math.sin(a)*R*.75} ${88-Math.cos(a)*R*.3} ${x} ${y}" stroke="var(--${i%2 ? 'a' : 'b'})" opacity="${.95-Math.abs(i-9)*.05}"/>`; }).join('');

document.querySelector('.mandos').addEventListener('click',e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.k === 'pieza') { pieza = d.v; pinta(); despierta(); }
  else if (d.k) { S[d.k] = typeof S[d.k] === 'number' ? +d.v : d.v; guarda(); }
  else if (d.pre) { S.p = copia(PRES[d.pre]); guarda(); }
  else if (d.x) { Object.assign(S.p[pieza],{x:+d.x,y:+d.y,on:true}); guarda(); }
});
for (const k of ['tam','peso','esp','vel','inv','nombre','saludo','color']) {
  $(k).addEventListener('input',() => { S[k] = $(k).type === 'range' ? +$(k).value : $(k).value; if (k === 'color') S.pal = 'propio'; pinta(); despierta(); });
  $(k).addEventListener('change',guarda);
}
for (const [id,k] of [['pk','k'],['pop','op']]) { $(id).addEventListener('input',() => { S.p[pieza][k] = +$(id).value; pinta(); despierta(); }); $(id).addEventListener('change',guarda); }
$('pon').addEventListener('change',() => { S.p[pieza].on = $('pon').checked; guarda(); });
$('hablar').addEventListener('change',() => { S.hablar = $('hablar').checked; if (!S.hablar) calla(); guarda(); });
// Permisos: con el extra activado hace los recados sin preguntar; las compras se preguntan siempre
const dice = t => { hist.length || hist.push(null); S.p.texto.on = true; pinta(); $('resp').textContent = t; $('solon').textContent = t; despierta(); };
const pregunta = (t,si,no) => { dice(t); $('solon').textContent = t+' Contesta en la pantalla de prueba.'; $('preg').hidden = false; $('psi').onclick = () => { $('preg').hidden = true; si(); }; $('pno').onclick = () => { $('preg').hidden = true; dice(no); }; };
const RECADOS = ['Regar las plantas','Bajar la basura','Llamar a mamá']; let nrec = 0;
const recado = t => { const s = document.createElement('span'); s.textContent = t; const l = $('z-tareas'); l.querySelectorAll('.nuevo').forEach((e,i,a) => { if (i <= a.length-2) e.remove(); }); s.className = 'nuevo'; l.insertBefore(s,l.querySelector('small')); if (innerWidth >= 600) S.p.tareas.on = true; };
$('solo').addEventListener('change',() => { S.solo = $('solo').checked; $('preg').hidden = true; guarda(); dice(S.solo ? 'Desde ahora lo hago solo. Solo te preguntaré antes de comprar.' : 'De acuerdo, volveré a preguntarte antes de hacer cada cosa.'); });
$('prec').onclick = () => { $('preg').hidden = true; const t = RECADOS[nrec++%RECADOS.length], va = () => { recado(t); dice(`Hecho. He apuntado «${t}» en tus tareas.`); }; S.solo ? va() : pregunta(`¿Te apunto «${t}» en las tareas?`,va,'Vale, no lo apunto.'); };
$('pcom').onclick = () => pregunta('Dos entradas de cine por 18 €. ¿Las compro?',() => dice('Con tu sí, haría la compra. Aquí es solo un ejemplo.'),'Vale, no compro nada.');
$('des').addEventListener('click',() => { if (!atras.length) return; S = JSON.parse(atras.pop()); if (S.fondo === 'foto' && !foto) S.fondo = 'noche'; previo = JSON.stringify(S); guarda(); });
$('cero').addEventListener('click',() => { S = copia(BASE); guarda(); });
$('cap').addEventListener('change',() => {
  const f = $('cap').files[0]; if (!f) return; if (foto) URL.revokeObjectURL(foto); foto = URL.createObjectURL(f);
  const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 8; const g = c.getContext('2d'); g.drawImage(im,0,0,8,8); const d = g.getImageData(0,0,8,8).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i]*.3+d[i+1]*.59+d[i+2]*.11; claroFoto = s/64 > 140; S.fondo = 'foto'; guarda(); }; im.src = foto;
});

// Pestañas
const pan = [...document.querySelectorAll('[role=tabpanel]')];
$('tabs').innerHTML = pan.map((p,i) => { p.id = 'tp'+i; p.setAttribute('aria-labelledby','tb'+i); return `<button type="button" role="tab" id="tb${i}" aria-controls="tp${i}">${p.dataset.t}</button>`; }).join('');
const tbs = [...$('tabs').children], abre = i => tbs.forEach((b,j) => { b.setAttribute('aria-selected',i === j); b.tabIndex = i === j ? 0 : -1; pan[j].hidden = i !== j; });
tbs.forEach((b,i) => { b.onclick = () => abre(i); b.onkeydown = e => { const d = {ArrowRight:1,ArrowLeft:-1}[e.key]; if (d) { const n = (i+d+tbs.length)%tbs.length; abre(n); tbs[n].focus(); } }; }); abre(0);

// Arrastrar y mover con flechas
const P = $('pantalla'), lim = v => Math.max(0,Math.min(100,v));
P.addEventListener('pointerdown',e => {
  const z = e.target.closest('.pz'); if (!z || e.target.closest('input,button')) return;
  const k = z.dataset.z, P0 = P.getBoundingClientRect(), r = z.getBoundingClientRect(), dx = e.clientX-r.left, dy = e.clientY-r.top; pieza = k; pinta(); z.classList.add('mov'); z.setPointerCapture(e.pointerId); let movido = false;
  const mv = v => { if (!movido && Math.hypot(v.clientX-e.clientX,v.clientY-e.clientY) < 4) return; movido = true; const w = P0.width-r.width, h = P0.height-r.height; if (w > 1) S.p[k].x = lim((v.clientX-dx-P0.left)/w*100); if (h > 1) S.p[k].y = lim((v.clientY-dy-P0.top)/h*100); pinta(); };
  const fin = () => { z.classList.remove('mov'); z.removeEventListener('pointermove',mv); z.removeEventListener('pointerup',fin); z.removeEventListener('pointercancel',fin); if (movido) guarda(); };
  z.addEventListener('pointermove',mv); z.addEventListener('pointerup',fin); z.addEventListener('pointercancel',fin);
});
P.addEventListener('keydown',e => {
  const d = {ArrowLeft:[-2,0],ArrowRight:[2,0],ArrowUp:[0,-2],ArrowDown:[0,2]}[e.key], z = e.target.closest('.pz'); if (!d || !z || e.target.tagName === 'INPUT') return;
  e.preventDefault(); pieza = z.dataset.z; const q = S.p[pieza]; q.x = lim(q.x+d[0]); q.y = lim(q.y+d[1]); guarda();
});

// Esconderse
let sueno; function despierta() { P.classList.remove('dorm'); clearTimeout(sueno); if (S.esconder) sueno = setTimeout(() => { if (ocupado || P.classList.contains('habla')) despierta(); else P.classList.add('dorm'); },S.esconder*1000); }
for (const t of ['pointermove','pointerdown','keydown']) P.addEventListener(t,despierta);

// Pantalla completa dentro de la página
const llena = si => { P.classList.toggle('full',si); $('salir').hidden = !si; document.documentElement.style.overflow = si ? 'hidden' : ''; if (si) { if (S.p.caja.on) $('q').focus({preventScroll:true}); } else $('usar').focus({preventScroll:true}); despierta(); };
$('usar').onclick = () => llena(true); $('salir').onclick = () => llena(false);
addEventListener('keydown',e => { if (P.classList.contains('full')) { if (e.key === 'Escape') llena(false); else despierta(); } });

const tic = () => { const d = new Date(); $('hora').textContent = d.toLocaleTimeString('es',{hour:'2-digit',minute:'2-digit'}); $('fecha').textContent = d.toLocaleDateString('es',{weekday:'long',day:'numeric',month:'long'}); }; tic(); setInterval(tic,5000);

// Voz: la de Claude si la página la tiene; si no, la del navegador
let tts = null, dic = null, sample = null, ocupado = false, corte = null;
const habla = v => { P.classList.toggle('habla',v); if (!v) despierta(); };
const calla = () => { try { tts?.stop(); } catch {} try { speechSynthesis.cancel(); } catch {} habla(false); };
async function di(t) {
  t = t.replace(/[*_#`]/g,'').slice(0,1900); if (!t) return true;
  if (tts) { habla(true); try { await tts.speak(t,{rate:S.vel/100,...(S.voz ? {voice:S.voz} : {})}); return true; } catch (e) { return ['viewer_stopped','stopped','replaced','aborted'].includes(e?.code); } finally { habla(false); } }
  if (!window.speechSynthesis) return false;
  return new Promise(ok => { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'es-ES'; u.rate = S.vel/100; const v = speechSynthesis.getVoices().find(x => x.lang.startsWith('es')); if (v) u.voice = v; u.onstart = () => habla(true); u.onend = () => { habla(false); ok(true); }; u.onerror = () => { habla(false); ok(false); }; speechSynthesis.speak(u); });
}
$('probar').onclick = async () => { $('vozn').textContent = 'Suena la voz de tu navegador.'; if (!await di(`Hola, soy ${S.nombre}. ${S.saludo}`)) $('vozn').textContent = 'No he podido hablar ahora mismo. Mira que el sonido esté activado y prueba otra vez.'; };

// Charla
const TONO = {directo:'directo y claro',cercano:'cercano y cálido, como un buen amigo',elegante:'muy formal y cortés, tratando de usted',ironico:'con ironía fina y amable, sin dejar de ser útil',profe:'como un profesor: guía con pistas y preguntas sin dar la solución de golpe'};
const LARGO = {corto:'Una o dos frases.',normal:'Un párrafo corto.',largo:'Con detalle, en varios párrafos si hace falta.'};
$('z-caja').addEventListener('submit',async e => {
  e.preventDefault(); if (ocupado) { corte?.abort(); return; }
  const t = $('q').value.trim(); if (!t) return; const r = $('resp'); S.p.texto.on = true; $('z-texto').hidden = false;
  if (!sample) { r.textContent = 'Así se verían mis respuestas. Esta web es una demostración y todavía no contesto de verdad.'; hist.length || hist.push(null); return; }
  hist = hist.filter(Boolean); hist.push({role:'user',content:t}); $('q').value = ''; ocupado = true; $('env').textContent = 'Parar'; r.textContent = 'Pensando…'; calla(); corte = new AbortController();
  const guia = `Eres ${S.nombre}, un asistente personal. Habla en español salvo que te escriban en otro idioma. Tono: ${TONO[S.modo]}. ${LARGO[S.largo]} Texto plano, sin markdown ni emojis. Ahora es ${new Date().toLocaleString('es')}. No puedes buscar en internet ni poner alarmas desde aquí; si te lo piden, dilo.`;
  let bien = '';
  try { const l = hist.slice(-16); while (l[0].role !== 'user') l.shift(); const o = await sample([{role:'user',content:guia},{role:'assistant',content:'Entendido.'},...l],{cache:false,signal:corte.signal,onText:({text}) => { r.textContent = text; }}); bien = o.text; r.textContent = bien; hist.push({role:'assistant',content:bien}); }
  catch (x) { hist.pop(); if (corte.signal.aborted) r.textContent = 'Lo dejo aquí.'; else { $('q').value ||= t; r.textContent = x?.code === 'rate_limited' ? 'Has llegado al límite de uso por ahora. Prueba dentro de un rato.' : x?.code === 'not_granted' ? 'Necesito tu permiso para usar Claude en esta página.' : 'Se ha cortado la conexión. Tu pregunta sigue en la caja, vuelve a enviarla.'; } if (!hist.length) hist.push(null); }
  ocupado = false; $('env').textContent = 'Enviar'; despierta(); if (bien && S.hablar) di(bien);
});
let oye = false, dicho = '';
$('mic').onclick = () => { if (oye) { dic.stop().catch(() => {}); return; } calla(); dicho = ''; dic.start().catch(x => { if (x?.code === 'not_granted') $('mic').hidden = true; }); };
if (window.claude?.use) {
  claude.use('sample').then(v => sample = v).catch(() => {}); claude.use('tts').then(v => tts = v).catch(() => {});
  claude.use('dictation').then(d => { if (!d) return; dic = d; $('mic').hidden = false;
    d.onPartial(({text}) => { $('q').value = (dicho+' '+text).trim(); }); d.onFinal(({text}) => { dicho = (dicho+' '+text).trim(); $('q').value = dicho; });
    d.onState(({state}) => { oye = state === 'listening'; $('mic').textContent = oye ? 'Listo' : 'Hablar'; if (!oye && dicho) { dicho = ''; if (!ocupado) $('z-caja').requestSubmit(); } }); }).catch(() => {});
}
const hot = window.claude?.hot; hot?.snapshot?.(() => ({h:hist.filter(Boolean),q:$('q').value}));
const arranca = d => { if (d?.h?.length) { hist = d.h; const u = hist.filter(m => m.role === 'assistant').pop(); if (u) $('resp').textContent = u.content; } if (d?.q) $('q').value = d.q; };
hot?.ready ? hot.ready(arranca) : arranca(hot?.data);
