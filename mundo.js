// El viaje: una sola escena 3D y una cámara cuyo recorrido depende del scroll.
{
const cv = document.getElementById('mundo'), taller = document.getElementById('taller');
let R = null; try { R = new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'}); } catch {}
const enl = [...document.querySelectorAll('#ruta a')], secs = enl.map(a => document.querySelector(a.hash));
const ruta = () => { const y = innerHeight*.5; let n = 0; secs.forEach((s,i) => { if (s.getBoundingClientRect().top < y) n = i; }); enl.forEach((a,i) => a.classList.toggle('on',i === n)); document.getElementById('ruta').classList.toggle('no',taller.getBoundingClientRect().top < y); };
addEventListener('scroll',ruta,{passive:true}); ruta();
if (!R) { cv.style.background = 'radial-gradient(circle at 68% 45%,var(--c),var(--a) 9%,transparent 34%),var(--bg)'; addEventListener('ajustes',() => {}); pinta(); }
else {
const V = (x,y,z) => new THREE.Vector3(x,y,z), sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(46,1,.1,90);
const U = {t:{value:0},A:{value:new THREE.Color()},B:{value:new THREE.Color()},C:{value:new THREE.Color()},G:{value:new THREE.Color()},dpr:{value:1}};
const meta = {}; for (const k of 'ABCG') meta[k] = new THREE.Color();
const COM = `uniform float t,dpr;uniform vec3 A,B,C,G;varying vec3 P,N;varying vec2 q;varying float D;
vec3 iris(float x){x=fract(x)*3.;return x<1.?mix(A,C,x):x<2.?mix(C,B,x-1.):mix(B,A,x-2.);}`;
const mat = (v,f,o={}) => new THREE.ShaderMaterial({uniforms:{...U,...(o.u||{})},vertexShader:COM+v,fragmentShader:COM+f+'\n',transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:o.normal ? THREE.NormalBlending : THREE.AdditiveBlending,...(o.m||{})});
const SAL = 'vec4 wp=modelMatrix*vec4(p,1.);P=wp.xyz;vec4 e=viewMatrix*wp;D=-e.z;gl_Position=projectionMatrix*e;';

// Concha y perla
const abre = {value:0}, VALVA = `uniform float ab,la;vec3 S(vec2 u){float a=(u.x-.5)*2.7,s=u.y;float R=3.5*cos(a*.52)*(1.+.018*cos(a*44.)*s);
float r=R*s;vec3 p=vec3(sin(a)*r,cos(a)*r,-1.15*sin(s*2.5)*cos(a*.6)+.05*cos(a*44.)*s);float g=la*(.25+ab*.62);p.y-=.0;float c=cos(g),n=sin(g);p.z*=la;return vec3(p.x,p.y*c-p.z*n,p.y*n+p.z*c)+vec3(0.,-1.3,-.7);}`;
const valva = la => new THREE.Mesh(new THREE.PlaneGeometry(1,1,220,50),mat(VALVA+`void main(){q=uv;vec3 p=S(uv);vec3 dx=S(uv+vec2(.004,0.))-p,dy=S(uv+vec2(0.,.01))-p;N=normalize(mat3(modelMatrix)*cross(dx,dy));${SAL}}`,
`void main(){vec3 v=normalize(cameraPosition-P);float f=1.-abs(dot(N,v));float cre=.5+.5*sin(q.y*62.-t*.5);float nerv=pow(.5+.5*cos((q.x-.5)*2.7*44.),6.);
vec3 c=iris(q.y*.9+f*.8+q.x*.35+t*.03);float bor=smoothstep(.95,1.,q.y);float a=(.10+.42*f*f+.22*nerv*q.y+.10*pow(cre,8.)+bor*.8)*smoothstep(0.,.18,q.y);gl_FragColor=vec4(c*a*1.1,1.);}`,{u:{ab:abre,la:{value:la}}}));
const PERLA = mat(`void main(){q=uv;vec3 p=position;N=normalize(mat3(modelMatrix)*normal);${SAL}}`,
`void main(){vec3 v=normalize(cameraPosition-P);float f=1.-max(dot(N,v),0.);float s=sin(N.x*3.+sin(N.y*4.+t*.3)*1.2+t*.2)*.12;vec3 l=normalize(vec3(-.45,.8,.55));float d=.5+.5*dot(N,l);
vec3 c=iris(f*.75+s+.24)*(.34+.72*d);c+=pow(max(dot(reflect(-l,N),v),0.),46.)*.95;c+=C*pow(max(dot(reflect(-l,N),v),0.),6.)*.16;c+=mix(A,B,q.y)*pow(f,3.)*.55;gl_FragColor=vec4(c,1.);}`,{normal:true,m:{depthWrite:true,transparent:false,side:THREE.FrontSide}});
const halo = mat(`void main(){q=uv*2.-1.;vec4 e=modelViewMatrix*vec4(0.,0.,0.,1.);e.xy+=position.xy;D=-e.z;gl_Position=projectionMatrix*e;}`,`void main(){float r=length(q);float a=pow(max(1.-r,0.),2.6);gl_FragColor=vec4(mix(A,C,a)*a*.55,1.);}`);
const concha = new THREE.Group(), bola = new THREE.Mesh(new THREE.SphereGeometry(.92,64,48),PERLA), hl = new THREE.Mesh(new THREE.PlaneGeometry(6.5,6.5),halo);
bola.position.set(0,-.35,.1); hl.position.copy(bola.position); concha.add(valva(-1),valva(1),hl,bola); sc.add(concha);

// Fondo de arena punteada
{ const nx = 150, nz = 430, a = new Float32Array(nx*nz*3); for (let i = 0; i < nx*nz; i++) { a[i*3] = (i%nx/nx-.5)*46+Math.random()*.25; a[i*3+2] = 12-(i/nx|0)/nz*190; } const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(a,3));
const m = new THREE.Points(g,mat(`void main(){vec3 p=position;p.y=-3.4+sin(p.x*.32+p.z*.12)*.7+sin(p.z*.31-p.x*.1+t*.15)*.5+abs(p.x)*.09;${SAL}q=vec2(sin(p.x*.8+p.z*.5+t*.6),0.);gl_PointSize=dpr*clamp(26./D,1.,5.);}`,`void main(){float a=(.35+.3*q.x)*smoothstep(46.,8.,D)*smoothstep(.5,.2,length(gl_PointCoord-.5));gl_FragColor=vec4(mix(B,C,.5+.5*q.x)*a*.75,1.);}`)); m.frustumCulled = false; sc.add(m); }
// Plancton
{ const n = 1500, a = new Float32Array(n*3); for (let i = 0; i < n; i++) { a[i*3] = (Math.random()-.5)*26; a[i*3+1] = Math.random()*11-3; a[i*3+2] = 10-Math.random()*172; } const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(a,3));
const m = new THREE.Points(g,mat(`void main(){vec3 p=position;p.y+=sin(t*.3+p.x*3.)*.35;p.x+=sin(t*.2+p.z)*.3;${SAL}q=vec2(fract(p.z*7.),0.);gl_PointSize=dpr*clamp(60./D,1.5,26.);}`,`void main(){float a=pow(max(1.-length(gl_PointCoord-.5)*2.,0.),2.)*smoothstep(40.,6.,D)*smoothstep(.4,2.5,D);gl_FragColor=vec4(iris(q.x)*a*.55,1.);}`)); m.frustumCulled = false; sc.add(m); }

// Ondas de voz: cintas alrededor del camino
for (let i = 0; i < 34; i++) { const an = i/34*6.283, r = 2.3+(i%5)*.5, u = {f:{value:i*1.7},an:{value:an},r:{value:r}};
const m = new THREE.Mesh(new THREE.PlaneGeometry(.05+(i%4)*.05,40,1,420),mat(`uniform float f,an,r;void main(){q=uv;float z=-10.-uv.y*40.;float e0=sin(uv.y*3.1416);float w=(sin(z*.55+t*1.1+f)*.5+sin(z*1.7-t*1.9+f*2.)*.12*e0+sin(z*3.+t*2.4)*.03)*e0;float R=r+w+(1.-e0)*2.5;float a=an+z*.035;vec3 p=vec3(cos(a)*R-sin(a)*position.x,sin(a)*R+cos(a)*position.x+.2,z);${SAL}}`,
`uniform float f;void main(){float b=pow(sin(q.x*3.1416),1.5);float pu=pow(.5+.5*sin(q.y*30.-t*2.2+f),5.);float a=b*(.25+.95*pu)*smoothstep(0.,.12,q.y)*smoothstep(1.,.88,q.y)*smoothstep(34.,4.,D);gl_FragColor=vec4(iris(q.y*1.5+f*.1)*a,1.);}`,{u})); m.frustumCulled = false; sc.add(m); }

// Coral que piensa: ramas instanciadas con pulsos de luz
{ let s = 7; const rn = () => (s = s*16807%2147483647)/2147483647, M = [], pts = [];
const rama = (p,d,l,g,n) => { const f = p.clone().addScaledVector(d,l), o = new THREE.Object3D(); o.position.copy(p).lerp(f,.5); o.quaternion.setFromUnitVectors(V(0,1,0),d); o.scale.set(g,l,g); o.updateMatrix(); M.push(o.matrix.clone()); if (!n) { pts.push(f.x,f.y,f.z); return; } const k = n > 4 ? 3 : 2; for (let i = 0; i < k; i++) rama(f,d.clone().add(V(rn()-.5,rn()*.5-.08,rn()-.5).multiplyScalar(1.35)).normalize(),l*(.72+rn()*.2),g*.72,n-1); };
for (const [x,z,l] of [[-4.6,-55,1.9],[4.2,-58,1.7],[-3.4,-65,1.5],[5.2,-68,2.1],[-5.4,-74,2],[3.6,-79,1.4],[-9,-60,2.4],[9.5,-72,2.5]]) rama(V(x,-3.6,z),V(x > 0 ? -.12 : .12,1,0).normalize(),l,.13,6);
const m = new THREE.InstancedMesh(new THREE.CylinderGeometry(.72,1,1,7,1,true),mat(`void main(){q=uv;mat4 I=instanceMatrix;vec3 p=(I*vec4(position,1.)).xyz;N=normalize(mat3(I)*(normal/vec3(dot(I[0],I[0]),dot(I[1],I[1]),dot(I[2],I[2]))));${SAL}}`,`void main(){vec3 v=normalize(cameraPosition-P);float f=1.-abs(dot(N,v));float pu=pow(.5+.5*sin(P.y*2.2-t*2.+P.x*.8),10.);float a=(.07+.3*f+pu*.55)*smoothstep(30.,5.,D)*smoothstep(.3,1.6,D);gl_FragColor=vec4(mix(iris(P.y*.13+.1),C,pu*.6)*a*.75,1.);}`),M.length); M.forEach((x,i) => m.setMatrixAt(i,x)); m.frustumCulled = false; sc.add(m);
const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3)); const h = new THREE.Points(g,mat(`void main(){vec3 p=position;${SAL}q=vec2(fract(p.x*5.+p.z),0.);gl_PointSize=dpr*clamp(95./D,1.,40.);}`,`void main(){float r=length(gl_PointCoord-.5)*2.;float a=pow(max(1.-r,0.),2.2)*(.35+.65*pow(.5+.5*sin(t*1.6+q.x*40.),3.))*smoothstep(30.,5.,D)*smoothstep(.4,2.,D);gl_FragColor=vec4(iris(q.x)*a,1.);}`)); h.frustumCulled = false; sc.add(h); }

