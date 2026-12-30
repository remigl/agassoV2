let keys=new Set(),g=game(),paused=false,debug=false,quality=1,ac,auto=true
const label=document.getElementById('status')
function sound(kind,b){
 if(!ac)return
 let now=ac.currentTime,n=ac.createBufferSource(),len=kind==='end'?.85:kind==='step'?.078:.145
 let buf=ac.createBuffer(1,Math.floor(ac.sampleRate*len),ac.sampleRate),data=buf.getChannelData(0)
 for(let i=0;i<data.length;i++){
  let t=i/ac.sampleRate,f=kind==='hit'?330:157
  data[i]=kind==='end'?(Math.random()-.5)*sin(t*3)*(.5+.4*cos(t*71)):((kind==='step'?0:sin(t*f*6.28))+(Math.random()-.5))*exp(-t*36)
 }
 n.buffer=buf
 let pan=ac.createStereoPanner(),gain=ac.createGain()
 pan.pan.value=clip((b.x-g.me.x)/9,-1,1)
 gain.gain.value=(kind==='step'?.075:.28)/(1+abs(b.y-g.me.y)*.07)
 n.connect(gain).connect(pan).connect(ac.destination);n.start()
}
g.sound=sound
function start(){
 ac??=new AudioContext();ac.resume();help.hidden=true;paused=false
}
serve.onclick=()=>{start();if(!g.live)g.tick(step,{x:0,y:0,hit:true});serve.blur()}
onkeydown=e=>{
 let k=e.key.toLowerCase()
 if(e.repeat)return
 keys.add(k)
 if(k===' '){e.preventDefault();start()}
 if(k==='p')paused=!paused
 if(k==='h')paused=!(help.hidden=!help.hidden)
 if(k==='b')debug=!debug
 if(k==='g'){auto=!auto;quality=auto?1:.66}
 if(['1','2','3'].includes(k))g.level=+k-1
}
onkeyup=e=>keys.delete(e.key.toLowerCase())
onblur=()=>{keys.clear();if(g.live)paused=true}
const held=(...a)=>a.some(k=>keys.has(k))
const ctx=hud.getContext('2d')
function overlay(fps,ms){
 if(hud.width!==innerWidth||hud.height!==innerHeight){hud.width=innerWidth;hud.height=innerHeight}
 ctx.clearRect(0,0,hud.width,hud.height)
 dbg.hidden=!debug
 if(!debug)return
 let path=(pts,c)=>{
  ctx.strokeStyle=c;ctx.beginPath()
  for(let a of pts)ctx.lineTo(...project(a))
  ctx.stroke()
 }
 function circle(x,y,z,r,c){
  path(Array.from({length:33},(_,i)=>[x+r*cos(i*PI/16),y+r*sin(i*PI/16),z]),c)
 }
 if(g.live){
  path(g.forecast?.path||[],'#e1ff21')
  let a=g.forecast?.best
  if(a)circle(a.x,a.y,a.z,.28,'red')
  circle(g.home||0,8,.03,.5,'cyan')
 }
 for(let p of [g.me,g.bot,...g.crowd]){
  path([[p.x,p.y,.1],[p.x+p.vx*.48,p.y+p.vy*.48,.1]],'red')
  circle(p.x,p.y,.06,'watch' in p?.45:1.42,'#16ccff')
 }
 dbg.textContent=[fps.toFixed(0)+' FPS · '+ms.toFixed(2)+' ms simulation',g.ai,...Object.entries(g.scores).map(([k,v])=>k+' '+v.toFixed(2))].join('\n')
}
async function main(){
 let render=renderer(...assets)
 let last=performance.now(),acc=0,fps=60
 function loop(now){
  let dt=clip((now-last)/1000,.001,.12);last=now
  fps=mix(fps,1/dt,.05)
  if(auto)quality=clip(quality+(fps<47?-.012:fps>58?.005:0),.64,1)
  let i={x:+held('arrowright','d')-held('arrowleft','q'),y:+held('arrowup','z','w')-held('arrowdown','s'),hit:held(' '),kind:held('a')?'Slice':held('e')?'Lob':held('r')?'Amortie':held('f')?'À plat':'Lift'}
  let before=performance.now(),foot=Math.floor(g.me.phase*2)
  if(!paused)acc+=dt
  while(acc>=step){g.tick(step,i);acc-=step}
  let ms=performance.now()-before
  if(foot!==Math.floor(g.me.phase*2))sound('step',g.me)
  render(g,dt,quality)
  overlay(fps,ms)
  energy.value=g.me.energy;power.value=.45+g.charge
  score.textContent=g.me.score+' · '+g.bot.score
  label.textContent=paused?'Pause · P':!g.live?(g.delay>0?g.message:'Espace pour servir　·　IA '+(g.level+1)):g.last+'　·　'+Math.round(g.me.quality*100)+' %　·　'+(g.turn===g.me&&g.forecast?.best?.t<.3?'Frappez !':g.rally+' frappes')
  requestAnimationFrame(loop)
 }
 requestAnimationFrame(loop)
}
main().catch(e=>{label.textContent=e.message;console.error(e)})
