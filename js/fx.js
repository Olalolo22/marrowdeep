// Particles, ground decals, slash arcs, lightning, lights, projectile meshes, floating numbers, camera shake
import {THREE,A,R,shared,rand,TAU,clamp,lerp} from './core.js';
const N=1100;
export const SPR={dot:0,star:1,smoke:2,flame:3,spark:4,cross:5,twirl:6,burst:7,dirt:8,ring:9,flare:10,heart:11,streak:12,cloud:13,light:14,bolt:15};
export const FX={shake:0,shakeOn:true,nums:[],scale:1};
let P,pos,col,dat,parts=[],head=0,geo;
export function initFX(){const s=R.scene;
 geo=new THREE.BufferGeometry();pos=new Float32Array(N*3);col=new Float32Array(N*4);dat=new Float32Array(N*4);
 geo.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));geo.setAttribute('c',new THREE.BufferAttribute(col,4).setUsage(THREE.DynamicDrawUsage));geo.setAttribute('d',new THREE.BufferAttribute(dat,4).setUsage(THREE.DynamicDrawUsage));
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{m:{value:A.tex.fx},h:{value:900}},
  vertexShader:`attribute vec4 c,d;varying vec4 vc;varying vec3 vd;uniform float h;void main(){vc=c;vd=d.yzw;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(d.x*h/-p.z,420.);if(d.x<=0.)gl_Position=vec4(2.,2.,2.,1.);}`,
  fragmentShader:`varying vec4 vc;varying vec3 vd;uniform sampler2D m;void main(){vec2 p=gl_PointCoord-.5;float s=sin(vd.y),k=cos(vd.y);p=mat2(k,s,-s,k)*p+.5;if(p.x<0.||p.y<0.||p.x>1.||p.y>1.)discard;float i=floor(vd.x+.5);float a=texture2D(m,(vec2(mod(i,4.),floor(i/4.))+p)/4.).r*vc.a;gl_FragColor=vec4(vc.rgb*a,a*vd.z);}`});
 P=new THREE.Points(geo,m);P.frustumCulled=false;P.renderOrder=10;s.add(P);FX.pm=m;
 for(let i=0;i<N;i++)parts.push({l:0});
 initDecals();initLights();initShots();initBolts()}
// o: n x y z  sp(read) v(speed) up  s0 s1 size  l life  c [r,g,b]  spr  add(1 glow 0 solid)  g gravity  dr drag  a alpha  cone[ang,width]
export function emit(o){const n=Math.ceil((o.n||1)*(R.q==='low'?.6:1));for(let i=0;i<n;i++){const p=parts[head];const k=head;head=(head+1)%N;const a=o.cone?o.cone[0]+rand(-.5,.5)*o.cone[1]:rand(TAU),v=(o.v||0)*rand(.35,1),r=(o.sp||0)*Math.sqrt(Math.random()),ra=rand(TAU);
  p.x=o.x+Math.cos(ra)*r;p.y=(o.y??1)+rand(-.5,.5)*(o.sy??o.sp??0);p.z=o.z+Math.sin(ra)*r;p.vx=Math.sin(a)*v;p.vz=Math.cos(a)*v;p.vy=(o.up||0)*rand(.4,1);if(o.pull){p.vx=(o.x-p.x)*o.pull;p.vz=(o.z-p.z)*o.pull;p.vy=((o.ty??o.y??1)-p.y)*o.pull}
  p.L=p.l=(o.l||.5)*rand(.7,1.15);p.s0=(o.s0??.3)*rand(.75,1.25);p.s1=(o.s1??0)*rand(.8,1.2);p.r=o.c?o.c[0]:1;p.gg=o.c?o.c[1]:1;p.b=o.c?o.c[2]:1;p.spr=o.spr||0;p.solid=o.add===0?1:0;p.g=o.g||0;p.dr=o.dr||0;p.a=o.a??1;p.rot=o.rot??rand(TAU);p.w=o.w?rand(-o.w,o.w):0;p.fl=o.floor?1:0;p.k=k}}
