// Fire and smoke in a box of air, worked out in metres and seconds. clang -O3 -ffast-math sim.c -o sim ; ./sim N outdir seed
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <dispatch/dispatch.h>
#define FOR(z,n) dispatch_apply((n), dispatch_get_global_queue(QOS_CLASS_UTILITY,0), ^(size_t z)
#define END )
static int NX,NY,NZ; static float H; static size_t NN;
#define I(x,y,z) ((size_t)(x)+(size_t)NX*((size_t)(y)+(size_t)NY*(size_t)(z)))
static inline float mx(float a,float b){return a>b?a:b;} static inline float mn(float a,float b){return a<b?a:b;}
static inline float cl(float a,float l,float h){return a<l?l:a>h?h:a;}
static inline float ss_(float a,float b,float x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
static float *A(void){return calloc(NN,4);}
static inline float samp(const float*f,float x,float y,float z){ // cell units, value at centres (0..N-1)
  x=cl(x,0,NX-1.001f);y=cl(y,0,NY-1.001f);z=cl(z,0,NZ-1.001f);int a=x,b=y,c=z;x-=a;y-=b;z-=c;const float*p=f+I(a,b,c);size_t Y=NX,Z=(size_t)NX*NY;
  float p0=(p[0]*(1-x)+p[1]*x)*(1-y)+(p[Y]*(1-x)+p[Y+1]*x)*y,p1=(p[Z]*(1-x)+p[Z+1]*x)*(1-y)+(p[Z+Y]*(1-x)+p[Z+Y+1]*x)*y;return p0*(1-z)+p1*z;}
static inline void range(const float*f,float x,float y,float z,float*lo,float*hi){x=cl(x,0,NX-1.001f);y=cl(y,0,NY-1.001f);z=cl(z,0,NZ-1.001f);int a=x,b=y,c=z;*lo=1e30;*hi=-1e30;for(int k=0;k<2;k++)for(int j=0;j<2;j++)for(int i=0;i<2;i++){float v=f[I(a+i,b+j,c+k)];*lo=mn(*lo,v);*hi=mx(*hi,v);}}
static float *u,*v,*w,*u1,*v1,*w1,*T,*S,*F,*K,*t1,*t2,*dv,*p,*cx,*cy,*cz,*cm;
static uint32_t hs(int x,int y,int z,int s){uint32_t h=x*374761393u+y*668265263u+z*2147483647u+s*1274126177u;h=(h^(h>>13))*1274126177u;h^=h>>16;h*=2654435761u;return h^(h>>15);}
static float vn(float x,float y,float z,int s){int a=floorf(x),b=floorf(y),c=floorf(z);x-=a;y-=b;z-=c;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);float r=0;for(int k=0;k<2;k++)for(int j=0;j<2;j++)for(int i=0;i<2;i++)r+=(hs(a+i,b+j,c+k,s)/4294967296.f*2-1)*(i?x:1-x)*(j?y:1-y)*(k?z:1-z);return r;}
static float fbm(float x,float y,float z,int s,int o){float r=0,a=1,n=0;for(int i=0;i<o;i++){r+=a*vn(x,y,z,s+i*17);n+=a;a*=.55;x*=2.03;y*=2.03;z*=2.03;}return r/n;}
// velocity at a point in cell units
static inline void vel(float x,float y,float z,float*a,float*b,float*c){*a=samp(u,x+.5f,y,z);*b=samp(v,x,y+.5f,z);*c=samp(w,x,y,z+.5f);}
static void adv(float*f,float*out,float*tmp,float ox,float oy,float oz,float dt){float k=dt/H; // MacCormack, held to its neighbours
  FOR(z,NZ){for(int y=0;y<NY;y++)for(int x=0;x<NX;x++){float a,b,c;float X=x+ox,Y=y+oy,Z=z+oz;vel(X,Y,Z,&a,&b,&c);float d,e,g;vel(X-.5f*k*a,Y-.5f*k*b,Z-.5f*k*c,&d,&e,&g);tmp[I(x,y,z)]=samp(f,x-k*d,y-k*e,z-k*g);}} END;
  FOR(z,NZ){for(int y=0;y<NY;y++)for(int x=0;x<NX;x++){float a,b,c;float X=x+ox,Y=y+oy,Z=z+oz;vel(X,Y,Z,&a,&b,&c);float d,e,g;vel(X+.5f*k*a,Y+.5f*k*b,Z+.5f*k*c,&d,&e,&g);float back=samp(tmp,x+k*d,y+k*e,z+k*g);vel(X-.5f*k*a,Y-.5f*k*b,Z-.5f*k*c,&d,&e,&g);float lo,hi;range(f,x-k*d,y-k*e,z-k*g,&lo,&hi);size_t i=I(x,y,z);out[i]=cl(tmp[i]+.5f*(f[i]-back),lo,hi);}} END;}
