'use strict';
// ---------- light: effects computed on the graphics card, frame by frame, with real glow ----------
// Nothing here is a picture. add() lays shapes (a crescent, an explosion, a pillar, a shockwave...), sparks() throws particles; flush(c) computes them in high range,
// spreads their light (bloom), brings them back to what a screen can show and lays them on the game. Positions are in the world, sizes in pixels, angles in radians.
//   GLFX.add(kind, x, y, sx, sy, rot, t, T, seed, mat, power, fade)   t: 0..1 of its life, T: seconds, sx sy: half sizes
//   GLFX.sparks({ x, y, t, n, v, a0, a1, g, size, life, mat, type, seed, drag, spread })   type 0 spark, 1 drop, 2 petal, 3 shard, 4 ember
const GLFX = (() => {
  const K = { slash: 0, burst: 1, ring: 2, pillar: 3, flare: 4, smoke: 5, beam: 6, orb: 7, rays: 8, moon: 9, sun: 10, eye: 11, cut: 12 }, MAX = 420, W = 1280, H = 720;
  // four colours: the heart, the body, the depth, what is left when it dies; then style (0 flame, 1 liquid, 2 energy, 3 dark: black where it is hottest, light only at its skin)
  const MAT = {
    iron: [[1, .86, .62], [.95, .5, .2], [.2, .15, .16], [.07, .06, .07], 0], blood: [[1, .72, .7], [.86, .05, .11], [.26, .005, .035], [.05, .004, .012], 1], sea: [[.92, 1, 1], [.13, .55, .74], [.02, .14, .26], [.02, .07, .11], 1],
    fire: [[1, .86, .5], [1, .27, .035], [.55, .035, .008], [.055, .03, .03], 0], gaze: [[1, .86, .95], [.95, .1, .46], [.24, .01, .17], [.05, .01, .04], 2], lilac: [[.95, .9, 1], [.5, .2, 1], [.1, .03, .34], [.03, .015, .07], 2],
    lily: [[1, .97, .94], [1, .42, .48], [.44, .03, .1], [.09, .03, .045], 2], pale: [[.95, 1, 1], [.42, .74, .82], [.08, .2, .27], [.04, .07, .09], 0], bone: [[1, .97, .88], [.86, .68, .48], [.32, .05, .06], [.07, .035, .035], 0],
    moon: [[1, .82, .64], [1, .2, .13], [.34, .012, .035], [.05, .008, .014], 2], dark: [[.93, .9, 1], [.4, .3, .78], [.012, .006, .03], [.004, .002, .01], 3],
  }, NAMES = Object.keys(MAT);
  const VQ = `#version 300 es
layout(location=0) in vec2 q; layout(location=1) in vec4 a; layout(location=2) in vec4 b; layout(location=3) in vec4 d; out vec2 p; flat out vec4 B; flat out vec4 D; flat out vec2 S;
void main(){ p=q; B=b; D=d; S=a.zw; float c=cos(b.x),s=sin(b.x); vec2 o=q*a.zw; o=vec2(o.x*c-o.y*s,o.x*s+o.y*c)+a.xy; gl_Position=vec4(o.x/640.-1.,1.-o.y/360.,0,1); }`;
  const FQ = `#version 300 es
precision highp float; in vec2 p; flat in vec4 B; flat in vec4 D; flat in vec2 S; out vec4 o; uniform sampler2D N; uniform vec3 M[44]; uniform float ST[11];
float n1(vec2 u){ return texture(N,u).r; } vec4 n4(vec2 u){ return texture(N,u); }
float fb(vec2 u){ return n1(u)*.52+n1(u*2.03+.37)*.27+n1(u*4.1+.71)*.14+n1(u*8.3+.13)*.07; }
float ss(float a,float b,float x){ return smoothstep(a,b,x); }
void main(){ float t=B.y,T=B.z,sd=B.w; int k=int(D.x+.5),m=int(D.y+.5); vec3 C0=M[m*4],C1=M[m*4+1],C2=M[m*4+2],C3=M[m*4+3]; float st=ST[m]; float heat=0.,den=0.,edge=0.; vec3 add=vec3(0); float sm=0.; vec2 off=vec2(sd*.173,sd*.317);
 if(k==11){ // an eye: t is how far it is open, seed where it looks (-1..1)
  vec2 q=p*S/S.y; float x=p.x,pr=pow(max(1.-x*x,0.),.8),u0=-pr*.88*t*(1.+.1*x),l0=pr*.66*t*(1.-.12*x); float da=p.y-u0,db=l0-p.y,d=min(da,db); float in1=ss(-.004,.014,d)*step(abs(x),1.); float pulse=.75+.25*sin(T*4.2);
  vec2 c=q-vec2(B.w*.42,-.06); float r=length(c),a=atan(c.y,c.x)/6.2831853; vec2 u=q*.17+.31; u+=.055*(n4(u*2.3).xy-.5); float v=pow(1.-abs(2.*n1(u*1.9)-1.),16.)+.7*pow(1.-abs(2.*n1(u*4.3+.3)-1.),13.)+.4*pow(1.-abs(2.*n1(u*9.1+.6)-1.),11.);
  float sh=ss(0.,.34,d/max(t,.05)); vec3 col=C2*(.35+.75*fb(q*.3))*sh+C1*v*(.55+.45*ss(1.9,.5,r))*pulse*(.25+.75*sh);
  float R=.55,f=n1(vec2(a*3.,r*.55-T*.02))*.55+n1(vec2(a*11.,r*.8+.4))*.45; f=ss(.32,.72,f); float ir=1.-ss(R*.95,R,r); vec3 I=mix(C2*.7,C1*1.25,f*(1.-.5*ss(.25,R,r)))+C0*exp(-pow((r-.17)/.13,2.))*(.35+f)*.95; I*=1.-.85*ss(R*.78,R,r); I+=C1*pow(f,4.)*ss(R,.2,r)*.7; col=mix(col,I*(.4+.6*sh),ir); col+=C1*exp(-pow((r-R)/.035,2.))*.8*sh;
  float w=.085*pow(max(1.-c.y*c.y/.2025,0.),.8),sl=c.y*c.y<.2025?abs(c.x)-w:length(vec2(c.x,abs(c.y)-.45)); col*=ss(-.004,.012,sl); col+=C0*exp(-max(sl,0.)*30.)*step(0.,sl)*.95*ir;
  float ed=exp(-abs(d)*95.)*pr,hl=exp(-max(-d,0.)*7.)*pr*(1.-in1); vec3 g=C1*ed*1.5+C0*ed*ed*.9+C1*hl*.16; o=vec4(col*in1+g*step(abs(x),1.),in1*.97)*D.w; o.rgb*=D.z; return; }
 if(k==12){ // a cut that stays open in the air: a hair of light, sharp at both ends, a dark lip around it
  float x=p.x,w=pow(max(1.-x*x,0.),1.5)*(1.-.35*x),y=(p.y+.22*(x*x-.4))*3.2,f=1.-ss(.55,1.,t); float gr=ss(-1.,1.2,x+2.2*ss(0.,.12,t)-1.); w*=gr; float b=abs(y)/max(w,.001),cr=(1.-ss(.25,.62,b))*step(.02,w),lip=(1.-ss(.62,1.5,b))*step(.02,w); float hl=exp(-abs(y)*1.7)*w; float fl=.85+.15*sin(T*11.+sd+x*9.);
  vec3 c=C2*.35*lip; c=mix(c,C1*1.3,(1.-ss(.45,1.,b))*step(.02,w)); c=mix(c,C0*1.7,cr); o=vec4((c+C1*hl*.45)*fl*D.z,lip*.85)*D.w*f; return; }
 if(k==0){ // crescent: a blade edge of light, everything behind it torn away in streaks
  vec2 c=p-vec2(-.42,0.); c.y*=.88; float R=.98,r=length(c),a=atan(c.y,c.x); float tip=1.-ss(.72,1.22,abs(a)); float open=ss(0.,.16,t); 
  float e0=R-r; float str=fb(vec2(a*.42,e0*.3-T*.8)+off),fine=ss(.3,.7,fb(vec2(a*1.5+e0*.5,e0*.34-T*1.5)+off.yx)); str=ss(.28,.72,str);
  float L=(.1+.86*pow(max(tip,0.),.9))*(.4+1.05*str)*open+.001; float s=(R-r)/L; float body=(1.-ss(0.,1.,s))*step(0.,s);
  float er=ss(.0,.62,body*1.3-(1.-fine)*1.05*ss(.04,.7,s)-ss(.6,1.,t)*(1.-fine)*.9); float e=(R-r); edge=exp(-pow((e-.012)/.015,2.))*tip*open; 
  heat=er*pow(body,1.7)*tip*(.35+1.05*fine)+edge*1.5; den=er*tip*ss(0.,.05,s)*mix(1.,.55,ss(.1,.9,s)); float halo=exp(-abs(e)*(e<0.?26.:9.))*tip*.28; add=C1*halo*open; heat*=1.-ss(.8,1.,t); den*=1.-ss(.82,1.,t); add*=1.-ss(.7,1.,t); }
 else if(k==1){ // explosion: a front that slows down, hot inside, cooling to smoke
  float r=length(p),a=atan(p.y,p.x); float F=.16+.72*(1.-pow(1.-min(t*1.25,1.),3.2)); vec2 u=p/(F+.12); vec2 wv=(n4(u*.34+off).rg-.5); float n=fb(u*.42+wv*.55+off-u*T*.05),n2=fb(vec2(a*.4775,r*.22-T*.28)+off);
  float lob=n1(vec2(a*.4775,sd*.13))*.55+n1(vec2(a*1.432,sd*.31))*.45; float rim=F*(.5+.85*lob); float d=(rim-r)/(F*.55); float x=clamp(d+(n-.5)*1.5+.15,0.,1.); float hollow=ss(.1,1.,t)*1.25; x*=ss(hollow-.55,hollow+.1,r/max(rim,.01)+n*.6+.0001); 
  float cool=pow(1.-t,1.5); den=ss(.12,.42,x)*(1.-ss(.55,1.,t+(1.-n)*.35)); heat=ss(.18,.95,x)*(cool*1.25)*(.45+n2*1.1); edge=ss(.1,.22,x)*(1.-ss(.22,.42,x))*.5*cool; heat+=edge*.6; float fl=exp(-t*15.); add=C0*fl*exp(-r*r*26.)*1.6+C1*fl*exp(-r*4.2)*.6; if(st>2.5) add=(C0*exp(-pow((r-F*.93)/.02,2.))*1.5+C1*exp(-abs(r-F*.93)*11.)*.7)*pow(1.-t,1.6); float g=1.-ss(.86,1.,r); den*=g; heat*=g; add*=g; }
 else if(k==2){ // shockwave
  float r=length(p),F=.1+.84*(1.-pow(1.-t,3.)); float a=atan(p.y,p.x),n=n1(vec2(a*.955,sd*.2+T*.12)); float gap=ss(.3,.62,n1(vec2(a*.4775,sd*.37))+.3*(1.-t)); float w=mix(.042,.006,ss(0.,.7,t))*(.4+1.2*n); float d=(r-F); float ln=exp(-pow(d/w,2.)),in_=exp(-max(-d,0.)*mix(9.,20.,t))*step(d,0.); float f=pow(1.-t,1.4); add=(C0*ln*1.1+C1*(ln*.8+in_*.3))*f*gap*(1.-ss(.95,1.,r)); }
 else if(k==3){ // pillar: seven tongues of it, each one sharp, rising faster than the eye
  float y=p.y*-.5+.5,x=p.x; float up=1.-pow(1.-min(t*4.2,1.),3.); float n=fb(vec2(x*.33,y*.36-T*.85)+off),n2=n1(vec2(x*1.1,y*.5-T*1.6)+off.yx); float best=0.; for(int i=0;i<7;i++){ float j=float(i)-3.; float hh=n1(vec2(float(i)*.137+sd*.07,sd*.19)); float h=(1.-.2*abs(j))*(.62+.55*hh)*up*.92; float ky=y/max(h,.001); float cx=j*(.075+.1*ky*ky)+(n-.5)*.34*ky+sin(ky*3.+float(i)+T*5.)*.018; float w=(.15-.013*abs(j))*pow(max(1.-ky,0.),.82)*(1.+.25*(n2-.5)); float v=1.-abs(x-cx)/max(w,.0006); best=max(best,clamp(v,0.,1.)*step(ky,1.)); }
  float die=ss(.42,1.,t); float q=best-(1.-n)*die*1.35-(1.-n2)*.28*y; den=ss(.0,.2,q); heat=ss(.05,.85,q)*(1.25-.75*y)*(1.-die*.7)*(.6+.7*n2)+ss(.0,.09,q)*(1.-ss(.09,.24,q))*.45*(1.-die); den*=(1.-ss(.55,.95,t))*ss(0.,.05,y); heat*=ss(0.,.05,y); float bs=ss(0.,.03,y)*exp(-y*7.)*exp(-x*x*7.)*(1.-ss(.2,.8,t)); add=C1*bs*.75+C0*bs*exp(-t*12.)*.7; add+=C1*exp(-abs(x)*4.5)*(1.-y)*.16*(1.-t)*up; add*=1.-ss(.8,1.,abs(x)); }
 else if(k==4){ // the flash of the blow
  float f=exp(-t*5.5)*(1.-t); vec2 q=abs(p); float g=exp(-dot(p,p)*26.)*(st>2.5?.25:2.2); float s1=exp(-q.y*85.)*exp(-q.x*4.2),s2=exp(-q.x*120.)*exp(-q.y*7.); float r=length(p); add=(C0*(g*.6+s1*.9+s2*.5)+C1*(exp(-r*5.)*.42+s1*.6))*f*(1.-ss(.75,1.,r)); }
 else if(k==5){ // smoke, lit from where it was born
  float r=length(p); vec2 u=p*(.75-.25*t); vec2 wv=n4(u*.3+off+vec2(0.,T*.05)).rg-.5; float n=fb(u*.45+wv*.5+off+vec2(0.,T*.09)); float d=ss(.0,.75,(1.-r)*1.25+(n-.62)*1.7); float lit=ss(.35,.85,fb(u*.45+wv*.5+off+vec2(.02,T*.09+.045))-n+.55); sm=d*.62*ss(0.,.12,t)*pow(1.-t,1.3); vec3 c=mix(C3*.7,mix(C3,C2,.6)*1.7+.02,lit); o=vec4(c*sm+C1*sm*.35*exp(-t*6.),sm)*D.w; return; }
 else if(k==6){ // a line cut through the air
  float x=p.x*.5+.5; float n=fb(vec2(p.x*.7-T*.9,p.y*.5)+off),n2=n1(vec2(p.x*1.6-T*2.2,p.y*1.4)+off); float w=pow(max(4.*x*(1.-x),0.),.45)*(1.-.75*t); float y=p.y+(n-.5)*.22*w; float d=abs(y)/max(w,.001); float core=exp(-pow(d/.07,2.)); float body=(1.-ss(.08,.95,d+(1.-n2)*.7+t*.5)); heat=core*1.6*(1.-t*.6)+body*.75; den=body*(1.-ss(.6,1.,t)); add=C1*exp(-d*3.2)*.42*(1.-t); heat*=1.-ss(.7,1.,t); add*=ss(0.,.06,x)*(1.-ss(.94,1.,x)); }
 else if(k==7){ // a slow wheel of it around something
  float r=length(p),a=atan(p.y,p.x); float sw=a*.4775+r*.7-T*.16; float n=fb(vec2(sw,r*.5-T*.1)+off),n2=n1(vec2(sw*2.+.3,r*1.3-T*.3)); float b=exp(-pow((r-.56)/.2,2.)); float q=b*1.2-(1.-n)*.95; den=ss(.0,.3,q); heat=ss(.05,.7,q)*(.45+.7*n2); float ln=exp(-pow((r-.5-.02*n)/.012,2.)); add=C0*ln*.7*(.5+n2)+C1*exp(-abs(r-.5)*9.)*.35; float g=1.-ss(.82,1.,r); den*=g; heat*=g; add*=g; }
 else if(k==9){ // a red moon with a slit in it, which opens
  float R=.6,r=length(p),f=ss(0.,.14,t)*(1.-ss(.72,1.,t)); vec2 q=p/R; float in_=1.-ss(.985,1.015,r/R),n=fb(p*.42+off),n2=ss(.4,.66,n1(p*.33+off.yx)); float lt=clamp(dot(vec3(q,sqrt(max(0.,1.-dot(q,q)))),normalize(vec3(-.62,-.5,.55))),0.,1.);
  vec3 c=mix(C2,C1,.15+.85*lt)*(.3+1.15*n)*(1.-.45*n2)+C0*pow(lt,5.)*.5*n; float o1=ss(.12,.4,t)*(1.-ss(.66,.85,t)),sl=1.-ss(.75,1.05,abs(q.x)/max(.17*o1*(1.-q.y*q.y/.6),.0008)); c=mix(c,vec3(.006,0.,.004),sl*step(abs(q.y),.77)); c+=C0*exp(-pow((r/R-1.)/.012,2.))*(.25+.75*lt); float h=exp(-max(r-R,0.)*7.)*(1.-in_)*(1.-ss(.8,1.,r)); o=vec4(c*in_+C1*h*.42,in_*.96+h*.25)*f; o.rgb*=D.z; return; }
 else if(k==10){ // a black sun: everything near leans into it
  float R=.44*ss(0.,.2,t)*(1.-ss(.88,1.,t))+.004,r=length(p),a=atan(p.y,p.x),d=max(r-R,0.); float f=ss(0.,.08,t)*(1.-ss(.95,1.,t)),n=n1(vec2(a*.955,sd*.3+T*.05)),n2=fb(vec2(a*.4775+log(r+.05)*.55+T*.25,r*.6+T*.5)+off); float g=1.-ss(.72,1.,r),out_=ss(R*.985,R*1.015,r);
  vec3 c=C0*exp(-d*mix(46.,9.,n*n))*.85+C1*exp(-d*5.5)*.42+(C1*.9+C0*.5)*ss(.52,.8,n2)*exp(-d*3.2)*.8; c+=C0*exp(-pow((r-R)/.007,2.))*1.7; float bead=exp(-dot(p-R*vec2(.76,-.65),p-R*vec2(.76,-.65))*520.); c=c*max(out_,.0)+C0*bead*2.4; o=vec4(c*g,mix(1.,.62*exp(-d*3.),out_)*max(g,1.-out_))*f; o.rgb*=D.z; return; }
 else { // rays thrown out of a blow
  float r=length(p),a=atan(p.y,p.x); float n=pow(n1(vec2(a*1.91,sd*.17)),5.)*1.5+pow(n1(vec2(a*3.82,sd*.29)),8.)*2.2; float far=1.-pow(1.-min(t*2.4,1.),3.); float L=(.25+.7*n)*far; float v=ss(L,L*.2,r)*ss(far*t*.95,far*t*.95+.14,r); add=(C0*.35+C1*.8)*n*v*pow(1.-t,1.7)*ss(.05,.3,r)*(1.-ss(.7,1.,r)); }
 // what it is made of
 vec3 col; float hh=clamp(heat*.66,0.,1.7);
 if(st<.5){ col=mix(C3,C2,ss(.02,.22,hh)); col=mix(col,C1,ss(.16,.5,hh)); col=mix(col,C0,ss(.68,1.15,hh)); col*=.7+1.15*hh*hh; }
 else if(st<1.5){ vec2 e=vec2(.02,0.); vec2 u=p*.42+off+vec2(-T*.2,T*.1); float h0=fb(u),hx=fb(u+e),hy=fb(u+e.yx); vec3 nn=normalize(vec3(h0-hx,h0-hy,.05)); float sp=pow(max(dot(nn,normalize(vec3(-.4,.6,.75))),0.),14.); col=mix(C2,C1,ss(.12,.75,hh)*(.55+.6*h0)); col=mix(col,C0,ss(.72,1.15,hh)); col*=.8+1.1*hh; col+=C0*sp*.6*den; float foam=ss(.35,.0,abs(den-.45))*.5; col+=C0*foam*.35; }
 else if(st>2.5){ float sk=ss(.02,.2,hh)*(1.-ss(.2,.62,hh)); col=mix(C3,C2,ss(.0,.2,hh))+C1*sk*.95+C0*pow(sk,3.)*.75; den=min(1.,den*1.2); }
 else { float fil=1.-abs(2.*fb(p*1.1+off+vec2(T*.12,-T*.17))-1.); fil=pow(fil,7.); col=mix(C2,C1,ss(.05,.5,hh)); col=mix(col,C0,ss(.6,1.1,hh)); col*=.65+1.1*hh*hh; col+=(C1*1.6+C0*.5)*fil*den*(.35+hh)*1.3; }
 float A=clamp(den*(st<1.5&&st>.5?.94:.8),0.,1.); o=vec4(col*A+add,A)*D.w; o.rgb*=D.z; }`;
  const VP = `#version 300 es
layout(location=0) in vec2 q; uniform vec4 P,V,L,G; uniform float s0; out vec2 p; flat out float f; flat out float h; flat out float ty;
float r(float k){ return fract(sin((float(gl_InstanceID)+1.)*12.9898*k+s0*78.233+k*4.1)*43758.5453); }
void main(){ p=q; ty=G.w; h=r(3.7); float life=L.x*(.35+.65*r(1.3)),t=P.z/life; f=1.-t; if(t>=1.||t<0.){ gl_Position=vec4(2.); return; } float a=mix(V.y,V.z,r(1.)),v=V.x*(.18+.82*pow(r(2.1),1.6)),K=L.z,u=P.z; float m=(1.-exp(-K*u))/K; vec2 d=vec2(cos(a),sin(a)); vec2 c=P.xy+vec2(r(5.1)-.5,r(6.3)-.5)*L.w+d*v*m+vec2(0.,L.y*u*u*.5); vec2 w=d*v*exp(-K*u)+vec2(0.,L.y*u); if(ty>1.5&&ty<2.5||ty>3.5) c+=vec2(sin(u*5.+h*40.),cos(u*4.+h*30.))*10.*u*(.5+h); float z=G.x*(.45+.9*r(4.4)); vec2 ax; float ln;
 if(ty>1.5&&ty<2.5){ float w1=h*6.28+u*(3.+5.*h); ax=vec2(cos(w1),sin(w1)); ln=z*2.1; z*=.55+.65*abs(sin(u*7.+h*9.)); } else { float sp=length(w); ax=w/max(sp,.001); ln=z*(ty>3.5?1.:1.+sp*(ty<.5?.02:.008)); if(ty>2.5&&ty<3.5){ float w1=h*6.28+u*(9.*h+4.); ax=vec2(cos(w1),sin(w1)); ln=z*2.4; } }
 z*=ty<.5||ty>3.5?.35+.65*f:min(1.,f*3.); vec2 o=c+ax*q.x*ln+vec2(-ax.y,ax.x)*q.y*z; gl_Position=vec4(o.x/640.-1.,1.-o.y/360.,0,1); }`;
  const FP = `#version 300 es
precision highp float; in vec2 p; flat in float f; flat in float h; flat in float ty; out vec4 o; uniform vec3 C0,C1,C2; uniform float I;
void main(){ float r=length(p); if(ty<.5||ty>3.5){ float g=exp(-p.y*p.y*9.)*(1.-smoothstep(.2,1.,abs(p.x)))*(ty>3.5?exp(-r*r*4.):1.); vec3 c=mix(C1,C0,smoothstep(.35,.85,f)*g); o=vec4(c*g*(1.+3.*f)*I,g*.25*f); return; }
 if(ty<1.5){ float w=.75*(1.-smoothstep(-1.,1.,-p.x)*.0)*sqrt(max(0.,1.-p.x*p.x))*(p.x<0.?1.+p.x*.75:1.); float a=1.-smoothstep(w*.75,w,abs(p.y)); float sp=exp(-dot(p-vec2(.35,.22),p-vec2(.35,.22))*22.); vec3 c=mix(C2*1.2,C1,smoothstep(-.6,.9,p.y+p.x*.4))+C0*sp*1.4; o=vec4(c*a*I,a); return; }
 if(ty<2.5){ float w=.8*pow(max(0.,1.-p.x*p.x),.7)*(.75+.25*p.x); float a=1.-smoothstep(w*.82,w,abs(p.y)); float v=exp(-abs(p.y)*18.); vec3 c=mix(C1,C0,.35+.5*smoothstep(-1.,.9,p.x)-.3*v); o=vec4(c*a*(.85+.5*h)*I,a)*min(1.,f*2.5); return; }
 float a=step(abs(p.y),.62*(1.-abs(p.x+.15*h))); vec3 c=mix(C2*.6,C1*.7,step(p.y,.05*h))+C0*smoothstep(.06,.0,abs(p.y-.04))*.8*f; o=vec4(c*a*I,a); }`;
  const VF = `#version 300 es
layout(location=0) in vec2 q; out vec2 u; void main(){ u=q*.5+.5; gl_Position=vec4(q,0,1); }`;
  const FD = `#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform sampler2D X; uniform vec2 px; uniform float first; vec3 s(vec2 d){ vec3 c=texture(X,u+d*px).rgb; if(first>.5){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(.45,1.5,l); c=min(c,vec3(9.)); } return c; }
void main(){ vec3 c=s(vec2(0))*.25+(s(vec2(1,1))+s(vec2(-1,1))+s(vec2(1,-1))+s(vec2(-1,-1)))*.125+(s(vec2(2,0))+s(vec2(-2,0))+s(vec2(0,2))+s(vec2(0,-2)))*.0625; o=vec4(c,1); }`;
  const FU = `#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform sampler2D X; uniform vec2 px; uniform float k; void main(){ vec3 c=texture(X,u).rgb*.25; for(int i=0;i<4;i++){ vec2 d=vec2(i==0?1:i==1?-1:0,i==2?1:i==3?-1:0); c+=texture(X,u+d*px).rgb*.125; } for(int i=0;i<4;i++){ vec2 d=vec2(i<2?1:-1,i%2==0?1:-1); c+=texture(X,u+d*px).rgb*.0625; } o=vec4(c*k,0); }`;
  const FC = `#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform sampler2D X,Y; void main(){ vec4 s=texture(X,u); vec3 b=texture(Y,u).rgb; vec3 c=s.rgb+b*.36; float l=max(c.r,max(c.g,c.b)); c=mix(c,vec3(l),smoothstep(1.6,6.,l)*.5); c=1.-exp(-c*1.12); float a=clamp(max(s.a,max(c.r,max(c.g,c.b))),0.,1.); o=vec4(c,a); }`;

  let gl = null, cv = null, dead = false, prog = {}, vao, inst, noise, scene, mips = [], data = new Float32Array(MAX * 12), n = 0, parts = [], mu, su;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error('glfx: ' + gl.getShaderInfoLog(x)); return x; };
  const mk = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('glfx: ' + gl.getProgramInfoLog(p)); const U = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const k = gl.getActiveUniform(p, i).name.replace('[0]', ''); U[k] = gl.getUniformLocation(p, k); } return { p, U }; };
  const target = (w, h, half) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); if (half) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0); return { x, f, w, h }; };
  // four different clouds in one tiling picture, made here once
  const cloud = () => { const S = 256, d = new Uint8Array(S * S * 4); for (let ch = 0; ch < 4; ch++) { const r = rng(91 + ch * 17), v = new Float32Array(S * S); for (const [g, a] of [[8, 1], [16, .55], [32, .28], [64, .13]]) { const G = Array.from({ length: g * g }, () => r()), q = S / g; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const X = x / q | 0, Y = y / q | 0; let u = x / q - X, w = y / q - Y; u = u * u * u * (u * (u * 6 - 15) + 10); w = w * w * w * (w * (w * 6 - 15) + 10); const X1 = (X + 1) % g, Y1 = (Y + 1) % g; v[y * S + x] += a * lerp(lerp(G[Y * g + X], G[Y * g + X1], u), lerp(G[Y1 * g + X], G[Y1 * g + X1], u), w); } } let lo = 9, hi = -9; for (const z of v) { lo = Math.min(lo, z); hi = Math.max(hi, z); } for (let i = 0; i < v.length; i++) d[i * 4 + ch] = 255 * (v[i] - lo) / (hi - lo); } return d; };
  const init = () => {
    if (gl || dead) return !!gl; try {
      cv = document.createElement('canvas'); cv.width = W; cv.height = H; gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); if (!gl) { dead = true; return false; }
      const half = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')); prog = { q: mk(VQ, FQ), p: mk(VP, FP), d: mk(VF, FD), u: mk(VF, FU), c: mk(VF, FC) };
      vao = gl.createVertexArray(); gl.bindVertexArray(vao); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      inst = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW); for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(i + 1, 1); }
      noise = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, noise); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, cloud()); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      scene = target(W, H, half); mips = [2, 4, 8, 16, 32].map(k => target(W / k | 0, H / k | 0, half)); mu = new Float32Array(NAMES.flatMap(k => MAT[k].slice(0, 4).flat())); su = new Float32Array(NAMES.map(k => MAT[k][4])); gl.disable(gl.DEPTH_TEST);
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; }); cv.addEventListener('webglcontextrestored', () => { gl = null; });
    } catch (e) { console.warn(e.message); gl = null; dead = true; GLFX.why = e.message; } return !!gl;
  };
  const full = (p, to, tex) => { gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.f : null); gl.viewport(0, 0, to ? to.w : W, to ? to.h : H); gl.useProgram(p.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(p.U.X, 0); };
  // the air itself: a thin ring of the picture, pushed outward (drawn from the game's own canvas)
  const ripple = (c, x, y, R, w, k) => { const m = c.getTransform(), p = m.transformPoint({ x, y }), z = m.a; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); for (const [a, b, q] of [[0, .34, .4], [.34, .67, 1], [.67, 1, .5]]) { c.save(); c.beginPath(); c.arc(p.x, p.y, Math.max(1, (R + w * b) * z), 0, TAU); c.arc(p.x, p.y, Math.max(.5, (R + w * a) * z), 0, TAU, true); c.clip(); const K = 1 + k * q; c.setTransform(K, 0, 0, K, p.x * (1 - K), p.y * (1 - K)); c.drawImage(c.canvas, 0, 0); c.restore(); } c.restore(); };
  return {
    ripple, K, MAT, NAMES, init, get on() { return !!gl; },
    add(kind, x, y, sx, sy, rot, t, T, seed, mat, power = 1, fade = 1) { if (n >= MAX || t < 0 || t >= 1 || fade <= .01) return; const X = x - G.cam.x, Y = y - G.cam.y, R = Math.hypot(sx, sy); if (X < -R || Y < -R || X > VW + R || Y > VH + R) return; data.set([X, Y, sx, sy, rot, t, T, seed % 97, K[kind], NAMES.indexOf(mat), power, fade], n++ * 12); },
    sparks(o) { if (o.t >= 0 && o.t < o.life && parts.length < 90) parts.push(o); },
    flush(c) {
      if (!n && !parts.length) return; const N = n, Q = parts; n = 0; parts = []; if (!init()) return;
      gl.bindVertexArray(vao); gl.bindFramebuffer(gl.FRAMEBUFFER, scene.f); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      if (N) { const p = prog.q; gl.useProgram(p.p); gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, N * 12)); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, noise); gl.uniform1i(p.U.N, 0); gl.uniform3fv(p.U.M, mu); gl.uniform1fv(p.U.ST, su); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, N); }
      if (Q.length) { const p = prog.p, U = p.U; gl.useProgram(p.p); for (const o of Q) { const m = MAT[o.mat]; gl.uniform4f(U.P, o.x - G.cam.x, o.y - G.cam.y, o.t, 0); gl.uniform4f(U.V, o.v, o.a0 ?? 0, o.a1 ?? TAU, 0); gl.uniform4f(U.L, o.life, o.g ?? 500, o.drag ?? 3, o.spread ?? 20); gl.uniform4f(U.G, o.size, 0, 0, o.type | 0); gl.uniform1f(U.s0, o.seed % 97); gl.uniform1f(U.I, o.power ?? 1); gl.uniform3fv(U.C0, m[0]); gl.uniform3fv(U.C1, m[1]); gl.uniform3fv(U.C2, m[2]); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, o.n); } }
      gl.disable(gl.BLEND); let src = scene; mips.forEach((m, i) => { full(prog.d, m, src.x); gl.uniform2f(prog.d.U.px, 1 / src.w, 1 / src.h); gl.uniform1f(prog.d.U.first, i ? 0 : 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); src = m; });
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); for (let i = mips.length - 1; i > 0; i--) { full(prog.u, mips[i - 1], mips[i].x); gl.uniform2f(prog.u.U.px, 1 / mips[i].w, 1 / mips[i].h); gl.uniform1f(prog.u.U.k, .8); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } gl.disable(gl.BLEND);
      full(prog.c, null, scene.x); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, mips[0].x); gl.uniform1i(prog.c.U.Y, 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); c.drawImage(cv, G.cam.x, G.cam.y, VW, VH);
    },
  };
})();
