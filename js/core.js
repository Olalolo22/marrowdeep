// Loading, renderer, materials, characters and animation control
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
export {THREE};
export const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rand=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],TAU=Math.PI*2;
export const angDiff=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
export const damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));

/* ---------- assets ---------- */
export const A={tex:{},chars:{},pieces:{},clips:{},sfx:null,sfxMap:null,music:{}};
let pack,buf;
async function grab(url,on){const r=await fetch(url);if(!r.ok)throw new Error(url+' '+r.status);if(!r.body||!on)return r.arrayBuffer();
  const rd=r.body.getReader(),parts=[];let n=0;for(;;){const {done,value}=await rd.read();if(done)break;parts.push(value);n+=value.length;on(n)}
  const o=new Uint8Array(n);let k=0;for(const p of parts){o.set(p,k);k+=p.length}return o.buffer}
// models and sounds travel as base64 text inside .json, so they load for every kind of visitor
async function data(url,on){const t=new TextDecoder().decode(await grab(url,on));const s=atob(t.slice(t.indexOf('"')+1,t.lastIndexOf('"')));const o=new Uint8Array(s.length);for(let i=0;i<o.length;i++)o[i]=s.charCodeAt(i);return o.buffer}
async function tex(name){const b=await grab('a/'+name+'.png');const im=await createImageBitmap(new Blob([b],{type:'image/png'}));const t=new THREE.Texture(im);t.flipY=false;t.colorSpace=name==='fx'?THREE.NoColorSpace:THREE.SRGBColorSpace;t.anisotropy=4;t.needsUpdate=true;A.tex[name]=t}
export async function loadAll(on){
  const total=3716078+315966;let a=0,b=0;const rep=()=>on(Math.min(1,(a+b)/total));
  const [p,j]=await Promise.all([data('a/pack_data.json',n=>{a=n;rep()}),fetch('a/pack.json').then(r=>r.json()),data('a/sfx_data.json',n=>{b=n;rep()}).then(x=>A.sfx=x),fetch('a/sfx.json').then(r=>r.json()).then(x=>A.sfxMap=x),
    ...['t_dungeon','t_knight','t_barbarian','t_mage','t_rogue','t_skeleton','fx'].map(tex)]);
  buf=p;pack=j;
  for(const k in j.pieces)A.pieces[k]=geo(j.pieces[k]);
  for(const k in j.chars){const c=j.chars[k];A.chars[k]={g:geo(c.g),e:c.e&&geo(c.e),bones:c.bones,inv:c.bones.map(b=>new THREE.Matrix4().fromArray(b.ib))}}
  for(const k in j.clips)clip(k,j.clips[k]);
}
function geo(o){const g=new THREE.BufferGeometry(),P=new Int16Array(buf,o.p,o.n*3),N=new Int8Array(buf,o.nr,o.n*3),p=new Float32Array(o.n*3),n=new Float32Array(o.n*3);for(let i=0;i<p.length;i++){p[i]=P[i]*o.s;n[i]=N[i]/127}
  g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(n,3));g.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(buf,o.u,o.n*2),2,true));g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf,o.i,o.c),1));
  if(o.j!==undefined){g.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint8Array(buf,o.j,o.n*4),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(new Uint8Array(buf,o.w,o.n*4),4,true))}
  g.computeBoundingSphere();if(o.at)g.userData.at=o.at;return g}
const san=n=>n.replace(/\./g,'_');
const LOWER=/^(root|hips|upperleg|lowerleg|foot|toes)/;
function clip(k,c){const f=c.f,times=new Float32Array(f);for(let i=0;i<f;i++)times[i]=i/30;const up=[],lo=[];
  pack.animBones.forEach((b,bi)=>{const q=new Int16Array(buf,c.q+bi*f*8,f*4),v=new Float32Array(f*4);for(let i=0;i<v.length;i++)v[i]=q[i]/32767;(LOWER.test(b)?lo:up).push(new THREE.QuaternionKeyframeTrack(san(b)+'.quaternion',times,v))});
  const vec=(b,o)=>(LOWER.test(b)?lo:up).push(new THREE.VectorKeyframeTrack(san(b)+'.position',times,new Float32Array(buf,o,f*3)));
  vec('hips',c.h);if(c.r!==undefined)vec('root',c.r);for(const b in c.x)vec(b,c.x[b]);
  A.clips[k]={d:c.d,up:new THREE.AnimationClip(k+'U',c.d,up),lo:new THREE.AnimationClip(k+'L',c.d,lo)}}

