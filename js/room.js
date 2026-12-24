// Builds a chamber out of KayKit pieces: geometry, colliders, props, torches, doors
import {THREE,A,R,worldMaterial,clamp,rand,pick,shared,TAU} from './core.js';
import {LAYOUTS,ARENA,THEMES,themeFor} from './data.js';
const T=4,M=new THREE.Matrix4(),Q=new THREE.Quaternion(),UP=new THREE.Vector3(0,1,0),ONE=new THREE.Vector3(1,1,1);
let mat;
class Batch{constructor(){this.l=[]}
 add(n,x,y,z,ry=0,s=1){const g=A.pieces[n];if(!g)throw new Error('piece '+n);this.l.push([g,new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromAxisAngle(UP,ry),new THREE.Vector3(s,s,s))])}
 mesh(cast){let nv=0,ni=0;for(const [g] of this.l){nv+=g.attributes.position.count;ni+=g.index.count}const P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=new Uint16Array(nv*2),I=new Uint32Array(ni);let v=0,i=0;const p=new THREE.Vector3(),nm=new THREE.Matrix3();
  for(const [g,m] of this.l){const gp=g.attributes.position,gn=g.attributes.normal,c=gp.count;nm.getNormalMatrix(m);for(let k=0;k<c;k++){p.fromArray(gp.array,k*3).applyMatrix4(m).toArray(P,(v+k)*3);p.fromArray(gn.array,k*3).applyMatrix3(nm).normalize().toArray(N,(v+k)*3)}U.set(g.attributes.uv.array,v*2);const ix=g.index.array;for(let k=0;k<ix.length;k++)I[i+k]=ix[k]+v;v+=c;i+=ix.length}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2,true));g.setIndex(new THREE.BufferAttribute(I,1));const o=new THREE.Mesh(g,mat);o.castShadow=cast;o.receiveShadow=true;o.frustumCulled=false;return o}}
