export const VERT = `#version 300 es
in vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const NOISE = `float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){return n(p)*.5+n(p*2.03+3.)*.27+n(p*4.1+7.)*.15+n(p*8.3)*.08;}`;
// outside: sky, a place far away, trees that pass close by. v.y = 0 is the lower edge.
export const SCENE = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D tA,tB,tNear;uniform float uMix,uX,uAsp,uClear,uNight,uT,uLift;uniform vec4 uTree[4];${NOISE}
vec4 place(sampler2D t,vec2 q,float x){float u=abs(fract((q.x+x)*.5)*2.-1.);u=.04+.92*u;float y=q.y;if(y>1.||y<0.)return vec4(0.);return texture(t,vec2(u,1.-y));}
vec3 sky(vec2 q){float up=clamp((q.y-.19)/.81,0.,1.);float cl=fb(vec2(q.x*1.3+uT*.010,q.y*5.2-uT*.004))*.7+fb(vec2(q.x*4.+uT*.02,q.y*13.))*.3;
 float s=up+(cl-.5)*.34;vec3 a=mix(vec3(.98,.60,.34),vec3(.62,.44,.42),smoothstep(-.02,.16,s));a=mix(a,vec3(.25,.31,.40),smoothstep(.10,.42,s));a=mix(a,vec3(.09,.13,.19),smoothstep(.35,.95,s));a+=vec3(.20,.12,.07)*smoothstep(.55,.75,cl)*(1.-smoothstep(.1,.5,up));
 vec3 b=mix(vec3(.80,.44,.32),vec3(.27,.27,.38),smoothstep(.0,.30,s));b=mix(b,vec3(.08,.11,.18),smoothstep(.25,.9,s));
 vec3 f=mix(vec3(1.,.86,.66),vec3(.42,.66,.78),smoothstep(.0,.7,up));f=mix(f,vec3(1.,.95,.88),smoothstep(.52,.74,cl)*.75);
 return mix(mix(a,b,uNight),f,uClear);}
void main(){vec2 q=vec2((v.x-.5)*uAsp,v.y-uLift);vec3 c=sky(q),glow=sky(vec2(q.x,.20));
 vec2 s=vec2(q.x/(2.5*.78),q.y/.78);vec4 m=mix(place(tA,s,uX),place(tB,s,uX+.37),uMix);float l=dot(m.rgb,vec3(.3,.59,.11));
 // dusk: a dark shape against the sky, with wet air in front of it
 vec3 d=m.rgb*mix(vec3(.24,.27,.27),vec3(.13,.15,.20),uNight);float air=.16+.30*smoothstep(.46,.18,q.y);d=mix(d,glow*.62+vec3(.03,.05,.06),air);
 d+=vec3(1.,.60,.24)*smoothstep(.50,.70,l)*step(.23,q.y)*uNight*.8;
 // water stands on the ground and mirrors the sky
 float wat=smoothstep(.215,.17,q.y)*smoothstep(-.01,.03,q.y);vec3 mir=sky(vec2(q.x,.20+(.20-q.y)*1.6));float rip=n(vec2(q.x*2.2+uX*3.,q.y*52.));d=mix(d,mir*.72,wat*smoothstep(.30,.62,rip)*.85);
 c=mix(c,d,m.a*(1.-uClear));
 if(uClear>.01){ // open air: morning sea, surf, wet sand
  float sun=exp(-pow(length((q-vec2(.42,.30))*vec2(1.,1.5))*3.4,2.));vec3 e=c+vec3(1.,.72,.38)*sun*.55;
  if(q.y<.19){float dd=(.19-q.y)/.19;float w1=n(vec2(q.x*(3.+9.*(1.-dd)),pow(dd,.55)*46.-uT*.35)),w2=n(vec2(q.x*(14.+40.*(1.-dd))+uT*.3,pow(dd,.55)*130.));
   vec3 sea=mix(vec3(.62,.68,.66),vec3(.10,.36,.40),smoothstep(0.,.55,dd));sea=mix(sea,vec3(.34,.58,.55),smoothstep(.55,.80,dd));sea*=.86+.26*w1;
   sea+=vec3(1.,.80,.50)*smoothstep(.52,.80,w1*.5+w2*.5)*exp(-pow((q.x-.42)*2.6,2.))*(1.-dd*.7)*.9;
   float shore=.80+.03*sin(q.x*2.3+uT*.25)+.05*(n(vec2(q.x*1.7,uT*.12))-.5);sea+=vec3(.75)*smoothstep(.035,.0,abs(dd-shore+.10-.03*n(vec2(q.x*5.,3.))))*(.4+.6*w2);
   vec3 sand=mix(vec3(.52,.42,.31),vec3(.86,.70,.50),smoothstep(shore,shore+.16,dd))*(.94+.10*n(q*vec2(30.,90.)));
   e=mix(sea,sand,smoothstep(shore-.012,shore+.012,dd));e+=vec3(.8)*smoothstep(.022,.0,abs(dd-shore))*(.5+.5*w2);}
  c=mix(c,e,uClear);}
 if(q.y<0.){float k=-q.y/uLift;float r=n(vec2(q.x*2.6+uX*9.,q.y*34.))*.6+n(vec2(q.x*9.+uX*22.,q.y*90.))*.4;vec3 w=mix(vec3(.050,.058,.066),vec3(.028,.034,.042),k)+sky(vec2(q.x,.20-q.y*1.9))*mix(.62,.20,k)*smoothstep(.24,.72,r);
  w+=vec3(.42)*smoothstep(.007,.003,abs(q.y+.06))*(.25+.75*n(vec2(q.x*3.+uX*9.,2.)));vec3 dry=vec3(.36,.345,.32)*(.94+.10*n(q*vec2(40.,160.)))+vec3(.40)*smoothstep(.007,.003,abs(q.y+.06));c=mix(w,dry,uClear);}
 for(int i=0;i<4;i++){vec4 t=uTree[i];float hh=t.y;vec2 r=t.z<.5?vec2(8.,195.):t.z<1.5?vec2(230.,120.):vec2(380.,345.);float ht=t.z<1.5?380.:320.;float k=0.;
  for(int j=0;j<7;j++){vec2 w=vec2((q.x-t.x+(float(j)-3.)*.0055)/(hh*r.y/ht)+.5,(q.y-.02)/hh);if(w.x>0.&&w.x<1.&&w.y>0.&&w.y<1.)k+=texture(tNear,vec2(r.x+w.x*r.y,390.-w.y*ht)/vec2(1024.,512.)).a;}
  c=mix(c,vec3(.030,.040,.042)+glow*.035,k/7.*(1.-uClear)*.94);}
 vec2 bq=vec2(fract(q.x*.62+uX*5.),(q.y+.015)/.105);if(bq.y>0.&&bq.y<1.){vec4 k=vec4(0.);for(int j=0;j<7;j++)k+=texture(tNear,vec2(fract(bq.x+(float(j)-3.)*.006),(512.-bq.y*103.)/512.));k/=7.;c=mix(c,k.rgb*mix(vec3(.10,.14,.12),vec3(1.),uClear),k.a);}
 o=vec4(c,1.);}`;
