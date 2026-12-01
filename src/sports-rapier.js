// Optional WebAssembly physics for dead-ball collisions. The server alone scores.
import RAPIER from '@dimforge/rapier3d-compat';
let init;
export function warmPhysics(){return init??=RAPIER.init();}
export async function makeCourtPhysics(surface='hard'){
 await warmPhysics();
 const world=new RAPIER.World({x:0,y:-9.81,z:0});const step=1/120;world.timestep=step;
 const restitution=surface==='grass'?.58:surface==='clay'?.77:.72;
 const fixed=(x,y,z,hx,hy,hz,r=.2)=>world.createCollider(RAPIER.ColliderDesc.cuboid(hx,hy,hz).setTranslation(x,y,z).setRestitution(r).setFriction(.65));
 fixed(0,-.12,0,24,.12,32,restitution);fixed(0,.46,0,5.95,.46,.035,.15);
 for(const x of [-5.95,5.95])fixed(x,.56,0,.06,.56,.06,.35);
 for(const z of [-16,16])fixed(0,.7,z,8,.7,.14,.3);
 const body=world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(0,1,0).setCcdEnabled(true).setLinearDamping(.13).setAngularDamping(.18));
 world.createCollider(RAPIER.ColliderDesc.ball(.135).setRestitution(restitution).setFriction(.42).setDensity(.9),body);
 let key=null,t=0,previous={x:0,y:1,z:0},current=previous;
 return {
  sample(event,now){
   if(!event||now<event.at||now-event.at>1000)return null;
   if(event.key!==key){key=event.key;t=0;const p=event.p,v=event.v;current=previous={x:p.x,y:Math.max(.14,p.y+.135),z:p.z};body.setTranslation(current,true);body.setLinvel(v,true);body.setAngvel({x:v.z*2,y:0,z:-v.x*2},true);}
   const elapsed=Math.min(1,(now-event.at)/1000);
   let count=0;while(t+step<=elapsed&&count++<120){previous=current;world.step();const p=body.translation();current={x:p.x,y:p.y,z:p.z};t+=step;}
   const a=Math.max(0,Math.min(1,(elapsed-t)/step));return {x:previous.x+(current.x-previous.x)*a,y:previous.y+(current.y-previous.y)*a-.135,z:previous.z+(current.z-previous.z)*a};
  },
  dispose(){world.free();}
 };
}
