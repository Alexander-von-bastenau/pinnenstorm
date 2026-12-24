/* Children of the Storm studio: small offline synth core (C, 48 kHz, float) */
#include <math.h>
#include <stdint.h>
#include <string.h>
#include <stdlib.h>
#define SR 48000.0f
#define TAU 6.28318530718f
static inline float frand(uint32_t *s){*s=*s*1664525u+1013904223u;return (float)(int32_t)(*s)*(1.0f/2147483648.0f);}
static inline float blep(float t,float dt){if(t<dt){t/=dt;return t+t-t*t-1.0f;}if(t>1.0f-dt){t=(t-1.0f)/dt;return t*t+t+t+1.0f;}return 0.0f;}
static inline float osc(int type,float ph,float dt,float pw){
  switch(type){
    case 0:return sinf(TAU*ph);
    case 1:{float x=ph<0.5f?4*ph-1:3-4*ph;return x;}
    case 2:return (2*ph-1)-blep(ph,dt);
    case 3:{float v=ph<pw?1.0f:-1.0f;v+=blep(ph,dt);float p2=ph-pw;if(p2<0)p2+=1;v-=blep(p2,dt);return v-(2*pw-1);}
  }return 0;}
typedef struct{float a,d,s,r;float v;int st;float ca,cd,cr;}Env;
static void env_init(Env*e,float a,float d,float s,float r){e->a=a;e->d=d;e->s=s;e->r=r;e->v=0;e->st=0;e->ca=1.0f/fmaxf(1,a*SR);e->cd=1-expf(-1/fmaxf(1,d*SR*0.25f));e->cr=1-expf(-1/fmaxf(1,r*SR*0.25f));}
static inline float env_run(Env*e,int on){
  if(!on)e->st=2;
  if(e->st==0){e->v+=e->ca;if(e->v>=1){e->v=1;e->st=1;}}
  else if(e->st==1)e->v+=(e->s-e->v)*e->cd;
  else e->v+=(0-e->v)*e->cr;
  return e->v;}
/* Simper SVF */
typedef struct{float ic1,ic2;}Svf;
static inline void svf(Svf*s,float x,float g,float k,float*lp,float*bp,float*hp){
  float a1=1.0f/(1+g*(g+k)),a2=g*a1,a3=g*a2,v3=x-s->ic2,v1=a1*s->ic1+a2*v3,v2=s->ic2+a2*s->ic1+a3*v3;
  s->ic1=2*v1-s->ic1;s->ic2=2*v2-s->ic2;*lp=v2;*bp=v1;*hp=x-k*v1-v2;}
