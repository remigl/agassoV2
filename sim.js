const {hypot,abs,min,max,sin,cos,PI,exp,sqrt}=Math
const clip=(x,l,h)=>max(l,min(h,x)), mix=(a,b,t)=>a+(b-a)*t
const step=1/120
function player(s){
 return {s,x:0,y:-8*s,vx:0,vy:0,energy:1,phase:0,swing:1,side:1,hop:0,score:0,quality:1}
}
function move(p,x,y,dt){
 let n=hypot(x,y), speed=5.1+2.6*p.energy
 let scale=min(speed,sqrt(33*n),n*10)/(n||1)
 let ax=x*scale-p.vx,ay=y*scale-p.vy
 let a=min(1,(p.vx*x+p.vy*y<0?15:21)*dt/(hypot(ax,ay)||1))
 p.vx+=ax*a;p.vy+=ay*a
 p.x+=dt*p.vx;p.y+=dt*p.vy
 let v=hypot(p.vx,p.vy)
 p.phase+=dt*v/2.35
 p.energy=clip(p.energy+dt*(.055-.014*v),0,1)
 p.swing+=dt;p.hop=max(0,p.hop-dt)
}
const surfaces={stone:[.76,.18],wood:[.61,.26]}
function fly(b,dt,material='stone'){
 let {vx,vy,vz,wx,wy,wz}=b,k=.019*hypot(vx,vy,vz)
 b.vx+=dt*(.00068*(wy*vz-wz*vy)-k*vx)
 b.vy+=dt*(.00068*(wz*vx-wx*vz)-k*vy)
 b.vz+=dt*(.00068*(wx*vy-wy*vx)-9.81-k*vz)
 let t=b.vz<0?clip((.034-b.z)/b.vz,0,dt):dt
 b.x+=t*b.vx;b.y+=t*b.vy;b.z+=t*b.vz
 if(t===dt)return false
 let [e,mu]=surfaces[material],dx=b.vx-.034*b.wy,dy=b.vy+.034*b.wx
 let f=min(.285,mu*(1+e)*abs(b.vz)/(hypot(dx,dy)||1))
 b.vx-=dx*f;b.vy-=dy*f;b.wx-=dy*f*73;b.wy+=dx*f*73
 b.vz*=-e;b.hits++
 b.x+=(dt-t)*b.vx;b.y+=(dt-t)*b.vy;b.z=.034+(dt-t)*b.vz
 return true
}
function predict(ball,p){
 let b={...ball},path=[],best=null,cost=Infinity
 for(let i=1;i<320;i++){
  fly(b,step)
  if(i%5===0)path.push([b.x,b.y,b.z])
  if(b.hits>=2)break
  if(b.z<.26||b.z>2.42||p.s*b.y>-.6)continue
  let t=i*step,dx=b.x-p.x,dy=b.y-p.y-.42*p.s
  let reach=hypot(max(0,abs(dx)-.93),dy)
  let brake=max(0,-(p.vx*dx+p.vy*dy)/(hypot(dx,dy)||1))/15
  let c=abs(dy)+abs(b.z-1)*.7+max(0,reach/(5+2*p.energy)+brake-t)*6
  if(c<cost){best={x:b.x,y:b.y,z:b.z,t};cost=c}
 }
 return {path,best}
}
function game(random=Math.random){
 let me=player(1),bot=player(-1),ball={},crowd=[],memory=[0,0],time=0
 let g={dust:[],me,bot,ball,crowd,memory,time,live:false,delay:0,turn:me,ai:'Observation',scores:{},level:1,charge:0,rally:0,sound:()=>{}}
 for(let i=0;i<42;i++){
  let s=i%2?1:-1
  crowd.push({...player(s),x:s*(6+random()*11),y:random()*34-14,dir:random()<.5?1:-1,watch:i%3===0})
 }
 function people(dt){
  for(let a of crowd){
   let vx=0,vy=a.watch?0:a.dir*1.14
   if(abs(a.y)>19)a.dir=-Math.sign(a.y)
   if(abs(a.x)<5.5||abs(a.x)>18)vx=(9*Math.sign(a.x)-a.x)*.5
   function avoid(b,r){
    let x=a.x-b.x,y=a.y-b.y,d=hypot(x,y)||.001
    if(d<r){vx+=x*(r-d)*6/d;vy+=y*(r-d)*6/d}
   }
   for(let b of crowd)if(a!==b)avoid(b,.89)
   for(let p of [bot,me])avoid(p,1.9)
   if(ball.z<2.5)avoid({x:ball.x+.15*ball.vx,y:ball.y+.15*ball.vy},2.4)
   for(let y=-16;y<=29;y+=9){
    avoid({x:Math.sign(a.x)*10,y:clip(a.y,y-1.3,y+1.3)},.85)
    avoid({x:Math.sign(a.x)*12,y},.64)
   }
   move(a,vx*.09,vy*.09,dt)
  }
 }
 function decide(){
  let b=bot,future=me.x+.32*me.vx
  let gap=future>0?-1:1,behind=-Math.sign(me.vx||-gap)
  let balance=b.energy-.06*hypot(b.vx,b.vy),deep=-me.y
  let side=gap*3.6
  let options=[
   ['Croisé',-Math.sign(b.x||1)*3.9,8,.53],
   ['Ligne',clip(b.x,-4,4),9,.49],
   ['Contre-pied',behind*3.4,8,.3+.11*abs(me.vx)],
   ['Amortie',gap*2,3,(deep-6)*.18+.28*balance],
   ['Lob',side,10,(6-deep)*.22],
   ['Passing',side,7,(7-deep)*.15+.1],
   ['Défense',0,9,.78-balance],
   ['Attaque',side,9,.28+.44*balance]]
  g.scores={}
  for(let o of options){
   let risk=abs(o[1]-b.x)*.045+(1-b.quality)*.35
   o[3]+=abs(o[1]-future)*.075+memory[+(o[1]>0)]*.09-risk+random()*(.65-.18*g.level)
   for(let a of crowd)if(hypot(a.x-o[1],a.y+o[2])<1.6)o[3]-=.6
   g.scores[o[0]]=o[3]
  }
  let [kind,x,y]=options.sort((a,b)=>b[3]-a[3])[0]
  return [kind,x+(random()-.5)*(1.7-.58*g.level),y]
 }
 function shoot(p,input,serve=false){
  let s=p.s,b=ball
  let [kind,x,y]=p===bot?decide():[input.kind||'Lift',input.x*3.95+me.x*.18,8]
  if(serve)Object.assign(b,{x:p.x+.96,y:p.y+.41,z:1.16,vx:0,vy:0,vz:0})
  if(b.z>1.92&&kind!=='Lob')kind='Smash'
  else if(!serve&&!b.hits&&kind==='Lift')kind='Volée'
  let short=kind==='Amortie',high=['Lob','Défense'].includes(kind)
  if(short)y=3
  let power=p===bot?.78:clip(.48+g.charge,.48,1)
  let speed=(short?10:high?13:kind==='Smash'?26:kind==='Slice'?15:16+6*power)*(.81+.19*p.quality)
  speed+=min(1.6,abs(b.vy)*.075)
  let distance=max(3,y-b.y*s),t=distance/speed
  if(high)t=max(1.35,t)
  t=max(t,.38)
  let spin=kind==='Slice'||short?90:kind==='Lift'?-145:-25
  let error=(1-p.quality)*(random()-.5)*3
  Object.assign(b,{vx:(x-b.x+error)/t*1.14,vy:s*distance/t*1.14,vz:(4.91-spin*.00032*distance/t)*t-b.z/t+.79,wx:s*spin,wy:0,wz:p===bot?x*5:input.x*22||0,hits:0})
  p.impact=[(b.x-p.x)*s,(b.y-p.y)*s,b.z]
  p.swing=.2;p.side=Math.sign((b.x-p.x)*s)||1;p.contact=b.z
  g.turn=s===1?bot:me;g.turn.hop=.22;g.live=true;g.rally++;g.last=kind
  g.react=time+.32-.09*g.level+random()*.085;g.plan=null;g.scan=0
  g.bias=(random()-.5)*(.85-.3*g.level)
  g.buffer=0;g.charge=0;g.sound('hit',b)
 }
 g.tick=(dt,i={x:0,y:0})=>{
  time+=dt;g.time=time;g.delay-=dt
  people(dt)
  for(let n=g.dust.length-1;n>=0;n--){
   let a=g.dust[n]
   a.life-=dt*3.2;a.z+=a.v*dt;a.v-=dt*3;a.x+=dt*a.dx;a.y+=dt*a.dy
   if(a.life<=0||a.z<0)g.dust.splice(n,1)
  }
  if(!g.live){
   for(let p of [me,bot])move(p,-p.x,-8*p.s-p.y,dt)
   if(i.hit&&g.delay<=0)shoot(me,i,true)
   return
  }
  let b=ball,p=g.turn
  if(fly(b,dt))g.sound('bounce',b)
  if(b.hits>=2||abs(b.y)>21||abs(b.x)>14){
   let winner=p===me?bot:me
   winner.score++;g.live=false;g.delay=1.3;g.rally=0;g.charge=0;g.sound('end',b)
   if(p===me)memory[+(b.x>0)]=min(5,memory[+(b.x>0)]+1)
   g.message=winner===me?'Point pour vous':'Point adverse'
   return
  }
  if(time>g.scan){
   g.forecast=predict(b,p);g.scan=time+.05
   if(p===bot&&time>g.react)g.plan=g.forecast.best
  }
  let target=g.forecast.best
  let dx=i.x*5,dy=i.y*5
  if(i.hit&&p===me)g.buffer=time+.15
  if(!i.hit&&p===me&&time>g.buffer)g.charge=max(0,g.charge-2*dt)
  if(p===me&&target){
   if(!i.x)dx=clip(target.x-me.x-.86*Math.sign(target.x-me.x),-.21,.21)
   if(!i.y)dy=clip(target.y-me.y-.4,-.17,.17)
   if(i.hit)g.charge=min(.55,g.charge+dt)
  }
  function drive(a,x,y){
   if(abs(a.x)>7.8)x=-a.x
   if(a.s*a.y>-.95)y=-a.s*2
   if(a.s*a.y< -13)y=a.s*2
   const brake=x*a.vx+y*a.vy<0&&hypot(a.vx,a.vy)>4.4
   if(brake&&g.dust.length<40){
    for(let n=0;n<3;n++)g.dust.push({x:a.x,y:a.y,z:.028,dx:a.vx*.27+sin(time*420+n),dy:a.vy*.24+cos(320*time+n),v:.42+.18*n,life:1})
   }
   move(a,x,y,dt)
  }
  drive(me,dx,dy)
  let a=g.plan
  g.home=clip(me.x*.39+me.vx*.12,-3,3)
  if(bot.swing<.33)g.ai='Accompagnement'
  else if(p!==bot)g.ai='Replacement'
  else if(!a)g.ai=bot.hop>0?'Reprise':'Anticipation'
  else g.ai=a.t<.21?'Préparation':abs(a.x-bot.x)>3?'Défense':a.t<.5?'Ajustement':'Interception'
  if(p===bot&&a){
   if(!g.approach)g.approach=Math.sign(a.x-bot.x)||1
   drive(bot,a.x-.9*g.approach+g.bias-bot.x,a.y+.42-bot.y)
  }else{
   g.approach=0
   drive(bot,g.home-bot.x,8-bot.y)
  }
  let lateral=abs(b.x-p.x),front=(b.y-p.y)*p.s
  let miss=hypot(lateral-.96,front-.42,(b.z-1.15)*.37)
  if((p===bot?a:(i.hit||time<g.buffer))&&front>-.17&&front<1.08&&b.z>.21&&b.z<2.31&&lateral<1.42){
   if(front<.52||b.z<.39||lateral>1.33){
    p.quality=clip(1.15-miss*.53-.043*hypot(p.vx,p.vy)+.09*p.energy,0,1)
    shoot(p,i)
   }
  }
 }
 return g
}