function updParts(dt){for(let i=0;i<N;i++){const p=parts[i];if(p.l<=0){if(dat[i*4])dat[i*4]=0;continue}p.l-=dt;if(p.l<=0){dat[i*4]=0;continue}const f=Math.exp(-p.dr*dt);p.vx*=f;p.vz*=f;p.vy=p.vy*f-p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.fl&&p.y<.08){p.y=.08;p.vy*=-.35;p.vx*=.6;p.vz*=.6;p.w*=.4}p.rot+=p.w*dt;const t=1-p.l/p.L,al=p.a*(t<.1?t*10:1)*(1-t*t);
  pos[i*3]=p.x;pos[i*3+1]=p.y;pos[i*3+2]=p.z;col[i*4]=p.r;col[i*4+1]=p.gg;col[i*4+2]=p.b;col[i*4+3]=al;dat[i*4]=lerp(p.s0,p.s1,t);dat[i*4+1]=p.spr;dat[i*4+2]=p.rot;dat[i*4+3]=p.solid}
 geo.attributes.position.needsUpdate=geo.attributes.c.needsUpdate=geo.attributes.d.needsUpdate=true;const r=R.r.getPixelRatio()*R.h/(2*Math.tan(R.cam.fov*Math.PI/360));FX.pm.uniforms.h.value=r}

