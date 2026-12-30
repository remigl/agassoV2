const fs=require('node:fs'),assert=require('node:assert')
const read=file=>fs.readFileSync(file,'utf8')
let calls=0
const gl=new Proxy({
 getShaderParameter:()=>true,getProgramParameter:()=>true,
 bufferData:(_,data)=>assert(data.every(Number.isFinite)),
 drawArraysInstanced:()=>calls++
},{get:(obj,key)=>obj[key]||(()=>{})})
let {game,step,renderer}=new Function('view','innerWidth','innerHeight',read('sim.js')+'\n'+read('render.js')+'\nreturn {game,step,renderer}')({getContext:()=>gl},1280,720)
let render=renderer(...['place','actor'].map(k=>JSON.parse(read(k+'.json'))))
let g=game(()=>.52)
for(let i=0;i<600;i++){
 g.tick(step,{x:0,y:0,hit:true})
 if(!(i%8))render(g,.06,1)
}
assert(calls>300)
console.log(calls,'draw submissions checked (CPU only)')
// Exercise the packaged page with a minimal DOM and no GPU or audio device.
const vm=require('node:vm')
const page=read('index.html').split('<script>')[1].split('</script>')[0]
const scope={
 view:{getContext:()=>gl},hud:{getContext:()=>({clearRect(){}})},
 innerWidth:1200,innerHeight:750,performance,
 document:{getElementById:()=>({})},
 score:{},energy:{},power:{},help:{},serve:{},dbg:{},
 requestAnimationFrame:cb=>scope.frame=cb,console
}
vm.runInNewContext(page,scope)
scope.frame(performance.now()+20)
assert(scope.score.textContent==='0 · 0')
scope.onkeydown({key:'g'})
scope.onkeydown({key:'h'})
scope.frame(performance.now()+40)
assert(scope.help.hidden)
console.log('Packaged page initialised and reduced quality exercised')