// Paneles holográficos con contenido de ejemplo
const PN = [['Ahora',['reloj']],['Hoy',['Llamar al dentista','Comprar café','Correo a Marta, 17:00']],['Respuesta',['La reunión se ha movido','a las 12. Te da tiempo','a comer antes.']],['Pasta',['temporizador']],['Nota',['Ideas para el viaje:','tren de noche, dos','días junto al mar.']],['Nácar',['Te quedan','diez minutos.']]];
const POS = [[2.4,2.3,-83,-.2],[3.7,.4,-87,-.35],[-.4,2.6,-91,.1],[2.1,-.7,-93,-.15],[3.9,2,-98,-.4],[-1.7,1.5,-126,.12]], EST = [[0,2.2,-75,0],[.2,1.7,-79,0],[0,3,-91,.1],[.5,1.3,-91.5,-.1],[.2,2.2,-101,0],[0,2,-126,0]], AP = {value:1};
const paneles = PN.map((d,i) => { const c = document.createElement('canvas'); c.width = 768; c.height = 480; const x = new THREE.CanvasTexture(c); x.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(3.2,2),mat(`uniform float f;void main(){q=uv;vec3 p=position;p.z+=cos(uv.x*3.1416-1.57)*.18;p.y+=sin(t*.5+f)*.08;${SAL}}`,
`uniform sampler2D m;uniform float ap;void main(){vec4 k=texture2D(m,q);vec2 b=min(q,1.-q)*vec2(1.6,1.);float bo=smoothstep(.012,.004,min(b.x,b.y));float ba=.5+.5*sin(q.y*420.);vec3 c=iris(q.x*.5+q.y*.4+t*.04);float ce=smoothstep(26.,9.,D)*smoothstep(.8,2.6,D);float vi=ap;vec3 r=c*(.10+.03*ba+bo*.75)*vi+mix(C,vec3(1.),.4)*k.a*1.1;gl_FragColor=vec4(r,.30*vi+k.a)*ce;}`,{u:{m:{value:x},f:{value:i*2},ap:AP},m:{blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor}}));
 m.frustumCulled = false; sc.add(m); return {d,c,x,m}; });