static inline float gcoef(float fc){if(fc>21000)fc=21000;if(fc<20)fc=20;return tanf(3.14159265f*fc/SR);}
enum{F0,DUR,VEL,GFROM,GTIME,O1T,O1L,O2T,O2L,O2S,SUB,NOI,UNI,DET,SPR,PW,PWMD,PWMR,VR,VD,VDL,FT,FC,FE,FK,FQ,FA,FD_,FS,FR,AA,AD,AS,AR,DRV,LR,LD,LP_,LSH,VC,PAN,GAIN,PEA,PET,SUBT,NP};
/* one subtractive voice, added into L/R (length n) starting at sample 0 of the given pointers; returns samples written */
int voice_sub(float*L,float*R,int n,const float*p,uint32_t seed){
  int uni=(int)p[UNI];if(uni<1)uni=1;if(uni>9)uni=9;
  float ph1[9],ph2[9],dt[9],pl[9],pr[9];
  for(int u=0;u<uni;u++){ph1[u]=frand(&seed)*0.5f+0.5f;ph2[u]=frand(&seed)*0.5f+0.5f;if(uni==1){ph1[u]=0;ph2[u]=0.25f;}
    float x=uni>1?(2.0f*u/(uni-1)-1):0;/* -1..1 */
    dt[u]=powf(2,x*p[DET]/1200.0f);
    float pn=x*p[SPR]*((u&1)?1:-1);if(uni==1)pn=0;
    pl[u]=cosf((pn+1)*0.785398f);pr[u]=sinf((pn+1)*0.785398f);}
  Env ea,ef;env_init(&ea,p[AA],p[AD],p[AS],p[AR]);env_init(&ef,p[FA],p[FD_],p[FS],p[FR]);
  Svf f1L={0},f1R={0},f2L={0},f2R={0};
  int nd=(int)(p[DUR]*SR);float norm=1.0f/sqrtf((float)uni);float phs=0,lfo=p[LP_],vph=0,pwph=frand(&seed);
  float vel=p[VEL],amp=p[GAIN]*(0.25f+0.75f*vel);
  float ktr=powf(p[F0]/261.63f,p[FK]);
  float gl=cosf((p[PAN]+1)*0.785398f)*1.41421f,gr=sinf((p[PAN]+1)*0.785398f)*1.41421f;
  int i;float g=0,k=2-1.95f*p[FQ];int ft=(int)p[FT];float glc=p[GTIME]>0?1-expf(-1/(p[GTIME]*SR*0.3f)):1;float lf=logf(p[GFROM]>0?p[GFROM]:p[F0]),lt=logf(p[F0]);
  float o2=powf(2,p[O2S]/12.0f);float penv=1,pec=p[PET]>0?expf(-1/(p[PET]*SR*0.3f)):0;
  int o1t=(int)p[O1T],o2t=(int)p[O2T];
  for(i=0;i<n;i++){
    int on=i<nd;float a=env_run(&ea,on),fe=env_run(&ef,on);
    if(!on&&a<2e-4f)break;
    lf+=(lt-lf)*glc;float f=expf(lf);
    if(p[VD]>0){float t=i/SR;float vd=t<p[VDL]?0:fminf(1,(t-p[VDL])*4);vph+=p[VR]/SR;if(vph>1)vph-=1;f*=powf(2,sinf(TAU*vph)*p[VD]*vd/1200.0f);}
    if(p[PEA]!=0){f*=powf(2,p[PEA]*penv/12.0f);penv*=pec;}
    float pw=p[PW];if(p[PWMD]>0){pwph+=p[PWMR]/SR;if(pwph>1)pwph-=1;pw+=p[PWMD]*sinf(TAU*pwph);if(pw<0.06f)pw=0.06f;if(pw>0.94f)pw=0.94f;}
    float l=0,r=0;
    for(int u=0;u<uni;u++){float d=f*dt[u]/SR,v=0;
      if(p[O1L]>0){v+=p[O1L]*osc(o1t,ph1[u],d,pw);ph1[u]+=d;if(ph1[u]>=1)ph1[u]-=1;}
      if(p[O2L]>0){float d2=d*o2;v+=p[O2L]*osc(o2t,ph2[u],d2,pw);ph2[u]+=d2;if(ph2[u]>=1)ph2[u]-=1;}
      l+=v*pl[u];r+=v*pr[u];}
    l*=norm;r*=norm;
    if(p[SUB]>0){float s=osc((int)p[SUBT],phs,f*0.5f/SR,0.5f)*p[SUB];phs+=f*0.5f/SR;if(phs>=1)phs-=1;l+=s*0.7071f;r+=s*0.7071f;}
    if(p[NOI]>0){l+=frand(&seed)*p[NOI];r+=frand(&seed)*p[NOI];}
    if(p[DRV]>0){float dr=1+p[DRV]*6;l=tanhf(l*dr)/tanhf(dr)*0.9f;r=tanhf(r*dr)/tanhf(dr)*0.9f;}
    if(ft>0){
      if((i&15)==0){float oc=p[FE]*fe+p[VC]*(vel-0.7f);
        if(p[LD]>0){float w=0;int sh=(int)p[LSH];float ph=lfo-floorf(lfo);if(sh==0)w=0.5f-0.5f*cosf(TAU*ph);else if(sh==1)w=1-ph;else w=ph<0.5f?1:0;oc+=p[LD]*(w-1);lfo+=16*p[LR]/SR;}
        g=gcoef(p[FC]*ktr*powf(2,oc));}
      float lp,bp,hp;
      svf(&f1L,l,g,k,&lp,&bp,&hp);l=ft==1||ft==2?lp:ft==3?bp*k:hp;
      svf(&f1R,r,g,k,&lp,&bp,&hp);r=ft==1||ft==2?lp:ft==3?bp*k:hp;
      if(ft==1){svf(&f2L,l,g,1.6f,&lp,&bp,&hp);l=lp;svf(&f2R,r,g,1.6f,&lp,&bp,&hp);r=lp;}}
    L[i]+=l*a*amp*gl;R[i]+=r*a*amp*gr;}
  return i;}