export const BLUR = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D t;uniform vec2 d;void main(){vec4 s=texture(t,v)*.1964;s+=(texture(t,v+d*1.41)+texture(t,v-d*1.41))*.2969;s+=(texture(t,v+d*3.29)+texture(t,v-d*3.29))*.0945;s+=(texture(t,v+d*5.18)+texture(t,v-d*5.18))*.0104;o=s;}`;
export const GLASS = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D tS,tB,tM,tD,tW;uniform vec2 uR;uniform float uHz,uY,uEdge,uNight,uClear,uT;uniform vec4 uL[12];uniform vec3 uC[12];${NOISE}
// a lamp out of focus: a disc of light, its mirror in the wet road, and a wide glow in the mist
vec3 lamps(vec2 p,float r){vec3 s=vec3(0.);float as=uR.x/uR.y;for(int i=0;i<12;i++){vec4 l=uL[i];float R=l.z*r,d=length((p-l.xy)*vec2(as,1.));s+=uC[i]*l.w*(smoothstep(R,R*.45,d)*.55+exp(-d*d/(R*R*4.))*.22);
  float dx=(p.x-l.x)*as/(l.z*.62),dy=(uHz-p.y);if(dy>0.)s+=uC[i]*l.w*exp(-dx*dx)*.42*smoothstep(0.,.03,dy)*exp(-dy*7.)*(.55+.45*n(vec2(p.x*30.,p.y*110.)));}return s;}
vec3 glow(vec2 p){vec3 s=vec3(0.);for(int i=0;i<12;i++){vec4 l=uL[i];float d=length((p-l.xy)*vec2(uR.x/uR.y,1.))/(l.z*3.6);s+=uC[i]*l.w*exp(-d*d);}return s;}
void main(){vec2 px=vec2(v.x*uR.x,(1.-v.y)*uR.y);float open=smoothstep(uEdge-1.,uEdge+1.,px.y);
 vec2 e=1.6/uR;float m=texture(tM,vec2(v.x,1.-v.y)).a;
 float gx=texture(tM,vec2(v.x+e.x,1.-v.y)).a-texture(tM,vec2(v.x-e.x,1.-v.y)).a,gy=texture(tM,vec2(v.x,1.-v.y+e.y)).a-texture(tM,vec2(v.x,1.-v.y-e.y)).a;
 vec2 gp=vec2(px.x,px.y+uY);float big=fb(gp*.0045),bead=n(gp*.55)*n(gp*1.15+9.);
 vec2 wob=(vec2(fb(gp*.013),fb(gp*.013+40.))-.5)*.022;
 vec3 clear=texture(tS,v+wob*(1.-open)*.8).rgb+lamps(v,1.);vec3 soft=texture(tB,v).rgb+glow(v)*.20;
 float fog=clamp(m,0.,1.);
 vec3 mist=mix(vec3(.775,.835,.82),vec3(.865,.905,.89),big);mist=mix(mist,mist*soft/(dot(soft,vec3(.33))+.10)*.92,.46*(1.-.65*uClear));mist+=(soft-.26)*.20;mist*=.965+.10*bead;
 mist+=glow(v)*.035;
 float wide=texture(tW,vec2(v.x,1.-v.y)).a;vec3 seen=clear*mix(mix(vec3(.42,.50,.52),vec3(.10,.19,.20),uClear),vec3(1.18),wide);
 float rim=length(vec2(gx,gy));
 vec3 c=mix(seen,mist,smoothstep(.02,.98,fog));c+=rim*.10*clamp(gy*2.+.4,-.6,1.);
 vec4 d=texture(tD,vec2(v.x,1.-v.y));if(d.a>.02){vec2 nn=(d.rg/max(d.a,.01)-.5)*2.;float a=smoothstep(.35,.75,d.a);vec3 r=texture(tB,clamp(v*vec2(1.,1.)+vec2(-nn.x*.16,nn.y*.42+.06),0.,1.)).rgb;r=r*1.12*(1.-.62*pow(length(nn),3.));r+=glow(v+vec2(-nn.x*.05,nn.y*.05))*.5;
  float sp=smoothstep(.30,.0,length(nn-vec2(-.38,-.46)));r+=sp*.75;c=mix(c,r,a);}
 vec3 air=texture(tS,v).rgb;c=mix(c,air,open);
 o=vec4(c+(h(px+uT)-.5)*.012,1.);}`;