/* ---------- materials ---------- */
export const shared={time:{value:0},abyss:{value:new THREE.Color(0x02060a)}};
export function charMaterial(texName,eye){
  const m=eye?new THREE.MeshBasicMaterial({color:eye}):new THREE.MeshStandardMaterial({map:A.tex[texName],roughness:.72,metalness:.05});
  const u=m.userData.u={uFlash:{value:new THREE.Vector4(1,1,1,0)},uDis:{value:0},uRim:{value:new THREE.Color(.25,.35,.45)},uEdge:{value:new THREE.Color(1.6,.5,.1)}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRest;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=position;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vRest;uniform vec4 uFlash;uniform float uDis;uniform vec3 uRim,uEdge;
float h3(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.5453);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
     .replace('#include <opaque_fragment>',`float dE=0.;if(uDis>0.){float n=n3(vRest*7.)*.75+n3(vRest*19.)*.25;if(n<uDis)discard;dE=1.-smoothstep(uDis,uDis+.13,n);}
${eye?'':'float rim=pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.2);outgoingLight+=uRim*rim*saturate(normal.y+.25);'}
outgoingLight=mix(outgoingLight,uFlash.rgb,uFlash.a)+uEdge*dE*2.5;
#include <opaque_fragment>`)};
  m.customProgramCacheKey=()=>eye?'eye':'chr';return m}