/* 4 operator FM. q: f0,dur,vel,gain,pan,algo,fb, then per op (4x): ratio,level,detuneHz,A,D,S,R ; then vibRate, vibCents, pitchEnvSemis, pitchEnvTime */
int voice_fm(float*L,float*R,int n,const float*q){
  float f0=q[0];int nd=(int)(q[1]*SR);float vel=q[2],amp=q[3]*(0.25f+0.75f*vel),pan=q[4];int alg=(int)q[5];float fb=q[6];
  Env e[4];float rt[4],lv[4],dh[4],ph[4]={0,0,0,0};const float*o=q+7;
  for(int j=0;j<4;j++,o+=7){rt[j]=o[0];lv[j]=o[1];dh[j]=o[2];env_init(&e[j],o[3],o[4],o[5],o[6]);}
  float vr=q[35],vc=q[36],pea=q[37],pet=q[38],vph=0,penv=1,pec=pet>0?expf(-1/(pet*SR*0.3f)):0,l3=0,l3b=0;
  float gl=cosf((pan+1)*0.785398f)*1.41421f,gr=sinf((pan+1)*0.785398f)*1.41421f;int i;
  for(i=0;i<n;i++){int on=i<nd;float ev[4];float mx=0;for(int j=0;j<4;j++){ev[j]=env_run(&e[j],on);}
    mx=ev[0];if(alg==0)mx=fmaxf(ev[0],ev[2]);if(alg==3)mx=fmaxf(fmaxf(ev[0],ev[1]),fmaxf(ev[2],ev[3]));
    if(!on&&mx<2e-4f)break;
    float f=f0;if(vc>0){vph+=vr/SR;f*=powf(2,sinf(TAU*vph)*vc/1200);}if(pea!=0){f*=powf(2,pea*penv/12);penv*=pec;}
    for(int j=0;j<4;j++){ph[j]+=(f*rt[j]+dh[j])/SR;ph[j]-=floorf(ph[j]);}
    float mi=0.35f+0.65f*vel;float o4=sinf(TAU*ph[3]+fb*(l3+l3b)*0.5f)*ev[3];l3b=l3;l3=o4;float out=0;
    if(alg==0){float a=sinf(TAU*ph[0]+lv[1]*mi*ev[1]*sinf(TAU*ph[1]))*ev[0]*lv[0];float b=sinf(TAU*ph[2]+lv[3]*mi*o4)*ev[2]*lv[2];out=a+b;}
    else if(alg==1){float c=sinf(TAU*ph[2]+lv[3]*mi*o4)*ev[2];float b=sinf(TAU*ph[1]+lv[2]*mi*c)*ev[1];out=sinf(TAU*ph[0]+lv[1]*mi*b)*ev[0]*lv[0];}
    else if(alg==2){float m=lv[1]*ev[1]*sinf(TAU*ph[1])+lv[2]*ev[2]*sinf(TAU*ph[2])+lv[3]*o4;out=sinf(TAU*ph[0]+m*mi)*ev[0]*lv[0];}
    else {out=lv[0]*ev[0]*sinf(TAU*ph[0])+lv[1]*ev[1]*sinf(TAU*ph[1])+lv[2]*ev[2]*sinf(TAU*ph[2])+lv[3]*o4;}
    L[i]+=out*amp*gl;R[i]+=out*amp*gr;}
  return i;}
/* plucked string (extended Karplus-Strong). s: f0,dur,vel,gain,pan,decay(s to -60dB),bright 0..1,pick pos,stiff,release s, attack click, drive, vibrato cents */
int voice_ks(float*L,float*R,int n,const float*s,uint32_t seed){
  float f0=s[0];int nd=(int)(s[1]*SR);float vel=s[2],amp=s[3]*(0.3f+0.7f*vel);float pan=s[4];
  float br=s[6]*(0.55f+0.45f*vel);int N=(int)(SR/f0)+4;float*d=(float*)calloc(N+8,sizeof(float));
  float period=SR/f0;float lpc=0.5f*(1-br);/* loop filter y=(1-c)x+c*x1 */
  float dly=period-lpc-0.5f;int di=(int)dly;float fr=dly-di;float ap=(1-fr)/(1+fr);
  float g=powf(0.001f,period/SR/s[5]);
  /* excitation: noise burst, low-passed by velocity, comb by pick position */
  int m=(int)period;float*ex=(float*)calloc(m+4,sizeof(float));float y=0,c=0.15f+0.8f*(1-br);
  for(int i=0;i<m;i++){float x=frand(&seed);y+=(1-c)*(x-y);ex[i]=y;}
  int pp=(int)(m*s[7]);if(pp>0){for(int i=m-1;i>=pp;i--)ex[i]-=ex[i-pp];}
  float mxe=1e-6f;for(int i=0;i<m;i++)mxe=fmaxf(mxe,fabsf(ex[i]));for(int i=0;i<m;i++)ex[i]/=mxe;
  int w=0;float x1=0,apx=0,apy=0,rel=1,rc=expf(-1/(fmaxf(0.005f,s[9])*SR*0.2f)),dc=0,dcx=0;
  float gl=cosf((pan+1)*0.785398f)*1.41421f,gr=sinf((pan+1)*0.785398f)*1.41421f;int i;
  float st=s[8],sx=0,sy=0;
  for(i=0;i<n;i++){
    int rd=w-di;while(rd<0)rd+=N;float o=d[rd];
    float a=ap*o+apx-ap*apy;apx=o;apy=a;
    float lp=(1-lpc)*a+lpc*x1;x1=a;
    if(st>0){float z=-st*lp+sx+st*sy;sx=lp;sy=z;lp=z;}
    float in=(i<m?ex[i]:0)+lp*g;d[w]=in;w++;if(w>=N)w=0;
    if(i>=nd)rel*=rc;if(rel<3e-4f)break;
    float out=in;float hp=out-dcx+0.995f*dc;dcx=out;dc=hp;out=hp;
    if(i<96)out+=s[10]*frand(&seed)*(1-i/96.0f);
    if(s[11]>0)out=tanhf(out*(1+4*s[11]))/tanhf(1+4*s[11]);
    out*=rel*amp;L[i]+=out*gl;R[i]+=out*gr;}
  free(d);free(ex);return i;}
