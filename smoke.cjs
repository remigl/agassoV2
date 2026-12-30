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
