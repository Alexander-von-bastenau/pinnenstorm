#include <math.h>
#include <stdint.h>
typedef float f;
static inline uint32_t H(int x,int y,int z,int s){uint32_t h=(uint32_t)x*374761393u+(uint32_t)y*668265263u+(uint32_t)z*2147483647u+(uint32_t)s*1274126177u;h=(h^(h>>13))*1274126177u;h^=h>>16;h*=2654435761u;return h^(h>>15);}
static inline f g(uint32_t h,f x,f y,f z){switch(h&15){case 0:return x+y;case 1:return -x+y;case 2:return x-y;case 3:return -x-y;case 4:return x+z;case 5:return -x+z;case 6:return x-z;case 7:return -x-z;case 8:return y+z;case 9:return -y+z;case 10:return y-z;case 11:return -y-z;case 12:return x+y;case 13:return -y+z;case 14:return y-x;default:return -y-z;}}
static inline f q(f t){return t*t*t*(t*(t*6-15)+10);}
static f p3(f x,f y,f z,int s){int X=(int)floorf(x),Y=(int)floorf(y),Z=(int)floorf(z);x-=X;y-=Y;z-=Z;f u=q(x),v=q(y),w=q(z);
#define L(a,b,t) ((a)+((b)-(a))*(t))
 f a=L(L(g(H(X,Y,Z,s),x,y,z),g(H(X+1,Y,Z,s),x-1,y,z),u),L(g(H(X,Y+1,Z,s),x,y-1,z),g(H(X+1,Y+1,Z,s),x-1,y-1,z),u),v);
 f b=L(L(g(H(X,Y,Z+1,s),x,y,z-1),g(H(X+1,Y,Z+1,s),x-1,y,z-1),u),L(g(H(X,Y+1,Z+1,s),x,y-1,z-1),g(H(X+1,Y+1,Z+1,s),x-1,y-1,z-1),u),v);return L(a,b,w);}
/* kind 0 = fbm (about -1..1), 1 = ridged (0..1, 1 = on the ridge) */
void fbm(int n,const f*x,const f*y,const f*z,f fr,int oct,f lac,f gain,int seed,int kind,f*o){
#pragma omp parallel for schedule(static,4096)
 for(int i=0;i<n;i++){f a=1,s=0,m=0,F=fr;f prev=1;for(int k=0;k<oct;k++){f v=p3(x[i]*F+17.3f*k,y[i]*F-9.1f*k,z[i]*F+4.7f*k,seed+k);if(kind){v=1-fabsf(v)*1.35f;if(v<0)v=0;v*=v;s+=v*a*prev;m+=a;prev=v<1?v:1;prev=.35f+.65f*prev;}else{s+=v*a;m+=a;}a*=gain;F*=lac;}o[i]=kind?s/m:s/m*1.55f;}}
void wor(int n,const f*x,const f*y,const f*z,f fr,int seed,f*f1,f*f2,f*id){
#pragma omp parallel for schedule(static,4096)
 for(int i=0;i<n;i++){f X=x[i]*fr,Y=y[i]*fr,Z=z[i]*fr;int a=(int)floorf(X),b=(int)floorf(Y),c=(int)floorf(Z);f d1=9,d2=9;uint32_t I=0;for(int p=-1;p<2;p++)for(int r=-1;r<2;r++)for(int t=-1;t<2;t++){uint32_t h=H(a+p,b+r,c+t,seed);f dx=a+p+(h&1023)/1023.f-X,dy=b+r+((h>>10)&1023)/1023.f-Y,dz=c+t+((h>>20)&1023)/1023.f-Z,d=sqrtf(dx*dx+dy*dy+dz*dz);if(d<d1){d2=d1;d1=d;I=h;}else if(d<d2)d2=d;}f1[i]=d1;f2[i]=d2;id[i]=(I%997)/997.f;}}
