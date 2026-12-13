// Offline orthographic landscape renderer. Coordinates use one frame height as the unit.
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <vector>
using namespace std;
constexpr double PI=3.14159265359;
double sat(double a){return clamp(a,0.,1.);}
double mix(double a,double b,double t){return a+(b-a)*t;}
double smooth(double a,double b,double x){double t=sat((x-a)/(b-a));return t*t*(3-2*t);}
double hash2(int x,int y){
 uint32_t n=uint32_t(x)*1597334677u+uint32_t(y)*3812015801u;
 n=(n^(n>>16))*0x7feb352du;n=(n^(n>>15))*0x846ca68bu;
 return (n^(n>>16))/4294967296.;
}
double noise(double x,double y){
 int i=floor(x),j=floor(y);double u=x-i,v=y-j;
 u=u*u*(3-2*u);v=v*v*(3-2*v);
 return mix(mix(hash2(i,j),hash2(i+1,j),u),mix(hash2(i,j+1),hash2(i+1,j+1),u),v);
}
double fb(double x,double y,int n=7,double gain=.52){
 double value=0,w=1,sum=0;
 for(int i=0;i<n;i++){
  value+=w*noise(x,y);sum+=w;w*=gain;
  double t=1.63*x+1.22*y+11.;y=-1.22*x+1.63*y+4.;x=t;
 }
 return value/sum;
}
double peak(double x,double z){
 double a=x+1.42,b=z+.27;
 double q=.13*fb(6*a,6*b,4);
 double u=3.3*(a+q),v=3.8*(b+q);
 double h=0,g=1,w=.245;
 for(int i=0;i<11;i++){
 double k=1-abs(2*noise(u,v)-1);
 k=k*k*g;g=sat(.18+1.96*k);
 h+=w*k;w*=.49;
 double t=1.51*u-1.4*v+43.;v=1.4*u+1.51*v+22.;u=t;
 }
 const double r=hypot(x-.26,(z-.34)*1.15);
 double ridge=max(0.,.38-r*.83);
 return h*.64+ridge*.72+.09*fb(a*6,b*5,6);
}
double ocean(double x,double z){
 double c=.23*sin(8*x+48*z)+.21*sin(-7*x+73*z+3*sin(8*x))+fb(4*x,26*z,8,.53);
 return (.007+.052*z*z)*pow(abs(c),1.45);
}
double vault(double x,double z){
 return .46*pow(abs(x+.12*sin(7*z)+.08),.72)+.25*fb(7*x,9*z,9,.59)+.024*sin(80*x+3*noise(x*12,z*8));
}
double sky(double x,double y,int mode){
 if(mode==3){
 double dx=x-.33,dy=y-1.43;
 double r=hypot(dx,dy),d=r-1.07;
 double light=exp(-abs(dx+.58)*2.8);
 if(d>0) return .02+.45*exp(-d*33)+light*.4*exp(-d*5)+.55*pow(hash2(x*3200,y*3200),3400);
 double nz=sqrt(sat(1-pow(r/1.07,2.)));
 double u=atan2(dx,-dy)*2,v=nz*2;
 double f=fb(3*u+7,3*v+23,10,.63);
 return .018+.71*exp(d*34)+(.11+smooth(.45,.72,f)*.82)*sat(.45-dx)*(.32+.68*smooth(.85,.46,y));
 }
 double sun=exp(-hypot(x-.37,y-.43)*4);
 double c=fb(x*2.3+12,y*6.,9,.58);
 double f=fb(x*5+c,y*9+c*2,8,.58);
 if(mode==1){
 double a=fb(2*x+5,4*y+2,8,.62);
 double cloud=smooth(.24,.62,a+.35*(y-.33));
 return .06+sun*.75+.25*y+cloud*(.65*smooth(.19,.7,c+.6*(f-.5))-.18)+.5*exp(-hypot(x-.35,y-.39)*28);
 }
 return .04+.4*smooth(.12,.57,y)+.55*sun+.45*(c-.5)+.16*(f-.5)+.27*exp(-hypot(x-.37,y-.43)*19);
}
int main(int argc,char**argv){
 const int mode=atoi(argv[1]),W=atoi(argv[2]),H=W*9/16;
 vector<double> pix(W*H),depth(W*H,-1),prev(W),prevY(W,H),prevColor(W);
 auto X=[&](int i){return (i-W*.5)/H;};
 for(int j=0;j<H;j++)for(int i=0;i<W;i++)pix[j*W+i]=sky(X(i),double(j)/H,mode);
 if(mode==0||mode==2||mode==4){
 int N=H*3;
 for(int l=0;l<N;l++){
 double z=double(l)/N;
 double crest=-1,last=0;
 for(int i=W-1;i>=0;i--){
 double x=X(i);
 double h=mode==0?peak(x,z):mode==2?ocean(x/(.4+z),z):vault(x,z);
 double dx=(last-h)*H,dz=(h-prev[i])*N;
 last=h;prev[i]=h;
 double y=(mode==0?.57+z*.80-h:mode==2?.42+z*z*.84-h:.74+z*.95-h)*H;
 crest=max(crest-.44/H,h);
 double n=sqrt(1+dx*dx+dz*dz);
 double lambert=sat((.44-dx-.28*dz)/n);
 double light=lambert*(.05+.95*smooth(.005,0.,crest-h));
 double c=.014+.04/n+light*(.32+.74*smooth(.12,.42,h))+.03*lambert;
 if(mode==2){
 double spec=pow(sat((1.-.32*dx-.2*dz)/n),9);
 c=.025+light*.16+spec*(.12+.56*exp(-abs(x-.37)*6))+.4*smooth(.53,1.15,h/(.02+.072*z*z));
 }
 if(mode==4)c=.04+light*.53+lambert*.09+.06*sin(210*h+13*fb(x*8,z*5,4));
 double haze=(mode==0?.62*exp(-z*6):mode==2?.44*exp(-z*13):.65*exp(-z*5));
 c=mix(c,.55+.35*exp(-abs(x-.37)*3),haze);
 if(y>prevY[i]){
 for(int j=max(0,int(ceil(prevY[i])));j<=min(H-1,int(y));j++){
 pix[j*W+i]=mix(prevColor[i],c,(j-prevY[i])/(y-prevY[i]));
 depth[j*W+i]=z;
 }
 }
 prevY[i]=y;prevColor[i]=c;
 }
 }
 }
 vector<unsigned char> rgb(W*H*3);
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
 int p=j*W+i;double x=X(i),y=double(j)/H,c=pix[p];
 if(mode==0||mode==4){
 double mist=fb(x*3+4,y*13+1,7,.58);
 c+=.21*smooth(.27,.73,mist)*exp(-pow((y-.61)*7,2));
 }
 if(mode==4){
 double cap=.53-.41*abs(x+.08)+.25*(fb(5*x,6*y,9,.64)-.5);
 c*=.35+.65*smooth(.4,0.,abs(y-.54));if(y<cap)c=.012+.15*fb(20*x,11*y,7,.62)*smooth(0.,.15,y)+.22*exp((y-cap)*48);
 }
 c=sat(c*.98+.012*(hash2(i,j)-.5));
 c=round(c*95)/95;
 rgb[3*p]=round(16+228*c);rgb[3*p+1]=round(29+213*c);rgb[3*p+2]=round(44+192*c);
 }
 fwrite(rgb.data(),1,rgb.size(),stdout);
}