// pressure: multigrid with red and black sweeps. Ground closed, the rest open.
typedef struct{int x,y,z;float h;float*p,*b,*r;}Lv;static Lv L[8];static int nl;
#define J(l,a,b,c) ((size_t)(a)+(size_t)(l)->x*((size_t)(b)+(size_t)(l)->y*(size_t)(c)))
static inline float nb(Lv*l,const float*q,int x,int y,int z,float*d){float s=0,k=6; // at an open side the pressure is nought on the face itself, on every level alike
  if(x>0)s+=q[J(l,x-1,y,z)];else k++;if(x<l->x-1)s+=q[J(l,x+1,y,z)];else k++;if(y>0)s+=q[J(l,x,y-1,z)];else k--;if(y<l->y-1)s+=q[J(l,x,y+1,z)];else k++;if(z>0)s+=q[J(l,x,y,z-1)];else k++;if(z<l->z-1)s+=q[J(l,x,y,z+1)];else k++;*d=k;return s;}
static void smooth(Lv*l,int n){for(int i=0;i<n*2;i++){int c=i&1;FOR(z,l->z){for(int y=0;y<l->y;y++)for(int x=(y+(int)z+c)&1;x<l->x;x+=2){float d,s=nb(l,l->p,x,y,z,&d);size_t j=J(l,x,y,z);l->p[j]+=1.15f*((s-l->b[j]*l->h*l->h)/d-l->p[j]);}} END;}}
static void vc(int k){Lv*l=L+k;if(k==nl-1){smooth(l,40);return;}smooth(l,2);Lv*m=l+1;FOR(z,l->z){for(int y=0;y<l->y;y++)for(int x=0;x<l->x;x++){float d,s=nb(l,l->p,x,y,z,&d);size_t j=J(l,x,y,z);l->r[j]=l->b[j]-(s-d*l->p[j])/(l->h*l->h);}} END;
  FOR(z,m->z){for(int y=0;y<m->y;y++)for(int x=0;x<m->x;x++){float s=0;for(int i=0;i<8;i++)s+=l->r[J(l,2*x+(i&1),2*y+(i>>1&1),2*(int)z+(i>>2))];m->b[J(m,x,y,z)]=s/8;m->p[J(m,x,y,z)]=0;}} END;vc(k+1);
  FOR(z,l->z){for(int y=0;y<l->y;y++)for(int x=0;x<l->x;x++){float X=(x-.5f)/2,Y=(y-.5f)/2,Z=((int)z-.5f)/2;int a=floorf(X),b=floorf(Y),c=floorf(Z);X-=a;Y-=b;Z-=c;float s=0;for(int i=0;i<8;i++){int e=a+(i&1),f=b+(i>>1&1),g=c+(i>>2);if(f<0)f=0;if(e<0||g<0||e>=m->x||f>=m->y||g>=m->z)continue;s+=m->p[J(m,e,f,g)]*((i&1)?X:1-X)*((i>>1&1)?Y:1-Y)*((i>>2)?Z:1-Z);}l->p[J(l,x,y,z)]+=s;}} END;smooth(l,2);}
static float project(void){Lv*l=L;FOR(z,NZ){for(int y=0;y<NY;y++)for(int x=0;x<NX;x++){size_t i=I(x,y,z);float a=x<NX-1?u[i+1]:u[i],b=y<NY-1?v[i+NX]:v[i],c=z<NZ-1?w[i+(size_t)NX*NY]:w[i],lo=y?v[i]:0;l->b[i]=((a-u[i]+b-lo+c-w[i])/H-dv[i]);}} END;
  vc(0);vc(0);vc(0);static int nn;if(nn++%60==0){double a=0,b=0;for(int z=1;z<NZ-1;z++)for(int y=1;y<NY-1;y++)for(int x=1;x<NX-1;x++){float d,s=nb(l,l->p,x,y,z,&d);size_t j=J(l,x,y,z);double r=l->b[j]-(s-d*l->p[j])/(l->h*l->h);a+=r*r;b+=l->b[j]*l->b[j];}printf("   left over %.4f\n",sqrt(a/(b+1e-9)));}FOR(z,NZ){for(int y=0;y<NY;y++)for(int x=0;x<NX;x++){size_t i=I(x,y,z);u[i]-=(l->p[i]-(x?l->p[i-1]:-l->p[i]))/H;if(y)v[i]-=(l->p[i]-l->p[i-NX])/H;else v[i]=0;w[i]-=(l->p[i]-(z?l->p[i-(size_t)NX*NY]:-l->p[i]))/H;}} END;return 0;}
