// Photographs the volume. ./bake dir out.bin elev ; also out.ppm: a preview in daylight, and at night below it
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <dispatch/dispatch.h>
#define FOR(z,n) dispatch_apply((n), dispatch_get_global_queue(QOS_CLASS_UTILITY,0), ^(size_t z)
#define END )
static inline float mx(float a,float b){return a>b?a:b;} static inline float mn(float a,float b){return a<b?a:b;}static inline float cl(float a,float l,float h){return a<l?l:a>h?h:a;}static inline float ss(float a,float b,float x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
#define P 176
#define Q (P*2)
#define D P
static int NX,NY,NZ;
static float win(int i){return 26+(66-26)*powf(i/48.f,.62f);} // metres shown by picture i
#define OFF 5.f   // metres: this blast leans to one side, so the picture is taken a little beside its middle
static const float FOOT=.10f; // this part of the window lies under the middle of the foot
static float sm(const _Float16*f,int a,int b,int c,float x,float y,float z){if(x<0||z<0||y>b-1.001f||x>a-1.001f||z>c-1.001f)return 0;y=mx(y,0);int i=x,j=y,k=z;x-=i;y-=j;z-=k;const _Float16*p=f+i+(size_t)a*(j+(size_t)b*k);size_t Y=a,Z=(size_t)a*b;float p0=((float)p[0]*(1-x)+(float)p[1]*x)*(1-y)+((float)p[Y]*(1-x)+(float)p[Y+1]*x)*y,p1=((float)p[Z]*(1-x)+(float)p[Z+1]*x)*(1-y)+((float)p[Z+Y]*(1-x)+(float)p[Z+Y+1]*x)*y;return p0*(1-z)+p1*z;}
#define V(x,y,z) ((size_t)(x)+(size_t)Q*((y)+(size_t)Q*(z)))
static float *s,*t,*tau[6],*gl;
static float ms(float a){return .62f*expf(-a*.42f)+.38f*expf(-a*.085f);}
static void fire(float h,float*c){float k=ss(.03,.42,h),k2=ss(.42,1.05,h);float a[3]={1.5,.16,.012},b[3]={5.2,1.55,.20},d[3]={11,6.2,2.4};for(int i=0;i<3;i++)c[i]=(a[i]+(b[i]+(d[i]-b[i])*k2-a[i])*k)*ss(0,.16,h);}
static int tone(float x){x*=.8f;x=(x*(2.51f*x+.03f))/(x*(2.43f*x+.59f)+.14f);return cl(powf(cl(x,0,1),1/2.2f),0,1)*255;}
int main(int c,char**v){float el=atof(v[3])*M_PI/180,ce=cosf(el),se=sinf(el);size_t VN=(size_t)Q*Q*D;s=malloc(VN*4);t=malloc(VN*4);gl=malloc(VN*4);for(int i=0;i<6;i++)tau[i]=malloc(VN*4);
  FILE*o=fopen(v[2],"wb");int only=c>4?atoi(v[4]):0;static unsigned char pv[P*14*P*7*3];memset(pv,40,sizeof pv);float*img=malloc(P*P*11*4);
  for(int f=0;f<49;f++){char nm[400];sprintf(nm,"%s/f%02d.bin",v[1],f);FILE*in=fopen(nm,"rb");if(!in)break;int hd[4];fread(hd,4,4,in);NX=hd[0];NY=hd[1];NZ=hd[2];size_t N=(size_t)NX*NY*NZ;_Float16*q=malloc(N*6+N/8*6);fread(q,2,N*3+N/8*3,in);fclose(in);const _Float16*S=q,*T=q+N,*F=q+2*N,*U=q+3*N,*Vv=U+N/8,*W=Vv+N/8;float H=80.f/NX,w=win(f),px=w/Q,dz=w*1.0f/D;
    #define WORLD(X,Y,Zz) float ax=(X+.5f-Q/2)*px-OFF,ay=((Q-1-(Y))+.5f-FOOT*Q)*px,az=((Zz)+.5f-D/2)*dz; float wx=ax,wy=ay*ce+az*se+0*se,wz=-ay*se+az*ce; float gx=wx/H+NX/2-.5f,gy=wy/H-.5f,gz=wz/H+NZ/2-.5f;
    FOR(z,D){for(int y=0;y<Q;y++)for(int x=0;x<Q;x++){WORLD(x,y,z);size_t i=V(x,y,z);if(wy<-.4f){s[i]=t[i]=0;continue;}float a=sm(S,NX,NY,NZ,gx,gy,gz),b=sm(T,NX,NY,NZ,gx,gy,gz),e=sm(F,NX,NY,NZ,gx,gy,gz);s[i]=(a*.95f+b*.25f+e*.5f)*1.0f;s[i]=mx(0,s[i]-.012f);t[i]=b;}} END;
    // how much smoke lies between here and each side
    FOR(z,D){for(int y=0;y<Q;y++){float a=0;for(int x=Q-1;x>=0;x--){size_t i=V(x,y,z);tau[0][i]=a;a+=s[i]*px;}a=0;for(int x=0;x<Q;x++){size_t i=V(x,y,z);tau[1][i]=a;a+=s[i]*px;}}for(int x=0;x<Q;x++){float a=0;for(int y=0;y<Q;y++){size_t i=V(x,y,z);tau[2][i]=a;a+=s[i]*px;}a=0;for(int y=Q-1;y>=0;y--){size_t i=V(x,y,z);tau[3][i]=a;a+=s[i]*px;}}} END;
    FOR(y,Q){for(int x=0;x<Q;x++){float a=0;for(int z=D-1;z>=0;z--){size_t i=V(x,y,z);tau[4][i]=a;a+=s[i]*dz;}a=0;for(int z=0;z<D;z++){size_t i=V(x,y,z);tau[5][i]=a;a+=s[i]*dz;}}} END;
    // fire lights the smoke around it: its glow, spread out
    {int g=8,G=Q/g,Gz=D/(g/2);float*a=calloc(G*G*Gz,4),*b=calloc(G*G*Gz,4);for(int z=0;z<D;z++)for(int y=0;y<Q;y++)for(int x=0;x<Q;x++){float h=t[V(x,y,z)];if(h>.1f)a[x/g+G*(y/g+G*(z/(g/2)))]+=h*h*h/(g*g*g/2);}int rr=mx(1,lrintf(2.6f/(px*g)));for(int n=0;n<2;n++)for(int ax=0;ax<3;ax++){int st=ax==0?1:ax==1?G:G*G,len=ax==2?Gz:G;for(int z=0;z<Gz;z++)for(int y=0;y<G;y++)for(int x=0;x<G;x++){int k=ax==0?x:ax==1?y:z,i=x+G*(y+G*z);float r=0;for(int d=-rr;d<=rr;d++)if(k+d>=0&&k+d<len)r+=a[i+d*st];b[i]=r/(2*rr+1);}float*q2=a;a=b;b=q2;}
      float*aa=a;FOR(z,D){for(int y=0;y<Q;y++)for(int x=0;x<Q;x++){float X=cl((x+.5f)/g-.5f,0,G-1.01f),Y=cl((y+.5f)/g-.5f,0,G-1.01f),Zz=cl((z+.5f)/(g/2)-.5f,0,Gz-1.01f);int i=X,j=Y,k=Zz;X-=i;Y-=j;Zz-=k;float r=0;for(int e=0;e<8;e++)r+=aa[i+(e&1)+G*(j+(e>>1&1)+G*(k+(e>>2)))]*((e&1)?X:1-X)*((e>>1&1)?Y:1-Y)*((e>>2)?Zz:1-Zz);gl[V(x,y,z)]=r;}} END;free(a);free(b);}
    memset(img,0,P*P*11*4);float KS=.85f;
    FOR(Yp,P){for(int X=0;X<P;X++){float*r=img+(Yp*P+X)*11;for(int k=0;k<4;k++){int x=X*2+(k&1),y=Yp*2+(k>>1);float tr=1,lt[6]={0},h=0,mu=0,mvv=0,wt=0,dep=0;for(int z=D-1;z>=0&&tr>.004f;z--){size_t i=V(x,y,z);if(s[i]<=0)continue;float a=1-expf(-s[i]*KS*dz*1.6f),ww=tr*a;for(int e=0;e<6;e++)lt[e]+=ww*ms(tau[e][i]*KS*1.6f);float hh=mx(ss(.10f,1.05f,t[i])*1.15f,ss(8,20,f)*(1-ss(21,37,f))*.50f*ss(.10f,.27f,t[i]))+.30f*sqrtf(mn(.35f,gl[i]));h+=ww*hh;WORLD(x,y,z);float uu=sm(U,NX/2,NY/2,NZ/2,gx/2,gy/2,gz/2),vv=sm(Vv,NX/2,NY/2,NZ/2,gx/2,gy/2,gz/2),wz2=sm(W,NX/2,NY/2,NZ/2,gx/2,gy/2,gz/2);mu+=ww*uu;mvv+=ww*(vv*ce-wz2*se);wt+=ww;dep+=ww*((z+.5f)/D);tr*=1-a;}
        r[0]+=(1-tr)/4;r[1]+=h/4;for(int e=0;e<6;e++)r[2+e]+=lt[e]/4;r[8]+=mu/4;r[9]+=mvv/4;r[10]+=dep/4;}}} END;
    fwrite(img,4,P*P*11,o);free(q);
    int cx=f%7,cy=f/7;for(int y=0;y<P;y++)for(int x=0;x<P;x++){float*r=img+(y*P+x)*11,fc[3];fire(r[1],fc);for(int n=0;n<2;n++){float sk[2][3]={{.42,.55,.72},{.012,.015,.022}},su[2][3]={{2.6,2.35,2.0},{.02,.024,.03}},am[2][3]={{.5,.6,.75},{.012,.015,.02}};unsigned char*p=pv+((cy*P+y)*P*14+(n*7+cx)*P+x)*3;for(int e=0;e<3;e++){float L=su[n][e]*(.55f*r[2]+.55f*r[4]+.25f*r[6])+am[n][e]*(r[2]+r[3]+1.6f*r[4]+.5f*r[5]+r[6])/4.6f;p[e]=tone(sk[n][e]*(1-r[0])+.075f*L+fc[e]);}}}
    int lo=P,hi=0,le=P,ri=0;for(int y=0;y<P;y++)for(int x=0;x<P;x++)if(img[(y*P+x)*11]>.03){lo=mn(lo,y);hi=mx(hi,y);le=mn(le,x);ri=mx(ri,x);}if(f%6==0)printf("%d window %.0f  box x %d-%d y %d-%d\n",f,w,le,ri,lo,hi);}
  fclose(o);char pn[400];sprintf(pn,"%s.ppm",v[2]);o=fopen(pn,"wb");fprintf(o,"P6 %d %d 255\n",P*14,P*7);fwrite(pv,1,sizeof pv,o);fclose(o);return 0;}
