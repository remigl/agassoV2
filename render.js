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
uniform vec3 cam;
vec3 rot(vec3 a){return a+2.*cross(q.yzw,cross(q.yzw,a)+q.x*a);}
void main(){
 P=pos+rot(v*size); N=rot(n/size); C=color;
 if(shadowPass){
  if(size.x>30. || P.z<0. || P.z>20. || P.y>56. || C.r<0.){gl_Position=vec4(3.,3.,3.,1.);return;}
  P.xy+=P.z*vec2(.73,.45);P.z=.004;
  C=vec3(-2.);
 }
 vec3 a=P-eye;
 D=dot(a.yz,cam.xy);
 gl_Position=vec4(a.x*cam.z, dot(a.yz,vec2(-cam.y,cam.x))*1.85,D*1.0002-.2,D);
}`)
shader(gl.FRAGMENT_SHADER,`
precision highp float;
in vec3 N,C,P;
in float D;
out vec4 frag;
uniform float height;
float noise(vec2 v){vec3 a=fract(v.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
void main(){
 float h=gl_FragCoord.y/height;
 vec3 sky=mix(vec3(1.,.90,.76),vec3(.31,.65,.87),smoothstep(.48,1.14,h));
 if(C.r< -1.5){frag=vec4(.62,.57,.53,1.);return;}
 if(C.r<0.){frag=vec4(sky,1);return;}
 vec3 col=C;
 if(abs(P.z)<.001 && D<70.){
 vec2 uv=P.xy/vec2(1.64,.91);uv.x+=mod(floor(uv.y),2.)*.5;
 vec2 edge=abs(fract(uv)-.5);
 col+=.062*(noise(floor(uv))-.5)+.043*(noise(floor(P.xy*72.))-.5);
 col*=1.-.17*smoothstep(.489,.5,max(edge.x,edge.y))*(1.-smoothstep(4.,42.,D));
 }
 float sun=max(0.,dot(normalize(N),normalize(vec3(-.72,-.44,.95))));
 col*=vec3(.65,.69,.78)+vec3(.54,.46,.32)*sun;
 if(C.g>.98&&C.b<.2)col=C;
 frag=vec4(mix(col,sky,min(.39,1.-exp(-D*.0024))),1);
}`)
gl.linkProgram(prog)
if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog))
gl.useProgram(prog)
gl.enable(gl.DEPTH_TEST)
let loc=k=>gl.getUniformLocation(prog,k)
let shadowLoc=loc('shadowPass'),camLoc=loc('cam'),eyeLoc=loc('eye'),heightLoc=loc('height')
let eye=[0,-16,3.55],pitch=-.103,zoom=1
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
 let data=new Float32Array(13*4096),len=0
 return {add(p,s,q,c){
  data.set(p,len);data.set(s,len+3);data.set(q,len+6);data.set(c,len+10);len+=13
 },draw(fixed=false){
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER,gpu)
  if(!fixed||!this.loaded)gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,len),gl.DYNAMIC_DRAW)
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
function renderer(place,actor){
 let fixed={},dyn={},parts={}
 for(let [k,v] of Object.entries({...place.mesh,...actor.mesh})){
  fixed[k]=batch(v);dyn[k]=batch(v)
 }
 for(let [g,k,c,...a] of place.parts)fixed[k].add(a.slice(0,3),a.slice(3,6),a.slice(6),rgb(c))
 fixed.box.add([0,930,0],[900,1,800],I,[-1,0,0])
 for(let [g,k,c,...a] of actor.parts)(parts[g]??=[]).push([k,c,a.slice(0,3),a.slice(3,6),a.slice(6)])
 function person(p,g,index){
  let npc=index>=0,far=npc&&p.y>4,v=hypot(p.vx,p.vy)
  let theta=npc?(v>.3?Math.atan2(-p.vx,p.vy):Math.atan2(p.x,-p.y)):p.s===1?0:PI
  let root=[cos(theta/2),0,0,sin(theta/2)]
  let hop=npc?0:.09*sin(PI*p.hop/.22)
  let base=[p.x,p.y,hop],phase=p.phase%1
  let palette={'147474':npc?['872f44','fae6c6','2f5481','ed994c','609981','39303c','dbdcdc'][index%7]:p===g.me?'146872':'e64d27','bf764f':npc?['79432d','f1bd92','c77f58'][index%3]:p===g.me?'a7603f':'f2ba8b'}
  function group(name,start=[0,0,0],q=I,len=1){
   for(let [k,c,pos,s,r] of parts[name]){
    if(far&&s[0]<.061)continue
    let at=add(start,rot(q,[pos[0],pos[1],pos[2]*len]))
    dyn[k].add(add(base,rot(root,at)),[s[0],s[1],s[2]*len],mul(root,mul(q,r)),rgb(palette[c]||c))
   }
  }
  let lean=rot([root[0],0,0,-root[3]],[p.vx*.022,p.vy*.022,0])
  let trunk=[lean[0],lean[1],-.045+.025*cos(phase*4*PI)]
  group('base',trunk)
  dyn.oval.add([p.x+.12,p.y+.08,.009],[.44,.25,.009],I,rgb('998779'))
  function bone(name,a,b,l){
   let d=sub(b,a)
   group(name,a,align(d),hypot(...d)/l)
  }
  let ready=!npc&&g.live&&g.turn===p&&g.forecast?.best?.t<.26
  let side=ready?Math.sign((g.ball.x-p.x)*p.s)||1:p.side
  let frame=ready?clip(20-g.forecast.best.t*60,2,19):min(40,p.swing*100)
  for(let i=0;i<2;i++){
   let s=i*2-1,f=(phase+i*.5)%1
   let [,stride,lift]=actor.clips.walk[Math.floor(f*40)]
   let shoe=[s*(npc?.12:.235)+lean[0]*stride*9,lean[1]*stride*9,.074+(lift-.07)*min(1,v)]
   let hip=add(trunk,[s*.105,0,.94])
   let knee=add(scale(add(hip,shoe),.5),[s*.04,.13,.01])
   bone('thigh'+i,hip,knee,.43);bone('shin'+i,knee,shoe,.42);group('shoe'+i,shoe)
   let shoulder=add(trunk,[s*.21,0,1.4])
   let hand=[s*.26,-stride*min(v,1),.85]
   if(npc&&p.watch)hand=[s*(.12+.09*sin(g.time*13)),.33,g.delay>0?1.55:1.2]
   if(!npc&&i===1){
    let [x,y,z]=actor.clips.swing[Math.round(frame)]
    let blend=clip(1-abs(frame-20)/11,0,1)
    let height=ready?g.forecast.best.z:p.contact||1.15
    hand=[x*side,y,z+blend*(height-1.17)*.72]
    if(side<0)hand[0]=max(-.39,hand[0])
    let dir=[side*.87,.17,mix(.68,(height-1.15)*.71,blend)]
    if(p.impact&&frame>=20&&frame<31){
     let target=sub(p.impact,scale(dir,.47/hypot(...dir)))
     hand=hand.map((v,j)=>mix(v,target[j],blend))
    }
    group('bat',hand,align(dir))
   }
   let elbow=add(scale(add(shoulder,hand),.5),[s*.09,-.09,-.09])
   bone('arm'+i,shoulder,elbow,.32);bone('wrist'+i,elbow,hand,.32)
  }
 }
 return (g,dt,quality)=>{
  let p=g.me,b=g.ball,t=1-exp(-5*dt)
  eye[0]=mix(eye[0],p.x*.76+(g.live?b.x*.14:0),t)
  eye[1]=mix(eye[1],p.y-7.3-(g.live?abs(b.x-p.x)*.18:0),t)
  pitch=mix(pitch,-.102+(g.live?max(0,b.z-2)*.012:0),t)
  let w=Math.round(innerWidth*quality),h=Math.round(innerHeight*quality)
  if(view.width!==w||view.height!==h){view.width=w;view.height=h;gl.viewport(0,0,w,h)}
  gl.uniform3fv(eyeLoc,eye);gl.uniform3f(camLoc,cos(pitch),sin(pitch),1.85*h/w)
  gl.uniform1f(heightLoc,h)
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.uniform1i(shadowLoc,0)
  for(let a of Object.values(fixed))a.draw(true)
  person(p,g,-1);person(g.bot,g,-1)
  g.crowd.forEach((a,i)=>{if(a.y>eye[1]&&abs(a.x-eye[0])<(a.y-eye[1])*w/h*.58+1)person(a,g,i)})
  let ball=g.live?[b.x,b.y,b.z]:[p.x-.42,p.y+.39,1]
  let r=.069+.002*(ball[1]-eye[1])
  dyn.oval.add(ball,[r,r,r],I,rgb('deff13'))
  dyn.oval.add([ball[0],ball[1],.015],[.115,.09,.014],I,rgb('776755'))
  gl.uniform1i(shadowLoc,1)
  for(let a of Object.values(fixed))a.draw(true)
  for(let a of Object.values(dyn))a.draw(true)
  gl.uniform1i(shadowLoc,0)
  for(let a of Object.values(dyn))a.draw()
 }
}
