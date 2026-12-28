// ./pack in.bin out.pgm : one tall grey picture, a page for each thing. Light and motion are carried on outside the smoke, so that nothing bleeds in at its edge
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#define P 176
#define G 7
#define PG (P*G)
static unsigned char o[PG*5+PG/4][PG];
static float cl(float a){return a<0?0:a>1?1:a;}static float win(int i){return 18+(62-18)*powf(i/48.f,.62f);}static float tm(int i){return 6*powf(i/48.f,1.55f);}
static void fill(float*v,float*w,int n){ // push and pull: empty places take the colour of what lies around them
  if(n<=1)return;int m=(n+1)/2;float*a=calloc(m*m,4),*b=calloc(m*m,4);for(int y=0;y<n;y++)for(int x=0;x<n;x++){int i=x/2+y/2*m;a[i]+=v[y*n+x]*w[y*n+x];b[i]+=w[y*n+x];}for(int i=0;i<m*m;i++)if(b[i]>0){a[i]/=b[i];b[i]=b[i]>1?1:b[i];}fill(a,b,m);
  for(int y=0;y<n;y++)for(int x=0;x<n;x++){float X=(x-.5f)/2,Y=(y-.5f)/2;int i=floorf(X),j=floorf(Y);X-=i;Y-=j;float s=0,t=0;for(int k=0;k<4;k++){int e=i+(k&1),f=j+(k>>1);if(e<0||f<0||e>=m||f>=m)continue;float q=((k&1)?X:1-X)*((k>>1)?Y:1-Y);s+=q*a[f*m+e];t+=q;}int q=y*n+x;float g=w[q]>1?1:w[q];v[q]=v[q]*g+(t?s/t:0)*(1-g);}free(a);free(b);}
int main(int c,char**v){FILE*f=fopen(v[1],"rb");static float r[P*P*11],q[P*P],w[P*P];int page[8]={0,1,2,4,3,5,6,7}; // right, left, up, down, front, back at 2..7
  for(int n=0;n<49;n++){if(fread(r,4,P*P*11,f)!=P*P*11)return 1;int cx=n%G*P,cy=n/G*P;
    #define PUT(X,Y,val) o[Y][X]=(unsigned char)(cl(val)*255+.5f)
    for(int i=0;i<P*P;i++)w[i]=r[i*11]*1.02f;for(int y=0;y<P;y++)for(int x=0;x<P;x++){float*p=r+(y*P+x)*11,ed=cl(x/3.f)*cl((P-1-x)/3.f)*cl(y/3.f);PUT(cx+x,cy+y,p[0]*1.004f*ed);PUT(cx+x,cy+y+PG,sqrtf(p[1]/1.6f)*ed);}
    for(int k=0;k<2;k++){int s=k?4:2;for(int i=0;i<P*P;i++)q[i]=r[i*11]>.002f?r[i*11+s]/r[i*11]:0;float ww[P*P];for(int i=0;i<P*P;i++)ww[i]=cl(r[i*11]*4);fill(q,ww,P);for(int y=0;y<P;y++)for(int x=0;x<P;x++)PUT(cx+x,cy+y+PG*(2+k),q[y*P+x]);}
    int src[4]={3,5,6,7};for(int k=0;k<4;k++){static float h[P*P/4],hw[P*P/4];for(int y=0;y<P/2;y++)for(int x=0;x<P/2;x++){float a=0,b=0;for(int e=0;e<4;e++){float*p=r+((2*y+(e>>1))*P+2*x+(e&1))*11;a+=p[src[k]];b+=p[0];}h[y*P/2+x]=b>.004f?a/b:0;hw[y*P/2+x]=cl(b);}fill(h,hw,P/2);for(int y=0;y<P/2;y++)for(int x=0;x<P/2;x++)PUT((k&1)*PG/2+cx/2+x,4*PG+(k>>1)*PG/2+cy/2+y,h[y*P/2+x]);}
    float dt=n<48?tm(n+1)-tm(n):tm(48)-tm(47);for(int k=0;k<2;k++){static float h[P*P/16],hw[P*P/16];for(int y=0;y<P/4;y++)for(int x=0;x<P/4;x++){float a=0,b=0;for(int e=0;e<16;e++){float*p=r+((4*y+(e>>2))*P+4*x+(e&3))*11;a+=p[8+k];b+=p[0];}h[y*P/4+x]=b>.01f?a/b:0;hw[y*P/4+x]=cl(b/4);}fill(h,hw,P/4);for(int y=0;y<P/4;y++)for(int x=0;x<P/4;x++){float m=h[y*P/4+x]*dt/win(n)/.1f;m=m<-1?-1:m>1?1:m;m=m<0?-sqrtf(-m):sqrtf(m);PUT(k*PG/4+cx/4+x,5*PG+cy/4+y,m*.5f+.5f);}}}
  // the window grows from picture to picture around the foot, which is no motion of the smoke: it is worked out in metres, so nothing to do here
  f=fopen(v[2],"wb");fprintf(f,"P5 %d %d 255\n",PG,PG*5+PG/4);fwrite(o,1,sizeof o,f);fclose(f);return 0;}