export function worldMaterial(){const m=new THREE.MeshStandardMaterial({map:A.tex.t_dungeon,roughness:.88,metalness:0});
  m.onBeforeCompile=s=>{s.uniforms.uAb=shared.abyss;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vWy;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWy=(modelMatrix*vec4(position,1.)).y;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vWy;uniform vec3 uAb;').replace('#include <opaque_fragment>','outgoingLight=mix(outgoingLight,uAb,smoothstep(-.25,-4.2,vWy));\n#include <opaque_fragment>')};return m}

/* ---------- characters ---------- */
export class Char{
  constructor(name,texName,{eye,scale=1}={}){const c=A.chars[name];this.g=new THREE.Group();this.g.scale.setScalar(scale);const bones=c.bones.map(b=>{const o=new THREE.Bone();o.name=san(b.n);o.position.fromArray(b.t);o.quaternion.fromArray(b.q);return o});this.b={};
    c.bones.forEach((b,i)=>{this.b[b.n]=bones[i];(b.p>=0?bones[b.p]:this.g).add(bones[i])});this.skel=new THREE.Skeleton(bones,c.inv);
    this.mat=charMaterial(texName);const mk=(g,m)=>{const s=new THREE.SkinnedMesh(g,m);s.frustumCulled=false;s.castShadow=true;s.receiveShadow=true;this.g.add(s);s.bind(this.skel,new THREE.Matrix4());return s};
    this.mesh=mk(c.g,this.mat);this.mats=[this.mat];if(c.e){this.eyeMat=charMaterial(null,eye||new THREE.Color(.6,2.4,3.2));const e=mk(c.e,this.eyeMat);e.castShadow=false;this.mats.push(this.eyeMat)}
    this.mix=new THREE.AnimationMixer(this.g);this.cur={up:null,lo:null};this.act={};this.name={up:'',lo:''}}
  _p(part,k,{fade=.12,speed=1,once=false,from=0,restart=false}={}){const id=part+k;let a=this.act[id];if(!a){a=this.act[id]=this.mix.clipAction(A.clips[k][part])}const o=this.cur[part];
    if(o===a&&!restart){a.setEffectiveTimeScale(speed);return a}
    a.reset();a.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat,Infinity);a.clampWhenFinished=once;a.setEffectiveTimeScale(speed);a.setEffectiveWeight(1);a.time=from;if(o&&o!==a&&fade>0){a.fadeIn(fade);o.fadeOut(fade)}else if(o&&o!==a)o.stop();a.play();this.cur[part]=a;this.name[part]=k;return a}
  up(k,o){return this._p('up',k,o)}
  lo(k,o){return this._p('lo',k,o)}
  full(k,o){this._p('lo',k,o);return this._p('up',k,o)}
  update(dt){this.mix.update(dt)}
  flash(r,g,b,a){for(const m of this.mats)m.userData.u.uFlash.value.set(r,g,b,a)}
  dissolve(v){for(const m of this.mats)m.userData.u.uDis.value=v}
  dispose(){this.g.removeFromParent();this.mix.stopAllAction();this.mix.uncacheRoot(this.g);this.skel.dispose();this.mats.forEach(m=>m.dispose())}
}

/* ---------- renderer ---------- */
const Final={uniforms:{tDiffuse:{value:null},t:shared.time,hurt:{value:0},gray:{value:0},cool:{value:0},fade:{value:0},shadow:{value:new THREE.Color(.02,.05,.07)},exposure:{value:1.2}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 vUv;uniform sampler2D tDiffuse;uniform float t,hurt,gray,cool,fade,exposure;uniform vec3 shadow;
 vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){vec2 d=vUv-.5;float r=dot(d,d);vec3 c;if(hurt>.01){vec2 o=d*hurt*.02;c=vec3(texture2D(tDiffuse,vUv+o).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-o).b);}else c=texture2D(tDiffuse,vUv).rgb;
 c=aces(c*exposure);float l=dot(c,vec3(.3,.59,.11));c+=shadow*.16*(1.-smoothstep(0.,.3,l));c=mix(vec3(l),c,1.18-gray);c=mix(c,c*vec3(.72,.92,1.18),cool);
 c*=1.-smoothstep(.16,.62,r)*.62;c=mix(c,vec3(.55,.02,.02)*(.4+l),hurt*smoothstep(.06,.45,r)*.75);
 c=pow(max(c,0.),vec3(1./2.2));c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/170.;gl_FragColor=vec4(c*(1.-fade),1.);}`};
export const R={};
export function initRenderer(canvas){
  const r=R.r=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',stencil:false});r.toneMapping=THREE.NoToneMapping;r.outputColorSpace=THREE.LinearSRGBColorSpace;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
  const s=R.scene=new THREE.Scene();R.cam=new THREE.PerspectiveCamera(42,1,1,140);
  R.hemi=new THREE.HemisphereLight(0x8fb4c8,0x2a1c16,.9);s.add(R.hemi);
  const d=R.sun=new THREE.DirectionalLight(0xbfe0ff,1.5);d.castShadow=true;d.shadow.bias=-.0006;d.shadow.normalBias=.035;const c=d.shadow.camera;c.left=c.bottom=-17;c.right=c.top=17;c.near=1;c.far=60;s.add(d,d.target);
  R.setQuality('high')}
R.setQuality=q=>{R.q=q;const cfg={high:[2,4,2048,true],medium:[1.5,2,1536,true],low:[1,0,1024,false]}[q];R.dprMax=cfg[0];R.sun.shadow.mapSize.set(cfg[2],cfg[2]);R.sun.shadow.map?.dispose();R.sun.shadow.map=null;R.composer?.dispose?.();
  const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:cfg[1]});const c=R.composer=new EffectComposer(R.r,rt);c.addPass(R.rp=new RenderPass(R.scene,R.cam));R.bloom=new UnrealBloomPass(new THREE.Vector2(4,4),.42,.5,1.0);R.bloom.enabled=cfg[3];c.addPass(R.bloom);R.final=new ShaderPass(Final);R.final.uniforms.t=shared.time;R.f=R.final.uniforms;c.addPass(R.final);R.resize()};
R.resize=()=>{const e=R.r.domElement,w=e.clientWidth||innerWidth||1,h=e.clientHeight||innerHeight||1,p=Math.min(devicePixelRatio||1,R.dprMax);R.r.setPixelRatio(p);R.r.setSize(w,h,false);R.composer.setPixelRatio(p);R.composer.setSize(w,h);R.cam.aspect=w/h;R.w=w;R.h=h;
  // frame ~12.5 units across in portrait, ~15 units tall in landscape
  const v=Math.tan(R.cam.fov*Math.PI/360);R.dist=Math.max(6.4/(v*R.cam.aspect),8.6/v);R.dist=Math.min(R.dist,36);R.cam.updateProjectionMatrix()};
