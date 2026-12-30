const assert=require('node:assert')
const {game,move,player,step,predict,fly}=new Function(require('fs').readFileSync('sim.js','utf8')+';return {game,move,player,step,predict,fly}')()
let p=player(1)
for(let i=0;i<60;i++)move(p,5,0,step)
move(p,-5,0,step)
assert(p.vx>6)
let b={x:0,y:0,z:.04,vx:2,vy:0,vz:-29,wx:0,wy:0,wz:0,hits:0}
assert(fly(b,step)&&b.z>.034&&b.vz>0)
let g=game(()=>.51)
for(let i=0;i<500;i++){
 g.tick(step,{x:0,y:0,hit:true})
 if(i%60===0)console.log(i,g.rally,g.ai,g.ball.y,g.ball.z,g.bot.y,g.last)
}
assert(Object.keys(g.scores).length===8)
let rally=game(()=>.51),longest=0
for(let i=0;i<1200;i++){
 let aim=rally.forecast?.best
 let dx=aim&&rally.turn===rally.me?aim.x-rally.me.x:0
 rally.tick(step,{x:Math.abs(dx)>1.12?Math.sign(dx):0,y:0,hit:true})
 longest=Math.max(longest,rally.rally)
}
console.log('Longest assisted test rally',longest)
assert(longest>=3)
assert(g.bot.score>=1)
for(let type of ['Slice','Lob','Amortie','Lift','À plat']){
 let match=game()
 for(let j=0;j<320;j++){
  match.tick(step,{x:0,y:0,hit:true,kind:type})
  assert(Number.isFinite(match.ball.x)&&match.ball.z>=.034)
 }
}