/* ---- decals: one shader draws telegraphs, rings, slashes and scorch marks ---- */
const DV=`varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const DF=`varying vec2 u;uniform int ty;uniform vec3 c;uniform float t,arc,k,dir,seed;uniform sampler2D m;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){float r=length(u),a=0.,w=fwidth(r)*1.5;vec3 q=c;float an=atan(u.x,u.y);
if(ty==0){if(r>1.)discard;float e=smoothstep(1.-.05-w,1.-.03,r);a=.16+e*.85+(r<t?.32+.25*smoothstep(t-.18,t,r):0.);a*=smoothstep(1.,1.-w,r);}
else if(ty==1){float d=abs(an);if(r>1.||d>arc*.5)discard;float e=max(smoothstep(.94,.97,r),smoothstep(arc*.5-.05/max(r,.12),arc*.5-.02/max(r,.12),d));a=.16+e*.75+(r<t?.34:0.);}
else if(ty==2){vec2 v=abs(u);float y=u.y*.5+.5;float e=max(smoothstep(.86,.92,v.x),0.);a=.14+e*.7+(y<t?.34:0.);}
else if(ty==3){float g=mix(.15,1.,1.-pow(1.-t,2.5));float b=smoothstep(g-.28,g,r)*smoothstep(g+.012+w,g,r);a=b*(1.-t)*1.5;a*=.6+.8*n(vec2(an*5.+seed,r*6.));}
else if(ty==4){a=n(u*4.+seed)*.6+.4;a*=smoothstep(1.,.15,r+n(vec2(an*3.,seed))*.35)*(1.-smoothstep(.6,1.,t))*.75;gl_FragColor=vec4(q*a*.0,a);return;}
else if(ty==5){float s=(an/arc+.5);if(dir<0.)s=1.-s;if(s<0.||s>1.||r>1.)discard;float hd=t*1.5;float tr=smoothstep(hd-.75,hd,s)*step(s,hd);float b=smoothstep(.42,.93,r)*smoothstep(1.,.95,r);float st=.55+.9*n(vec2(r*22.+seed,s*3.));a=b*tr*st*(1.-smoothstep(.55,1.,t))*1.7;q=mix(c,vec3(1.2),smoothstep(.86,.97,r)*.55);}
else if(ty==6){float g=smoothstep(1.,.0,r);a=g*g*k;}
else if(ty==7){if(r>1.)discard;float e=smoothstep(.9,.94,r)*smoothstep(1.,.97,r)+smoothstep(.66,.69,r)*smoothstep(.73,.70,r);float s1=abs(fract(an/6.2831*6.+t*.6)-.5);e+=step(.70,r)*step(r,.92)*smoothstep(.12,.05,s1)*.8;a=(e+.12)*smoothstep(0.,.15,t)*(1.-smoothstep(.8,1.,t));}
else if(ty==8){float y=u.y*.5+.5;float x=abs(u.x+(n(vec2(y*9.,seed))-.5)*.9);a=smoothstep(.42,.05,x)*step(y,t*3.)*(1.-smoothstep(.45,1.,t))*1.4;}
gl_FragColor=vec4(q*a*k,ty==0||ty==1||ty==2?a*.5:0.);}`;
let decs=[];
function initDecals(){const g=new THREE.PlaneGeometry(2,2);g.rotateX(-Math.PI/2);g.scale(1,1,-1);// v axis -> +z
 g.setIndex([0,1,2,2,1,3]);
 for(let i=0;i<44;i++){const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{ty:{value:0},c:{value:new THREE.Color()},t:{value:0},arc:{value:1},k:{value:1},dir:{value:1},seed:{value:0},m:{value:null}},vertexShader:DV,fragmentShader:DF});
  const o=new THREE.Mesh(g,m);o.visible=false;o.frustumCulled=false;o.renderOrder=5;R.scene.add(o);decs.push({o,m,l:0,L:1})}}
export function decal(ty,x,z,{y=.11,sx=1,sz=1,ang=0,arc=1,dur=.4,c=[1,1,1],k=1,dir=1,hold=0,tilt=0,follow=null}={}){let d=decs.find(d=>d.l<=0);if(!d){d=decs.reduce((a,b)=>a.l<b.l?a:b)}d.L=dur;d.l=dur+hold;d.hold=hold;d.follow=follow;d.dead=false;const u=d.m.uniforms;u.ty.value=ty;u.c.value.setRGB(...c);u.arc.value=arc;u.k.value=k;u.dir.value=dir;u.t.value=0;u.seed.value=rand(50);d.o.position.set(x,y,z);d.o.rotation.set(0,ang,tilt);d.o.scale.set(sx,1,sz);d.o.visible=true;d.o.renderOrder=ty===5?11:5;d.id=(d.id||0)+1;const id=d.id;return{d,stop(){if(d.id===id){d.l=0;d.o.visible=false}},move(X,Z,a){if(d.id===id){d.o.position.x=X;d.o.position.z=Z;if(a!==undefined)d.o.rotation.y=a}}}}
const RED=[1.5,.16,.06];
export const tele={circle:(x,z,r,dur,c=RED)=>decal(0,x,z,{sx:r,sz:r,dur,c}),cone:(x,z,a,r,arc,dur,c=RED)=>decal(1,x,z,{sx:r,sz:r,ang:a,arc,dur,c}),
 line:(x,z,a,len,w,dur,c=RED)=>decal(2,x+Math.sin(a)*len/2,z+Math.cos(a)*len/2,{sx:w/2,sz:len/2,ang:a,dur,c})};
export const slash=(x,z,a,r,arc,c,dur,dir,y=1.05,tilt=0)=>dir===0?decal(5,x,z,{y:y,sx:r,sz:r,ang:a,arc:arc*.62,dur,c,dir:1,k:1,tilt:.0}):decal(5,x,z,{y,sx:r,sz:r,ang:a,arc,dur,c,dir,k:.85,tilt});
export const ring=(x,z,r,c,dur=.45,y=.14)=>decal(3,x,z,{sx:r,sz:r,dur,c,k:.62,y});
export const scorch=(x,z,r,dur=6)=>decal(4,x,z,{sx:r,sz:r,dur,ang:rand(TAU),y:.09});
export const glyph=(x,z,r,c,dur)=>decal(7,x,z,{sx:r,sz:r,dur,c,k:.9});
export const crack=(x,z,a,len,w,c,dur)=>decal(8,x+Math.sin(a)*len/2,z+Math.cos(a)*len/2,{sx:w/2,sz:len/2,ang:a,dur,c,k:1.1,y:.13});
function updDecs(dt){for(const d of decs){if(d.l<=0)continue;d.l-=dt;if(d.l<=0){d.o.visible=false;continue}d.m.uniforms.t.value=clamp((d.L+d.hold-d.l)/d.L,0,1);if(d.follow){d.o.position.x=d.follow.x;d.o.position.z=d.follow.z}}}

/* ---- lights: four torch lights snap to the nearest torches, two flashes for spells ---- */
let tl=[],fl=[];
function initLights(){for(let i=0;i<4;i++){const l=new THREE.PointLight(0xffaa66,0,11,1.7);R.scene.add(l);tl.push(l)}for(let i=0;i<2;i++){const l=new THREE.PointLight(0xffffff,0,13,1.6);R.scene.add(l);fl.push({l,t:0,d:1,i:0})}}
export function flash(x,z,c,i=40,d=.3,y=1.8){const f=fl[0].t<fl[1].t?fl[0]:fl[1];f.l.position.set(x,y,z);f.l.color.setRGB(...c);f.i=i;f.t=f.d=d}
let torchT=0;
export function updTorches(room,px,pz,dt){torchT-=dt;const c=room.th.torch,ts=room.torches;if(torchT<=0){torchT=.05;for(const t of ts){if(Math.abs(t.z-pz)>19)continue;emit({x:t.x,y:t.y-.05,z:t.z,sp:.1,up:1.5,v:.12,s0:.62,s1:.12,l:.5,c:[c[0]*1.5,c[1]*1.1,c[2]*1.0],spr:SPR.flame,rot:0,a:.55});if(Math.random()<.12)emit({x:t.x,y:t.y+.2,z:t.z,sp:.12,up:2,v:.5,s0:.09,s1:.02,l:1.1,c:[c[0]*2.5,c[1]*2,c[2]*1.5],spr:0})}}
 const s=[...ts].sort((a,b)=>Math.hypot(a.x-px,a.z-pz)-Math.hypot(b.x-px,b.z-pz));const T=shared.time.value;for(let i=0;i<4;i++){const l=tl[i],t=s[i];if(!t){l.intensity=0;continue}l.position.set(t.x*.94,t.y+.2,t.z+.35);l.color.setRGB(...c);l.intensity=26*(1+.12*Math.sin(T*11+i*7)+.08*Math.sin(T*23+i*3))}}

/* ---- projectiles: instanced glowing orbs and arrows ---- */
const MO=180;let orbs,arrows;const Mx=new THREE.Matrix4(),Qx=new THREE.Quaternion(),Vx=new THREE.Vector3(),Sx=new THREE.Vector3(),Ex=new THREE.Euler(),Cx=new THREE.Color();
function initShots(){orbs=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,2),new THREE.MeshBasicMaterial(),MO);arrows=new THREE.InstancedMesh(A.pieces.arrow,new THREE.MeshStandardMaterial({emissive:0x88ffcc,emissiveIntensity:.35,map:A.tex.t_skeleton}),80);for(const m of[orbs,arrows]){m.frustumCulled=false;m.count=0;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);R.scene.add(m)}orbs.setColorAt(0,Cx);}
export function drawShots(list){let o=0,a=0;for(const p of list){if(p.kind==='arrow'){if(a>=80)continue;Ex.set(Math.PI/2,0,0);Qx.setFromEuler(Ex);const q=new THREE.Quaternion().setFromAxisAngle(Vx.set(0,1,0),Math.atan2(p.vx,p.vz)+Math.PI);q.multiply(Qx);Mx.compose(Vx.set(p.x,p.y,p.z),q,Sx.setScalar(1.75));arrows.setMatrixAt(a++,Mx)}else{if(o>=MO)continue;Mx.compose(Vx.set(p.x,p.y,p.z),Qx.identity(),Sx.setScalar(p.size));orbs.setMatrixAt(o,Mx);orbs.setColorAt(o,Cx.setRGB(...p.c));o++}}
 orbs.count=o;arrows.count=a;orbs.instanceMatrix.needsUpdate=arrows.instanceMatrix.needsUpdate=true;if(orbs.instanceColor)orbs.instanceColor.needsUpdate=true}

/* ---- lightning arcs ---- */
let bolts=[];
function initBolts(){for(let i=0;i<8;i++){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(20*3),3));const ix=[];for(let k=0;k<9;k++)ix.push(k*2,k*2+1,k*2+2,k*2+1,k*2+3,k*2+2);g.setIndex(ix);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:new THREE.Color(1.4,2.2,4),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.visible=false;m.frustumCulled=false;R.scene.add(m);bolts.push({m,t:0})}}
export function bolt(x0,y0,z0,x1,y1,z1,w=.16,c){const b=bolts.reduce((a,b)=>a.t<b.t?a:b);b.t=.18;b.m.visible=true;b.m.material.color.setRGB(...(c||[1.4,2.2,4]));const p=b.m.geometry.attributes.position.array,dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,dz)||1;const px=-dz/l,pz=dx/l;for(let i=0;i<10;i++){const t=i/9,j=i&&i<9?rand(-.45,.45):0,q=i&&i<9?rand(-.35,.35):0,W=w*(1-Math.abs(t-.5));const x=x0+dx*t+px*j,y=y0+(y1-y0)*t+q,z=z0+dz*t+pz*j;p.set([x+px*W,y+W*.6,z+pz*W,x-px*W,y-W*.6,z-pz*W],i*6)}b.m.geometry.attributes.position.needsUpdate=true}

/* ---- camera shake + numbers ---- */
export const shake=a=>{if(FX.shakeOn)FX.shake=Math.min(1,Math.max(FX.shake,a))};
export function num(x,y,z,text,o={}){FX.nums.push({x:x+rand(-.3,.3),y,z,t:0,l:o.l||.75,text:String(text),c:o.c||'#fff',s:o.s||1,vx:rand(-.9,.9),big:o.big});if(FX.nums.length>46)FX.nums.shift()}
export function updFX(dt,real){updParts(dt);updDecs(dt);for(const f of fl){if(f.t>0){f.t-=dt;f.l.intensity=f.t>0?f.i*(f.t/f.d):0}}for(const b of bolts)if(b.t>0){b.t-=dt;b.m.material.opacity=clamp(b.t/.18,0,1);if(b.t<=0)b.m.visible=false}FX.shake=Math.max(0,FX.shake-real*2.4);for(const n of FX.nums)n.t+=real;FX.nums=FX.nums.filter(n=>n.t<n.l)}
export function clearFX(){for(const p of parts)p.l=0;for(const d of decs){d.l=0;d.o.visible=false}FX.nums.length=0;for(const f of fl){f.t=0;f.l.intensity=0}}