/* sampler: 6 point Hermite-ish (cubic) interpolation. src mono or interleaved stereo */
int samp_play(float*L,float*R,int n,const float*src,int sn,int ch,double rate,double start,float gain,float pan,float att,float dur,float rel,float drive){
  double pos=start;float gl=cosf((pan+1)*0.785398f)*1.41421f,gr=sinf((pan+1)*0.785398f)*1.41421f;int nd=(int)(dur*SR);float r=1,rc=expf(-1/(fmaxf(0.002f,rel)*SR*0.2f));int i;int na=(int)(att*SR);
  for(i=0;i<n;i++){int k=(int)pos;if(k<1){k=1;}if(k+2>=sn)break;float t=(float)(pos-(int)pos);float o[2];
    for(int c=0;c<ch;c++){float a=src[(k-1)*ch+c],b=src[k*ch+c],d=src[(k+1)*ch+c],e=src[(k+2)*ch+c];
      float c1=0.5f*(d-a),c2=a-2.5f*b+2*d-0.5f*e,c3=0.5f*(e-a)+1.5f*(b-d);o[c]=((c3*t+c2)*t+c1)*t+b;}
    if(ch==1)o[1]=o[0];float g=gain;if(i<na)g*=(float)i/na;if(i>=nd){r*=rc;if(r<3e-4f)break;}g*=r;
    float l=o[0]*g,q=o[1]*g;if(drive>0){l=tanhf(l*(1+drive*6));q=tanhf(q*(1+drive*6));}
    L[i]+=l*gl;R[i]+=q*gr;pos+=rate;}
  return i;}
/* ---- effects (in place unless noted) ---- */
void fx_pingpong(const float*iL,const float*iR,float*oL,float*oR,int n,float dl,float dr,float fb,float lpHz,float hpHz){
  int a=(int)(dl*SR),b=(int)(dr*SR),N=(a>b?a:b)+4;float*bl=calloc(N,4),*br=calloc(N,4);float zl=0,zr=0,hl=0,hr=0;float lc=1-expf(-TAU*lpHz/SR),hc=1-expf(-TAU*hpHz/SR);int w=0;
  for(int i=0;i<n;i++){int ra=w-a,rb=w-b;if(ra<0)ra+=N;if(rb<0)rb+=N;float x=bl[ra],y=br[rb];
    zl+=lc*(x-zl);zr+=lc*(y-zr);hl+=hc*(zl-hl);hr+=hc*(zr-hr);float fx=zl-hl,fy=zr-hr;
    bl[w]=(iL[i]+iR[i])*0.5f+fy*fb;br[w]=fx*fb+0.0f*iR[i];
    oL[i]=x;oR[i]=y;w++;if(w>=N)w=0;}
  free(bl);free(br);}