int main(int c,char**a){int N=atoi(a[1]);const char*out=a[2];int seed=c>3?atoi(a[3]):1;NX=NZ=N;NY=N*5/4;float W=80;H=W/N;NN=(size_t)NX*NY*NZ;
  u=A();v=A();w=A();u1=A();v1=A();w1=A();T=A();S=A();F=A();K=A();t1=A();t2=A();dv=A();cx=A();cy=A();cz=A();cm=A();
  int x=NX,y=NY,z=NZ;float h=H;for(nl=0;nl<8;nl++){L[nl]=(Lv){x,y,z,h,calloc((size_t)x*y*z,4),calloc((size_t)x*y*z,4),calloc((size_t)x*y*z,4)};if(x%2||y%2||z%2||x<=8){nl++;break;}x/=2;y/=2;z/=2;h*=2;}
  // what burns: a few lumps close together, each with a ragged skin
  typedef struct{float x,y,z,r,t,g;}B;static B bl[7];srand(seed);
  #define R01 (rand()/(float)RAND_MAX)
  bl[0]=(B){0,2.6,0,4.3,0,1};for(int i=1;i<4;i++){float q=i*2.1+R01*1.2;bl[i]=(B){cosf(q)*5.2f,1.5f+R01*1.4f,sinf(q)*5.2f,2.1f+R01*.9f,.008f*i,1.05};}for(int i=4;i<7;i++){float q=i*2.4+R01*2;bl[i]=(B){cosf(q)*6.f,2.8f+R01*5,sinf(q)*6.f,1.8f+R01*.7f,.10f+.13f*(i-4),1.0};}
  static float jx[7],jy[7],jz[7],js[7];for(int i=0;i<7;i++){float q=i*.9f+R01*.7f,e=i==3?1.1f:.12f+R01*.5f;jx[i]=cosf(q)*cosf(e);jz[i]=sinf(q)*cosf(e);jy[i]=sinf(e);js[i]=.55f+.6f*R01;} float times[49];const float TE=6;for(int i=0;i<49;i++)times[i]=TE*powf(i/48.f,1.55f);
  float t=0;int f=0,st=0;static int lit[7];
  float *hu=malloc((NN/8)*4);
  while(f<49){
    if(t>=times[f]-1e-5){char nm[400];sprintf(nm,"%s/f%02d.bin",out,f);FILE*o=fopen(nm,"wb");int hd[4]={NX,NY,NZ,0};fwrite(hd,4,4,o);_Float16*q=malloc(NN*2);float*src[3]={S,T,F};for(int k=0;k<3;k++){float*s=src[k];FOR(zz,NZ){for(size_t i=I(0,0,zz);i<I(0,0,zz)+(size_t)NX*NY;i++)q[i]=s[i];} END;fwrite(q,2,NN,o);}
      float*vs[3]={u,v,w};for(int k=0;k<3;k++){size_t n=0;for(int zz=0;zz<NZ;zz+=2)for(int yy=0;yy<NY;yy+=2)for(int xx=0;xx<NX;xx+=2)q[n++]=vs[k][I(xx,yy,zz)];fwrite(q,2,n,o);}free(q);fclose(o);
      float vm=0,sm=0;for(size_t i=0;i<NN;i+=3){vm=mx(vm,fabsf(v[i]));sm+=S[i];}printf("%d t=%.3f step %d vmax %.1f smoke %.0f\n",f,t,st,vm,sm*H*H*H*3);fflush(stdout);f++;continue;}
    float vm=1;for(size_t i=0;i<NN;i++)vm=mx(vm,mx(fabsf(u[i]),mx(fabsf(v[i]),fabsf(w[i]))));vm=mn(vm,150);float dt=mn(1/60.f,mx(1/400.f,4.5f*H/vm));if(t<.3)dt=mn(dt,.006f);if(t+dt>times[f])dt=mx(times[f]-t,1e-4f);
    memset(dv,0,NN*4);
    for(int k=0;k<7;k++)if(!lit[k]&&t>=bl[k].t){lit[k]=1;B b=bl[k];FOR(zz,NZ){for(int yy=0;yy<NY;yy++)for(int xx=0;xx<NX;xx++){float X=(xx+.5f-NX/2)*H-b.x,Y=(yy+.5f)*H-b.y,Z=((int)zz+.5f-NZ/2)*H-b.z,r=sqrtf(X*X+Y*Y+Z*Z);if(r>b.r*1.8)continue;float n=fbm(X/b.r*1.7+k*9,Y/b.r*1.7,Z/b.r*1.7,seed+k,4),e=b.r*(1+.75f*n)-r;if(e<=0)continue;float q=cl(e/(.35f*b.r),0,1),m=cl(.62f+1.5f*fbm(X/b.r*3.1+50+k*5,Y/b.r*3.1,Z/b.r*3.1,seed+k+200,3),.06f,1);size_t i=I(xx,yy,zz);F[i]=mx(F[i],q*m);T[i]=mx(T[i],q*(.75f+.5f*m));}} END;}
    float tt=t;static float age[7];for(int k=0;k<7;k++)age[k]=t-bl[k].t;
    // the push of the blast: strong and uneven where the fuel is, over in a tenth of a second; after that burning gas still swells a little
    FOR(zz,NZ){for(int yy=0;yy<NY;yy++)for(int xx=0;xx<NX;xx++){size_t i=I(xx,yy,zz);if(F[i]<.004f&&T[i]<.01f){F[i]=0;S[i]*=1;continue;}float X=(xx+.5f-NX/2)*H,Y=(yy+.5f)*H,Z=((int)zz+.5f-NZ/2)*H;float g=0;for(int k=0;k<7;k++)if(age[k]>=0&&age[k]<(k<4?.075f:.13f)){float d=(X-bl[k].x)*(X-bl[k].x)+(Y-bl[k].y)*(Y-bl[k].y)+(Z-bl[k].z)*(Z-bl[k].z);float R=bl[k].r*(1.3f+age[k]*18);g=mx(g,(1-age[k]/(k<4?.075f:.13f))*(k<4?1.75f:1)*expf(-d/(R*R)));}
      float n=1;if(g>.01f)n=mx(0,1+1.5f*fbm(X*.33f,Y*.33f,Z*.33f,seed+40,3));{float want=cl(.5f+1.25f*fbm(X*.62f,Y*.62f-tt*2,Z*.62f,seed+300,4),0,1);K[i]+=(want-K[i])*mn(1,dt*(tt<.12f?30:2.6f));}float kk=K[i],burn=mn(F[i],dt*(.25f+.7f*T[i])*(1.7f-1.4f*kk));F[i]-=burn;T[i]=mn(1.35f,T[i]+burn*1.75f);S[i]=mn(2.6f,S[i]+burn*2.3f);dv[i]=F[i]*g*46*n+burn/dt*.95f;
      // it glows its heat away, the hottest soonest
      float q=T[i];T[i]=mx(0,q-dt*(.75f*q+1.9f*q*q*q)*(.13f+2.7f*kk*kk));}} END;
    // hot gas climbs, soot weighs a little, and the small whirls that a grid loses are given back
    FOR(zz,NZ){for(int yy=0;yy<NY;yy++)for(int xx=0;xx<NX;xx++){if(xx<1||yy<1||zz<1||xx>=NX-1||yy>=NY-1||zz>=NZ-1)continue;size_t i=I(xx,yy,zz),Y=NX,Z=(size_t)NX*NY;
      #define CU(i) (.5f*(u[i]+u[i+1]))
      #define CV(i) (.5f*(v[i]+v[i+Y]))
      #define CW(i) (.5f*(w[i]+w[i+(zz<(size_t)NZ-2?Z:0)]))
      float k=.5f/H;cx[i]=((CW(i+Y)-CW(i-Y))-(CV(i+Z>=NN-Z?i:i+Z)-CV(i-Z)))*k;cy[i]=((CU(i+Z>=NN-Z?i:i+Z)-CU(i-Z))-(CW(i+1)-CW(i-1)))*k;cz[i]=((CV(i+1)-CV(i-1))-(CU(i+Y>=NN?i:i+Y)-CU(i-Y)))*k;cm[i]=sqrtf(cx[i]*cx[i]+cy[i]*cy[i]+cz[i]*cz[i]);}} END;
    FOR(zz,NZ){for(int yy=0;yy<NY;yy++)for(int xx=0;xx<NX;xx++){size_t i=I(xx,yy,zz);float fx=0,fy=0,fz=0;float q=S[i]+F[i]+T[i];if(xx>1&&yy>1&&zz>1&&xx<NX-2&&yy<NY-2&&zz<NZ-2&&q>.01f){size_t Y=NX,Z=(size_t)NX*NY;float a=cm[i+1]-cm[i-1],b=cm[i+Y]-cm[i-Y],c=cm[i+Z]-cm[i-Z],l=sqrtf(a*a+b*b+c*c)+1e-2f;a/=l;b/=l;c/=l;float e=.85f*H*mn(1,q*2)*mn(1,60/(cm[i]+1e-3f));fx=e*(b*cz[i]-c*cy[i]);fy=e*(c*cx[i]-a*cz[i]);fz=e*(a*cy[i]-b*cx[i]);
        if(tt<.45f){float X=xx*H,Yy=yy*H,Zz=(int)zz*H,am=430*(1-tt/.45f)*mn(1,q);fx+=am*fbm(X*.36f,Yy*.36f,Zz*.36f+tt*3,seed+60,3);fy+=am*.6f*fbm(X*.36f,Yy*.36f,Zz*.36f+tt*3,seed+70,3);fz+=am*fbm(X*.36f,Yy*.36f,Zz*.36f+tt*3,seed+80,3);}
        if(tt<3.2f&&T[i]+F[i]>.03f){float X=xx*H*.75f,Yy=(yy*H-tt*6)*.75f,Zz=(int)zz*H*.75f+tt*2,am=(tt<.1f?0:150)*(1-tt/3.2f)*mn(1,2*T[i]+F[i]);fx+=am*fbm(X,Yy,Zz,seed+160,2);fy+=am*fbm(X,Yy,Zz,seed+170,2);fz+=am*fbm(X,Yy,Zz,seed+180,2);}
        if(tt<.09f&&F[i]>.02f){float X=(xx+.5f-NX/2)*H,Yy=(yy+.5f)*H,Zz=((int)zz+.5f-NZ/2)*H,l=sqrtf(X*X+Yy*Yy+Zz*Zz)+.5f;for(int j=0;j<7;j++){float d=(X*jx[j]+Yy*jy[j]+Zz*jz[j])/l,k=ss_(.86f,.98f,d)*js[j]*1100*mn(1,l/5);fx+=k*jx[j];fy+=k*jy[j];fz+=k*jz[j];}}}
      fy+=T[i]*38-S[i]*.4f;t1[i]=fx;t2[i]=fy;cm[i]=cm[i];p=0;dv[i]=dv[i];u1[i]=fz;}} END;
    FOR(zz,NZ){for(int yy=0;yy<NY;yy++)for(int xx=0;xx<NX;xx++){size_t i=I(xx,yy,zz);if(xx)u[i]+=dt*.5f*(t1[i]+t1[i-1]);if(yy)v[i]+=dt*.5f*(t2[i]+t2[i-NX]);if(zz)w[i]+=dt*.5f*(u1[i]+u1[i-(size_t)NX*NY]);float dr=1-dt*.12f;u[i]=cl(u[i]*dr,-150,150);v[i]=cl(v[i]*dr,-150,150);w[i]=cl(w[i]*dr,-150,150);}} END;
    project();
    adv(T,t2,t1,0,0,0,dt);{float*q=T;T=t2;t2=q;}adv(S,t2,t1,0,0,0,dt);{float*q=S;S=t2;t2=q;}adv(K,t2,t1,0,0,0,dt);{float*q=K;K=t2;t2=q;}adv(F,t2,t1,0,0,0,dt);{float*q=F;F=t2;t2=q;}
    adv(u,u1,t1,-.5f,0,0,dt);adv(v,v1,t1,0,-.5f,0,dt);adv(w,w1,t1,0,0,-.5f,dt);{float*q=u;u=u1;u1=q;q=v;v=v1;v1=q;q=w;w=w1;w1=q;}
    t+=dt;st++;}
  return 0;}
