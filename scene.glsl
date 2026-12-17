#version 300 es
precision highp float;
uniform vec2 pixels,units,origin;
uniform float hr,seconds;
uniform vec3 hi,lo,farC,nearC,lightC;
uniform float night,dawn,dusk,noon;
out vec4 frag;
float sat(float v){return clamp(v,0.,1.);}
float sq(float x){return x*x;}
float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 q=floor(p),s=fract(p);s=s*s*(3.-2.*s);return mix(mix(hash(q),hash(q+vec2(1,0)),s.x),mix(hash(q+vec2(0,1)),hash(q+1.),s.x),s.y);}
float rough(float x,float i){return (noise(vec2(x*.043,i))-.5)*4.+(noise(vec2(x*.167,i))-.5)*1.18+(noise(vec2(x*1.3,i))-.5)*.83;}
float roundedBox(vec2 p,vec2 origin,vec2 size,float radius){
 vec2 q=abs(p-origin-size*.5)-size*.5+radius;
 return length(max(q,0.))+min(max(q.x,q.y),0.)-radius;
}
vec3 studio(vec2 p){
 float x=p.x,y=p.y;
 vec3 room=mix(vec3(.239,.278,.287),vec3(.084,.109,.134),night*.85);
 float windowGlow=exp(-pow((x-175.)/465.,2.)-pow((y-90.)/350.,2.));
 room+=vec3(.119,.122,.100)*windowGlow;
 float table=smoothstep(308.,313.,y);
 vec3 wood=mix(vec3(.19,.162,.140),vec3(.095,.107,.125),night*.74);
 wood+=.044*windowGlow+.014*noise(p*vec2(.035,1.7));
 room=mix(room,wood,table);
 float shadow=exp(-pow((x-558.)/256.,4.)-pow((y-337.)/24.,2.));
 room*=1.-.58*shadow;
 vec2 q=vec2(x,y-.038*(x-310.));
 float back=roundedBox(q,vec2(300.,109.),vec2(500.,207.),45.);
 float body=roundedBox(q,vec2(292.,96.),vec2(498.,218.),44.);
 float front=roundedBox(q,vec2(307.,112.),vec2(465.,194.),38.);
 float inlay=1.-smoothstep(-1.,1.,front);
 vec3 side=mix(vec3(.11,.145,.165),vec3(.35,.46,.49),windowGlow);
 room=mix(room,side,1.-smoothstep(-1.,1.,back));
 vec3 glass=side+vec3(.102,.145,.155)*windowGlow;
 glass+=vec3(.47,.54,.54)*exp(-pow(body/1.55,2.))*mix(.44,1.,windowGlow);
 glass+=vec3(.15,.24,.25)*exp(-pow((front+7.)/5.,2.));
 glass+=vec3(.20,.27,.25)*exp(-pow((q.y-105.)/6.,2.))*windowGlow;
 glass=mix(glass,vec3(.056,.083,.108),inlay);
 room=mix(room,glass,1.-smoothstep(-1.,1.,body));
 room+=.008*(hash(floor(p*1.7))-.5);
 return room;
}
float hills(float x,float u){
 return 258.+.013*(x-520.)-39.*exp(-sq((x-365.)/88.))-22.*exp(-sq((x-703.)/92.))+rough(x,u);
}
float stars(vec2 p,float scale,float freq){
 vec2 v=p*scale,g=floor(v);float h=hash(g);
 vec2 q=fract(v)-vec2(hash(g+8.),hash(g-2.));
 float l=length(q);float gl=1.-smoothstep(.008,.074,l);
 return step(freq,h)*gl*(.45+.45*sin(h*413.+seconds*1.68));
}
vec3 displayColor(vec2 p,vec2 local){
 float x=p.x,y=p.y;
 vec3 c=mix(hi,lo,smoothstep(-.04,.78,local.y));
 float h=hr;
 float k=sat((h-6.)/13.4);
 float X=651.+31.*sin(k*3.14)-76.*smoothstep(.797,.935,k);
 float Y=300.-125.*sin(k*3.14)+24.*smoothstep(.62,.86,k);
 float R=27.+26.*pow(abs(k-.5)*2.,1.2);
 float dist=distance(p,vec2(X,Y));
 float dayvis=smoothstep(5.83,7.,h)*(1.-smoothstep(18.5,19.75,h));
 float halo=exp(-sq(dist/(R*2.5)))*dayvis;
 c+=lightC*halo*.27;
 c+=night*(stars(p,.099,.75)+.64*stars(p,.177,.83));
 vec2 moon=vec2(374.+14.*sin(.32*h),182.+8.*sin(h*.65));
 float m=length(p-moon);
 float eclipse=(1.-smoothstep(18.8,19.8,m))*smoothstep(17.9,18.9,length(p-moon-vec2(7.,-5.)));
 c+=night*vec3(.086,.156,.35)*exp(-sq(m/33.));
 c=mix(c,vec3(.82,.94,1.),night*eclipse);
 float tt=mod(seconds+1.1,6.7);
 vec2 off=p-vec2(600.-142.*tt,159.+42.*tt);
 float meteor=exp(-abs(off.y+off.x*.296)*2.8)*exp(-abs(off.x)*.037)*step(-1.,off.x);
 c+=night*meteor*smoothstep(0.,.3,tt)*(1.-smoothstep(1.15,1.65,tt));
 c=mix(c,vec3(1.,.907+.084*noon+.07*dawn,.608+.276*noon+.12*dawn),dayvis*(1.-smoothstep(R-.46,R+.46,dist)));
 float ridge=hills(x,19.);
 float haz=exp(-sq((y-257.)/38.))*(.24+.34*halo);
 for(int i=0;i<5;i++){
  float n=float(i);
  float edge=ridge;
  if(i==1)edge=269.-31.*exp(-sq((x-369.)/97.))-8.*exp(-sq((x-650.)/54.))+rough(x,6.);
  if(i==2)edge=283.-18.*exp(-sq((x-553.)/87.))-16.*exp(-sq((x-691.)/92.))+rough(x,7.);
  if(i==3)edge=296.-35.*exp(-sq((x-450.)/86.))-17.*exp(-sq((x-732.)/63.))+rough(x,8.);
  if(i==4)edge=302.-39.*exp(-sq((x-270.)/152.))-7.*exp(-sq((x-628.)/86.))+rough(x,9.);
  float soft=.48+.08*n;
  vec3 base=mix(farC,nearC,n*.25);
  base=mix(base,lo,haz*(.97-.184*n));
  base+=.043*(.2+.8*(1.-night))*(noise(p*.048)-.5);
  base+=lightC*halo*(.36-.06*n);
  base+=vec3(.12,.08,.106)*smoothstep(0.,38.,y-edge)*(1.-night*.77);
  c=mix(c,base,smoothstep(edge-soft,edge+soft,y));
 }
 c+=vec3(1.,.435,.236)*.23*exp(-sq((x-X)/116.)-sq((y-266.)/25.))*(dusk+dawn);
 c+=vec3(.68,.79,.98)*(.036+.075*noon)*exp(-sq((x-325.)/7.));
 c+=vec3(.78,.69,1.)*.067*exp(-sq((x-756.)/10.));
 c+=.013*(hash(floor(p*1.7))-.5);
 return c;
}
void main(){
 vec2 px=vec2(gl_FragCoord.x,pixels.y-gl_FragCoord.y);
 vec2 p=(px-origin)/units;
 vec3 rgb=studio(p);
 vec2 s=vec2(p.x-310.,p.y-114.5-.038*(p.x-310.));
 vec2 dims=vec2(459.,184.+s.x*.022);
 vec2 local=s/dims;
 vec2 box=abs(s-dims*.5)-dims*.5+37.;
 float edge=length(max(box,0.))+min(max(box.x,box.y),0.)-37.;
 if(edge<0.)rgb=mix(rgb,displayColor(p,local),smoothstep(0.,10.,-edge));
 frag=vec4(rgb,1.);
}
