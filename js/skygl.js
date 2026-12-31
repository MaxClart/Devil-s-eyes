'use strict';
// ---------- the sky of the three events, computed on the graphics card: a red moon, a black sun, a sky that bleeds ----------
// back(): what hangs behind the scenery. The painting itself cannot be read from file://, so art/sky/mattes.js says which parts of each one are open air.
// front(): what falls between the eye and the world (rain, ash, mist). Both return a canvas to lay on the game, 1280 x 720, colours premultiplied.
const SkyGL = (() => {
  const W = 1280, H = 720; let gl = null, cv = null, dead = false, back, front, noise, white; const tex = {};
  const V = `#version 300 es
layout(location=0) in vec2 q; out vec2 p; void main(){ p=vec2(q.x*.5+.5,.5-q.y*.5)*vec2(1280.,720.); gl_Position=vec4(q,0,1); }`;
  const LIB = `#version 300 es
precision highp float; in vec2 p; out vec4 o; uniform sampler2D N,M; uniform vec4 R; uniform vec3 C,K; uniform float t,eye,slide,bolt,sd;
float n1(vec2 u){ return texture(N,u).r; } vec4 n4(vec2 u){ return texture(N,u); } float ss(float a,float b,float x){ return smoothstep(a,b,x); }
float fb(vec2 u){ return n1(u)*.52+n1(u*2.03+.37)*.27+n1(u*4.1+.71)*.14+n1(u*8.3+.13)*.07; }
float h1(float x){ return fract(sin(x*127.1+sd)*43758.5453); }`;
  const B = LIB + `
float open_(vec2 x){ vec2 u=(x-R.xy)/R.zw; return texture(M,clamp(u,.002,.998)).r; }
void main(){ vec2 d=p-C.xy; float r=length(d),q=r/C.z,a=atan(d.y,d.x),sky=open_(p); vec3 col=vec3(0); float A=0.; float px=1.3/C.z;
 // light that comes through the gaps of the scenery: walk towards the moon and count the open air
 float shaft=0.; if(K.x+K.y>.01){ float j=n1(p*.031)*.9; vec2 st=(C.xy-p)/22.; float w=1.,W0=0.; for(int i=0;i<20;i++){ vec2 x=p+st*(float(i)+j); float l=length(x-C.xy)/C.z; shaft+=open_(x)*exp(-max(l-.9,0.)*1.5)*w; W0+=w; w*=.965; } shaft/=W0; }
 float wisp=fb(vec2(p.x*.00062-t*.0045,p.y*.0021)+.2),wisp2=fb(vec2(p.x*.0011+t*.007,p.y*.0034)+.6);
 if(K.x>.004){ // the moon: a bloodshot thing, round, its own clouds sliding over it
  float disc=1.-ss(1.-px,1.+px,q); vec2 e=d/C.z; float z=sqrt(max(0.,1.-q*q)); vec2 s=e/(.62+.38*z)*.17+vec2(.31,.44); vec2 wv=n4(s*.8).gb-.5;
  float sea=ss(.42,.62,fb(s*1.5+wv*.12)),pit=fb(s*2.6+wv*.2+.4),fine=n1(s*7.); float lit=.42+.58*pow(max(dot(vec3(e,z),normalize(vec3(-.42,-.5,.76))),0.),.8);
  vec3 m=mix(vec3(1.75,.3,.2),vec3(.42,.012,.03),sea*.95); m*=.5+.95*pit+.25*fine; m*=lit; float ink=1.-abs(2.*fb(s*1.7+wv*.25)-1.); m*=1.-.22*ss(.9,1.,ink);
  float vr=1.-abs(2.*n1(vec2(a*.4775*1.5+wv.x*.5,q*.32+wv.y*.35))-1.); float vein=ss(.9,.985,vr)*ss(.38,.95,q)*(.75+.25*sin(t*2.1-q*6.)); m=mix(m,vec3(.16,0.,.015),vein*.9);
  m+=vec3(1.3,.34,.2)*pow(1.-z,2.5); m*=1.-.4*ss(.965,.995,q);
  if(eye>.002){ float hh=clamp(1.-pow(abs(e.y)/.86,2.),0.,1.),wd=eye*.2*pow(hh,1.25); float x=abs(e.x+.02*sin(e.y*5.)); float slit=(1.-ss(wd-.012,wd+.008,x))*step(.001,hh); float glw=exp(-max(x-wd,0.)*13.)*hh*eye; m=mix(m,m*vec3(1.35,.55,.4)+vec3(.9,.1,.02)*.6,glw); m=mix(m,vec3(.012,0.,.006),slit); m+=vec3(1.,.75,.5)*exp(-pow((x-wd)/.014,2.))*hh*eye*.9; }
  float cl=ss(.5,.74,wisp)*.85*ss(-.5,.7,e.y+.25); vec3 cc=mix(vec3(.13,.01,.03),vec3(.75,.1,.09),ss(.5,.62,wisp)*(1.-ss(.6,.74,wisp))*exp(-q*.6)*1.4);
  vec3 c=m*disc; float al=disc; c=mix(c,cc,cl*al); float hal=exp(-max(q-1.,0.)*2.3)*(1.-disc); c+=vec3(.95,.12,.09)*hal*(.3+.6*wisp2); c+=vec3(1.,.4,.24)*exp(-max(q-1.,0.)*11.)*(1.-disc)*.8; c+=vec3(.5,.03,.05)*exp(-max(q-1.,0.)*.9)*(1.-disc)*.2; float am=clamp(al+hal*.35,0.,1.);
  c*=sky; am*=sky; c+=vec3(.9,.11,.08)*shaft*shaft*(.35+.75*wisp2)*(1.-disc*sky)*exp(-q*.42)*1.15; col=c*K.x; A=am*K.x; }
 if(K.y>.004){ // the eclipse: a hole with a crown. slide: 0 the moon is still beside the sun, 1 it covers it
  vec2 off=vec2(-2.3,-.75)*(1.-slide)*C.z; float qs=q,qm=length(p-C.xy-off)/C.z; float sun=1.-ss(.985-px,.985+px,qs),hole=1.-ss(1.-px,1.+px,qm); float tot=ss(.86,1.,slide);
  vec2 dir=d/max(r,1.); float n=n1(vec2(a*.4775,.13+t*.004)),nn=n1(vec2(a*1.432,.37-t*.006)),n3=n1(vec2(a*3.82+q*.05,.71+t*.01)); float x=max(qs-1.,0.);
  float L=.16+1.5*pow(n,2.6)*1.5+.5*pow(nn,3.); float cor=exp(-x/L*1.5)*(.35+.9*nn)+exp(-x*9.)*.9; float ray=pow(n3,3.)*exp(-x*1.25)*1.3; float fl=ss(.38,.8,fb(vec2(a*.4775,q*.23-t*.02)));
  vec3 k1=vec3(1.,.95,.97),k2=vec3(.62,.47,.86),k3=vec3(.5,.06,.16); vec3 c=mix(k2,k1,exp(-x*5.))*cor*(.8+.7*fl)*1.9+k2*ray*2.1+k3*exp(-x*1.1)*.4; c*=1.-sun; float ring=exp(-pow((qs-1.004)/.012,2.)); c+=vec3(1.,.96,.93)*ring*(1.+.6*nn)*3.+k1*exp(-x*30.)*(1.-hole)*1.6;
  // the last bead of sun before it closes, and a few red tongues on the rim
  float bead=ss(.8,.97,slide)*(1.-ss(.985,1.,slide)); vec2 bp=C.xy+vec2(.95,.31)*C.z; float bd=length(p-bp)/C.z; c+=vec3(1.,.97,.94)*bead*(exp(-bd*bd*60.)*3.+exp(-bd*4.)*.8+exp(-abs(p.y-bp.y)*.09)*exp(-bd*1.9)*.7);
  float tongue=ss(.55,.9,n1(vec2(a*1.91,.9)))*exp(-x*22.)*1.1; c+=vec3(1.,.1,.14)*tongue; c*=tot*.92+.08+bead*.6; c+=vec3(1.,.9,.84)*sun*(1.-tot)*1.1; 
  float al=max(hole*(1.-0.*sun),sun*(1.-tot)*.9); float inn=exp(-abs(qm-.93)*22.)*.07; c=mix(c,vec3(.004,.002,.01)+k2*inn,hole); al=clamp(al+cor*.3*(1.-sun)*tot,0.,1.);
  c*=sky; al*=sky; c+=mix(k2,k1,.3)*shaft*shaft*(.4+.8*wisp2)*tot*(1.-hole*sky)*exp(-q*.5)*1.1; col=col*(1.-al*K.y)+c*K.y; A=A+al*K.y*(1.-A); }
 if(K.z>.004){ // the clouds that hold the blood: heavy bellies, torn, lit from inside when they crack
  vec2 u=vec2(p.x*.00055+t*.006,p.y*.0013-t*.0015); vec2 wv=n4(u*.7+t*.0008).rg-.5; float f=fb(u+wv*.34),g=fb(u*1.9+wv*.5+vec2(t*.004,.3)); float hgt=1.-ss(40.,560.,p.y+90.*(f-.5)); float cl=ss(.36,.66,f*.72+g*.36+hgt*.16)*(.35+.65*hgt);
  float belly=fb(u+wv*.34+vec2(.004,.016)); float rim=clamp((f-belly)*5.+.4,0.,1.); vec3 c=mix(vec3(.075,.006,.018),vec3(.47,.035,.055),rim*(.45+.75*g)); c+=vec3(1.,.28,.24)*bolt*ss(.35,.8,g+wv.x*.6)*exp(-abs(p.x-C.x)*.0028)*1.3;
  float veil=ss(.44,.72,n1(vec2(p.x*.0021+p.y*.0003+t*.003,p.y*.0004-t*.14)))*ss(90.,420.,p.y)*.32; float al=clamp(cl*.9*sky+veil*(.35+.65*sky)*.7,0.,.93); vec3 q3=c*cl*.9*sky+vec3(.3,.012,.03)*veil*(.35+.65*sky)*.7+vec3(.55,.06,.06)*bolt*sky*.25; col=col*(1.-al*K.z)+q3*K.z; A=A+al*K.z*(1.-A); }
 o=vec4(1.-exp(-col*1.25),clamp(A,0.,1.)); }`;
  const F = LIB + ` uniform vec2 cam;
void main(){ vec3 col=vec3(0); float A=0.; vec2 u=p/vec2(1280.,720.);
 if(K.z>.004){ // rain, four curtains deep. Each drop: a thread, thick at its lower end, with a wet light on it
  for(int i=0;i<4;i++){ float f=float(i); float cw=mix(7.,30.,f*f/9.),sp=mix(760.,2050.,f/3.),ln=mix(34.,210.,f/3.),w=mix(.9,3.3,f/3.),per=ln*mix(3.6,7.,f/3.); vec2 x=p+cam*mix(.25,1.25,f/3.); float sl=.13+.03*sin(t*.31+f)+.015*f; x.x+=x.y*sl; float ci=floor(x.x/cw); float h=h1(ci*1.7+f*31.),h2=h1(ci*3.1+f*17.); float y=x.y-t*sp*(.82+.36*h2)+h*per*7.; float ri=floor(y/per); float on=step(h1(ri*5.3+ci*.77+f*9.),mix(.62,.42,f/3.)); float v=fract(y/per)*per/ln; 
   float cx=(fract(x.x/cw)-.5)*cw-(h1(ri+ci*2.3)-.5)*cw*.7; float th=w*(.25+.75*v); float bd=(1.-ss(th-.6,th+.6,abs(cx)))*step(v,1.)*ss(0.,.55,v)*on; float hi=exp(-pow((cx+th*.35)/(.35*th+.2),2.))*ss(.45,.95,v); vec3 c=mix(vec3(.42,.004,.025),vec3(.86,.02,.05),v)+vec3(1.,.5,.44)*hi*.95; float al=bd*mix(.5,.9,f/3.)*(i==3?.8:1.); col=col*(1.-al)+c*al; A=A+al*(1.-A); }
  float m=ss(.45,.8,fb(vec2(p.x*.0009+cam.x*.0006-t*.02,p.y*.0022)))*ss(.45,1.,u.y)*.3; col=col*(1.-m)+vec3(.27,.02,.045)*m; A=A+m*(1.-A); col*=K.z; A*=K.z; }
 if(K.x>.004){ // red dust that rises, and a low breath of mist
  vec3 c=vec3(0); float al=0.; for(int i=0;i<3;i++){ float f=float(i),cs=mix(120.,260.,f/2.); vec2 x=p+cam*mix(.3,1.15,f/2.)+vec2(18.*sin(t*.5+p.y*.008+f),t*mix(16.,46.,f/2.)); vec2 ce=floor(x/cs); float h=h1(ce.x*7.1+ce.y*3.7+f*13.),g=h1(ce.x*2.3+ce.y*9.1+f*5.); vec2 q=(fract(x/cs)-vec2(.2+.6*h,.2+.6*g))*cs; float s=mix(1.1,2.6,f/2.)*(.6+.8*g); float r=length(q); c+=(vec3(1.,.3,.18)*exp(-r*r/(s*s))+vec3(.8,.05,.05)*exp(-r/(s*3.2))*.3)*step(.45,h)*(.55+.45*sin(t*2.+h*40.)); }
  float m=ss(.42,.78,fb(vec2(p.x*.0008+cam.x*.0008-t*.012,p.y*.002+t*.004)))*ss(.5,1.05,u.y)*.34; c=c*(1.-m)+vec3(.42,.03,.05)*m; col=col*(1.-m*K.x)+c*K.x; A=A+m*K.x*(1.-A); }
 if(K.y>.004){ // the dark closes from the edges like ink in water, black ash comes down
  vec2 e=(u-.5)*vec2(1.,.92); float r=length(e)*2.; float n=fb(u*vec2(.55,.35)+vec2(t*.006,-t*.004)),n2=fb(u*vec2(1.2,.8)-vec2(t*.01,0.)); float v=ss(.62,1.42,r+(n-.5)*.75+(n2-.5)*.3)*.8; float ash=0.; for(int i=0;i<3;i++){ float f=float(i),cs=mix(90.,210.,f/2.); vec2 x=p+cam*mix(.3,1.15,f/2.)+vec2(26.*sin(t*.6+p.y*.01+f*2.),-t*mix(28.,70.,f/2.)); vec2 ce=floor(x/cs); float h=h1(ce.x*7.1+ce.y*3.7+f*13.),g=h1(ce.x*2.3+ce.y*9.1+f*5.); vec2 q=(fract(x/cs)-vec2(.2+.6*h,.2+.6*g))*cs; float an=t*(h*3.-1.5); q=mat2(cos(an),-sin(an),sin(an),cos(an))*q; float s=mix(1.6,4.4,f/2.); ash=max(ash,(1.-ss(s*.6,s,length(q*vec2(1.,2.1))))*step(.4,g)); }
  float al=max(v,ash*.85)*K.y; vec3 c=vec3(.008,.004,.018); col=col*(1.-al)+c*al; A=A+al*(1.-A); }
 o=vec4(col,A); }`;
  const mk = f => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, V], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error('skygl: ' + gl.getShaderInfoLog(x)); gl.attachShader(p, x); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('skygl: ' + gl.getProgramInfoLog(p)); const U = {}; for (const n of ['N', 'M', 'R', 'C', 'K', 't', 'eye', 'slide', 'bolt', 'sd', 'cam']) U[n] = gl.getUniformLocation(p, n); return { p, U }; };
  const cloud = () => { const S = 256, d = new Uint8Array(S * S * 4); for (let ch = 0; ch < 4; ch++) { const r = rng(407 + ch * 23), v = new Float32Array(S * S); let lo = 9, hi = -9; for (const [g, a] of [[8, 1], [16, .5], [32, .25], [64, .12]]) { const G0 = Array.from({ length: g * g }, () => r()), k = S / g; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const X = x / k | 0, Y = y / k | 0, s = q => q * q * (3 - 2 * q), fx = s(x / k - X), fy = s(y / k - Y), X1 = (X + 1) % g, Y1 = (Y + 1) % g; v[y * S + x] += a * ((G0[Y * g + X] * (1 - fx) + G0[Y * g + X1] * fx) * (1 - fy) + (G0[Y1 * g + X] * (1 - fx) + G0[Y1 * g + X1] * fx) * fy); } } for (const q of v) { lo = Math.min(lo, q); hi = Math.max(hi, q); } for (let i = 0; i < S * S; i++) d[i * 4 + ch] = 255 * (v[i] - lo) / (hi - lo); } return d; };
  const picture = (w, h, src, wrap, img) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); if (img) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, src); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, wrap ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); if (wrap) gl.generateMipmap(gl.TEXTURE_2D); return x; };
  const init = () => { if (gl) return true; if (dead) return false; try {
    cv = document.createElement('canvas'); cv.width = W; cv.height = H; gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); if (!gl) throw new Error('no webgl2');
    back = mk(B); front = mk(F); const a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    noise = picture(256, 256, cloud(), true); white = picture(1, 1, new Uint8Array([165, 165, 165, 255])); for (const k in tex) delete tex[k]; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; }, { once: true });
  } catch (e) { console.warn(e.message); SkyGL.why = e.message; gl = null; dead = true; } return !!gl; };
  // the matte of a backdrop: loaded from the page itself, so the card may read it
  const matte = n => { const m = (window.SKYMATTE || {})[n]; if (!m) return white; if (tex[n]) return tex[n]; if (!m.im) { m.im = new Image(); m.im.src = m[3]; } if (!m.im.complete || !m.im.naturalWidth) return white; return tex[n] = picture(0, 0, null, false, m.im); };
  const run = (P, o) => { const U = P.U, k = o.k; gl.useProgram(P.p); gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, o.name === undefined ? white : matte(o.name)); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, noise); gl.uniform1i(U.N, 0); gl.uniform1i(U.M, 1); gl.uniform4f(U.R, ...(o.rect || [0, 0, W, H])); gl.uniform3f(U.C, ...(o.at || [0, 0, 1])); gl.uniform3f(U.K, k.moon, k.eclipse, k.rain); gl.uniform1f(U.t, o.t % 3600); gl.uniform1f(U.eye, o.eye || 0); gl.uniform1f(U.slide, o.slide ?? 1); gl.uniform1f(U.bolt, o.bolt || 0); gl.uniform1f(U.sd, 3.7); gl.uniform2f(U.cam, G.cam.x, G.cam.y); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); return cv; };
  return { init, get on() { return !!gl; }, ready: n => { const m = (window.SKYMATTE || {})[n]; if (!m) return Promise.resolve(); if (!m.im) { m.im = new Image(); m.im.src = m[3]; } return m.im.decode().catch(() => { }); }, back: o => init() ? run(back, o) : null, front: o => init() ? run(front, o) : null };
})();