const portalMat=()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{t:shared.time,c:{value:new THREE.Color(1,1,1)},o:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 u;uniform float t,o;uniform vec3 c;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 void main(){vec2 p=u*vec2(3.,4.);float a=n(p+vec2(0.,-t*.9))*.6+n(p*2.3+vec2(t*.4,-t*1.5))*.4;float e=smoothstep(0.,.18,u.x)*smoothstep(1.,.82,u.x)*smoothstep(1.,.75,u.y);vec3 k=c*(.25+1.9*pow(a,1.6)+(1.-u.y)*.5);gl_FragColor=vec4(mix(vec3(.004),k,o),1.);}`});

export class Room{
 constructor(depth,kind){this.depth=depth;this.kind=kind;this.theme=themeFor(depth);const th=this.th=THEMES[this.theme];mat=mat||worldMaterial();this.g=new THREE.Group();R.scene.add(this.g);this.solids=[];this.breaks=[];this.spikes=[];this.torches=[];this.doors=[];this.flames=[];
  let L=kind==='boss'?ARENA:pick(LAYOUTS);if(kind!=='boss'&&Math.random()<.5)L=L.map(r=>[...r].reverse().join(''));this.L=L;this.H=L.length;this.W=Math.max(...L.map(r=>r.length));this.ox=-this.W*T/2;this.oz=-this.H*T/2;
  this.build();this.light()}
 at(c,r){return this.L[r]?.[c]||' '}
 floor(c,r){const k=this.at(c,r);return k==='#'||k==='^'}
 cx(c){return this.ox+(c+.5)*T}cz(r){return this.oz+(r+.5)*T}
 build(){const F=new Batch(),S=new Batch(),th=this.th,boss=this.kind==='boss';const corners=new Set();
  // rows: bottom centre start
  const last=this.H-1,row=[...Array(this.W).keys()].filter(c=>this.floor(c,last));const sc=row[row.length>>1];this.start={x:row.length%2?this.cx(sc):this.cx(sc)-T/2,z:this.cz(last)+.3};
  // doors on the top row
  const top=[...Array(this.W).keys()].filter(c=>this.floor(c,0));const mid=top.length>>1;let dc=boss||top.length<3?[top[top.length%2?mid:mid-1]]:[top[0],top[top.length-1]];if(!boss&&top.length>=3&&Math.random()<.25)dc=[top[mid]];this.doorCols=dc;
  for(let r=0;r<this.H;r++)for(let c=0;c<this.W;c++){const k=this.at(c,r),x=this.cx(c),z=this.cz(r);
   if(k===' ')continue;
   if(k==='x'){continue}
   if(k==='^'){F.add('floor_tile_big_spikes',x,0,z);const m=new THREE.Mesh(A.pieces.spikes,mat);m.castShadow=true;m.position.set(x,-2.15,z);m.scale.set(1.35,1,1.35);this.g.add(m);this.spikes.push({x,z,m,t:rand(3),h:1.6})}
   else if(th.floor==='wood')F.add('floor_wood_large_dark',x,0,z,((r*3+c)%2)*Math.PI/2);
   else if(th.floor==='dirt'){if(Math.random()<.25)F.add('floor_dirt_large_rocky',x,0,z,pick([0,1,2,3])*Math.PI/2);else{F.add('floor_dirt_large',x,0,z,pick([0,1,2,3])*Math.PI/2)}}
   else if(Math.random()<.62)F.add('floor_tile_large',x,0,z,pick([0,1,2,3])*Math.PI/2);
   else for(const dx of[-1,1])for(const dz of[-1,1])F.add(pick(['floor_tile_small','floor_tile_small','floor_tile_small','floor_tile_small_broken_A','floor_tile_small_broken_B','floor_tile_small_weeds_A','floor_tile_small_weeds_B']),x+dx,0,z+dz,pick([0,1,2,3])*Math.PI/2);
   const N=this.at(c,r-1),Sx=this.at(c,r+1),W=this.at(c-1,r),E=this.at(c+1,r);
   if(N===' '){const door=r===0&&dc.includes(c);if(door){S.add('wall_doorway',x,0,z-2);this.addDoor(x,z-2)}else{const w=pick(boss?['wall_arched','wall_pillar','wall_archedwindow_gated']:['wall','wall','wall_arched','wall_archedwindow_gated','wall_cracked','wall_pillar','wall_shelves','wall_window_closed','wall_gated']);S.add(w,x,0,z-2);
      if(/^wall(_cracked)?$/.test(w)&&Math.random()<.65)S.add('banner_'+(Math.random()<.4?'triple_':'')+th.banner,x,0,z-2);else if(w==='wall'&&Math.random()<.5)S.add(pick(['sword_shield','sword_shield_broken','sword_shield_gold']),x,2.4,z-1.45);
      if(w==='wall_pillar'||w==='wall_arched'||(boss&&w!=='wall_archedwindow_gated'))this.torch(S,x,2.05,z-(w==='wall_pillar'?1.25:1.5),0)}corners.add((c)+','+r).add((c+1)+','+r)}
   const lowW=W===' '&&this.floor(c-1,r-1)&&this.floor(c,r-1),lowE=E===' '&&this.floor(c+1,r-1)&&this.floor(c,r-1);if(lowW)S.add('barrier',x-2,0,z,Math.PI/2);if(lowE)S.add('barrier',x+2,0,z,-Math.PI/2);
   if(W===' '&&!lowW){S.add(Math.random()<.2?'wall_cracked':'wall',x-2,0,z,Math.PI/2);if(Math.random()<.34)this.torch(S,x-1.5,2.05,z,Math.PI/2);corners.add(c+','+r).add(c+','+(r+1))}
   if(E===' '&&!lowE){S.add(Math.random()<.2?'wall_cracked':'wall',x+2,0,z,-Math.PI/2);if(Math.random()<.34)this.torch(S,x+1.5,2.05,z,-Math.PI/2);corners.add((c+1)+','+r).add((c+1)+','+(r+1))}
   if(Sx===' '){S.add('barrier',x,0,z+2)}
   if(!this.floor(c,r+1))for(const dx of[-1,1])for(let q=1;q<3;q++)F.add('floor_foundation_front',x+dx,-2*q,z+1-.12);
   if(W==='x')for(const q of[1,2])for(const dz of[-1,1])F.add('floor_foundation_front',x-1+.12,-2*q,z+dz,-Math.PI/2);
   if(E==='x')for(const q of[1,2])for(const dz of[-1,1])F.add('floor_foundation_front',x+1-.12,-2*q,z+dz,Math.PI/2);
  }
  for(const k of corners){const [c,r]=k.split(',').map(Number);const n=[this.floor(c-1,r-1),this.floor(c,r-1),this.floor(c-1,r),this.floor(c,r)].filter(Boolean).length;if(n===2)continue;const lo=this.floor(c-1,r-1)&&this.floor(c,r-1);S.add(lo?'column':'pillar',this.ox+c*T,0,this.oz+r*T,0,lo?.95:1)}
  this.props(S,boss);
  this.g.add(F.mesh(false),S.mesh(true))}
 torch(S,x,y,z,ry){if(this.torches.length>9)return;S.add('torch_mounted',x,y,z,ry);const fx=x+Math.sin(ry)*.42,fz=z+Math.cos(ry)*.42;this.torches.push({x:fx,y:y+.72,z:fz})}
 addDoor(x,z){const p=new THREE.Mesh(new THREE.PlaneGeometry(2.2,2.9),portalMat());p.position.set(x,1.4,z-.25);this.g.add(p);const d=new THREE.Mesh(A.pieces.wall_doorway_door,mat);d.castShadow=true;d.position.set(x-.82,0,z);this.g.add(d);this.doors.push({x,z,p,d,open:0,want:0,reward:null})}
 solid(x,z,hx,hz,h=1){this.solids.push({x,z,hx,hz,h})}
 props(S,boss){const free=(x,z,r)=>Math.hypot(x-this.start.x,z-this.start.z)>4.4+r&&this.doors.every(d=>Math.hypot(x-d.x,z-d.z)>3.6+r)&&this.solids.every(s=>Math.abs(x-s.x)>s.hx+r+2.3||Math.abs(z-s.z)>s.hz+r+2.3)&&this.breaks.every(b=>Math.hypot(b.x-x,b.z-z)>r+1.2);
  const tiles=[];for(let r=0;r<this.H;r++)for(let c=0;c<this.W;c++)if(this.at(c,r)==='#')tiles.push([c,r]);
  if(boss){for(const [c,r] of[[1,1],[4,1],[1,4],[4,4]]){const x=this.cx(c),z=this.cz(r);S.add('column',x,0,z,0,1.5);this.solid(x,z,.7,.7,2)}
   for(const [c,r] of[[0,1],[5,1]]){S.add('coin_stack_large',this.cx(c)+(c?1.1:-1.1),0,this.cz(r)-1.1);S.add('candle_triple',this.cx(c)+(c?.2:-.2),0,this.cz(r)-1.4)}return}
  // edge props hug the walls
  const edge=[['barrel_large',.9,.9],['box_large',.8,.8],['crates_stacked',1.1,1.15],['keg',.9,1],['box_stacked',1.7,1.8],['barrel_small_stack',.9,.5],['trunk_medium_A',.5,.4]];
  let n=0;for(const [c,r] of tiles.sort(()=>Math.random()-.5)){if(n>=4)break;const w=this.at(c-1,r)===' ',e=this.at(c+1,r)===' ',nn=this.at(c,r-1)===' ';if(!(w||e)||!(this.floor(c-1,r)||this.floor(c+1,r))||(!nn&&!(this.floor(c,r-1)&&this.floor(c,r+1))))continue;const [p,hx,hz]=pick(edge);const x=this.cx(c)+(w?-1.45+hx:1.45-hx),z=this.cz(r)+(nn?-1.4+hz:rand(-.6,.6));if(!free(x,z,Math.max(hx,hz)))continue;S.add(p,x,0,z);this.solid(x,z,hx,hz,1.6);n++}
  // cover in the middle
  const mids=[['column',.45,.45,1.15],['table_medium_broken',1,1.1,1],['table_long_broken',1.1,2,1],['column',.45,.45,1.15],['pillar',.7,.7,.62]];n=0;const want=this.depth<2?1:3;
  for(const [c,r] of tiles){if(n>=want)break;if(!(this.floor(c-1,r)&&this.floor(c+1,r)&&this.floor(c,r-1)))continue;const [p,hx,hz,s]=pick(mids);const x=this.cx(c)+rand(-.6,.6),z=this.cz(r)+rand(-.6,.6);if(!free(x,z,Math.max(hx,hz)+.6))continue;S.add(p,x,0,z,0,s);this.solid(x,z,hx*s,hz*s,1.4);n++}
  // breakables
  n=0;for(const [c,r] of tiles.sort(()=>Math.random()-.5)){if(n>=5)break;const x=this.cx(c)+rand(-1.3,1.3),z=this.cz(r)+rand(-1.3,1.3);if(!free(x,z,.8))continue;const p=pick(['barrel_small','box_small']);const m=new THREE.Mesh(A.pieces[p],mat);m.castShadow=m.receiveShadow=true;m.position.set(x,0,z);m.rotation.y=rand(TAU);this.g.add(m);this.breaks.push({x,z,r:.55,m});n++}
  // set dressing
  for(const [c,r] of tiles){if(Math.random()<.3)S.add(pick(['candle_triple','candle_melted','candle_triple','bottle_A_green','bottle_B_green','bottle_A_brown']),this.cx(c)+rand(-1.4,1.4),0,this.cz(r)+(this.at(c,r-1)===' '?-1.25:rand(-1.3,1.3)))}
 }
 light(){const th=this.th;R.scene.background=new THREE.Color(th.abyss);shared.abyss.value.set(th.abyss);R.scene.fog=new THREE.Fog(th.abyss,34,64);R.hemi.color.set(th.hemi[0]);R.hemi.groundColor.set(th.hemi[1]);R.hemi.intensity=th.hemi[2];R.sun.color.set(th.sun[0]);R.sun.intensity=th.sun[1];R.f.shadow.value.setRGB(...th.tint)}
 // ---- collision ----
 tileAt(x,z){return this.at(Math.floor((x-this.ox)/T),Math.floor((z-this.oz)/T))}
 walk(x,z){const k=this.tileAt(x,z);return k==='#'||k==='^'}
 // pushes a circle out of walls, pits and props. Returns what it hit.
 collide(p,r,{pits=true,low=true}={}){let hit=0;const c0=Math.floor((p.x-this.ox)/T),r0=Math.floor((p.z-this.oz)/T);
  for(let q=r0-1;q<=r0+1;q++)for(let c=c0-1;c<=c0+1;c++){const k=this.at(c,q);if(k==='#'||k==='^'||(k==='x'&&!pits))continue;const pad=k===' '?.45:.0;if(push(p,r,this.cx(c),this.cz(q),2+pad,2+pad))hit=k===' '?2:1}
  if(low){for(const s of this.solids)if(push(p,r,s.x,s.z,s.hx,s.hz))hit=2;for(const b of this.breaks){const dx=p.x-b.x,dz=p.z-b.z,d=Math.hypot(dx,dz),m=r+b.r;if(d<m&&d>1e-4){p.x=b.x+dx/d*m;p.z=b.z+dz/d*m;hit=hit||3}}}
  return hit}
 // last line of defence: nothing may end a frame outside the floor
 keep(p,pits=false){const k=this.tileAt(p.x,p.z);if(k==='#'||k==='^'){p.sx=p.x;p.sz=p.z}else if(!(k==='x'&&pits)&&p.sx!==undefined){p.x=p.sx;p.z=p.sz;p.vx=p.vz=0;return true}return false}
 // blocks shots?
 blocks(x,z,y=1){const k=this.tileAt(x,z);if(k===' ')return true;for(const s of this.solids)if(s.h>y&&Math.abs(x-s.x)<s.hx&&Math.abs(z-s.z)<s.hz)return true;return false}
 // ---- flow field toward the player ----
 initNav(){const n=this.nw=this.W*T,h=this.nh=this.H*T;this.ok=new Uint8Array(n*h);for(let z=0;z<h;z++)for(let x=0;x<n;x++){const wx=this.ox+x+.5,wz=this.oz+z+.5;let o=this.walk(wx,wz);if(o)for(const s of this.solids)if(Math.abs(wx-s.x)<s.hx+.55&&Math.abs(wz-s.z)<s.hz+.55){o=false;break}
   if(o)for(const [a,b] of[[.8,0],[-.8,0],[0,.8],[0,-.8]])if(!this.walk(wx+a,wz+b)){o=false;break}this.ok[z*n+x]=o?1:0}this.dist=new Int16Array(n*h);this.que=new Int32Array(n*h)}
 flow(px,pz){const n=this.nw,h=this.nh,D=this.dist,Q=this.que;D.fill(-1);let gx=clamp(Math.floor(px-this.ox),0,n-1),gz=clamp(Math.floor(pz-this.oz),0,h-1),a=0,b=0;const s=gz*n+gx;D[s]=0;Q[b++]=s;for(const w of[2,4]){for(let j=-w;j<=w;j++)for(let i=-w;i<=w;i++){const u=gx+i,v=gz+j,e=v*n+u;if(u<0||v<0||u>=n||v>=h||D[e]>=0||!this.ok[e]||!this.walk((px+this.ox+u+.5)/2,(pz+this.oz+v+.5)/2))continue;D[e]=1;Q[b++]=e}if(b>1)break}
  while(a<b){const c=Q[a++],x=c%n,z=c/n|0,d=D[c]+1;for(const [i,j] of[[1,0],[-1,0],[0,1],[0,-1]]){const u=x+i,v=z+j;if(u<0||v<0||u>=n||v>=h)continue;const e=v*n+u;if(D[e]>=0||!this.ok[e])continue;D[e]=d;Q[b++]=e}}}
 dir(x,z,out){const n=this.nw,h=this.nh,D=this.dist,gx=clamp(Math.floor(x-this.ox),0,n-1),gz=clamp(Math.floor(z-this.oz),0,h-1);let best=D[gz*n+gx];if(best<0)best=9999;let bx=0,bz=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){if(!i&&!j)continue;const u=gx+i,v=gz+j;if(u<0||v<0||u>=n||v>=h)continue;const d=D[v*n+u];if(d<0)continue;if(i&&j&&D[gz*n+gx]>=0&&(D[gz*n+u]<0||D[v*n+gx]<0))continue;const w=d+(i&&j?.4:0);if(w<best){best=w;bx=u;bz=v}}
  if(best===9999||(!bx&&!bz)){out.x=out.z=0;return best}out.x=this.ox+bx+.5-x;out.z=this.oz+bz+.5-z;const l=Math.hypot(out.x,out.z)||1;out.x/=l;out.z/=l;return best}
 los(x0,z0,x1,z1){const d=Math.hypot(x1-x0,z1-z0),n=Math.ceil(d/.5);for(let i=1;i<n;i++)if(this.blocks(x0+(x1-x0)*i/n,z0+(z1-z0)*i/n))return false;return true}
 reachable(){this.flow(this.start.x,this.start.z);return this.doors.every(d=>{for(let i=-1;i<=1;i++){const x=Math.floor(d.x+i*.5-this.ox),z=1;if(this.dist[z*this.nw+x]>=0)return true}return false})}
 randomSpot(px,pz,min=6){for(let i=0;i<60;i++){const x=rand(this.ox+1,this.ox+this.W*T-1),z=rand(this.oz+1,this.oz+this.H*T-1);const k=(Math.floor(z-this.oz))*this.nw+Math.floor(x-this.ox);if(this.ok[k]&&this.dist[k]>=0&&Math.hypot(x-px,z-pz)>min-i*.06&&this.tileAt(x,z)==='#')return{x,z}}return{x:this.start.x,z:this.start.z-6}}
 centre(){let b=null,bd=1e9;for(let z=0;z<this.nh;z++)for(let x=0;x<this.nw;x++)if(this.ok[z*this.nw+x]){const wx=this.ox+x+.5,wz=this.oz+z+.5,d=Math.hypot(wx,wz)+(this.tileAt(wx,wz)==='^'?9:0);const n=this.nw;let k=0;for(const q of[-1,1,-n,n,-n-1,n+1,1-n,n-1])if(!this.ok[z*n+x+q])k++;if(d+k*2.5<bd){bd=d+k*2.5;b={x:wx,z:wz}}}return b}
 dispose(){this.g.removeFromParent();this.g.traverse(o=>{if(o.isMesh&&o.geometry&&!Object.values(A.pieces).includes(o.geometry))o.geometry.dispose()})}
}
function push(p,r,cx,cz,hx,hz){const dx=p.x-cx,dz=p.z-cz,qx=clamp(dx,-hx,hx),qz=clamp(dz,-hz,hz);let ex=dx-qx,ez=dz-qz;const d2=ex*ex+ez*ez;if(d2>r*r)return false;if(d2>1e-8){const d=Math.sqrt(d2);p.x=cx+qx+ex/d*r;p.z=cz+qz+ez/d*r;return true}
 const ox=hx-Math.abs(dx),oz=hz-Math.abs(dz);if(ox<oz)p.x=cx+Math.sign(dx||1)*(hx+r);else p.z=cz+Math.sign(dz||1)*(hz+r);return true}
