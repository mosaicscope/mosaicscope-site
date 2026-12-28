import {it,expect} from 'vitest';
import {Simulation} from '../src/sim/Simulation';
import {updateVehicles,makeVehicle} from '../src/sim/Traffic';
import {small} from './helpers';
import {T} from '../src/world/World';
import type {MappedCity} from '../src/world/MappedWorld';
import {nearbyVehiclePairs,easingThroughJam,driveMappedVehicle,snapMappedVehicle} from '../src/sim/MappedTraffic';
import {chassisContact} from '../src/sim/VehicleGeometry';
import {sendAmbulance} from '../src/sim/MedicalResponse';
it('keeps a 750-car mapped fleet moving without ambient pile-ups or car damage',()=>{
 const s=new Simulation({cityMap:'christchurch',trafficCars:750,backgroundCount:600,midCount:0});
 expect(s.vehicles.filter(v=>v.state==='drive')).toHaveLength(750);
 expect(s.chars.filter(c=>c.inCar<0).length).toBeGreaterThan(400);
 for(const c of s.chars.slice(1,5))sendAmbulance(s,c);
 expect(s.vehicles.filter(v=>v.rescueTarget!==undefined)).toHaveLength(4);
 // A driver stuck in a long jam may ease through the car in front. That is the only overlap allowed, and it must end.
 const overlaps:unknown[]=[],passing=new Map<string,number>(),stuck:string[]=[];let speed=0,samples=0;
 for(let tick=0;tick<1800;tick++){s.tick++;updateVehicles(s,1/60);
  if(tick%60===0)for(const [a,b]of nearbyVehiclePairs(s.vehicles)){const x=s.vehicles[a],y=s.vehicles[b];if(x.state==='parked'&&y.state==='parked')continue;if((chassisContact(x,y)?.depth??0)<=.05)continue;if(easingThroughJam(s,x)||easingThroughJam(s,y)){const k=x.id+'-'+y.id,n=(passing.get(k)??0)+1;passing.set(k,n);if(n>12)stuck.push(k);continue;}overlaps.push({tick,depth:chassisContact(x,y)?.depth,a:[x.id,x.cls,x.state,x.x,x.y,x.heading],b:[y.id,y.cls,y.state,y.x,y.y,y.heading]});}
  if(tick%60===0){const near=s.vehicles.filter(v=>v.state==='drive'&&Math.hypot(v.x-s.focus.x,v.y-s.focus.y)<80);speed+=near.reduce((n,v)=>n+v.speed,0)/near.length;samples++;}
 }
 expect(overlaps).toEqual([]);expect(stuck).toEqual([]);expect(speed/samples).toBeGreaterThan(1);expect(s.vehicles.filter(v=>v.damage>0||v.state==='crashed').map(v=>({id:v.id,state:v.state,damage:v.damage,siren:v.siren,driver:v.driver,owner:v.owner}))).toEqual([]);
 const active=s.vehicles.filter(v=>v.state==='drive'&&Math.hypot(v.x-s.focus.x,v.y-s.focus.y)<80);
 expect(s.vehicles.filter(v=>v.state==='drive'&&v.rescueTarget===undefined)).toHaveLength(750);
 expect(active.filter(v=>v.speed>.5).length).toBeGreaterThan(10);
 const far=s.vehicles.find(v=>v.state==='drive'&&Math.hypot(v.x-s.focus.x,v.y-s.focus.y)>120)!;
 const before={x:far.x,y:far.y};s.tick++;updateVehicles(s,1/60);expect({x:far.x,y:far.y}).toEqual(before);
 s.focus={x:far.x,y:far.y};for(let i=0;i<60;i++){s.tick++;updateVehicles(s,1/60);}expect(s.vehicles.some(v=>v.state==='drive'&&Math.hypot(v.x-s.focus.x,v.y-s.focus.y)<80&&v.speed>.5)).toBe(true);
},60000);
it('never turns into a one-way street with no way out',()=>{
 const s=small(42,{trafficCars:0,midCount:0,backgroundCount:0});s.vehicles=[];for(const c of s.chars){c.x=c.px=2;c.y=c.py=2;}s.rebuildHash();s.world.tiles.fill(T.ROAD);s.world.blocked.fill(0);
 const street=(id:number,x:number,y:number,dx:number,dy:number,length:number,oneway:number)=>({id,name:'S'+id,kind:'residential',x,y,dx,dy,length,half:2,oneway,speed:8});
 s.world.mapped={streetSegments:[street(1,20,42,1,0,20,0),street(2,40,42,1,0,40,0),street(3,40,42,0,1,10,1),street(4,40,52,0,1,10,1)]} as MappedCity;
 for(let i=0;i<12;i++){s.vehicles=[];const v=makeVehicle(s,'hatch',30,42,0,'drive');s.vehicles=[v];expect(snapMappedVehicle(s,v)).toBe(true);for(let t=0;t<900&&v.x<50;t++){s.tick++;driveMappedVehicle(s,v,1/60);}expect(v.x).toBeGreaterThanOrEqual(50);expect(v.y).toBeLessThan(45);}
});
