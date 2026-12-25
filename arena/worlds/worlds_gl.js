/* ================= Children of the Storm: 3D storm renderer for the Storm Map (23-12, version 2) =================
   Four small passes per frame:
   1 HEIGHT  the storm seen from above as a height map (512 x 512): spiral arms, puffs, eye wall, shock wave
   2 LIGHT   the light that falls on that landscape: the Storm Planet in the middle, a cool moon, the colour of every world, lightning
   3 CLOUDS  a real walk through the clouds for every pixel, twice: what lies BEHIND the nearest planet and what lies IN FRONT of it
   4 PLANETS drawn between those two as real spheres: they turn, take light from the storm, have air and their own moving clouds
   Used by worlds.js: var R = COTS_STORM_GL(canvas); R.tex(key, image, body); R.draw(state). Throws if WebGL is missing. */
(function () {
'use strict';
var S = 19, A0 = '-1.0', B0 = 0.020, HT = 3.4, HN = 640, LN = 400, MAXP = 16;
var COMMON = 'precision highp float;\n#define S ' + S + '.\n#define A0 (' + A0 + ')\n#define B0 ' + B0 + '\n#define HT ' + HT.toFixed(3) + '\n#define NP ' + MAXP + '\n' +
  'uniform sampler2D uN;float n(vec2 p){return texture2D(uN,p).r;}\n' +
  'vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}\n';
var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

/* 1: height of the clouds. Red = height, green = fine puffs (used as detail while walking) */
var FS_H = COMMON + 'uniform float uT,uS,uW,uA,uQ,uX,uCs;uniform vec4 uCg;' +
  'float puff(vec2 q){float a=abs(2.*n(q)-1.),b=abs(2.*n(q*2.3+.31)-1.),c=abs(2.*n(q*5.1+.77)-1.);return a*.55+b*.3+c*.15;}' +
  'vec2 layer(vec2 p,float r,float lr,float fl){vec2 q=rot(p,uS+.95*lr+fl);' +
  ' float big=n(q*.026+.4),wz=n(q*.011+.13);vec2 qq=q*.042+(vec2(n(q*.05+.7),n(q*.05+.13))-.5)*.05;float pf=puff(qq);' +
  ' vec2 sp=rot(p,uS+2.7*lr+fl*.6);float an=atan(sp.y,sp.x);float arm=.5+.5*cos(3.*an+wz*3.4+big*2.4);arm=pow(arm,.8);arm*=.62+.38*(.5+.5*cos(an-1.1));' +
  ' return vec2(arm*(.42+.62*pf)+pf*.13+.02,pf);}' +
  'void main(){vec2 p=(gl_FragCoord.xy/' + HN + '.-.5)*2.*S;float r=length(p),lr=log(max(r,.3));' +
  ' r*=1.+uQ*.16;' + /* charging pulls the whole storm inwards */
  /* the inside turns faster than the outside: two copies that take turns, so it can go on for ever */
  ' float om=1.5/(1.+r*.55);float k=uT*.11,f0=fract(k),f1=fract(k+.5);vec2 a=layer(p,r,lr,-om*(f0-.5)*2.2),b=layer(p*1.03+.7,r,lr,-om*(f1-.5)*2.2);vec2 h=mix(a,b,abs(1.-2.*f0));' +
  ' float th=atan(p.y,p.x);' +
  /* eye wall: the Storm Planet lies in a nest of clouds that climbs up around it */
  ' h.x*=.66+.30*smoothstep(5.,12.,r);float wall=exp(-pow((r-2.92)/.80,2.));float climb=.5+.5*sin(th*2.+uS*2.+uT*.50+r*2.3);climb*=climb;h.x=h.x*smoothstep(1.2,4.4,r)+wall*(.40+.62*climb+.44*h.y)+smoothstep(2.7,1.6,r)*.40;' +
    ' float w=uA*exp(-pow((r-uW)*1.25,2.));h.x+=w*.30;' +
  /* close to a world the clouds make room between you and it */
  ' vec2 ab=uCg.zw-uCg.xy,ap=p-uCg.xy;float kk=clamp(dot(ap,ab)/max(dot(ab,ab),.001),0.,1.),cd=length(ap-ab*kk);h.x*=mix(1.,mix(.18,.64,kk),uCs*smoothstep(3.1,1.1,cd));' +
  ' gl_FragColor=vec4(clamp(h.x*uX,0.,1.),h.y,w,1.);}';

/* 2: light on the clouds */
var FS_L = COMMON + 'uniform sampler2D uH;uniform vec4 uP[NP];uniform vec4 uC[NP];uniform vec3 uL0,uL1;uniform float uQ,uG,uA,uW;' +
  'float H(vec2 p){return texture2D(uH,p/(2.*S)+.5).r*HT;}' +
  'void main(){vec2 p=(gl_FragCoord.xy/' + LN + '.-.5)*2.*S;float r=length(p),e=.13,h=H(p);' +
  ' vec3 N=normalize(vec3(H(p-vec2(e,0.))-H(p+vec2(e,0.)),2.*e*1.15,H(p-vec2(0.,e))-H(p+vec2(0.,e))));' +
  ' float y=A0+B0*r*r+h;vec3 lc=vec3(-p.x,1.5-y,-p.y);float dl=length(lc);lc/=dl;float sh=0.;for(int i=1;i<6;i++){float s=float(i)*.26;vec2 q=p+lc.xz*s;sh=max(sh,(H(q)-(h+lc.y*s+.05))/(s+.2));}' +
  ' sh=1.-smoothstep(.05,.9,sh);float df=max(0.,dot(N,lc));' +
  ' vec3 c=mix(vec3(.62,.42,1.5),vec3(.70,.95,1.6),smoothstep(5.,1.8,r))*(df*.9+.18)*sh*(2.7+uQ*4.)/(1.+.13*max(r-2.1,0.)*max(r-2.1,0.));' +
  ' c*=mix(1.,.45+.55*smoothstep(2.25,2.95,length(vec2(r,(y-.2)*.9))),step(r,3.2));c=mix(c,c*vec3(1.7,1.15,.55),uG*smoothstep(7.,1.5,r)*.8);' +
  ' float mo=max(0.,dot(N,normalize(vec3(-.78,.42,.16))));c+=vec3(.13,.44,.86)*pow(mo,1.7)*1.25+vec3(.11,.09,.30)*smoothstep(6.,13.,r)*N.y;' +
  ' for(int i=0;i<NP;i++){vec2 d=p-uP[i].xz;float q=dot(d,d)/(uP[i].w*uP[i].w);c+=uC[i].rgb*uC[i].a*(exp(-q*.42)*1.15+exp(-q*.10)*.16);}' +
  ' vec2 d0=p-uL0.xy,d1=p-uL1.xy;c+=vec3(.72,.86,1.25)*(uL0.z*exp(-dot(d0,d0)*.42)+uL1.z*exp(-dot(d1,d1)*.42))*1.5;' +
  ' c+=vec3(1.2,1.5,2.)*uA*exp(-pow((r-uW)*1.1,2.))*1.5;' +
  ' c/=1.+.36*max(c.b,c.r);gl_FragColor=vec4(c*.4,1.);}';

/* 3: walk through the clouds. FRONT = only what hides the planets */
var FS_C = COMMON + 'uniform sampler2D uH,uL;uniform vec2 uR,uO;uniform vec3 uE;uniform vec2 uV;uniform float uF,uT,uS,uZ,uB,uQ;uniform vec4 uD[NP];uniform float uDr[NP],uGr[NP];uniform vec3 uK,uJ;' +
  'float star(vec2 p,float s){vec2 c=floor(p*s),f=fract(p*s)-.5;float h=fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453);vec2 o=vec2(fract(h*91.7),fract(h*47.3))-.5;return step(.93,h)*smoothstep(.10,.0,length(f-o*.7))*(.55+.45*sin(uT*(1.+h*3.)+h*40.));}' +
  'vec3 fin(vec3 c){float gy=dot(c,vec3(.3,.5,.2));return mix(vec3(gy)*vec3(.78,.62,1.4),c,clamp(uZ+.18,0.,1.))*uZ;}' +
  'float hitp(vec3 rd,float h){float a=-B0*dot(rd.xz,rd.xz),b=rd.y-2.*B0*dot(uE.xz,rd.xz),c=uE.y-A0-h-B0*dot(uE.xz,uE.xz);if(c<=0.)return 0.;float q=b*b-4.*a*c;return (-b-sqrt(max(q,0.)))/(2.*a);}' +
  'void main(){vec2 px=vec2(gl_FragCoord.x+uJ.x,uR.y-gl_FragCoord.y-uJ.y),q=(px-uO)/uF;vec3 rd=vec3(q.x,-uV.x-q.y*uV.y,-uV.y+q.y*uV.x);float len=length(rd);' +
  /* how deep is the world that these clouds could hide? Smooth from one world to the next, so no round edges in the clouds */
  ' float D1=0.,D2=0.,c1=0.,c2=0.,b1=99.,b2=99.,s1=0.,s2=0.;for(int i=0;i<NP;i++){float R=uD[i].z;if(R<.5)continue;float d=length(px-uD[i].xy)/R;if(d>1.4)continue;float z=uD[i].w-(d<1.?sqrt(1.-d*d)*uDr[i]:0.)+70.*smoothstep(1.04,1.4,d);if(uGr[i]<.5)b1=min(b1,z);else b2=min(b2,z);}' +
  ' for(int i=0;i<NP;i++){float R=uD[i].z;if(R<.5)continue;float d=length(px-uD[i].xy)/R;if(d>1.95)continue;float z=uD[i].w-(d<1.?sqrt(1.-d*d)*uDr[i]:0.),cv=smoothstep(1.95,1.5,d),w=smoothstep(1.95,1.,d);w=w*w+.0001;float g=uGr[i];w+=300.*smoothstep(1.4,1.04,d)*exp(-clamp(z-(g<.5?b1:b2),0.,9.)*5.);if(g<.5){s1+=w;D1+=w*z;c1=1.-(1.-c1)*(1.-cv);}else{s2+=w;D2+=w*z;c2=1.-(1.-c2)*(1.-cv);}}D1/=max(s1,.0001);D2/=max(s2,.0001);' +
  '\n#if LAYER==1\n if(c1<=0.){gl_FragColor=vec4(0.);return;}float D=c2>0.?max(D1,D2):D1;\n#elif LAYER==2\n if(c2<=0.&&uB<=0.){gl_FragColor=vec4(0.);return;}float D=c2>0.?D2:0.;\n#endif\n' +
  ' float t0=max(hitp(rd,HT),.06),t1=hitp(rd,-.05);vec3 acc=vec3(0.),acM=vec3(0.),acF=vec3(0.);float T=1.,A1=0.,A2=0.,dp0=0.;float st0=max(.075,(t1-t0)/40.),st=clamp(t0*.055,.075,st0);' +
  ' float jt=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+uJ.z);float t=t0+st*(.2+.6*jt);vec3 hz=vec3(.13,.055,.36)+uK*.07;' +
  ' for(int i=0;i<68;i++){if(t>t1||T<.03)break;\n#if LAYER==1||LAYER==2\n if(t>D+.25)break;\n#endif\n' +
  '  vec3 p=uE+rd*t;float r2=dot(p.xz,p.xz),h=p.y-A0-B0*r2;vec2 uv=p.xz/(2.*S)+.5;vec4 m=texture2D(uH,uv);' +
  '  vec2 dp=rot(p.xz,uS)*.13;float dt=n(dp+vec2(h*.16,-h*.11))+.5*n(dp*2.7+h*.21);float top=m.r*HT+(dt-.75)*.62*smoothstep(.0,.5,m.r);float s=top-h;float go=st;' +
  /* every layer walks the same clouds with the same light, and then keeps only its own share: so the joints cannot show */
  '  if(s>0.){float dn=clamp(s*2.6,0.,1.)*smoothstep(.1,2.4,t);float sg=max(st,.3),w1=c1*clamp((D1-t)/sg+.5,0.,1.),w2=c2*clamp((D2-t)/sg+.5,0.,1.);w1*=1.-w2;' +
  '   float a=1.-exp(-dn*st*len*3.4*mix(.35,1.,smoothstep(S,S*.72,sqrt(r2))));float rel=clamp(h/max(top,.05),0.,1.);' +
  '   float edge=smoothstep(S,S*.72,sqrt(r2));vec3 l=texture2D(uL,uv).rgb*2.5;st=clamp(t*.042,.075,st0);' +
  '   vec3 c=mix(vec3(.030,.010,.125),vec3(.185,.060,.50),smoothstep(.05,1.,rel));c+=l*(.05+.95*smoothstep(.15,1.,rel))*mix(vec3(1.),vec3(.62,.5,1.),1.-rel);' +
  '   c+=vec3(.14,.42,.70)*smoothstep(.8,0.,s*2.6)*smoothstep(.4,.9,rel)*(.35+.5*min(l.b,1.));' + /* thin tops catch a cyan rim */
  '   c=mix(hz,c,exp(-t*.026)*edge);' +
  '   float k=T*a;dp0+=k*t;A1+=k*w1;A2+=k*w2;' +
  'acF+=k*w2*c;acM+=k*w1*c;acc+=k*(1.-w1-w2)*c;' +
  '   T*=1.-a;}else{st=clamp(t*.042,.075,st0);go=max(st,-s*.55/max(-rd.y,.35));}t+=go;}' +
  ' float vg=1.-.42*smoothstep(.42,.85,length((gl_FragCoord.xy/uR-.5)*vec2(1.,1.1)));' +
  '\n#if LAYER>0\n float iv=1./max(1.-A2,.03),al1=min(A1*iv,1.);vec4 oM=vec4(fin(acM*iv)*vg+uK*.03*al1,al1);' +
  /* loose shreds right in front of the camera: you are IN the storm */
  ' vec2 ed=abs(gl_FragCoord.xy/uR-.5)*2.;float eg=max(ed.x*.9,ed.y),ws=0.;if(uB>0.&&eg>.45){vec2 wq=px/max(uR.x,uR.y)*.055;ws=n(wq+vec2(-uS*.10+uT*.004,uT*.002))*.6+n(wq*2.7+vec2(-uS*.26+uT*.009,.3))*.4;ws=smoothstep(.43,.80,ws)*smoothstep(.45,1.05,eg)*uB;}' +
  ' vec3 wc=vec3(.17,.08,.44)+vec3(.16,.22,.34)*ws;acF=acF*(1.-ws)+wc*ws;float al2=1.-(1.-A2)*(1.-ws);vec4 oF=vec4(fin(acF)*vg+uK*.03*al2,al2);' +
  '\n#endif\n#if LAYER==1\n gl_FragColor=oM;\n#elif LAYER==2\n gl_FragColor=oF;\n#else\n' +
  ' vec3 b=mix(vec3(.030,.018,.115),vec3(.085,.038,.25),smoothstep(.9,-.4,q.y));vec2 sk=q+vec2(uS*.12,0.);float nb=n(sk*.05+.2)*.6+n(sk*.12+.5)*.4,n2=n(sk*.07+.63);' +
  ' b+=vec3(.20,.07,.44)*smoothstep(.42,.75,nb)*.55+vec3(.02,.22,.32)*smoothstep(.5,.85,n2)*.4;b+=vec3(.85,.9,1.)*(star(sk,26.)+.6*star(sk*1.3+.3,44.));' +
  ' vec3 g=uE+rd*t1;float rg=length(g.xz);if(t1>0.){vec2 gu=g.xz/(2.*S)+.5;vec3 lo=vec3(.030,.012,.115)+texture2D(uL,gu).rgb*.42+vec3(.10,.04,.28)*n(rot(g.xz,uS)*.03);b=mix(b,mix(hz*.8,lo,exp(-t1*.03)),smoothstep(S*1.02,S*.75,rg));}' +
  ' vec3 c=fin((acc+T*b)/max(1.-A1-A2,.03))*vg+uK*.03;' +
  '\n#if LAYER==3\n float dz=(dp0+T*(t1>0.?t1:39.))/40.;gl_FragData[0]=vec4(c,clamp(dz,.02,1.));gl_FragData[1]=oM;gl_FragData[2]=oF;\n#else\n gl_FragColor=vec4(c,1.);\n#endif\n' +
  '\n#endif\n}';

/* every frame walks a quarter of the cloud points; this puts four frames together into one sharp picture.
   Older points are first moved along: with the camera, with the turning storm and with the faster turning inside */
var FS_R = COMMON + 'uniform sampler2D u0,u1,u2,h0,h1,h2;uniform vec2 uRl,uPh,uO,uOp;uniform vec3 uJ,uE,uEp;uniform vec2 uV,uVp;uniform vec4 uM;' + /* uM = focal, focal before, turn, seconds; */
  'uniform float uOk;' +
  'vec4 mixin(sampler2D L,sampler2D P,vec2 c,vec2 pc,vec2 uvp,float fr,float ok){vec2 e=1./uRl;vec4 a=texture2D(L,c),b=texture2D(L,c+vec2(e.x,0.)),d=texture2D(L,c-vec2(e.x,0.)),f=texture2D(L,c+vec2(0.,e.y)),g=texture2D(L,c-vec2(0.,e.y));' +
  ' vec4 mn=min(a,min(min(b,d),min(f,g))),mx=max(a,max(max(b,d),max(f,g)));vec4 cu=texture2D(L,pc);if(ok<.5)return cu;vec4 pad=(mx-mn)*.25+.006;vec4 h=clamp(texture2D(P,uvp),mn-pad,mx+pad);return fr>.5?mix(h,a,.27):mix(h,cu,.05);}' +
  'void main(){vec2 R2=uRl*2.,f=gl_FragCoord.xy-.5,ce=floor(f*.5+.01),su=floor(f-ce*2.+.5);float fr=step(abs(su.x-uPh.x)+abs(su.y-uPh.y),.5);vec2 c=(ce+.5)/uRl,pc=(gl_FragCoord.xy*.5-uJ.xy)/uRl;' +
  ' vec2 q=(vec2(gl_FragCoord.x,R2.y-gl_FragCoord.y)-uO)/uM.x;vec3 rd=vec3(q.x,-uV.x-q.y*uV.y,-uV.y+q.y*uV.x);float t=texture2D(u0,c).a*40.;vec3 P=uE+rd*t;float r=length(P.xz);' +
  ' P.xz=rot(P.xz,uM.z-.363/(1.+r*.55)*uM.w);vec3 d=P-uEp;float zc=dot(d,vec3(0.,-uVp.x,-uVp.y));vec2 qp=vec2(d.x,dot(d,vec3(0.,-uVp.y,uVp.x)))/max(zc,.01)*uM.y+uOp;vec2 uvp=vec2(qp.x,R2.y-qp.y)/R2;' +
  ' float ok=uOk*step(.05,zc)*step(0.,uvp.x)*step(uvp.x,1.)*step(0.,uvp.y)*step(uvp.y,1.);' +
  ' gl_FragData[0]=mixin(u0,h0,c,pc,uvp,fr,ok);gl_FragData[1]=mixin(u1,h1,c,pc,uvp,fr,ok);gl_FragData[2]=mixin(u2,h2,c,pc,uvp,fr,ok);}';

/* copies a picture to the screen */
var FS_B = 'precision highp float;uniform sampler2D uI;uniform vec2 uR,uE;uniform float uSh;void main(){vec2 u=gl_FragCoord.xy/uR;vec4 c=texture2D(uI,u);vec4 m=(texture2D(uI,u+uE*vec2(.7,.3))+texture2D(uI,u+uE*vec2(-.7,-.3))+texture2D(uI,u+uE*vec2(-.3,.7))+texture2D(uI,u+uE*vec2(.3,-.7)))*.25;if(m.a<=0.)discard;vec4 o=clamp(mix(m,c+(c-m)*.6,uSh),0.,1.);o.rgb=min(o.rgb,vec3(1.));gl_FragColor=o;}';

/* 4: one planet. The painted picture is wrapped on a sphere, so it can turn and take light */
var VS_P = 'attribute vec2 p;uniform vec4 uQd;uniform vec2 uR;varying vec2 v;void main(){v=p*uQd.w;vec2 s=(uQd.xy+vec2(v.x,-v.y)*uQd.z)/uR*2.-1.;gl_Position=vec4(s.x,-s.y,0.,1.);}';
var FS_P = COMMON + 'varying vec2 v;uniform sampler2D uI;uniform vec3 uBd;uniform vec2 uRo;uniform vec3 uCl,uCo;uniform float uLt,uDm,uSt,uCh,uFg,uHe,uPx,uT,uHs;uniform vec2 uV;' +
  'vec4 tx(vec2 o){vec2 q=uBd.xy+vec2(o.x,-o.y)*uBd.z,e=smoothstep(vec2(0.),vec2(.012),q)*smoothstep(vec2(1.),vec2(.988),q);return texture2D(uI,q)*e.x*e.y;}' +
  'void main(){float r=length(v);float in1=1.-smoothstep(1.-uPx,1.+uPx,r);' +
  /* which point of the painting do we see here? */
  ' vec2 sf=vec2(-sin(uRo.x),-sin(uRo.y));sf*=min(1.,.44/max(length(sf),.01));vec2 o=v+sf*max(0.,1.-r*r);' +
  ' vec4 t=tx(o);if(r>1.13&&t.a<.004){float h0=exp(-(r-1.)*(uSt>.5?2.6:4.2))*smoothstep(uSt>.5?2.3:1.75,1.,r);vec3 h1=mix(uCl,vec3(.55,.35,1.2),uSt*.6)*h0*(uSt>.5?.50+uCh*1.1:.46*(.25+.75*uLt));gl_FragColor=vec4(h1*uDm,0.);return;}if(r<1.){vec4 t2=tx(o*.90),t3=tx(o*.76);t2+=t3*(1.-t2.a);t+=t2*(1.-t.a);}float a=max(t.a,in1);vec3 c=t.rgb/max(t.a,.02);' +
  ' vec3 N=r<1.?vec3(v,sqrt(1.-r*r)):normalize(vec3(v*.75,.75));' +
  /* the painted light and dark become real relief */
  ' vec3 lw=vec3(.3,.55,.15);float e=.018,l0=dot(t.rgb,lw),lx=dot(tx(o+vec2(e,0.)).rgb,lw),ly=dot(tx(o+vec2(0.,e)).rgb,lw);vec3 Nb=normalize(N+vec3(l0-lx,l0-ly,0.)*.95);' +
  ' float key=dot(Nb,normalize(vec3(-.50,.62,.60))),co=dot(Nb,uCo);float lit=smoothstep(-.35,.85,key*.80+co*.38);' +
  ' vec3 sh=mix(vec3(.25,.17,.50),vec3(1.10,1.06,1.10),lit);float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));float em=smoothstep(.72,1.,mx)*smoothstep(.25,.7,mx-mn);sh=mix(sh,vec3(1.08),em*.62);' +
  ' sh*=mix(1.,mix(.50,1.,smoothstep(0.,.62,N.z)),in1);c*=sh;' +
  /* clouds under the planet throw violet light up; the storm core draws a hard bright edge */
  ' float fr=pow(1.-clamp(N.z,0.,1.),2.4)*in1;vec3 rim=mix(vec3(.55,.45,1.25),vec3(.55,1.05,1.35),smoothstep(6.,1.,uFg*8.));c+=rim*fr*max(0.,dot(N,uCo)*.75+.25)*1.25+uCl*fr*.55;' +
  ' c+=vec3(.30,.13,.70)*smoothstep(-.15,-1.,v.y)*in1*.34;' +
  ' float sp=pow(max(0.,dot(Nb,normalize(vec3(-.36,.50,1.35)))),46.);c+=vec3(.9,.95,1.)*sp*.26*in1;' +
  /* moving air: clouds on a slightly bigger ball that really goes round */
  ' float R2=uSt>.5?1.115:1.045,rr=r/R2;float ca=0.;vec3 cc=vec3(0.);if(rr<1.){vec3 M=vec3(v/R2,sqrt(1.-rr*rr));vec3 w=vec3(M.x,M.y*uV.y+M.z*uV.x,-M.y*uV.x+M.z*uV.y);' +
  '  float lon=atan(w.x,w.z)*.1591549,la=w.y;float sw=uSt>.5?.55:.18;vec2 cu=vec2(lon*2.+uT*(uSt>.5?.030:.013)+uHs*.31+la*sw,la*.42+uHs);' +
  '  float f=n(cu*vec2(.0625*2.,.10)*vec2(4.,3.)+.1)*.55+n(cu*vec2(.0625*2.,.10)*vec2(8.,8.)+vec2(uT*.004,.3))*.30+n(cu*vec2(.125,.1)*vec2(16.,17.)+.6)*.15;' +
  '  float th=uSt>.5?mix(.30,.63,smoothstep(-1.,.25,v.y+.18*sin(lon*12.566+uT*.2))):.61;ca=smoothstep(th,th+(uSt>.5?.20:.17),f)*smoothstep(1.,.80,rr)*(uSt>.5?.86:.50);' +
  '  float cl=smoothstep(-.4,.9,dot(M,normalize(vec3(-.5,.62,.6)))*.8+dot(M,uCo)*.4);cc=mix(vec3(.17,.07,.50),uSt>.5?vec3(.70,.66,1.22):mix(vec3(.92,.94,1.1),uCl,.35),cl)+vec3(.2,.5,.7)*pow(1.-M.z,2.)*.6;' +
  '  if(uSt<.5)c*=1.-.35*smoothstep(th-.02,th+.16,n((cu+vec2(.02,.03))*vec2(.5,.3)+.1)*.55+.2)*in1;}' +
  ' c=mix(c,cc,ca*in1);float ao=a;a=max(a,ca*.9);if(ao<.99&&ca>0.)c=mix(cc,c,clamp(ao/max(a,.01),0.,1.));' +
  ' c+=uCh*uSt*vec3(.60,.85,1.2)*(.20+.62*exp(-r*r*2.2));c=mix(c,c*vec3(1.15,1.05,.8)+vec3(.12,.08,0.)*fr*4.,uHe);' +
  /* asleep until the blast reaches it; far away = more storm between you and it */
  ' c=mix(vec3(.055,.030,.17)+c*.10+uCl*fr*.10,c,uLt);float gr=dot(c,vec3(.3,.55,.15));c=mix(c,mix(vec3(gr)*vec3(.62,.50,1.25),vec3(.13,.06,.38),.45),min(uFg*1.25,.62));' +
  ' float hl=exp(-max(r-1.,0.)*(uSt>.5?2.6:4.2))*smoothstep(uSt>.5?2.3:1.75,1.,r)*(r>1.?1.:0.);vec3 ha=mix(uCl,vec3(.55,.35,1.2),uSt*.6)*hl*(uSt>.5?.50+uCh*1.1:.46*(.25+.75*uLt));' +
  ' gl_FragColor=vec4((c*a+ha*(1.-a))*uDm,a*uDm+(1.-uDm)*0.);}';

/* 4b (25-12, Jeffrey: the worlds must look like worlds): a real globe. A map of the whole planet (land, sea, mountains, towns; g_<id>.webp) and
   a map with its height, its own light and its water (d_<id>.webp) are wrapped round the ball, so it really turns, with day and night, clouds that
   throw a shadow and the glowing places where the crystals fell. On top stands the landmark of that world (m_<id>.webp). */
var SKIN = 'const vec3 L=vec3(-.5014,.6217,.6017);' +
  /* the seam of the map lies somewhere on the ball; this keeps it invisible */
  '\n#ifdef DRV\nfloat wrap(float u){float a=fract(u),b=fract(u+.5)-.5;return fwidth(a)<=fwidth(b)+.0005?a:b;}\n#else\nfloat wrap(float u){return u;}\n#endif\n' +
  /* the ground: sunlight, its own light (lava, crystal), towns at night, the shine of water, and violet light where the crystals fell. nr = how close you are */
  'vec3 ground(vec4 k,vec4 d,vec3 nb,float nr){float lit=smoothstep(-.32,.62,dot(nb,L)*.82+dot(nb,uCo)*.36);lit=mix(lit,1.,nr*.92);vec3 a=k.rgb,c=a*mix(vec3(.27,.21,.58),vec3(1.34,1.28,1.25)-.27*nr,lit);c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,1.10-.10*nr);' +
  ' c+=a*d.g*(.32+1.15*(1.-lit))*(.92+.08*sin(uT*1.9+uHs*40.))*(1.-.5*nr);c+=vec3(1.5,1.02,.46)*(1.-d.a)*2.*(1.-lit)*(1.-nr)*(1.-nr);' +
  ' c+=vec3(.95,.97,1.)*pow(max(0.,dot(nb,vec3(-.2427,.3371,.9102))),54.)*(.05+.80*d.b)*(1.-nr);' +
  ' return c+vec3(.74,.36,1.25)*clamp((1.-k.a)*2.,0.,1.)*(1.-uHe)*(1.-.92*nr)*(1.05+.35*sin(uT*2.1+uHs*30.));}' +
  /* clouds on the ball: the big weather from one map, the crisp edges from a small piece that repeats */
  'float cloud(vec2 q){vec2 w=vec2(wrap(q.x),q.y);return texture2D(uK,w).r+(texture2D(uP,w*vec2(14.,7.)).r*.6+texture2D(uP,w*vec2(37.,19.)+.3).r*.4-.45)*.34;}' +
  'vec3 sky(vec3 c,vec2 cu,vec3 N,float vz,float on){float sh=cloud(cu+vec2(.0055,-.0085)),c0=cloud(cu),th=1.-uAi.a;c*=1.-.36*on*smoothstep(th,th+.30,sh);' +
  ' float ca=smoothstep(th,th+.24,c0)*.95*smoothstep(0.,.22,vz+.06)*on,c2=smoothstep(-.35,.80,dot(N,L)*.85+dot(N,uCo)*.35+(c0-sh)*1.5);return mix(c,mix(uAi.rgb*vec3(.30,.26,.66),uAi.rgb*1.14,c2),ca);}' +
  /* air: thin in the middle, bright on the edge that looks at the light */
  'vec3 airy(vec3 c,vec3 N,float vz){vec3 rim=mix(uCl,vec3(.50,.80,1.35),.38);float day=smoothstep(-.45,.8,dot(N,L)),fr=pow(1.-clamp(vz,0.,1.),2.7);c=mix(c,rim*(.30+.85*day),.05+.62*fr);return c+rim*fr*day*.42+vec3(.55,1.,1.35)*fr*max(0.,dot(N,uCo))*.38+uHe*(c*vec3(.13,.05,-.14)+vec3(.12,.08,0.)*fr*2.);}';
var FS_G = 'varying vec2 v;uniform sampler2D uI,uA,uD,uK,uP;uniform float uFd;uniform vec3 uBd,uCl,uCo;uniform vec4 uAi;uniform vec2 uRo,uV;uniform float uTn,uLt,uDm,uCh,uFg,uHe,uPx,uT,uHs;' +
  'vec4 tx(vec2 o){vec2 q=uBd.xy+vec2(o.x,-o.y)*uBd.z,e=smoothstep(vec2(0.),vec2(.012),q)*smoothstep(vec2(1.),vec2(.988),q);return texture2D(uI,q)*e.x*e.y;}' +
  SKIN +
  'void main(){float r=length(v),in1=1.-smoothstep(1.-uPx,1.+uPx,r);vec2 o=v+vec2(-sin(uRo.x),-sin(uRo.y))*.10*max(0.,1.-r*r);vec4 t=tx(o)*uFd;' +
  ' float hl=exp(-max(r-1.,0.)*4.6)*smoothstep(1.75,1.,r)*uFd;vec3 ha=mix(uCl,vec3(.45,.75,1.3),.25)*hl*.56*(.25+.75*uLt);' +
  ' if(in1<=0.&&t.a<.004){gl_FragColor=vec4(ha*uDm,0.);return;}' +
  ' vec3 c=vec3(0.);float fr=0.;' +
  ' if(in1>0.){vec2 vv=r<1.?v:v/r*.9999;vec3 N=vec3(vv,sqrt(max(0.,1.-dot(vv,vv))));vec3 w=vec3(N.x,N.y*uV.y+N.z*uV.x,-N.y*uV.x+N.z*uV.y);' +
  '  float ln=atan(w.x,w.z)*.15915494,la=.5-asin(clamp(w.y,-1.,1.))*.31830989,u=ln-uTn;vec2 m=vec2(wrap(u),la);vec4 k=texture2D(uA,m),d=texture2D(uD,m);' +
  '  const vec2 e=vec2(.0021,.0042);float hx=texture2D(uD,m+vec2(e.x,0.)).r-texture2D(uD,m-vec2(e.x,0.)).r,hy=texture2D(uD,m-vec2(0.,e.y)).r-texture2D(uD,m+vec2(0.,e.y)).r;' +
  '  float cl=sqrt(max(1.-w.y*w.y,.02));vec3 E=vec3(w.z,0.,-w.x)/cl,Q=cross(w,E),n=normalize(w-(E*hx+Q*hy)*.9*smoothstep(.0,.30,N.z));vec3 nb=vec3(n.x,n.y*uV.y-n.z*uV.x,n.y*uV.x+n.z*uV.y);' +
  '  c=airy(sky(ground(k,d,nb,0.),vec2(u+uT*.0016+uHs,la),N,N.z,1.),N,N.z);fr=pow(1.-clamp(N.z,0.,1.),2.7);' +
  '  float s2=tx(o+vec2(-.045,.075)).a*uFd;c*=mix(vec3(1.),vec3(.50,.56,.86),s2*(1.-t.a));}' +
  /* the landmark */
  ' vec3 lm=t.rgb/max(t.a,.02);float mx=max(lm.r,max(lm.g,lm.b)),mn=min(lm.r,min(lm.g,lm.b)),em=smoothstep(.72,1.,mx)*smoothstep(.25,.7,mx-mn);vec3 so=mix(vec3(.42,.34,.66),vec3(1.12,1.08,1.08),smoothstep(-1.0,.55,dot(normalize(vec3(v,.55)),L)));lm*=mix(so,vec3(1.1),em*.6);' +
  ' float a1=max(in1,t.a);c=mix(c,lm*mix(vec3(1.),vec3(1.13,1.05,.86),uHe),t.a);' +
  ' c=mix(vec3(.055,.030,.17)+c*.10+uCl*fr*.10,c,uLt);float gr=dot(c,vec3(.3,.55,.15));c=mix(c,mix(vec3(gr)*vec3(.62,.50,1.25),vec3(.13,.06,.38),.45),min(uFg*1.25,.62));' +
  ' gl_FragColor=vec4((c*a1+ha*(1.-a1))*uDm,a1*uDm);}';

/* 4c (25-12, Jeffrey: a clean zoom, in one natural movement): the fall. A real camera drops towards the landing place of the globe. Four maps lie inside each
   other, each about 4.5 times closer than the last, so the ground gets sharper all the way down. Heaped clouds hang above it and pass you by, you fly into one,
   and when it opens you stand in front of the village. One full-screen pass, much lighter than the storm, which rests meanwhile.
   uQ = focal length in pixels, distance to the landing place, 1 = still looks like the flat ball of the map, size of the ball in pixels (0 = it fills the screen)
   uM = turns view directions to (east, north, up) of the landing place; uG = what that turn moves the landing place; uB = (east, north, up) on the planet */
var FS_V = 'uniform sampler2D uA,uD,uK,uP,u1,u2,u3,uW;uniform vec2 uR,uO,uTl;uniform vec4 uQ,uAi,uLv,uWr,uBk;uniform mat3 uM,uB;uniform vec3 uG,uCl,uCo;uniform float uLt,uHe,uT,uHs,uPx,uNr,uDk;' + SKIN +
  'float heap(vec2 q){return texture2D(uP,q).r*.62+texture2D(uP,q*3.7+.37).r*.38;}' +
  /* flying through a cloud: six sheets that come at you, one after the other. x = how much it covers, y = light in it */
  'vec2 bank(vec2 s){float A=0.,l=0.,k=uBk.y*6.,b=fract(k),n0=floor(k);for(int i=0;i<6;i++){float j=float(i),f=(j+b)/6.,id=mod(j-n0,53.);vec2 q=s*exp2(-f*3.4)*1.25+vec2(fract(id*.618),fract(id*.381));' +
  '  float n0=texture2D(uP,q).r,n=n0*.56+texture2D(uP,q*3.7+.37).r*.32+texture2D(uP,q*11.+.7).r*.12,th=mix(.92,-.16,uBk.x),a=smoothstep(th,th+.34,n)*smoothstep(0.,.20,f)*smoothstep(1.,.78,f);float up=texture2D(uP,q+vec2(-.020,.030)*exp2(-f*2.)).r;l=mix(l,clamp(.54+(n0-up)*1.7+(n-.45)*.55-s.y*.22,0.,1.),a);A=1.-(1.-A)*(1.-a);}' +
  '  return vec2(max(A,smoothstep(.80,1.,uBk.x)),A>0.?l:.5);}' +
  'vec3 cloudy(float l){return mix(uAi.rgb*vec3(.44,.40,.84)+vec3(.02,.01,.06),uAi.rgb*1.10+vec3(.03,.03,.02),l);}' +
  'void main(){vec2 px=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y),s=(px-uR*.5)/max(uR.x,uR.y);vec2 bk=uBk.x>0.?bank(s):vec2(0.,.5);' +
  /* the village: the painting itself. What is near moves more than the sky, and the mist lifts from the front to the back */
  ' if(uBk.z>.5){float v0=(px.y-uWr.y)/uWr.w,nr=smoothstep(.36,.95,v0);vec2 cc=uWr.xy+uWr.zw*.5,uv=.5+(px-cc)/(uWr.zw*(1.-uBk.w*mix(.030,.082,nr)));vec3 c=texture2D(uW,uv).rgb;float hz=smoothstep(.0,1.,uBk.w)*(1.-nr*.55)*.80;c=mix(c,cloudy(.80),clamp(hz,0.,1.));c=mix(c,cloudy(bk.y),bk.x);gl_FragColor=vec4(c,1.);return;}' +
  ' if(bk.x>.996){gl_FragColor=vec4(cloudy(bk.y),1.);return;}' +
  ' float r=uQ.w>0.?length(px-uO)/uQ.w:0.,in1=uQ.w>0.?1.-smoothstep(1.-uPx,1.+uPx,r):1.;vec3 ha=uQ.w>0.?mix(uCl,vec3(.45,.75,1.3),.25)*exp(-max(r-1.,0.)*4.6)*smoothstep(1.75,1.,r)*.56*(.25+.75*uLt):vec3(0.);' +
  ' if(in1<=0.){gl_FragColor=vec4(ha,0.)*uLv.w;return;}' +
  /* the ray of this pixel, measured from the landing place, so nothing trembles close to the ground */
  ' vec2 q=(px-uO)/uQ.x;vec3 bz=vec3(0.,-uTl.x,uTl.y),d=normalize(vec3(q.x,-q.y*uTl.y,-q.y*uTl.x)-bz),c0=bz*uQ.y;float b=dot(d,c0)+d.z,cc=dot(c0,c0)+2.*c0.z,sq=sqrt(max(b*b-cc,0.)),t=cc/(sq-b);vec3 p=c0+d*t,N=p+vec3(0.,0.,1.);' +
  ' if(uQ.z>0.){vec2 vv=(px-uO)/uQ.w;vv.y=-vv.y;float vl=length(vv);if(vl>.9999)vv*=.9999/vl;N=normalize(mix(N,vec3(vv,sqrt(1.-dot(vv,vv))),uQ.z));p=N-vec3(0.,0.,1.);}' +
  ' float vz=mix(dot(N,-d),N.z,uQ.z);vec3 g=uM*p+uG,w=normalize(uB*(g+vec3(0.,0.,1.)));float u=atan(w.x,w.z)*.15915494,la=.5-asin(clamp(w.y,-1.,1.))*.31830989;vec2 m=vec2(wrap(u),la);vec4 k=texture2D(uA,m),dd=texture2D(uD,m);' +
  /* the closer maps, with soft edges */
  ' float ft=step(-.9,g.z);vec2 a1=g.xy/.29552,a2=g.xy/.065952,a3=g.xy/.0144995;vec2 fl=vec2(.5,-.5);vec4 k1=texture2D(u1,a1*fl+.5),k2=texture2D(u2,a2*fl+.5),k3=vec4(texture2D(u3,a3*fl+.5).rgb,1.);k=mix(k,k1,ft*uLv.x*(1.-smoothstep(.70,.95,length(a1))));k=mix(k,k2,ft*uLv.y*(1.-smoothstep(.72,.96,length(a2))));k=mix(k,k3,ft*uLv.z*(1.-smoothstep(.58,.74,length(a3))));' +
  /* relief of the globe, fading out when the closer maps bring their own shadows */
  ' const vec2 e=vec2(.0021,.0042);float hx=texture2D(uD,m+vec2(e.x,0.)).r-texture2D(uD,m-vec2(e.x,0.)).r,hy=texture2D(uD,m-vec2(0.,e.y)).r-texture2D(uD,m+vec2(0.,e.y)).r,cl=sqrt(max(1.-w.y*w.y,.02));vec3 E=vec3(w.z,0.,-w.x)/cl,Q=cross(w,E),nb=normalize(N-(((E*hx+Q*hy)*uB)*uM)*.9*(1.-uNr)*smoothstep(.0,.30,vz));' +
  ' vec3 c=ground(k,dd,nb,uNr);c=mix(c,dot(c,vec3(.42))*vec3(1.5,1.12,.52),uHe*smoothstep(.0056,.0014,length(g.xy-vec2(.0062,.0052))));' +
  ' float far=smoothstep(.20,.75,uQ.y);if(far>0.)c=sky(c,vec2(u+uT*.0016+uHs,la),N,vz,far);' +
  /* heaped clouds: thin sheets close above each other, open above the village. Every pixel starts at its own height, so no sheets can be seen. Their shadow lies on the ground */
  ' if(uDk>0.){float cv=uAi.a*.42+.30,jt=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec2 of=vec2(uHs*3.1+uT*.0012,uHs*1.7),gy=g.xy+vec2(-.006,.007);float bg=(texture2D(uP,g.xy*2.3+of.yx).r-.45)*.42,gs=heap(gy*9.+of)+bg;c*=1.-.40*uDk*smoothstep(.27,.10,length(g.xy))*smoothstep(1.-cv,1.30-cv,gs+.08)*smoothstep(.005,.016,length(gy));' +
  '  float A=0.;vec3 o=vec3(0.);for(int i=0;i<6;i++){if(A>.97)break;float up=1.-(float(i)+jt)/6.,z=.0155+up*.0085,ci=cc-2.*z-z*z;if(ci<=0.)continue;float ti=ci/(sqrt(max(b*b-ci,0.))-b);vec2 y=(uM*(c0+d*ti)+uG).xy,yy=y*9.+of;float ly=length(y),n0=texture2D(uP,yy).r,n=n0*.60+texture2D(uP,yy*3.7+.37).r*.30+texture2D(uP,yy*11.+.7).r*.10+bg,th=1.-cv+up*up*.30+(1.-smoothstep(.0060,.0175,ly))*.62,a=smoothstep(th,th+.24,n)*.50*uDk*(1.-smoothstep(.10,.27,ly))*smoothstep(.0,.0045,ti);' +
  '   if(a>.003){float n2=texture2D(uP,yy+vec2(-.022,.028)).r;o+=(1.-A)*a*cloudy(clamp(.34+up*.46+(n0-n2)*1.5,0.,1.));A+=(1.-A)*a;}}c=c*(1.-A)+o;}' +
  ' c=airy(c,N,vz);c=mix(vec3(.055,.030,.17)+c*.10,c,uLt);' +
  /* mist far away, and the cloud you fly into */
  ' c=mix(c,cloudy(.72),uNr*.55*(1.-exp(-max(t/uQ.y-1.05,0.)*.45)));c=mix(c,cloudy(bk.y),bk.x);' +
  ' gl_FragColor=vec4(c*in1+ha*(1.-in1),in1)*uLv.w;}';

/* 5: all the small moving things (snow, sparks, bats, dust, lightning, names): one batch for the graphics card.
   PEN speaks the same language as a normal 2D canvas, so the drawing code in worlds.js did not have to change. */
var VS_S = 'attribute vec2 p;attribute vec2 aU;attribute vec4 aC;attribute vec4 aP;attribute vec2 aE;uniform vec2 uR,uOf;varying vec2 u;varying vec4 c,q;varying vec2 e;void main(){u=aU;c=aC;q=aP;e=aE;vec2 s=(p+uOf)/uR*2.-1.;gl_Position=vec4(s.x,-s.y,0.,1.);}';
var FS_S = 'precision highp float;varying vec2 u;varying vec4 c,q;varying vec2 e;uniform sampler2D uI;void main(){float a=1.,ad=step(9.,q.x),ty=q.x-10.*ad;' +
  ' if(ty<.5)a=1.;else if(ty<1.5){float d=length(u);a=clamp((1.-d)/q.y+.5,0.,1.);}else if(ty<2.5){float d=length(u);a=d<.35?mix(1.,.42,d/.35):max(0.,.42*(1.-d)/.65);}' +
  ' else if(ty<3.5){float d=max(length(u),.001),g=length(u*q.zw)/d;a=clamp(q.y*.5+.5-abs(d-1.)/g,0.,1.);if(e.y-e.x<6.28){float t=mod(atan(u.y,u.x)-e.x,6.2831853);a*=step(t,e.y-e.x);}}' +
  ' else if(ty<4.5){gl_FragColor=texture2D(uI,u)*vec4(c.rgb*c.a,c.a);return;}else a=clamp((1.-abs(u.y))/q.y+.5,0.,1.);' +
  ' a*=c.a;gl_FragColor=vec4(c.rgb*a,a*(1.-ad));}';
var NF = 14;
function Pen() {
  var buf = new Float32Array(NF * 6 * 700), n = 0, cols = {}, stack = [], path = [], self, slots = new Map(), pend = [], AS = 2048, sx = 2, sy = 2, sh = 0, reset = false;
  function col(v) { if (typeof v !== 'string') return [1, 1, 1, 1]; var k = cols[v]; if (k) return k; var m, h; if (v[0] === '#') { h = v.slice(1); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; k = [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255, 1]; } else { m = v.match(/[\d.]+/g) || [255, 255, 255, 1]; k = [m[0] / 255, m[1] / 255, m[2] / 255, m[3] == null ? 1 : +m[3]]; } return cols[v] = k; }
  function room(k) { if ((n + k) * NF <= buf.length) return; var b = new Float32Array(buf.length * 2); b.set(buf); buf = b; }
  function v(px, py, u0, u1, c, a, t, q1, q2, q3, e0, e1) { var c0 = Math.cos(self.r), s0 = Math.sin(self.r), i = n * NF; buf[i] = self.tx + px * c0 - py * s0; buf[i + 1] = self.ty + px * s0 + py * c0; buf[i + 2] = u0; buf[i + 3] = u1; buf[i + 4] = c[0]; buf[i + 5] = c[1]; buf[i + 6] = c[2]; buf[i + 7] = c[3] * a; buf[i + 8] = t + (self.globalCompositeOperation === 'lighter' ? 10 : 0); buf[i + 9] = q1 || 0; buf[i + 10] = q2 || 0; buf[i + 11] = q3 || 0; buf[i + 12] = e0 || 0; buf[i + 13] = e1 || 0; n++; }
  /* a rectangle around (cx, cy), half sizes hx hy, turned by rot */
  function quad(cx, cy, hx, hy, rot, uu, c, t, q1, q2, q3, e0, e1) { room(6); var co = Math.cos(rot), si = Math.sin(rot), a = self.globalAlpha; [[-1, -1], [1, -1], [-1, 1], [-1, 1], [1, -1], [1, 1]].forEach(function (k) { var x = k[0] * hx, y = k[1] * hy; v(cx + x * co - y * si, cy + x * si + y * co, uu ? (k[0] < 0 ? uu[0] : uu[2]) : k[0] * uu0, uu ? (k[1] < 0 ? uu[1] : uu[3]) : k[1] * uu1, c, a, t, q1, q2, q3, e0, e1); }); }
  var uu0 = 1, uu1 = 1;
  function slot(im) { var z = slots.get(im); if (z) return z; var w = im.width, h = im.height; if (sx + w + 2 > AS) { sx = 2; sy += sh + 2; sh = 0; } if (sy + h + 2 > AS) { slots.clear(); sx = sy = 2; sh = 0; reset = true; if (w + 4 > AS || h + 4 > AS) return null; } z = [sx / AS, sy / AS, (sx + w) / AS, (sy + h) / AS]; pend.push([im, sx, sy]); sx += w + 2; sh = Math.max(sh, h); slots.set(im, z); return z; }
  self = {
    globalAlpha: 1, globalCompositeOperation: 'source-over', fillStyle: '#fff', strokeStyle: '#fff', lineWidth: 1, tx: 0, ty: 0, r: 0,
    begin: function () { n = 0; stack = []; self.tx = self.ty = self.r = 0; self.globalAlpha = 1; self.globalCompositeOperation = 'source-over'; }, mark: function () { return n; }, data: function () { return buf; }, pending: function () { var q = pend; pend = []; return q; }, size: AS,
    save: function () { stack.push([self.globalAlpha, self.globalCompositeOperation, self.fillStyle, self.strokeStyle, self.lineWidth, self.tx, self.ty, self.r]); },
    restore: function () { var q = stack.pop(); if (!q) return; self.globalAlpha = q[0]; self.globalCompositeOperation = q[1]; self.fillStyle = q[2]; self.strokeStyle = q[3]; self.lineWidth = q[4]; self.tx = q[5]; self.ty = q[6]; self.r = q[7]; },
    translate: function (x, y) { var c = Math.cos(self.r), s = Math.sin(self.r); self.tx += x * c - y * s; self.ty += x * s + y * c; }, rotate: function (a) { self.r += a; }, rect: function () {}, clip: function () {},
    beginPath: function () { path = []; },
    moveTo: function (x, y) { path.push({ k: 'p', p: [[x, y]] }); },
    lineTo: function (x, y) { var q = path[path.length - 1]; if (q && q.k === 'p') q.p.push([x, y]); else path.push({ k: 'p', p: [[x, y]] }); },
    quadraticCurveTo: function (a, b, x, y) { var q = path[path.length - 1], o = q.p[q.p.length - 1]; for (var i = 1; i <= 4; i++) { var t = i / 4, u = 1 - t; q.p.push([u * u * o[0] + 2 * u * t * a + t * t * x, u * u * o[1] + 2 * u * t * b + t * t * y]); } },
    closePath: function () { var q = path[path.length - 1]; if (q && q.k === 'p') q.c = true; },
    arc: function (x, y, r, a, b) { path.push({ k: 'e', x: x, y: y, a: r, b: r, r: 0, s: a, e: b }); }, ellipse: function (x, y, a, b, r, s, e) { path.push({ k: 'e', x: x, y: y, a: a, b: b, r: r, s: s, e: e }); },
    fill: function () { var g = self.fillStyle, c = col(g); path.forEach(function (q) { if (q.k === 'e') { var m = Math.max(0.5, Math.min(q.a, q.b)), k = 1 + 1 / m; uu0 = uu1 = k; quad(q.x, q.y, q.a * k, q.b * k, q.r, null, c, 1, 1 / m); uu0 = uu1 = 1; return; }
      var p = q.p, i; room(p.length * 3); function pt(z) { var cc = c; if (g && typeof g !== 'string') cc = g.at(z[0], z[1]); v(z[0], z[1], 0, 0, cc, self.globalAlpha, 0); } for (i = 1; i < p.length - 1; i++) { pt(p[0]); pt(p[i]); pt(p[i + 1]); } }); },
    stroke: function () { var c = col(self.strokeStyle), lw = self.lineWidth; path.forEach(function (q) { if (q.k === 'e') { var hx = q.a + lw / 2 + 1, hy = q.b + lw / 2 + 1; uu0 = hx / q.a; uu1 = hy / q.b; quad(q.x, q.y, hx, hy, q.r, null, c, 3, lw, 1 / q.a, 1 / q.b, q.s, q.e); uu0 = uu1 = 1; return; }
      var p = q.p.slice(); if (q.c) p.push(p[0]); for (var i = 0; i < p.length - 1; i++) { var dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1], l = Math.hypot(dx, dy); if (l < 0.01) continue; var w = Math.max(0.6, lw / 2), k = 1 + 0.5 / w; uu1 = k; quad((p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2, l / 2 + Math.min(w * 0.5, 0.6), w * k, Math.atan2(dy, dx), null, c, 5, 1 / w); uu1 = 1; } }); },
    fillRect: function (x, y, w, h) { quad(x + w / 2, y + h / 2, w / 2, h / 2, 0, null, col(self.fillStyle), 0); },
    drawImage: function (im, x, y, w, h) { if (im._glow) { quad(x + w / 2, y + h / 2, w / 2, h / 2, 0, null, col(im._glow), 2); return; } var z = slot(im); if (z) quad(x + w / 2, y + h / 2, w / 2, h / 2, 0, z, [1, 1, 1, 1], 4); },
    createLinearGradient: function (x0, y0, x1, y1) { var st = []; return { addColorStop: function (k, c) { st.push([k, col(c)]); }, at: function (x, y) { var d = x1 - x0, k = d ? Math.max(0, Math.min(1, (x - x0) / d)) : 0, a = st[0][1], b = st[st.length - 1][1]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, a[3] + (b[3] - a[3]) * k]; } }; }
  };
  return self;
}
window.COTS_STORM_GL = function (cv) {
  var gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('no webgl');
  var hp = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT); if (!hp || !hp.precision) throw new Error('no highp');
  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(o)); return o; }
  function mk(vs, fs) { var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
    var u = {}, k = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS), i; for (i = 0; i < k; i++) { var a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name); } return { p: p, u: u }; }
  var PH = mk(VS, FS_H), PL = mk(VS, FS_L), PA = null, PM = null, PF = null, P3 = null, PR = null, XB = gl.getExtension('WEBGL_draw_buffers'), PB = mk(VS, FS_B), PP = mk(VS_P, FS_P), PS = (function () { var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS_S)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS_S)); ['p', 'aU', 'aC', 'aP', 'aE'].forEach(function (k, i) { gl.bindAttribLocation(p, i, k); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p)); return { p: p, uR: gl.getUniformLocation(p, 'uR'), uOf: gl.getUniformLocation(p, 'uOf'), uI: gl.getUniformLocation(p, 'uI') }; })(), PEN = Pen(), SB = gl.createBuffer(), AT = null;
  /* the globes; a card that cannot do them keeps the painted balls */
  var PG = null, DRV = gl.getExtension('OES_standard_derivatives'), CLD = null; try { PG = mk(VS_P, (DRV ? '#extension GL_OES_standard_derivatives : enable\n#define DRV\n' : '') + 'precision highp float;' + FS_G); } catch (e) { PG = null; if (window.console) console.warn('Storm Map: no globes', e.message); }
  /* the fall is made when the first world is looked at, so opening the map does not wait for it. No fall on this card = the old, simple zoom */
  var PV = null, PVx = false, PUF = null, SPT = {};
  function fallOK() { if (!PG || PVx) return false; if (!PV) try { if (gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS) < 8) throw new Error('units'); PV = mk(VS, (DRV ? '#extension GL_OES_standard_derivatives : enable\n#define DRV\n' : '') + 'precision highp float;' + FS_V); } catch (e) { PVx = true; if (window.console) console.warn('Storm Map: no fall', e.message); return false; } return true; }
  function grey() { if (!PUF) { PUF = tex(1, 1, new Uint8Array([115, 115, 115, 255]), gl.RGBA, gl.REPEAT); PUF._no = 1; } return PUF; }
  function drop(k) { if (SPT[k]) { gl.deleteTexture(SPT[k]); delete SPT[k]; } }
  function V(v, fw, fh, dp) { var u = PV.u, b = SPT, t = T.hi || T[v.id]; if (!t || !t.a) return; gl.useProgram(PV.p); bind(u.uA, 0, t.a); bind(u.uD, 1, t.d); bind(u.uK, 2, CLD); bind(u.uP, 3, grey()); bind(u.u1, 4, b.z1 || t.a); bind(u.u2, 5, b.z2 || t.a); bind(u.u3, 6, b.z3 || t.a); bind(u.uW, 7, b.w || t.a);
    gl.uniform2f(u.uR, fw, fh); gl.uniform2f(u.uO, v.x * dp, v.y * dp); gl.uniform2f(u.uTl, Math.sin(v.tilt), Math.cos(v.tilt)); gl.uniform4f(u.uQ, v.f * dp, v.h, v.flat, v.r * dp); gl.uniform4fv(u.uAi, v.air); gl.uniform4f(u.uLv, b.z1 ? 1 : 0, b.z2 ? 1 : 0, b.z3 ? 1 : 0, v.al); gl.uniform4f(u.uWr, v.pic[0] * dp, v.pic[1] * dp, v.pic[2] * dp, v.pic[3] * dp); gl.uniform4f(u.uBk, v.bank, v.flow, v.village && b.w ? 1 : 0, v.away);
    gl.uniformMatrix3fv(u.uM, false, v.M); gl.uniformMatrix3fv(u.uB, false, v.B); gl.uniform3fv(u.uG, v.G); gl.uniform3fv(u.uCl, v.col); gl.uniform3fv(u.uCo, v.co); gl.uniform1f(u.uLt, v.lit); gl.uniform1f(u.uHe, v.heal ? 1 : 0); gl.uniform1f(u.uT, v.t); gl.uniform1f(u.uHs, v.hs); gl.uniform1f(u.uPx, 1.1 / Math.max(2, v.r * dp)); gl.uniform1f(u.uNr, v.near); gl.uniform1f(u.uDk, v.deck); full(); }
  /* one map: width and height are powers of two, so it can repeat round the ball */
  function map(im, w, h) { var c = im; if (im.width !== w || im.height !== h) { c = document.createElement('canvas'); c.width = w; c.height = h; var q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(im, 0, 0, w, h); }
    var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); } catch (e) { gl.deleteTexture(t); return null; }
    if (DRV) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, DRV ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (AF) gl.texParameterf(gl.TEXTURE_2D, AF.TEXTURE_MAX_ANISOTROPY_EXT, 4); return t; }
  var AF = gl.getExtension('EXT_texture_filter_anisotropic');
  /* one walk through the clouds fills all three pictures; older cards walk three times */
  if (XB && gl.getParameter(XB.MAX_DRAW_BUFFERS_WEBGL) >= 3) { try { P3 = mk(VS, '#extension GL_EXT_draw_buffers : require\n#define LAYER 3\n' + FS_C); PR = mk(VS, '#extension GL_EXT_draw_buffers : require\n' + FS_R); } catch (e) { P3 = null; } }
  function three() { P3 = null; PA = mk(VS, '#define LAYER 0\n' + FS_C); PM = mk(VS, '#define LAYER 1\n' + FS_C); PF = mk(VS, '#define LAYER 2\n' + FS_C); }
  if (!P3) three();
  var tri = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, tri); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3, -1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0);
  function ptr(o) { gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, o * 8); }
  function tex(w, h, data, fmt, wrap, mip) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, fmt, w, h, 0, fmt, gl.UNSIGNED_BYTE, data); if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap); return t; }
  /* heights in fine steps where the card allows it: no terraces in the light */
  var HF = gl.getExtension('OES_texture_half_float'), HFL = gl.getExtension('OES_texture_half_float_linear'); gl.getExtension('EXT_color_buffer_half_float');
  function fboH(w, h) { if (HF && HFL) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, HF.HALF_FLOAT_OES, null); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); });
      var f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE) return { t: t, f: f, w: w, h: h }; gl.deleteFramebuffer(f); gl.deleteTexture(t); } return fbo(w, h); }
  /* three pictures filled in one go */
  function trio(w, h) { var a = [fbo(w, h), fbo(w, h), fbo(w, h)], f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); a.forEach(function (q, k) { gl.framebufferTexture2D(gl.FRAMEBUFFER, XB.COLOR_ATTACHMENT0_WEBGL + k, gl.TEXTURE_2D, q.t, 0); }); XB.drawBuffersWEBGL([XB.COLOR_ATTACHMENT0_WEBGL, XB.COLOR_ATTACHMENT1_WEBGL, XB.COLOR_ATTACHMENT2_WEBGL]); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('trio'); return { a: a, f: f, w: w, h: h }; }
  function killTrio(q) { if (!q) return; q.a.forEach(kill); gl.deleteFramebuffer(q.f); }
  function fbo(w, h) { var t = tex(w, h, null, gl.RGBA, gl.CLAMP_TO_EDGE), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('fbo'); return { t: t, f: f, w: w, h: h }; }
  function kill(f) { if (f) { gl.deleteTexture(f.t); gl.deleteFramebuffer(f.f); } }
  /* smooth noise that repeats without a seam, made here so there is nothing to download */
  var N = 256, G = 32, a = new Uint8Array(N * N), g = [], i, j; function e3(t) { return t * t * t * (t * (t * 6 - 15) + 10); } for (i = 0; i < G * G; i++) g.push(Math.random());
  for (j = 0; j < N; j++) for (i = 0; i < N; i++) { var x = i / N * G, y = j / N * G, iu = x | 0, iv = y | 0, fu = e3(x - iu), fv = e3(y - iv), i1 = (iu + 1) % G, j1 = (iv + 1) % G, A = g[iv * G + iu], B = g[iv * G + i1], C = g[j1 * G + iu], E = g[j1 * G + i1]; a[j * N + i] = 255 * ((A + (B - A) * fu) + ((C + (E - C) * fu) - (A + (B - A) * fu)) * fv); }
  var noise = tex(N, N, a, gl.LUMINANCE, gl.REPEAT, true), FH = fboH(HN, HN), FL = fbo(LN, LN), FA = null, FM = null, FF = null, LO = null, HA = null, HB = null, was = null, T = {}, lost = false;
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); lost = true; });
  function bind(u, k, t) { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, k); }
  function to(f, w, h) { gl.bindFramebuffer(gl.FRAMEBUFFER, f ? f.f : null); gl.viewport(0, 0, f ? f.w : w, f ? f.h : h); }
  function full() { ptr(0); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  var P4 = new Float32Array(MAXP * 4), C4 = new Float32Array(MAXP * 4), D4 = new Float32Array(MAXP * 4), R1 = new Float32Array(MAXP), G1 = new Float32Array(MAXP), tick = 0;
  var B = {}, XT = null, Qs = [], QT = {}, Qn = null;
  /* test build only: how long does the graphics card work on each part? */
  function part(name) { if (!B.time) return; XT = XT || gl.getExtension('EXT_disjoint_timer_query'); if (!XT) return; if (Qn) { XT.endQueryEXT(XT.TIME_ELAPSED_EXT); Qn = null; } if (name) { var q = XT.createQueryEXT(); XT.beginQueryEXT(XT.TIME_ELAPSED_EXT, q); Qn = name; Qs.push([name, q]); }
    if (!name) while (Qs.length && XT.getQueryObjectEXT(Qs[0][1], XT.QUERY_RESULT_AVAILABLE_EXT)) { var z = Qs.shift(), v = XT.getQueryObjectEXT(z[1], XT.QUERY_RESULT_EXT) / 1e6, o = QT[z[0]] = QT[z[0]] || [0, 0]; o[0] += v; o[1]++; XT.deleteQueryEXT(z[1]); } }
  function sprites(a, b, W, H, ox, oy) { if (!(b > a)) return; gl.useProgram(PS.p); gl.bindBuffer(gl.ARRAY_BUFFER, SB); [2, 2, 4, 4, 2].reduce(function (o, k, i) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, k, gl.FLOAT, false, NF * 4, o * 4); return o + k; }, 0); bind(PS.uI, 0, AT); gl.uniform2f(PS.uR, W, H); gl.uniform2f(PS.uOf, ox, oy); gl.drawArrays(gl.TRIANGLES, a, b - a); for (var i = 1; i < 5; i++) gl.disableVertexAttribArray(i); gl.bindBuffer(gl.ARRAY_BUFFER, tri); }
  function loadSprites() { if (!AT) { AT = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, AT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, PEN.size, PEN.size, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); }); }
    var q = PEN.pending(); if (q.length) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, AT); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); q.forEach(function (z) { try { gl.texSubImage2D(gl.TEXTURE_2D, 0, z[1], z[2], gl.RGBA, gl.UNSIGNED_BYTE, z[0]); } catch (e) {} }); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); }
    if (PEN.mark()) { gl.bindBuffer(gl.ARRAY_BUFFER, SB); gl.bufferData(gl.ARRAY_BUFFER, PEN.data().subarray(0, PEN.mark() * NF), gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, tri); } }
  return {
    pen: PEN, bench: B, times: function () { var o = {}; for (var k in QT) o[k] = +(QT[k][0] / QT[k][1]).toFixed(2); QT = {}; return o; }, one: function () { return !!P3; }, info: function () { var e = gl.getExtension('WEBGL_debug_renderer_info'); return (e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : '?') + ' ' + cv.width + 'x' + cv.height + ' clouds ' + (FA ? FA.w + 'x' + FA.h : '') + (P3 ? ' one walk' : ' three walks'); },
    get lost() { return lost; },
    has: function (k) { return !!T[k]; },
    get globes() { return !!PG; },
    /* the landing place: k = z1, z2, z3 (closer and closer), w (the painting of the village), puff (the cloud). One picture per call, so nothing stutters */
    fallOK: fallOK, spot: function (k, im, px) { if (k === 'puff') { if (PUF && !PUF._no) return true; if (PUF) gl.deleteTexture(PUF); PUF = map(im, 512, 512); if (!PUF) { grey(); return false; } gl.bindTexture(gl.TEXTURE_2D, PUF); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT); return true; }
      drop(k); var h = k === 'w' ? px * 2 > gl.getParameter(gl.MAX_TEXTURE_SIZE) ? px : px * 2 : px, t = map(im, px, k === 'w' ? h : px); if (!t) return false; gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); SPT[k] = t; return true; },
    unspot: function () { Object.keys(SPT).forEach(drop); }, get spots() { return Object.keys(SPT); }, get puffed() { return !!PUF && !PUF._no; },
    /* a globe: landmark, map of the planet, map with height / light / water */
    globe: function (k, im, body, px, col, dat, cloud, big) { if (!PG || !this.tex(k, im, body, px)) return false; if (!CLD) CLD = map(cloud, 1024, 512); var w = big ? Math.min(2048, gl.getParameter(gl.MAX_TEXTURE_SIZE)) : 1024, a = map(col, w, w / 2), d = map(dat, big ? 1024 : 512, big ? 512 : 256); if (!a || !d || !CLD) { delete T[k]; return false; } T[k].a = a; T[k].d = d; return true; },
    /* body = [centre x, centre y, radius] of the round body, as a part of the picture */
    tex: function (k, im, body, px) { px = px || 512; var c = document.createElement('canvas'); c.width = c.height = px; var q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(im, 0, 0, px, px);
      gl.activeTexture(gl.TEXTURE0); if (T[k]) { gl.deleteTexture(T[k].t); if (T[k].a) { gl.deleteTexture(T[k].a); gl.deleteTexture(T[k].d); } } var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); } catch (e) { gl.deleteTexture(t); delete T[k]; return false; } finally { gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); }
      gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); T[k] = { t: t, b: body, px: px }; return true; },
    draw: function (o) {
      if (lost) return; var W = o.w, H = o.h, dp = o.dpr, fw = Math.round(W * dp), fh = Math.round(H * dp), cw = Math.max(8, Math.round(W * o.scale)), ch = Math.max(8, Math.round(H * o.scale)), i, u, sp = Math.sin(o.p), cp = Math.cos(o.p);
      if (cv.width !== fw || cv.height !== fh) { cv.width = fw; cv.height = fh; }
      if (o.fall && o.fall.only) { to(null, fw, fh); gl.disable(gl.BLEND); V(o.fall, fw, fh, dp); was = null; tick++; return; } /* the ground fills the screen: the storm rests */
      if (P3 && (!LO || LO.w !== cw || LO.h !== ch)) { killTrio(LO); killTrio(HA); killTrio(HB); LO = HA = HB = null; was = null; try { LO = trio(cw, ch); HA = trio(cw * 2, ch * 2); HB = trio(cw * 2, ch * 2); } catch (e) { three(); } }
      if (!P3 && (!FA || FA.w !== cw || FA.h !== ch)) { kill(FA); kill(FM); kill(FF); FA = fbo(cw, ch); FM = fbo(cw, ch); FF = fbo(cw, ch); }
      P4.fill(0); C4.fill(0); D4.fill(0); R1.fill(0); G1.fill(0); var sd = 1e9; o.planets.forEach(function (w) { if (w.storm) sd = w.depth; }); var pl = o.planets.slice(0, MAXP), q = o.scale;
      pl.forEach(function (w, k) { P4[k * 4] = w.x; P4[k * 4 + 1] = w.y; P4[k * 4 + 2] = w.z; P4[k * 4 + 3] = w.rad; var c = w.col; C4[k * 4] = c[0]; C4[k * 4 + 1] = c[1]; C4[k * 4 + 2] = c[2]; C4[k * 4 + 3] = w.storm ? 0 : w.lit * 0.85;
        if (w.depth > 0.3 && w.sr > 1 && w.dim > 0.5) { D4[k * 4] = (w.sx + o.shx) * q; D4[k * 4 + 1] = (w.sy + o.shy) * q; D4[k * 4 + 2] = w.sr * q; D4[k * 4 + 3] = w.depth; R1[k] = w.rad; } w.g = w.depth < sd ? 1 : 0; G1[k] = w.g; });
      for (i = pl.length; i < MAXP; i++) P4[i * 4 + 3] = 1;
      gl.disable(gl.BLEND);
      if (!B.noH) { part('shape');
      gl.useProgram(PH.p); u = PH.u; to(FH); bind(u.uN, 0, noise); gl.uniform1f(u.uT, o.t); gl.uniform1f(u.uS, -o.spin); gl.uniform1f(u.uW, o.shockR); gl.uniform1f(u.uA, o.shockA); gl.uniform1f(u.uQ, o.charge); gl.uniform1f(u.uX, o.high); gl.uniform4f(u.uCg, o.ex, o.ez, o.tx, o.tz); gl.uniform1f(u.uCs, o.clear); full();
      part('light'); gl.useProgram(PL.p); u = PL.u; to(FL); bind(u.uH, 1, FH.t); gl.uniform4fv(u.uP, P4); gl.uniform4fv(u.uC, C4); gl.uniform3f(u.uL0, o.f0[0], o.f0[1], o.f0[2]); gl.uniform3f(u.uL1, o.f1[0], o.f1[1], o.f1[2]); gl.uniform1f(u.uQ, o.charge); gl.uniform1f(u.uG, o.gold); gl.uniform1f(u.uA, o.shockA); gl.uniform1f(u.uW, o.shockR); full(); }
      var ph = [[0, 0], [1, 1], [1, 0], [0, 1]][tick & 3], jx = P3 ? (ph[0] - 0.5) * 0.5 : 0, jy = P3 ? (ph[1] - 0.5) * 0.5 : 0, jz = P3 ? tick * 0.61803398875 % 1 : 0;
      part('clouds'); (P3 ? [[P3, LO]] : [[PA, FA], [PM, FM], [PF, FF]]).forEach(function (z) { if (B.noC) return; gl.useProgram(z[0].p); u = z[0].u; to(z[1]); bind(u.uN, 0, noise); bind(u.uH, 1, FH.t); bind(u.uL, 2, FL.t); gl.uniform2f(u.uR, cw, ch); gl.uniform3f(u.uJ, jx, jy, jz); gl.uniform2f(u.uO, (o.cx + o.shx) * q, (o.cy + o.shy) * q); gl.uniform3f(u.uE, o.ex, o.ey, o.ez); gl.uniform2f(u.uV, sp, cp); gl.uniform1f(u.uF, o.F * q); gl.uniform1f(u.uT, o.t); gl.uniform1f(u.uS, -o.spin); gl.uniform1f(u.uZ, o.dim); gl.uniform1f(u.uB, o.near); gl.uniform1f(u.uQ, o.charge); gl.uniform4fv(u.uD, D4); gl.uniform1fv(u.uDr, R1); gl.uniform1fv(u.uGr, G1); gl.uniform3f(u.uK, o.tint[0], o.tint[1], o.tint[2]); full(); });
      part('join'); if (P3) { var q2 = q * 2, me = { o: [(o.cx + o.shx) * q2, (o.cy + o.shy) * q2], e: [o.ex, o.ey, o.ez], v: [sp, cp], f: o.F * q2, s: -o.spin, t: o.t }, w0 = was || me, dtt = Math.min(0.2, Math.max(0, me.t - w0.t)); gl.useProgram(PR.p); u = PR.u; to(HB); LO.a.forEach(function (f, k) { bind(u['u' + k], k, f.t); }); HA.a.forEach(function (f, k) { bind(u['h' + k], 3 + k, f.t); });
        gl.uniform2f(u.uRl, cw, ch); gl.uniform2f(u.uPh, ph[0], ph[1]); gl.uniform3f(u.uJ, jx, jy, 0); gl.uniform2fv(u.uO, me.o); gl.uniform2fv(u.uOp, w0.o); gl.uniform3fv(u.uE, me.e); gl.uniform3fv(u.uEp, w0.e); gl.uniform2fv(u.uV, me.v); gl.uniform2fv(u.uVp, w0.v); gl.uniform4f(u.uM, me.f, w0.f, me.s - w0.s, dtt); gl.uniform1f(u.uOk, was ? 1 : 0); full(); was = me; var sw = HA; HA = HB; HB = sw; FA = HA.a[0]; FM = HA.a[1]; FF = HA.a[2]; }
      function copy(f) { gl.useProgram(PB.p); bind(PB.u.uI, 3, f.t); gl.uniform2f(PB.u.uR, fw, fh); gl.uniform2f(PB.u.uE, 1 / f.w, 1 / f.h); gl.uniform1f(PB.u.uSh, P3 ? 0.35 : 0); full(); }
      function balls(grp) { var u, was = null; function use(P) { u = P.u; if (was === P) return; was = P; gl.useProgram(P.p); if (u.uN) bind(u.uN, 0, noise); ptr(3); gl.uniform2f(u.uR, W, H); gl.uniform1f(u.uT, o.t); }
        pl.filter(function (w) { return w.g === grp; }).sort(function (a, b) { return b.depth - a.depth; }).forEach(function (w) { var t = T[w.hi && T[w.hi] ? w.hi : w.key]; if (!t || w.dim < 0.01 || w.depth < 0.3 || w.sr < 1 || w.sx < -w.sr * 2.5 || w.sx > W + w.sr * 2.5 || w.sy < -w.sr * 2.5 || w.sy > H + w.sr * 2.5) return;
        var dx = -w.x, dy = 0.5 - w.y, dz = -w.z, l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1; dx /= l; dy /= l; dz /= l; if (w.storm) { dx = -0.3; dy = 0.7; dz = 0.4; }
        if (w.back) { sprites(w.back[0], w.back[1], W, H, o.shx, o.shy); was = null; } use(t.a ? PG : PP); if (t.a) { bind(u.uA, 4, t.a); bind(u.uD, 5, t.d); bind(u.uK, 6, CLD); bind(u.uP, 7, grey()); gl.uniform1f(u.uFd, w.mark == null ? 1 : w.mark); gl.uniform1f(u.uTn, w.turn || 0); var ai = w.air || [0.95, 0.97, 1.1, 0.5], far1 = Math.max(0.62, Math.min(1, w.sr / 130)); gl.uniform4f(u.uAi, ai[0], ai[1], ai[2], ai[3] * far1); /* far away: fewer clouds, so you recognise the world */ var ti = w.lean == null ? 0.3 : w.lean; gl.uniform2f(u.uV, Math.sin(ti), Math.cos(ti)); } else { gl.uniform2f(u.uV, sp, cp); gl.uniform1f(u.uSt, w.storm ? 1 : 0); } bind(u.uI, 3, t.t); gl.uniform4f(u.uQd, w.sx + o.shx, w.sy + o.shy, w.sr * (w.pop || 1), w.storm ? 2.3 : 1.78); gl.uniform3f(u.uBd, t.b[0], t.b[1], t.b[2]); gl.uniform2f(u.uRo, w.yaw || 0, w.pitch || 0); gl.uniform3f(u.uCl, w.col[0], w.col[1], w.col[2]); gl.uniform3f(u.uCo, dx, dy * cp - dz * sp, dy * sp + dz * cp);
        gl.uniform1f(u.uLt, w.lit); gl.uniform1f(u.uDm, w.dim); gl.uniform1f(u.uCh, o.charge); gl.uniform1f(u.uFg, w.fog); gl.uniform1f(u.uHe, w.heal ? 1 : 0); gl.uniform1f(u.uPx, 1.1 / Math.max(2, w.sr * dp)); gl.uniform1f(u.uHs, (w.seed || 0) * 0.137); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); if (w.front) { sprites(w.front[0], w.front[1], W, H, o.shx, o.shy); was = null; } }); }
      to(null, fw, fh); if (B.noP) { tick++; part(); return; } part('copy1'); loadSprites(); copy(FA); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); if (o.far) sprites(o.far[0], o.far[1], W, H, o.shx, o.shy); part('planets1'); if (!B.noB) balls(0); part('copy2'); copy(FM); part('planets2'); if (!B.noB) balls(1); part('copy3'); copy(FF); if (o.near2) { part('small'); sprites(o.near2[0], o.near2[1], W, H, o.shx, o.shy); } part(); if (o.fall) V(o.fall, fw, fh, dp); tick++;
    }
  };
};
})();