void fx_chorus(float*L,float*R,int n,float rate,float depthMs,float baseMs,float mix){
  int N=(int)((baseMs+depthMs+5)*SR/1000)+8;float*bl=calloc(N,4),*br=calloc(N,4);int w=0;
  for(int i=0;i<n;i++){bl[w]=L[i];br[w]=R[i];float o[2]={0,0};
    for(int v=0;v<3;v++){float ph=TAU*(rate*i/SR+v/3.0f);for(int c=0;c<2;c++){float d=(baseMs+depthMs*0.5f*(1+sinf(ph+c*1.57f)))*SR/1000;int di=(int)d;float f=d-di;int r0=w-di;if(r0<0)r0+=N;int r1=r0-1;if(r1<0)r1+=N;float*b=c?br:bl;o[c]+=b[r0]*(1-f)+b[r1]*f;}}
    L[i]=L[i]*(1-mix*0.5f)+o[0]*mix*0.5f;R[i]=R[i]*(1-mix*0.5f)+o[1]*mix*0.5f;w++;if(w>=N)w=0;}
  free(bl);free(br);}
void fx_phaser(float*L,float*R,int n,float rate,float lo,float hi,float fb,float mix){
  float a[2][6]={{0}},z[2]={0,0};
  for(int i=0;i<n;i++){for(int c=0;c<2;c++){float m=0.5f+0.5f*sinf(TAU*rate*i/SR+c*0.9f);float f=lo*powf(hi/lo,m);float g=tanf(3.14159f*f/SR);g=(g-1)/(g+1);
      float x=(c?R:L)[i]+z[c]*fb,y=x;for(int s=0;s<6;s++){float o=g*y+a[c][s];a[c][s]=y-g*o;y=o;}z[c]=y;(c?R:L)[i]=(c?R:L)[i]*(1-mix*0.5f)+y*mix*0.5f;}}}
/* stereo-linked compressor with lookahead; key may be NULL */
void fx_comp(float*L,float*R,int n,const float*key,float thrDb,float ratio,float attMs,float relMs,float kneeDb,float makeDb,int look){
  float ca=1-expf(-1/(attMs*0.001f*SR)),cr=1-expf(-1/(relMs*0.001f*SR)),g=0;float mk=powf(10,makeDb/20);
  float*gr=malloc(sizeof(float)*n);
  for(int i=0;i<n;i++){float x=key?fabsf(key[i]):fmaxf(fabsf(L[i]),fabsf(R[i]));float db=20*log10f(x+1e-7f),ov=db-thrDb,red;
    if(2*ov<-kneeDb)red=0;else if(2*fabsf(ov)<=kneeDb)red=(1/ratio-1)*(ov+kneeDb/2)*(ov+kneeDb/2)/(2*kneeDb);else red=(1/ratio-1)*ov;
    g+=(red-g)*(red<g?ca:cr);gr[i]=g;}
  for(int i=0;i<n;i++){int j=i+look<n?i+look:n-1;float q=powf(10,gr[j]/20)*mk;L[i]*=q;R[i]*=q;}
  free(gr);}
/* brickwall limiter with lookahead 2 ms */
void fx_limit(float*L,float*R,int n,float ceil,float relMs){
  int la=96;float*g=malloc(sizeof(float)*(n+1));
  for(int i=0;i<n;i++){float x=fmaxf(fabsf(L[i]),fabsf(R[i]));g[i]=x>ceil?ceil/x:1;}
  /* sliding minimum over lookahead */
  float*m=malloc(sizeof(float)*n);int*dq=malloc(sizeof(int)*(n+1));int h=0,t=0;
  for(int i=n-1;i>=0;i--){while(t>h&&g[dq[t-1]]>=g[i])t--;dq[t++]=i;while(dq[h]>i+la)h++;m[i]=g[dq[h]];}
  float c=expf(-1/(relMs*0.001f*SR)),y=1;for(int i=0;i<n;i++){y=m[i]<y?m[i]:m[i]+(y-m[i])*c;g[i]=y;}
  /* smooth attack with moving average over la */
  double s=0;for(int i=0;i<n;i++){s+=g[i];if(i>=la)s-=g[i-la];float q=(float)(s/(i<la?i+1:la));q=q<m[i]?q:m[i];L[i]*=q;R[i]*=q;}
  free(g);free(m);free(dq);}
void fx_svf(float*L,float*R,int n,const float*fc,float q,int type){Svf a={0},b={0};float k=2-1.95f*q,g=0;for(int i=0;i<n;i++){if((i&15)==0)g=gcoef(fc[i]);float lp,bp,hp;svf(&a,L[i],g,k,&lp,&bp,&hp);L[i]=type==0?lp:type==1?bp*k:hp;svf(&b,R[i],g,k,&lp,&bp,&hp);R[i]=type==0?lp:type==1?bp*k:hp;}}
