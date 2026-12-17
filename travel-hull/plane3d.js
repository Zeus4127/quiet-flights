// 3D plane that orbits over the postcard steps, driven by scroll (Travel Hull v3)
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
(function(){
const sec=document.querySelector('[data-stk]');if(!sec)return;
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const pin=sec.querySelector('.pin');
const cv=document.createElement('canvas');cv.className='plane3d';cv.setAttribute('aria-hidden','true');pin.appendChild(cv);
const r=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'high-performance'});
r.setPixelRatio(Math.min(devicePixelRatio||1,1.75));r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.15;
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,1,.1,200);cam.position.set(0,2.5,30);cam.lookAt(0,1.5,0);
sc.add(new THREE.HemisphereLight(0xfff4e0,0x3a6f8f,1.6));const sun=new THREE.DirectionalLight(0xffffff,2.6);sun.position.set(8,14,10);sc.add(sun);
const rim=new THREE.DirectionalLight(0xffc27a,1.2);rim.position.set(-10,4,-8);sc.add(rim);
let plane=null,prop=null,base=new THREE.Group();sc.add(base);
new GLTFLoader().load(cv.ownerDocument.baseURI.replace(/[^/]*$/,'')+'3d/plane.glb',g=>{plane=g.scene;
 const box=new THREE.Box3().setFromObject(plane),s=new THREE.Vector3();box.getSize(s);const k=3.4/Math.max(s.x,s.z);plane.scale.setScalar(k);
 const c=new THREE.Vector3();new THREE.Box3().setFromObject(plane).getCenter(c);plane.position.sub(c);
 plane.traverse(o=>{if(o.name&&/^Propeller/.test(o.name))prop=prop||o;if(o.isMesh){o.castShadow=false}});
 base.add(plane);sec.classList.add('has3d');},undefined,()=>{});
function size(){const w=pin.clientWidth,h=pin.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
addEventListener('resize',size);size();
let vis=false;new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis)loop()}).observe(sec);
let raf=0,last=performance.now(),sm=0;
function loop(){cancelAnimationFrame(raf);raf=requestAnimationFrame(tick)}
function tick(t){if(!vis)return;const dt=Math.min(.05,(t-last)/1000);last=t;
 const b=sec.getBoundingClientRect(),q=Math.max(0,Math.min(1,-b.top/(sec.offsetHeight-innerHeight)));sm+=(q-sm)*Math.min(1,dt*6);
 const mob=innerWidth<=900,aspect=cam.aspect,hw=Math.tan(THREE.MathUtils.degToRad(16))*30*aspect;
 const th=sm*Math.PI*2*1.5+Math.PI*.15+t*.00008,R=Math.min(hw*.78,15),cy=mob?6.4:6.6;
 const x=Math.cos(th)*R,z=Math.sin(th)*R*.45,y=cy+Math.sin(th*2)*.9;
 base.position.set(x,y,z);
 const tx=-Math.sin(th),tz=Math.cos(th)*.45;base.rotation.set(0,Math.atan2(tx,tz),0);
 if(plane){plane.rotation.z=0;plane.rotation.x=Math.sin(th*2)*-.12;base.rotateZ(-.42)}
 base.scale.setScalar(mob?.8:1.55);
 if(prop)prop.rotation.y+=dt*40;
 r.render(sc,cam);raf=requestAnimationFrame(tick)}
})();
