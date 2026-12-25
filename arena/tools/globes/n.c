/* noise for the globes. gcc -O3 -march=native -ffast-math -fopenmp -shared -fPIC n.c -o n.so -lm */
#include <math.h>
#include <stdint.h>
typedef float f;
static inline uint32_t H(int x,int y,int z,int s){uint32_t h=(uint32_t)x*374761393u+(uint32_t)y*668265263u+(uint32_t)z*2147483647u+(uint32_t)s*1274126177u;h=(h^(h>>13))*1274126177u;h^=h>>16;h*=2654435761u;return h^(h>>15);}
static inline f g(uint32_t h,f x,f y,f z){switch(h&15){case 0:return x+y;case 1:return -x+y;case 2:return x-y;case 3:return -x-y;case 4:return x+z;case 5:return -x+z;case 6:return x-z;case 7:return -x-z;case 8:return y+z;case 9:return -y+z;case 10:return y-z;case 11:return -y-z;case 12:return x+y;case 13:return -y+z;case 14:return y-x;default:return -y-z;}}
static inline f q(f t){return t*t*t*(t*(t*6-15)+10);}
#define L(a,b,t) ((a)+((b)-(a))*(t))
/* P = 0: endless; P > 0: repeats every P cells in x and y (for tiles) */
static inline int M(int a,int P){if(!P)return a;a%=P;return a<0?a+P:a;}
static f p3(double x_,double y_,double z_,int s,int P){int X=(int)floor(x_),Y=(int)floor(y_),Z=(int)floor(z_);f x=x_-X,y=y_-Y,z=z_-Z;f u=q(x),v=q(y),w=q(z);int X0=M(X,P),X1=M(X+1,P),Y0=M(Y,P),Y1=M(Y+1,P);
 f a=L(L(g(H(X0,Y0,Z,s),x,y,z),g(H(X1,Y0,Z,s),x-1,y,z),u),L(g(H(X0,Y1,Z,s),x,y-1,z),g(H(X1,Y1,Z,s),x-1,y-1,z),u),v);
 f b=L(L(g(H(X0,Y0,Z+1,s),x,y,z-1),g(H(X1,Y0,Z+1,s),x-1,y,z-1),u),L(g(H(X0,Y1,Z+1,s),x,y-1,z-1),g(H(X1,Y1,Z+1,s),x-1,y-1,z-1),u),v);return L(a,b,w);}
/* oct = the octaves that make the shape (they decide the size of the result), ex = extra finer octaves for a close-up, with their own fall-off xg: so a close-up is the same land with more detail */
void fbm(int n,const double*x,const double*y,const double*z,double fr,int oct,int ex,double lac,double gain,double xg,int seed,int kind,int P,f*o){
#pragma omp parallel for schedule(static,4096)
 for(int i=0;i<n;i++){f a=1,s=0,m=0;double F=fr;f prev=1;for(int k=0;k<oct+ex;k++){f v=p3(x[i]*F+(P?0:17.3*k),y[i]*F-(P?0:9.1*k),z[i]*F+4.7*k,seed+k,P?P<<k:0);if(kind){v=1-fabsf(v)*1.35f;if(v<0)v=0;v*=v;f w=k<oct?v*a*prev:(v-.55f)*a*prev;s+=w;if(k<oct)m+=a;prev=v<1?v:1;prev=.35f+.65f*prev;}else{s+=v*a;if(k<oct)m+=a;}a*=k<oct-1?gain:xg;F*=lac;}o[i]=kind?s/m:s/m*1.55f;}}
void wor(int n,const double*x,const double*y,const double*z,double fr,int seed,int P,f*f1,f*f2,f*id,f*dx_,f*dy_,f*dz_){
#pragma omp parallel for schedule(static,4096)
 for(int i=0;i<n;i++){double X=x[i]*fr,Y=y[i]*fr,Z=z[i]*fr;int a=(int)floor(X),b=(int)floor(Y),c=(int)floor(Z);f d1=9,d2=9,bx=0,by=0,bz=0;uint32_t I=0;for(int p=-1;p<2;p++)for(int r=-1;r<2;r++)for(int t=-1;t<2;t++){uint32_t h=H(M(a+p,P),M(b+r,P),c+t,seed);f dx=a+p+(h&1023)/1023.-X,dy=b+r+((h>>10)&1023)/1023.-Y,dz=c+t+((h>>20)&1023)/1023.-Z,d=sqrtf(dx*dx+dy*dy+dz*dz);if(d<d1){d2=d1;d1=d;I=h;bx=dx;by=dy;bz=dz;}else if(d<d2)d2=d;}f1[i]=d1;f2[i]=d2;id[i]=(I%997)/997.f;if(dx_){dx_[i]=bx;dy_[i]=by;dz_[i]=bz;}}}
