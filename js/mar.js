/* Mar de tormenta (S14), explicado en specs/inmensidad.md: una malla con 32 olas de Gerstner y, detrás, un cielo con dos
   columnas. El ojo flota y cabecea con el agua. Sin esto queda la imagen fija. */
(() => {
const { PI, sin, cos, atan, exp, pow, sqrt, min, max, round } = Math;
const [mar, inicio, fin] = ['.mar', '#presentacion', '#contacto'].map((q) => document.querySelector(q));
if (!mar || !inicio || !fin) return;
const OLAS = 32, RAYOS = 220, ANILLOS = 460;
const limitar = (v, a, b) => min(b, max(a, v));
const mezclar = (a, b, t) => a + (b - a) * t;
const suave = (t) => t * t * (3 - 2 * t);
/* Recorrido: cuánta tormenta queda y cuánto falta para el umbral. */
const tramos = [...document.querySelectorAll('main > *, footer')].filter((e) => e !== mar);
const opacos = new Set(tramos.filter((e) => /^rgb\(/.test(getComputedStyle(e).backgroundColor)));
const meta = { tormenta: 1, avance: 0 };
let aLaVista = false;
const leer = () => {
  const a = inicio.getBoundingClientRect().top, b = fin.getBoundingClientRect().top;
  meta.avance = limitar(-a / (b - a), 0, 1);
  meta.tormenta = 1 - 0.9 * suave(meta.avance);
  mar.style.setProperty('--tormenta', meta.tormenta.toFixed(3));
  aLaVista = tramos.some((e) => {
    const r = e.getBoundingClientRect();
    return !opacos.has(e) && r.bottom > 0 && r.top < innerHeight;
  });
};
/* Olas: largos de 300 a 5 m, la fase de cada una sale de su propia velocidad. */
let semilla = 251;
const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
const olas = Array.from({ length: OLAS }, (_, i) => {
  const f = i / (OLAS - 1);
  const largo = 300 * pow(5 / 300, f) * (0.94 + 0.12 * azar()), k = 2 * PI / largo;
  const rumbo = 0.42 + (azar() + azar() - 1) * mezclar(0.45, 1.5, f); // vienen de proa, algo cruzadas
  return {
    x: -sin(rumbo) * k, z: -cos(rumbo) * k, k,
    alto: mezclar(0.086, 0.07, f) * (largo > 240 ? 0.75 : 1) / k,
    calma: 0.012 + 0.05 * exp(-pow((largo - 70) / 40, 2)),
    giro: 0.68 * sqrt(9.81 * k), fase: azar() * 6.2832,
  };
});
olas.sort((a, b) => a.k - b.k);
const datos = new Float32Array(OLAS * 4);
const ks = new Float32Array(olas.map((o) => o.k));
const COMUN = `#version 300 es
precision highp float;precision highp int;
uniform vec4 uV,uT,uP,uQ,uO[${OLAS}];uniform mat3 uM;uniform float uK[${OLAS}];uniform sampler2D uN;
#define S smoothstep
#define T(p) texture(uN,p)
/* uV: ancho, alto, focal x, focal y. uT: segundos, tormenta, _, claridad.
uP: umbral (centro, media separación, distancia, radio). uQ: horizonte, altura del ojo, cuadro, exposición */
float azar(ivec2 p){uint h=uint(p.x)*374761393u+uint(p.y)*668265263u;h=(h^(h>>13))*1274126177u;return float((h^(h>>16))&65535u)/65535.;}
`;
const LUZ = `const vec3 ALTO=vec3(.0044,.0008,.0009),BAJO=vec3(.0235,.0062,.006),LACRE=vec3(.25,.0125,.0125),HUESO=vec3(.34,.19,.155);
/* Ancho de la columna a la altura y, en radios: plinto, basa, fuste con éntasis, capitel. */
float bola(float x){return sqrt(max(0.,1.-x*x));}float perfil(float y){float f=clamp((y-2.2)/17.,0.,1.),r=1.-.16*f*f;r=mix(1.52,r,step(.95,y));
r+=.3*bola((y-1.35)/.42)*step(.95,y);r+=.12*bola((y-1.98)/.2);r+=.42*S(18.9,20.,y)*step(y,20.)+.5*step(20.,y);return r;}
vec3 columnas(vec3 o,vec3 d,vec3 c,float px){if(d.z<.05)return c;float R=uP.w,t=(uP.z-o.z)/d.z;if(t<0.)return c;
float x=(o.x+d.x*t)/R-uP.x*uP.z/R,s=uP.y/R,ld=sign(x);x=abs(x)-s;if(abs(x)>1.8)return c;float y0=(o.y+uQ.y+d.y*t)/R,bu=bola(x);
float y=(o.y+uQ.y+d.y*(t-bu*R/d.z))/R;if(y0<-1.||y>21.)return c;float r=perfil(y),bo=px*uP.z/R,de=1.-S(r-bo,r+bo,abs(x));
de*=1.-S(20.9-bo,20.9+bo,y);if(de<=0.)return c;float u=clamp(x/r,-1.,1.),a=asin(u),fu=S(2.1,2.3,y)*(1.-S(18.7,18.9,y));
float es=.5+.5*cos(a*24.);es=mix(.5,es,fu*(1.-S(.02,.09,bo/max(.15,cos(a)))));
float hi=(1.-S(.0,.035,abs(fract(y*.5+.1)-.5)))*fu,veta=T(vec2(a*.35+ld,y*.11)).r;
float ct=clamp(-x/r,0.,1.);ct*=ct*sqrt(ct); /* luz del umbral en la cara de adentro */
float luz=(.1+.9*ct)*(.45+.75*es)*(.6+.8*veta)*(1.-.35*hi);luz*=1.-.6*(1.-S(.0,.05,abs(y-.95)))*step(y,2.);
vec3 pi=ALTO*.7+LACRE*luz*mix(.1,.24,1.-uT.y)+HUESO*ct*es*.05*(1.-uT.y);
/* la tormenta se come el pie y el capitel */
float ji=T(vec2(x*.03+ld*.3+uT.x*.004,y*.035-uT.x*.002)).r,ve=mix(.93,.62,uT.y);ve*=1.-uT.y*S(7.,19.,y+7.*(ji-.5));
ve*=1.-(.12+.6*uT.y)*exp(-max(y,0.)*.9)*(.6+.8*ji);return mix(c,pi,de*ve);}vec3 cielo(vec3 o,vec3 d,float px,bool nubes){
float s=uT.y,e=max(d.y,0.)/max(length(d.xz),.001),az=d.x/max(d.z,.08)-uP.x;vec3 c=mix(ALTO,BAJO*mix(.3,1.,s),exp(-e*mix(7.,5.,s)));
float le=exp(-az*az*mix(1.6,2.2,s));if(nubes){
/* techo de nubes que huye al horizonte */
vec2 q=d.xz/(max(d.y,0.)+.075),v=vec2(uT.x*.0022,-uT.x*.0042);float a=T(q*vec2(.05,.036)+v).r,b=T(q*vec2(.13,.1)+v*1.7+a*.12).r;
float g=T(q*.33+v*2.4+b*.07).r,n=a*.46+b*.33+g*.21,masa=S(.4,.6,n+.1*(b-.5));c*=mix(1.,mix(.16,2.7,masa*masa),mix(.45,1.,s));
c+=(LACRE*.05+HUESO*.014)*masa*masa*le*exp(-e*2.4);
/* lluvia que cuelga lejos */
float cort=T(vec2(az*.55+e*.16+uT.x*.0016,e*.1+.3)).r;c*=1.-.55*s*S(.42,.7,cort)*exp(-e*2.2);}float r=uT.w;
c+=(LACRE+HUESO*.1)*r*le*(mix(.15,.6,s)*exp(-e*mix(14.,17.,s))+mix(.045,.03,s)*exp(-e*3.));
/* la línea de luz, en la calma */
float ca=1.-S(.1,.55,s),fo=az*uP.z/uP.y;fo=exp(-fo*fo*1.7);c+=HUESO*r*ca*((.12+1.5*fo)*exp(-e*170.)+.17*fo*exp(-e*24.));
return nubes?columnas(o,d,c,px):c;}
/* Lluvia, grano y tope de luz: el blanco hueso da 7:1 o más sobre cualquier píxel. */
float lluvia(vec2 p){float r=0.;for(int i=0;i<3;i++){float e=1.+float(i)*.75;vec2 g=vec2((p.x+p.y*.34)*30.*e,p.y*2.6*e);int c=int(floor(g.x));
float h=azar(ivec2(c,i));g.y+=uT.x*(5.5+2.*h)*e+h*31.;float f=azar(ivec2(c+7919*i,int(floor(g.y)))),y=fract(g.y);
r+=step(1.-.3*uT.y,f)*(1.-S(0.,1.3*30.*e/uV.y,abs(fract(g.x)-.5)))*y*(1.-y)*4./e;}return r;}out vec4 sale;void cerrar(vec3 c){
c+=vec3(.004,.0018,.0015)*lluvia(gl_FragCoord.xy/uV.y)*uT.y;c*=uQ.w;float l=max(dot(c,vec3(.2126,.7152,.0722)),1e-5);c*=.06*(1.-exp(-l/.06))/l;
c=mix(12.92*c,1.055*pow(max(c,1e-6),vec3(1./2.4))-.055,step(.0031308,c));ivec2 p=ivec2(gl_FragCoord.xy)+ivec2(int(uQ.z)*61,int(uQ.z)*97);
sale=vec4(c+(azar(p)+azar(p+4177)-1.)*2.2/255.,1.);}`;
const FONDO = [COMUN + `out vec2 vX;void main(){vX=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(vX,.99999,1.);}`,
  COMUN + LUZ + `in vec2 vX;void main(){vec3 d=normalize(uM*vec3(vX.x/uV.z,(vX.y-uQ.x)/uV.w,1.));cerrar(cielo(vec3(0),d,2./(uV.y*uV.w),true));}`];
const AGUA = [COMUN + `uniform vec4 uG;out vec2 vP;out vec3 vW;void main(){float i=float(gl_VertexID%${RAYOS}),j=float(gl_VertexID/${RAYOS});
float a=(i/${RAYOS - 1}.-.5)*uG.x,r=1.5*pow(uG.y/1.5,j/${ANILLOS - 1}.);vec2 p=r*vec2(sin(a),cos(a));vec3 q=vec3(p.x,0,p.y);
float paso=r*max(uG.x/${RAYOS}.,.019);for(int n=0;n<${OLAS};n++){vec4 o=uO[n];float k=uK[n];if(paso*k>2.827)break;
float m=o.z*(1.-S(1.382,2.827,paso*k)),t=dot(o.xy,p)+o.w;q.y+=m*cos(t);q.xz-=o.xy/k*1.35*m*sin(t);}q-=vec3(uG.z,uQ.y,uG.w);vP=p;vW=q;vec3 v=q*uM;
gl_Position=vec4(v.x*uV.z,v.y*uV.w+uQ.x*v.z,v.z*1.0001-.4,v.z);}`, COMUN + LUZ + `in vec2 vP;in vec3 vW;void main(){float s=uT.y,di=length(vW);vec3 d=vW/di;float px=2./(uV.y*uV.w),hu=di*px/(.1+abs(d.y));
vec3 tx=vec3(1,0,0),tz=vec3(0,0,1);for(int n=0;n<${OLAS};n++){vec4 o=uO[n];float k=uK[n];if(hu*k>3.14)break;
vec2 u=o.xy/k;float m=o.z*k*(1.-S(.75,3.14,hu*k)),t=dot(o.xy,vP)+o.w,c=1.35*m*cos(t),z=m*sin(t);
tx-=vec3(u.x*u.x*c,u.x*z,u.x*u.y*c);tz-=vec3(u.x*u.y*c,u.y*z,u.y*u.y*c);}float J=tx.x*tz.z-tx.z*tz.x;
vec2 wi=vec2(-.41,-.91),w=vec2(dot(vP,wi),dot(vP,vec2(-wi.y,wi.x))),ri=(T(w*vec2(.043,.036)-vec2(uT.x*.07,0)).ba-.5)*.5
+(T(w*vec2(.013,.011)-vec2(uT.x*.03,.3)).ba-.5)*.42+(T(w*vec2(.17,.15)-vec2(uT.x*.2,.7)).ba-.5)*.4;ri*=mix(.03,1.,s);
vec3 g=normalize(cross(tz,tx)),n=normalize(g+vec3(wi.x*ri.x-wi.y*ri.y,0,wi.y*ri.x+wi.x*ri.y));
float az=d.x/max(d.z,.05)-uP.x,ndv=max(dot(n,-d),0.),F=.02+.98*pow(1.-ndv,5.);vec3 r=reflect(d,n);r.y=abs(r.y)+.1*s;r=normalize(r);
vec3 rf=cielo(vW,r,px,false);float ej=1.-S(.22,.6,s);if(ej>0.)rf=mix(rf,columnas(vW,r,rf,px*3.),ej);float er=r.y/length(r.xz);
rf+=s*(vec3(.04,.0135,.0125)*exp(-er*2.6)+vec3(.01,.004,.0038))*(.55+.45*exp(-az*az*1.2));F=mix(F,max(F,.05)*1.25,s);
vec3 c=mix(vec3(.0024,.0005,.0006),rf,min(F,1.));
/* luz a través de las crestas */
float ay=vW.y+uQ.y,lomo=S(2.5,9.,ay)*S(-7.,0.,vW.y)*max(0.,-dot(g.xz,normalize(vec2(uP.x,1.))));
c+=LACRE*uT.w*s*lomo*exp(-az*az*1.6)*.045*S(12.,70.,di)*(.2+1.6*ndv);
/* espuma: donde la ola se pliega, y vetas en el viento */
float e1=T(w*vec2(.07,.21)+ri*.05).g,e2=T(w*vec2(.26,.6)+ri*.09).g,ma=T(w*vec2(.021,.09)).r;
float veta=T(w*vec2(.0045,.052)).r*.55+T(w*vec2(.013,.15)+ri*.01).r*.45,en=e1*.34+e2*.3+ma*.62,ro=1.-S(-.15,.55,J);
float esp=S(.92-.75*ro,1.35-.6*ro,en)*(.25+.75*ro);esp+=.55*S(.47,.68,veta)*S(.4,.95,en)*(1.-S(.7,1.35,J));esp*=S(.12,.6,s)*mix(.3,1.,S(6.,55.,di));
c=mix(c,vec3(.15,.088,.077)*(.3+.8*max(0.,g.y)),clamp(esp,0.,1.)*.85);c*=mix(.62,1.,S(4.,70.,di));
c+=s*vec3(.002,.0009,.0008)*(.6+.8*max(0.,n.y))*(.6+.8*ma);
float ji=T(vec2(az*.35-uT.x*.006,di*.0006+uT.x*.004)).r;
float velo=1.-exp(-di*mix(.00022,.0015,s)*(.5+ji)*(1.+1.6*s*exp(-max(ay+5.,0.)*.16)));
vec3 le=cielo(vec3(0),normalize(vec3(d.x,.012,d.z)),px,false);c=mix(c,le*mix(1.,.6,s),velo);if(vW.z>uP.z)c=columnas(vec3(0),d,c,px);cerrar(c);}`];
/* Ruido que se repite: R nubes, G espuma, BA pendiente de los rizos. */
const RUIDO = [`#version 300 es
void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0,1);}`, `#version 300 es
precision highp float;precision highp int;out vec4 sale;
vec2 g2(ivec2 p,int m,int s){p=((p%m)+m)%m;uint h=uint(p.x+s*131)*374761393u+uint(p.y+s*57)*668265263u;h=(h^(h>>13))*1274126177u;h^=h>>16;
return vec2(float(h&65535u),float(h>>16))/65535.;}
float liso(vec2 x,int m,int s){x*=float(m);ivec2 i=ivec2(floor(x));vec2 f=fract(x),u=f*f*f*(f*(f*6.-15.)+10.);
#define E(a,b) dot(g2(i+ivec2(a,b),m,s)*2.-1.,f-vec2(a,b))
return mix(mix(E(0,0),E(1,0),u.x),mix(E(0,1),E(1,1),u.x),u.y);}
float fbm(vec2 x,int m,int s,int n){float a=.5,r=0.;for(int i=0;i<n;i++){r+=a*liso(x,m,s+i);m*=2;a*=.5;}return r;}
float celdas(vec2 x,int m,int s){x*=float(m);ivec2 i=ivec2(floor(x));vec2 f=fract(x);float a=9.,b=9.;
for(int j=-1;j<2;j++)for(int k=-1;k<2;k++){vec2 q=vec2(k,j)+g2(i+ivec2(k,j),m,s)-f;float e=dot(q,q);if(e<a){b=a;a=e;}else if(e<b)b=e;}
return sqrt(b)-sqrt(a);}vec2 rizos(vec2 x){vec2 r=vec2(0);x+=.012*vec2(fbm(x,3,9,4),fbm(x,3,19,4));
for(int i=0;i<40;i++){vec2 a=g2(ivec2(i,7),4096,3),b=g2(ivec2(i,9),4096,5);float q=4.*pow(12.,float(i)/39.);
vec2 k=round(vec2(q,q*(a.x+a.y-1.)*1.5));float t=6.2832*(dot(k,x)+b.x);r+=normalize(k)*(cos(t)+.35*cos(2.*t))*.115;}return r*(.75+.9*fbm(x,3,77,4));}
void main(){vec2 x=gl_FragCoord.xy/512.;float n=.5+.85*fbm(x+.06*vec2(fbm(x,4,40,3),fbm(x,4,50,3)),3,1,7);
vec2 y=x+.13*vec2(fbm(x,4,60,6),fbm(x,4,70,6));float h=clamp(.5+1.3*fbm(x,5,33,5),0.,1.),e=(1.-smoothstep(0.,.08+.5*h*h,celdas(y,7,5)))*smoothstep(.15,.6,h);
e=max(e,.8*(1.-smoothstep(0.,.1+.5*h,celdas(y,19,6)))*smoothstep(.3,.75,h));e=e*.55+.75*(fbm(y,9,80,6)+.36);sale=vec4(n,e,.5+.5*rizos(x));}`];
const PLANA = 3553, LECTURA = 36008, PAQUETE = 35051; // TEXTURE_2D, READ_FRAMEBUFFER y PIXEL_PACK_BUFFER
let gl, lienzo, fondo, agua, indices;
const compilar = (codigos) => {
  const p = gl.createProgram();
  codigos.forEach((codigo, i) => {
    const s = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER);
    gl.shaderSource(s, codigo);
    gl.compileShader(s);
    gl.attachShader(p, s);
  });
  gl.linkProgram(p);
  return p;
};
const preparar = (programas) => {
  let ruido;
  [ruido, fondo, agua] = programas.map((p) => {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) {
      const { name } = gl.getActiveUniform(p, i);
      u[name.slice(0, 2)] = gl.getUniformLocation(p, name);
    }
    return { p, u };
  });
  gl.bindVertexArray(gl.createVertexArray());
  const n = 512, tex = gl.createTexture();
  gl.bindTexture(PLANA, tex);
  gl.texStorage2D(PLANA, 10, gl.RGBA8, n, n);
  gl.texParameteri(PLANA, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer());
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, PLANA, tex, 0);
  gl.viewport(0, 0, n, n);
  gl.useProgram(ruido.p);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.generateMipmap(PLANA);
  const ind = [];
  for (let a = 0; a < RAYOS * (ANILLOS - 1); a++) {
    if ((a + 1) % RAYOS) ind.push(a, a + 1, a + RAYOS, a + 1, a + RAYOS + 1, a + RAYOS);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(ind), gl.STATIC_DRAW);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  indices = ind.length;
};
/* Un cuadro. Tormenta y avance hacia el umbral van de 0 a 1. */
const cuadro = (seg, tormenta, avance, numero, luz = 1) => {
  const W = lienzo.width, H = lienzo.height, forma = W / H, ancho = forma > 1;
  const fy = ancho ? 2.5 : 1.9, fx = fy / forma;
  const fuerza = pow(tormenta, 1.15);
  let y = 0, dx = 0, dz = 0, px = 0, pz = 0;
  olas.forEach((o, i) => {
    const m = o.alto * mezclar(o.calma, 1, fuerza), t = (o.fase - o.giro * seg) % (2 * PI);
    datos.set([o.x, o.z, m, t], i * 4);
    const s = sin(t), c = cos(t), casco = 1 / (1 + pow(o.k * 5, 2));
    y += m * c * mezclar(casco, 1, 0.5);
    dx -= o.x / o.k * 1.35 * m * s;
    dz -= o.z / o.k * 1.35 * m * s;
    px -= o.x * m * s * casco;
    pz -= o.z * m * s * casco;
  });
  const s1 = limitar(pz * 0.2, -0.06, 0.06), s2 = limitar(px * 0.4, -0.06, 0.06), c1 = sqrt(1 - s1 * s1), c2 = sqrt(1 - s2 * s2);
    /* umbral: al avanzar se abre y se centra; las columnas miden 45 m de radio */
  const a = suave(avance), sep = (ancho ? 0.115 * pow(5.74, a) : 0.27 * pow(3.63, a)) / fx;
  const umbral = [((ancho ? 0.236 : 0.12) * (1 - a)) / fx, 207, 207 / sep, 45];
  const claridad = 1 + 0.1 * sin(seg * 0.21) + 0.05 * sin(seg * 0.13 + 1);
  gl.viewport(0, 0, W, H);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  for (const q of [agua, fondo]) {
    gl.useProgram(q.p);
    gl.uniform4f(q.u.uV, W, H, fx, fy);
    gl.uniform4f(q.u.uT, seg, tormenta, 0, claridad);
    gl.uniform4f(q.u.uP, ...umbral);
    gl.uniform4f(q.u.uQ, mezclar(-0.236, -0.3, a), y + 4, numero % 64, luz);
    gl.uniformMatrix3fv(q.u.uM, false, [c2, s2, 0, -s2 * c1, c2 * c1, s1, s2 * s1, -c2 * s1, c1]);
    if (q === agua) {
      gl.uniform4fv(q.u.uO, datos);
      gl.uniform1fv(q.u.uK, ks);
      gl.uniform4f(q.u.uG, 2 * atan(1 / fx) + 0.5, 9000, dx, dz);
      gl.drawElements(gl.TRIANGLES, indices, gl.UNSIGNED_INT, 0);
    } else gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
};
/* Exposición: como el ojo, se adapta. Lee el brillo medio sin frenar a la GPU y compensa, para que cambie menos de 10 %
   por segundo aunque una ola tape la luz (S14.g). */
const NIVEL = 4;
const lineal = Array.from({ length: 256 }, (_, v) => pow((v / 255 + 0.055) / 1.055, 2.4));
let copia, marco, bufer, aviso, medida, crudo = 0, crudoEn = 0, ritmo = 0, ojo = 0, luz = 1;
const olvidar = () => {
  if (copia) { gl.deleteTexture(copia); gl.deleteFramebuffer(marco); gl.deleteBuffer(bufer); }
  copia = aviso = medida = null;
};
const medir = () => {
  const W = lienzo.width, H = lienzo.height, w = W >> NIVEL, h = H >> NIVEL;
  if (aviso) {
    if (gl.clientWaitSync(aviso, 0, 0) === gl.TIMEOUT_EXPIRED) return;
    gl.deleteSync(aviso);
    const d = new Uint8Array(w * h * 4);
    gl.getBufferSubData(PAQUETE, 0, d);
    let m = 0;
    for (let i = 0; i < d.length; i += 4) m += 0.2126 * lineal[d[i]] + 0.7152 * lineal[d[i + 1]] + 0.0722 * lineal[d[i + 2]];
    m /= w * h * medida.luz;
    if (crudo && medida.seg > crudoEn) ritmo = mezclar(ritmo, (m - crudo) / (medida.seg - crudoEn), 0.35);
    crudo = m;
    crudoEn = medida.seg;
    ojo = ojo || m;
  }
  if (!copia) {
    copia = gl.createTexture();
    marco = gl.createFramebuffer();
    bufer = gl.createBuffer();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(PLANA, copia);
    gl.texStorage2D(PLANA, NIVEL + 1, gl.RGB8, W, H);
    gl.bindFramebuffer(LECTURA, marco);
    gl.framebufferTexture2D(LECTURA, gl.COLOR_ATTACHMENT0, PLANA, copia, NIVEL);
    gl.bindBuffer(PAQUETE, bufer);
    gl.bufferData(PAQUETE, w * h * 4, gl.STREAM_READ);
  }
  gl.bindFramebuffer(LECTURA, null);
  gl.copyTexSubImage2D(PLANA, 0, 0, 0, 0, 0, W, H);
  gl.generateMipmap(PLANA);
  gl.bindFramebuffer(LECTURA, marco);
  gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, 0);
  gl.bindFramebuffer(LECTURA, null);
  aviso = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  medida = { seg, luz };
};
/* Ciclo: 30 cuadros por segundo como máximo; quieto si el mar no se ve o la pestaña está oculta. */
let seg = 31, numero = 0, tormenta = -1, avance = 0;
const paso = (dt) => {
  seg += dt;
  const f = tormenta < 0 ? 1 : 1 - exp(-dt / 0.9);
  tormenta = mezclar(tormenta, meta.tormenta, f);
  avance = mezclar(avance, meta.avance, f);
  if (ojo) {
    const cree = max(crudo * 0.4, crudo + ritmo * min(0.15, seg - crudoEn));
    ojo *= limitar(cree / ojo, 1 - 0.015 * dt, 1 + 0.015 * dt);
    luz = limitar(ojo / cree, 0.35, 3);
  }
  cuadro(seg, tormenta, avance, numero++, luz);
  medir();
};
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
let vivo = false, escala = 1, pedido = 0, antes = 0, suma = 0, van = 0;
const medirLienzo = () => {
  const w = mar.clientWidth, h = mar.clientHeight;
  const k = min(1152 / w, sqrt(9.2e5 / (w * h)), devicePixelRatio || 1) * escala;
  lienzo.width = round(w * k);
  lienzo.height = round(h * k);
  olvidar();
};
const apagar = () => {
  if (!gl) return;
  olvidar();
  lienzo.remove();
  gl = null;
  vivo = false;
};
const latir = (ahora) => {
  pedido = 0;
  if (!vivo || !aLaVista || document.hidden || quieto.matches) { antes = 0; return; }
  pedido = requestAnimationFrame(latir);
  const dt = ahora - antes;
  if (antes && dt < 31.5) return;
  if (antes && dt < 1000) {
    /* si los cuadros tardan, menos píxeles; si ni así alcanza, la imagen fija */
    suma += dt;
    if (++van === 24) {
      if (suma / 24 > 46) {
        if (escala < 0.42) { apagar(); return; }
        escala *= 0.8;
        medirLienzo();
      }
      suma = van = 0;
    }
  }
  paso(antes ? min(dt, 100) / 1000 : 0.033);
  if (!antes) lienzo.style.opacity = 1;
  antes = ahora;
};
const arrancar = () => { if (vivo && !pedido) pedido = requestAnimationFrame(latir); };
const abrir = (o) => {
  lienzo = document.createElement('canvas');
  return (gl = lienzo.getContext('webgl2', { alpha: false, powerPreference: 'low-power', ...o }));
};
const encender = async () => {
  if (gl || quieto.matches || !abrir({ failIfMajorPerformanceCaveat: true })) return;
  lienzo.addEventListener('webglcontextlost', apagar);
  /* se compila aparte, sin trabar la página */
  const programas = [RUIDO, FONDO, AGUA].map(compilar), listo = gl.getExtension('KHR_parallel_shader_compile');
  while (listo && gl && !programas.every((p) => gl.getProgramParameter(p, listo.COMPLETION_STATUS_KHR))) await new Promise((r) => setTimeout(r, 50));
  if (!gl) return;
  try { preparar(programas); } catch { gl = null; return; }
  medirLienzo();
  mar.append(lienzo);
  lienzo.getBoundingClientRect(); /* fija el opacity 0 de partida: sin esto a veces aparecía de golpe */
  vivo = true;
  arrancar();
};
/*banco*/
let turno = 0;
const mirar = () => {
  turno = turno || requestAnimationFrame(() => { turno = 0; leer(); arrancar(); });
};
addEventListener('scroll', mirar, { passive: true });
addEventListener('resize', () => { if (vivo) medirLienzo(); mirar(); });
document.addEventListener('visibilitychange', arrancar);
document.addEventListener('toggle', mirar, true);
quieto.addEventListener('change', () => (quieto.matches ? apagar() : encender()));
leer();
/* Se prende después de la intro o apenas alguien baja. */
const espera = setTimeout(encender, scrollY > 0 ? 0 : 3200);
addEventListener('scroll', () => { clearTimeout(espera); encender(); }, { once: true, passive: true });
})();
