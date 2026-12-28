import type {Vehicle,Character} from '../entities/types';
import {vehicleGeometry} from '../sim/VehicleGeometry';

export interface DriveCameraPose { x:number; y:number; heading:number; distance:number; height:number; focalFactor:number; }
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
/** Frame-rate independent chase camera. Vehicle positions stay in the same world coordinate system. */
export class DrivingCamera {
 private pose?:DriveCameraPose;private lastX=0;private lastY=0;private visualSpeed=0;
 reset():void {this.pose=undefined;this.visualSpeed=0;this.yaw=0;this.tilt=0;}
 update(vehicle:Vehicle,alpha:number,dt:number,reduceMotion=false):DriveCameraPose {
  const t=clamp(Number.isFinite(alpha)?alpha:1,0,1),x=vehicle.px+(vehicle.x-vehicle.px)*t,y=vehicle.py+(vehicle.y-vehicle.py)*t;
  const velocity=Math.hypot(vehicle.vx??Math.cos(vehicle.heading)*vehicle.speed,vehicle.vy??Math.sin(vehicle.heading)*vehicle.speed),speed=clamp(Number.isFinite(velocity)?velocity:0,0,60),factor=speed/60;
  const snap=!this.pose||Math.hypot(x-this.lastX,y-this.lastY)>35;
  // Ease the racing field of view in, and release it slowly after braking or impact.
  // A crash must not cause an abrupt zoom or hide the road ahead.
  if(snap)this.visualSpeed=reduceMotion?0:factor;
  else {const rate=factor>this.visualSpeed?2.5:.38;this.visualSpeed+=(factor-this.visualSpeed)*(1-Math.exp(-clamp(dt,0,.1)*rate));}
  const visual=reduceMotion?0:this.visualSpeed;
  const baseDistance=Math.max(5.6,vehicleGeometry(vehicle).length*1.8+1.9),distance=baseDistance+visual*.9,height=3.3+visual*.3,focalFactor=.95-visual*.12;
  // Look a little into the direction of travel while drifting, but never flip on reverse.
  const vx=vehicle.vx??0,vy=vehicle.vy??0,forward=vx*Math.cos(vehicle.heading)+vy*Math.sin(vehicle.heading);
  const slip=forward>3?Math.atan2(vy,vx)-vehicle.heading:0;
  const look=reduceMotion?0:clamp(Math.atan2(Math.sin(slip),Math.cos(slip))*.22,-.17,.17);
  const heading=vehicle.heading+look;
  if(snap){this.pose={x,y,heading,distance,height,focalFactor};}
  else {const pose=this.pose!,k=reduceMotion?1:1-Math.exp(-clamp(dt,0,.1)*6),rotation=Math.atan2(Math.sin(heading-pose.heading),Math.cos(heading-pose.heading));const follow=reduceMotion?1:1-Math.exp(-clamp(dt,0,.1)*16);pose.x+=(x-pose.x)*follow;pose.y+=(y-pose.y)*follow;pose.heading+=rotation*k;pose.distance+=(distance-pose.distance)*k;pose.height+=(height-pose.height)*k;pose.focalFactor+=(focalFactor-pose.focalFactor)*k;}
  this.lastX=x;this.lastY=y;return this.pose!;
 }
 /** What the player asked the camera to do on top of following: turn, tilt and pull back. */
 private yaw=0;private tilt=0;private pull=1;private idle=99;
 get pitch():number{return this.tilt;}get zoom():number{return this.pull;}
 /** Drag by an angle (radians) and a tilt (-1 looks up at the skyline, 1 looks down on the street). */
 look(turn:number,tilt:number,onFoot:boolean):void {if(onFoot&&this.pose)this.pose.heading+=turn;else this.yaw=clamp(this.yaw+turn,-Math.PI,Math.PI);this.tilt=clamp(this.tilt+tilt,-1,1);this.idle=0;}
 setZoom(pull:number):void {if(Number.isFinite(pull))this.pull=clamp(pull,.6,2.4);}
 /** Swing back behind the player. */
 recentre(facing?:number):void {this.yaw=0;this.tilt=0;this.idle=99;if(facing!==undefined&&this.pose)this.pose.heading=facing;}
 /** The chase pose with the player's own framing applied; `pose` itself keeps following underneath. */
 framed(pose:DriveCameraPose,dt:number,onFoot:boolean):DriveCameraPose {
  this.idle+=clamp(dt,0,.1);
  if(onFoot)this.yaw=0;else if(this.idle>1.6)this.yaw*=Math.exp(-clamp(dt,0,.1)*2.4);
  return {x:pose.x,y:pose.y,heading:pose.heading+this.yaw,distance:pose.distance*this.pull,height:pose.height*Math.pow(this.pull,.6)*(1+this.tilt*(this.tilt>0?.45:.5)),focalFactor:pose.focalFactor};
 }
 updateFoot(character:Character,alpha:number,dt:number,reduceMotion=false):DriveCameraPose {
  const t=clamp(Number.isFinite(alpha)?alpha:1,0,1),x=character.px+(character.x-character.px)*t,y=character.py+(character.y-character.py)*t,step=clamp(dt,0,.1);
  if(!this.pose||Math.hypot(x-this.lastX,y-this.lastY)>35)this.pose={x,y,heading:character.facing,distance:5,height:2.8,focalFactor:.95};
  else {
   const k=reduceMotion?1:1-Math.exp(-step*8),follow=reduceMotion?1:1-Math.exp(-step*16);this.pose.x+=(x-this.pose.x)*follow;this.pose.y+=(y-this.pose.y)*follow;this.pose.distance+=(5-this.pose.distance)*k;this.pose.height+=(2.8-this.pose.height)*k;this.pose.focalFactor+=(.95-this.pose.focalFactor)*k;
   // Drift round behind a walker. The pull is strongest side-on and nil when walking straight at the camera, so backing up never spins the view.
   const speed=Math.hypot(character.vx,character.vy);
   if(!reduceMotion&&this.idle>1.1&&speed>.4)this.pose.heading+=Math.sin(Math.atan2(character.vy,character.vx)-this.pose.heading)*step*Math.min(1.5,.5+speed*.25);
  }
  this.lastX=x;this.lastY=y;return this.pose;
 }
}