let letra = 'Jura', minuto = -1;
const dibuja = () => paneles.forEach(({d,c,x}) => { const g = c.getContext('2d'), F = `"${letra}",sans-serif`; g.clearRect(0,0,768,480); g.fillStyle = '#fff'; g.globalAlpha = .75; g.font = `400 34px ${F}`; g.fillText(d[0],52,84); g.globalAlpha = 1;
if (d[1][0] === 'reloj') { g.font = `400 190px ${F}`; g.fillText(new Date().toLocaleTimeString('es',{hour:'2-digit',minute:'2-digit'}),44,300,680); g.font = `400 38px ${F}`; g.fillText(new Date().toLocaleDateString('es',{weekday:'long',day:'numeric',month:'long'}),52,392,660); }
else if (d[1][0] === 'temporizador') { g.font = `400 170px ${F}`; g.fillText('08:40',44,290,680); g.globalAlpha = .3; g.fillRect(52,370,664,10); g.globalAlpha = 1; g.fillRect(52,370,420,10); }
else d[1].forEach((l,i) => { g.font = `400 52px ${F}`; g.fillText(l,52,188+i*82,664); }); x.needsUpdate = true; });

// Recorrido
const K = [[0,.35,9.8,0,.25,0],[-2.6,.7,3.4,.4,.1,-12],[0,.2,-20,0,.2,-36],[.2,.2,-42,0,.3,-58],[0,.4,-60,.2,.5,-78],[-.6,.9,-80,.6,.9,-94],[.2,.9,-97,0,.6,-116],[.3,.6,-122,0,.4,-145],[0,.35,-140.2,0,.25,-150]];
const cp = new THREE.CatmullRomCurve3(K.map(k => V(k[0],k[1],k[2]))), cl = new THREE.CatmullRomCurve3(K.map(k => V(k[3],k[4],k[5])));
let W = 0, H = 0, obj = 0, pr = -1, rx = 0, ry = 0, mx = 0, my = 0; const po = V(0,0,0), lo = V(0,0,0);
const mide = () => { if (innerWidth === W && Math.abs(innerHeight-H) < 130 && matchMedia('(pointer:coarse)').matches) return; W = innerWidth; H = innerHeight; const d = Math.min(devicePixelRatio,W < 800 ? 1.75 : 2); R.setPixelRatio(d); U.dpr.value = d*H/900; R.setSize(W,H,false); cam.aspect = W/H; cam.fov = W < H ? 62 : 46; cam.updateProjectionMatrix(); paneles.forEach(({m},i) => { const p = (W > 940 ? POS : EST)[i]; m.position.set(p[0],p[1],p[2]); m.rotation.y = p[3]; m.scale.setScalar(W > 940 ? 1 : .72); }); };
const lee = () => { obj = Math.min(1,Math.max(0,scrollY/Math.max(1,taller.offsetTop))); };
addEventListener('resize',() => { mide(); lee(); }); addEventListener('scroll',lee,{passive:true}); addEventListener('pointermove',e => { if (e.pointerType === 'mouse') { mx = e.clientX/innerWidth-.5; my = e.clientY/innerHeight-.5; } },{passive:true});
addEventListener('ajustes',e => { const [a,b,c,g] = e.detail.cols; meta.A.set(a); meta.B.set(b); meta.C.set(c); meta.G.set(g); for (const k of 'ABCG') { meta[k].convertLinearToSRGB(); if (pr < 0) U[k].value.copy(meta[k]); } if (e.detail.letra !== letra || minuto < 0) { letra = e.detail.letra; dibuja(); document.fonts?.load(`400 50px "${letra}"`,'aA').then(dibuja).catch(() => {}); } });
R.outputColorSpace = THREE.LinearSRGBColorSpace; mide(); lee(); pinta();
let ant = 0, ini = performance.now(); const fondo = new THREE.Color();
const cuadro = ms => { requestAnimationFrame(cuadro); if (scrollY > taller.offsetTop+innerHeight*1.1) return;
  const dt = Math.min(.05,(ms-ant)/1000); ant = ms; const s = 1-Math.exp(-dt*5); if (!quieto) U.t.value += dt;
  pr = pr < 0 || quieto ? obj : pr+(obj-pr)*s; for (const k of 'ABCG') U[k].value.lerp(meta[k],s*.7);
  const mi = new Date().getMinutes(); if (mi !== minuto) { minuto = mi; dibuja(); }
  const fin = pr > .6, ancho = W > 940; concha.position.set(!ancho ? 0 : fin ? -2.4*(1-THREE.MathUtils.smoothstep(pr,.87,.98)) : 2.3,!ancho && !fin ? 1.5 : fin ? .75 : .1,fin ? -150 : 0);
  concha.rotation.y = (fin ? 0 : -.32)+Math.sin(U.t.value*.25)*.1; const en = quieto ? 1 : Math.min(1,(ms-ini)/2600); abre.value = (fin ? .9 : .55+.45*Math.min(1,pr*7))*(1-(1-en)**3);
  AP.value = 1-THREE.MathUtils.smoothstep(pr,.79,.85);
  rx += (mx-rx)*s; ry += (my-ry)*s; cp.getPoint(pr,po); cl.getPoint(pr,lo); cam.position.set(po.x+rx*.7,po.y-ry*.4,po.z); cam.lookAt(lo);
  fondo.copy(U.G.value); R.setClearColor(fondo,1); R.render(sc,cam); };
requestAnimationFrame(cuadro);
}
}
