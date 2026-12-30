const gl=view.getContext('webgl2',{antialias:true,alpha:false})
if(!gl)document.getElementById("status").textContent="WebGL 2 requis"
if(!gl)throw Error('WebGL 2 requis')
const prog=gl.createProgram()
function shader(type,source){
 let sh=gl.createShader(type)
 gl.shaderSource(sh,'#version 300 es\n'+source)
 gl.compileShader(sh)
 if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
 gl.attachShader(prog,sh)
}
shader(gl.VERTEX_SHADER,`
layout(location=0) in vec3 v;
layout(location=1) in vec3 n;
layout(location=2) in vec3 pos;
layout(location=3) in vec3 size;
layout(location=4) in vec4 q;
layout(location=5) in vec3 color;
out vec3 N,C,P;
out float D;
uniform vec3 eye;
uniform bool shadowPass;
uniform bool mirror;
uniform vec3 cam;
vec3 rot(vec3 a){return a+2.*cross(q.yzw,cross(q.yzw,a)+q.x*a);}
void main(){
 P=pos+rot(v*size); N=rot(n/size); C=color;
 if(shadowPass){
  if(size.x>30. || pos.z<0. || pos.z>18. || pos.y>56. || C.r<0.){gl_Position=vec4(3.,3.,3.,1.);return;}
  P.xy+=P.z*vec2(.88,-2.61);P.z=.004;
  C=vec3(-2.);
 }
 vec3 a=P-eye;
 if(mirror){
  if(size.x>30. && C.r>0.){gl_Position=vec4(3.,3.,3.,1.);return;}
  a.z=-P.z-eye.z;
 }
 D=dot(a.yz,cam.xy);
 gl_Position=vec4(a.x*cam.z, dot(a.yz,vec2(-cam.y,cam.x))*1.85,D*1.0002-.2,D);
}`)
shader(gl.FRAGMENT_SHADER,`
precision highp float;
in vec3 N,C,P;
in float D;
out vec4 frag;
uniform float height;
uniform vec3 eye;
uniform bool mirror;
float hash(vec2 v){
 vec3 a=fract(v.xyx*.1031);a+=dot(a,a.yzx+33.33);
 return fract((a.x+a.y)*a.z);
}
float noise(vec2 v){
 vec2 p=floor(v),f=fract(v); f=f*f*(3.-2.*f);
 return mix(mix(hash(p),hash(p+vec2(1,0)),f.x),mix(hash(p+vec2(0,1)),hash(p+1.),f.x),f.y);
}
float fbm(vec2 p){
 return .55*noise(p)+.28*noise(p*2.14)+.13*noise(p*4.25)+.04*noise(p*9.);
}
void main(){
 vec3 ray=normalize(P-eye);
 vec3 sun=normalize(vec3(-.338,1.,.254));
 float delta=length(ray-sun);
 float halo=exp(-delta*5.);
 vec3 gold=vec3(1.,.63,.25);
 vec3 haze=vec3(.99,.713,.54)+gold*halo*.27;
 if(C.r< -.5&&C.r> -1.5){
   float t=smoothstep(.03,.52,ray.z);
   vec3 sky=mix(haze,vec3(.174,.333,.504),pow(t,.64));
   vec2 st=ray.xy/max(.03,ray.z)*vec2(.92,1.53);
   float cloud=smoothstep(.46,.79,fbm(st)+.08*fbm(6.*st));
   sky=mix(sky,mix(vec3(1.,.683,.52),vec3(.53,.48,.56),t),cloud*.84);
   sky+=gold*halo*.68+vec3(1.,.88,.58)*(.65*exp(-delta*22.)+1.-smoothstep(.017,.019,delta));
   frag=vec4(sky+.006*(hash(gl_FragCoord.xy)-.5),1);return;
 }
 vec3 n=normalize(N);
 bool shade=C.r< -1.5;
 bool stone=abs(P.z)<.001 || shade;
 vec3 col=C;
 float alpha=1.;
 if(stone){
   vec2 uv=P.xy/vec2(1.82,.97);uv.x+=mod(floor(uv.y),2.)*.5;
   vec2 edge=abs(fract(uv)-.5);
   vec2 fw=max(fwidth(uv),vec2(.001));
   vec2 seam=smoothstep(.496-fw*.62,.499+fw*.3,edge);
   float pits=hash(floor(P.xy*138.));
   float stoneNoise=fbm(P.xy*vec2(.85,1.3));
   float mineral=noise(P.xy*14.)+.47*noise(P.xy*38.);
   float wet=smoothstep(.39,.74,stoneNoise+.12*(mineral-.67));
   float sunpath=exp(-abs(ray.x/max(.1,ray.y)+.338)*7.);
   col=mix(vec3(.414,.399,.424),vec3(.85,.672,.48),.51+.39*sunpath);
   col+=.098*(hash(floor(uv))-.5)+.095*(mineral-.69)+.063*(pits-.5);
   col*=1.-.33*max(seam.x,seam.y)*(1.-smoothstep(16.,62.,D));
   col+=gold*sunpath*(.06+.46*wet)*(.56+pits*.71);
   if(shade)col=col*vec3(.51,.6,.81)+vec3(.049,.058,.081);
   else alpha=1.-(.05+.32*wet)*smoothstep(3.,16.,D);
 }else{
   float diffuse=max(0.,dot(n,sun));
   float rim=pow(1.-abs(dot(n,ray)),3.);
   float skyLight=.5+.5*n.z;
   col*=vec3(.40,.47,.61)+skyLight*vec3(.22,.23,.23)+diffuse*vec3(1.04,.71,.37);
   col+=gold*rim*(.055+.26*diffuse)+.018*(hash(gl_FragCoord.xy)-.5);
   if(C.r>.995&&C.g>.71&&C.b<.83)col=vec3(1.,.855,.48);
   if(C.g>.98&&C.b<.2)col=vec3(.87,1.,.04);
 }
 float fog=min(.32,1.-exp(-D*.0052));
 col=mix(col,haze,fog);
 col+=gold*halo*(.18+.1*smoothstep(4.,25.,D));
 if(mirror)col=col*.78+vec3(.1,.085,.12);
 frag=vec4(col,alpha);
}
`)
gl.linkProgram(prog)
if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog))
gl.useProgram(prog)
gl.enable(gl.DEPTH_TEST)
let loc=k=>gl.getUniformLocation(prog,k)
let mirrorLoc=loc('mirror'),shadowLoc=loc('shadowPass'),camLoc=loc('cam'),eyeLoc=loc('eye'),heightLoc=loc('height')
let eye=[0,-16,3.05],pitch=-.103,zoom=1
function project([x,y,z]){
 let d=(y-eye[1])*cos(pitch)+(z-eye[2])*sin(pitch)
 return [innerWidth/2+(x-eye[0])*innerHeight*.925/d,innerHeight/2-((z-eye[2])*cos(pitch)-(y-eye[1])*sin(pitch))*innerHeight*.925/d]
}
function buffer(){
 let b=gl.createBuffer()
 gl.bindBuffer(gl.ARRAY_BUFFER,b)
 return b
}
function batch(vertices){
 if(vertices.i)vertices=vertices.i.map(i=>vertices.v[i])
 let vao=gl.createVertexArray()
 gl.bindVertexArray(vao)
 buffer()
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices.flat()),gl.STATIC_DRAW)
 let gpu
 for(let [i,n,offset] of [[0,3,0],[1,3,3],[2,3,0],[3,3,3],[4,4,6],[5,3,10]]){
  if(i===2)gpu=buffer()
  gl.enableVertexAttribArray(i)
  gl.vertexAttribPointer(i,n,gl.FLOAT,false,i<2?24:52,offset*4)
  if(i>=2)gl.vertexAttribDivisor(i,1)
 }
 let data=new Float32Array(13*10000),len=0
 return {add(p,s,q,c){
  data.set(p,len);data.set(s,len+3);data.set(q,len+6);data.set(c,len+10);len+=13
 },draw(fixed=false){
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER,gpu)
  if(!this.loaded)gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,len),gl.DYNAMIC_DRAW)
  this.loaded=fixed
  gl.drawArraysInstanced(gl.TRIANGLES,0,vertices.length,len/13)
  if(!fixed)len=0
 }}
}
const I=[1,0,0,0],colors={}
function rgb(c){return colors[c]??=c.match(/../g).map(a=>parseInt(a,16)/255)}
function mul([a,b,c,d],[w,x,y,z]){
 return [a*w-b*x-c*y-d*z,a*x+b*w+c*z-d*y,a*y+c*w+d*x-b*z,a*z+d*w+b*y-c*x]
}
function rot(q,v){return mul(mul(q,[0,...v]),[q[0],-q[1],-q[2],-q[3]]).slice(1)}
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),scale=(a,t)=>a.map(v=>v*t)
function align([x,y,z]){
 let r=hypot(x,y,z)+z,n=hypot(r,x,y)
 return n<.000001?[0,1,0,0]:[r/n,-y/n,x/n,0]
}
function axis(i,angle){
 let q=[cos(angle/2),0,0,0]
 q[i+1]=sin(angle/2)
 return q
}
function renderer(place,actor){
 let fixed={},dyn={},parts={}
 for(let [k,v] of Object.entries({...place.mesh,...actor.mesh})){
  if(place.mesh[k])fixed[k]=batch(v)
  if(actor.mesh[k])dyn[k]=batch(v)
 }
 for(let [g,k,c,...a] of place.parts)fixed[k].add(a.slice(0,3),a.slice(3,6),a.slice(6),rgb(c))
 fixed.box.add([0,930,0],[900,1,800],I,[-1,0,0])
 for(let [g,k,c,...a] of actor.parts)(parts[g]??=[]).push([k,c,a.slice(0,3),a.slice(3,6),a.slice(6)])
 function person(p,g,index){
  const npc=index>=0,far=npc&&p.y>4,v=hypot(p.vx,p.vy)
  const theta=npc?(v>.3?Math.atan2(-p.vx,p.vy):Math.atan2(p.x,-p.y)):p.s===1?0:PI
  const root=axis(2,theta)
  const hop=npc?0:.078*sin(PI*p.hop/.22)
  const base=[p.x,p.y,hop],phase=p.phase%1
  const palette={'147474':npc?['842a38','e5ccb1','324960','bb7333','346a66','453849','e1ddc6'][index%7]:p===g.me?'12777c':'d64423','bf764f':npc?['79432d','f1bd92','c77f58'][index%3]:p===g.me?'bb7044':'efb38b'}
  if(npc){
   palette['ef5821']=['352e29','e9e3cf','23242f','412c24'][index%4]
   palette['172135']=['292333','324158','8e795b','364453','4f4947'][index%5]
   palette['362124']=['472618','241b18','a76b3f','655549'][index%4]
  }
  function group(name,start=[0,0,0],q=I,len=1){
   for(let [k,c,pos,s,r] of parts[name]){
    if(npc&&k==='band'||far&&s[0]<.061)continue
    let pants=npc&&index%4!==1&&['quad','calf','sock'].includes(k)
    let tint=pants?palette['172135']:palette[c]||c
    let at=add(start,rot(q,[pos[0],pos[1],pos[2]*len]))
    dyn[k].add(add(base,rot(root,at)),[s[0],s[1],s[2]*len],mul(root,mul(q,r)),rgb(tint))
   }
  }
  const moving=clip(v/2,0,1)
  const ready=!npc&&g.live&&g.turn===p&&g.forecast?.best?.t<.32
  const side=ready?Math.sign((g.ball.x-p.x)*p.s)||1:p.side
  const frame=ready?clip(20-g.forecast.best.t*56,1,19):min(40,p.swing*92)
  const blend=npc?0:clip(1-abs(frame-20)/12,0,1)
  const height=ready?g.forecast.best.z:p.contact||1.15
  const swing=side*sin((frame-20)*PI/19)*sin(frame*PI/40)
  const lean=rot(axis(2,-theta),[p.vx*.016,p.vy*.016,0])
  const sink=npc?.012:.085+max(0,1.05-height)*.25*blend
  const trunk=[0,0,-sink-.042*moving*abs(cos(phase*2*PI))+.007*sin(g.time*3+index)]
  const chest=mul(axis(2,npc?.11*sin(phase*PI*2):.82*swing-.14),mul(axis(1,lean[0]+blend*side*.17),axis(0,-lean[1]-(npc?.03:.17))))
  const pivot=[0,0,.96]
  const origin=add(trunk,sub(pivot,rot(chest,pivot)))
  const torso=a=>add(origin,rot(chest,a))
  group('pelvis',trunk)
  group('base',origin,chest)
  if(!npc)group('detail',origin,chest)
  const neck=[0,0,1.49]
  const look=axis(2,npc?0:clip((p.x-g.ball.x||0)*p.s*.12,-.64,.64))
  const head=sub(torso(neck),rot(look,neck))
  group('head',head,look)
  if(npc&&index%3===1)group('locks',head,look)
  else if(!far)group('curls',head,look)
  if(npc&&index%4===0)group('pack',origin,chest)
  const photo=npc&&p.watch&&index%2===0&&g.delay<=0
  if(photo)group('phone',trunk)
  if(!npc)group('ties',head,look)
  dyn.oval.add([p.x,p.y,.009],[.36,.18,.009],I,rgb('584941'))
  function bone(name,a,b){
   let d=sub(b,a)
   group(name,a,align(d),hypot(...d)/actor.lengths[name])
  }
  function solve(a,b,pole,len){
   let d=sub(b,a),distance=hypot(...d)
   let u=scale(d,1/max(.0001,distance))
   let perp=sub(pole,scale(u,u.reduce((r,x,i)=>r+x*pole[i],0)))
   return add(scale(add(a,b),.5),scale(perp,sqrt(max(.0002,len*len-distance*distance*.25))/max(.001,hypot(...perp))))
  }
  for(let i=0;i<2;i++){
   let s=i*2-1,f=(phase+i*.5)%1
   let [,stride]=actor.clips.walk[Math.floor(f*40)]
   let travel=rot(axis(2,-theta),[p.vx/(v||1),p.vy/(v||1),0])
   let stance=npc?.105:.255-.1*moving
   let shoe=add([s*stance,s*(npc?0:-.08),.073],scale(travel,stride*moving))
   shoe[2]+=.16*moving*max(0,-sin(f*2*PI))
   if(!npc){
    p.feet??=[null,null]
    let world=add(base,rot(root,shoe))
    if(f<.5&&v>.25&&!hop){
     let lock=p.feet[i]??=world
     if(hypot(...sub(lock,world))<.32)shoe=rot(axis(2,-theta),sub(lock,base))
     else p.feet[i]=world
    }else p.feet[i]=null
   }
   let hip=add(trunk,[s*.105,0,.94])
   let knee=solve(hip,shoe,[s*.31,1,0],actor.lengths['thigh'+i])
   bone('thigh'+i,hip,knee);bone('shin'+i,knee,shoe)
   let foot=axis(2,-s*(npc?.07:.32))
   group('shoe'+i,shoe,foot)
   if(!npc)group('lace'+i,shoe,foot)
   let shoulder=torso([s*.214,0,1.408])
   let hand=add(trunk,[s*.255,-stride*moving,.828])
   if(!npc)hand=add(trunk,[s*.205,.46,1.21+.08*swing])
   if(npc&&p.watch)hand=[s*(.093+.084*sin(g.time*13)),.38,g.delay>0?1.55:1.2]
   if(photo)hand=add(trunk,[s*.077,.402,1.494])
   let dir
   if(!npc&&i===1){
    let [x,y,z]=actor.clips.swing[Math.round(frame)]
    let active=sin(PI*frame/40)
    let target=[x*side,y+.09,z+blend*(height-1.17)*.72]
    hand=hand.map((u,j)=>mix(u,target[j],active))
    dir=[mix(-.32,side*.88,active),.24,mix(.77,(height-1.15)*.71,blend)]
    if(p.impact&&frame>=20&&frame<32){
     const reach=sub(p.impact,shoulder)
     dir=dir.map((u,j)=>mix(u,reach[j],blend))
     target=sub(p.impact,scale(dir,.47/max(.01,hypot(...dir))))
     hand=hand.map((u,j)=>mix(u,target[j],blend))
    }
   }
   let reach=sub(hand,shoulder)
   hand=add(shoulder,scale(reach,min(1,.65/max(.001,hypot(...reach)))))
   if(dir)group('bat',hand,align(dir))
   let elbow=solve(shoulder,hand,[s*.6,-.64,-1],actor.lengths['arm'+i])
   bone('arm'+i,shoulder,elbow);bone('wrist'+i,elbow,hand)
  }
 }
 return (g,dt,quality)=>{
  let p=g.me,b=g.ball,t=1-exp(-5*dt)
  if(!g.live&&!p.score&&!g.bot.score){
   eye[2]=mix(eye[2],2.42,t)
  }else eye[2]=mix(eye[2],3.05,t)
  eye[0]=mix(eye[0],p.x*.76+(g.live?b.x*.14:0),t)
  eye[1]=mix(eye[1],p.y-6.55-(g.live?abs(b.x-p.x)*.18:0),t)
  pitch=mix(pitch,-.089+(g.live?max(0,b.z-2)*.012:0),t)
  let w=Math.round(innerWidth*quality),h=Math.round(innerHeight*quality)
  if(view.width!==w||view.height!==h){view.width=w;view.height=h;gl.viewport(0,0,w,h)}
  gl.uniform3fv(eyeLoc,eye);gl.uniform3f(camLoc,cos(pitch),sin(pitch),1.85*h/w)
  gl.uniform1f(heightLoc,h)
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  person(p,g,-1);person(g.bot,g,-1)
  g.crowd.forEach((a,i)=>{if(a.y>eye[1]&&abs(a.x-eye[0])<(a.y-eye[1])*w/h*.58+1)person(a,g,i)})
  let ball=g.live?[b.x,b.y,b.z]:[p.x-.42,p.y+.39,1]
  if(g.live){
   for(let j=1;j<=6;j++){
    const a=.0028*j,r=.052*(1-j/8)
    dyn.oval.add([b.x-b.vx*a,b.y-b.vy*a,b.z-b.vz*a],[r,r,r],I,rgb('c7ee34'))
   }
  }
  for(const a of g.dust){
   let r=.015*a.life
   dyn.oval.add([a.x,a.y,a.z],[r,r,r],I,rgb('f6c68c'))
  }
  let r=.069+.002*(ball[1]-eye[1])
  dyn.oval.add(ball,[r,r,r],I,rgb('deff13'))
  dyn.oval.add([ball[0],ball[1],.015],[.115,.09,.014],I,rgb('776755'))
  const scenery=Object.values(fixed),cast=Object.values(dyn)
  gl.uniform1i(shadowLoc,0)
  if(quality>.72){
   gl.uniform1i(mirrorLoc,1)
   for(let a of scenery)a.draw(true)
   for(let a of cast)a.draw(true)
   gl.clear(gl.DEPTH_BUFFER_BIT)
   gl.uniform1i(mirrorLoc,0)
   gl.enable(gl.BLEND)
   gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
  }
  for(let a of scenery)a.draw(true)
  gl.disable(gl.BLEND)
  gl.uniform1i(shadowLoc,1)
  for(let a of scenery)a.draw(true)
  for(let a of Object.values(dyn))a.draw(true)
  gl.uniform1i(shadowLoc,0)
  for(let a of Object.values(dyn))a.draw()
 }
}
