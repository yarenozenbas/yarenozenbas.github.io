
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';

const PIECES=[
  {f:['/_blob/88855436902824f6cdd4d91b079311f6','/_blob/fb32daba9a9de214d2938227009915f8','/_blob/2662938ca6dfa6986dc76982d52c0750','/_blob/a889fd3057ec3f3946a63404594e1ee0'], ct:'Reading room', cd:'The library hall, where the collection is read.', t:'Okuma odası', p:'Rare Works — nadir eserler kütüphanesi ve müzesi', q:'What if a museum could stop time?', loc:'Beyazıt, İstanbul', area:'80 m²', year:'2026', az:0.785, night:{color:0xffe2c0, grid:0, amb:.22, power:{avize:24,sarkit:9,aplik:3.5}}, lights:[{k:'avize',x:-1.2,y:4.3,z:-3.1},{k:'avize',x:1.9,y:4.3,z:-1.45},{k:'avize',x:-1.3,y:4.3,z:0.45},{k:'avize',x:1.8,y:4.3,z:2.3},{k:'avize',x:-1.4,y:4.3,z:4.6},{k:'sarkit',x:1.36,y:2.0,z:-3.35},{k:'sarkit',x:2.56,y:2.0,z:-3.35},{k:'sarkit',x:1.36,y:2.0,z:0.19},{k:'sarkit',x:2.67,y:2.0,z:0.62},{k:'sarkit',x:1.36,y:2.0,z:3.86},{k:'sarkit',x:2.56,y:2.0,z:3.86},{k:'aplik',x:3.5,y:2.7,z:-4.92},{k:'aplik',x:3.5,y:2.7,z:-3.74},{k:'aplik',x:3.5,y:2.7,z:-2.37},{k:'aplik',x:3.5,y:2.7,z:-1.19},{k:'aplik',x:3.5,y:2.7,z:1.21},{k:'aplik',x:3.5,y:2.7,z:2.39},{k:'aplik',x:3.5,y:2.7,z:3.48},{k:'aplik',x:3.5,y:2.7,z:4.7},{k:'aplik',x:3.5,y:2.7,z:5.81}]},
  {ct:'Drawing Studio', cd:'The design area: where the collection is drawn.', f:['/_blob/15555cb0de84a64275961de9db516f4f'], t:'Drawing Studio', p:'Fashionworks — Bulgur Palas · tasarım bölgesi', q:'What if a building could make a collection, floor by floor?', loc:'Bulgur Palas, İstanbul', area:'49.30 m²', year:'2025', az:2.356, night:{color:0xfff0dc, lamp:.6, grid:3, amb:.22}},
  {ct:'Pop-Up Store', cd:'The community area: young brands under the arches.', f:['/_blob/96f239d3d45cf4f9cdc510541e46e207','/_blob/b801525cd2baaf5100708dd3ef5d49f7','/_blob/fcc092654231c195d9847ab63ef73bb1','/_blob/03c7dbbd1e76ded4313e1eb2638a1512'], t:'Pop-Up Store', p:'Fashionworks — Bulgur Palas · topluluk bölgesi', q:'Genç markalar, kemerlerin arasında.', loc:'Bulgur Palas, İstanbul', area:'24.30 m²', year:'2025', az:-2.356, night:{color:0xffeedd, lamp:.45, desk:.8, grid:2, gp:.45, amb:.2}},
  {f:['/_blob/02436782d6d3b18fe0fbecee0f173990','/_blob/c8b62894e680df8ccc0281de62915a51','/_blob/52843f207bc12b5af9e9da5c2142a15d','/_blob/a2576f07ffc9ea6b17eba207226f5248'], ct:'Exhibition clusters', cd:'Three time capsules: working life, mansion life, the works.', t:'Birinci kat', p:'Rare Works — sergi kümeleri', q:'Three rooms, one collection.', loc:'Beyazıt, İstanbul', area:'80 m²', year:'2026', az:0.785, night:{color:0xffe2c0, lamp:.5, grid:3, gp:1.6, amb:.35}, marks:[{x:-9.6,y:5.1,z:4.15,s:'r',n:'01',t:'Working life',d:'The study: a working day, kept in place.'},{x:-6.65,y:5.1,z:-6.0,s:'r',n:'02',t:'Mansion life',d:'The salon: the house, in company.'},{x:6.75,y:5.1,z:-6.0,s:'r',out:1,n:'03',t:'The works',d:'The collection room: objects shown as they were lived with.'}]},
];
// Modelin açık tarafını bul: bbox'ın 4 kenarına yakın dikey yüzeylerin alanını say, en az duvar olan iki taraf "önden bakış"
function openSide(root,box){
  const A={px:0,nx:0,pz:0,nz:0}, m=Math.max(box.max.x-box.min.x,box.max.z-box.min.z)*.05;
  const v=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()], e1=new THREE.Vector3(), e2=new THREE.Vector3(), n=new THREE.Vector3();
  root.traverse(o=>{ if(!o.isMesh||o.isInstancedMesh) return;
    const g=o.geometry, P=g.attributes.position, I=g.index, cnt=I?I.count:P.count, stride=Math.max(3,Math.floor(cnt/60000)*3);
    for(let t=0;t+2<cnt;t+=stride){
      for(let j=0;j<3;j++){const k=I?I.getX(t+j):t+j; v[j].fromBufferAttribute(P,k).applyMatrix4(o.matrixWorld)}
      e1.subVectors(v[1],v[0]); e2.subVectors(v[2],v[0]); n.crossVectors(e1,e2); const ar=n.length()/2; if(!ar) continue; n.normalize();
      if(Math.abs(n.y)>.3) continue;
      const cx=(v[0].x+v[1].x+v[2].x)/3, cz=(v[0].z+v[1].z+v[2].z)/3;
      if(cx>box.max.x-m)A.px+=ar; if(cx<box.min.x+m)A.nx+=ar; if(cz>box.max.z-m)A.pz+=ar; if(cz<box.min.z+m)A.nz+=ar;
    }});
  const x=A.px<A.nx?1:-1, z=A.pz<A.nz?1:-1;           // duvarı az olan x ve z tarafı
  return Math.atan2(x,z);                              // kameranın bakacağı açı (azimut)
}


// ---- sevimli / pastel kil görünümü: SketchUp dokularını ve siyahları yumuşat ----
const _cv=document.createElement('canvas'); _cv.width=_cv.height=8; const _cx=_cv.getContext('2d',{willReadFrequently:true});
function avgMap(map){ try{ const im=map.image; if(!im) return null; _cx.clearRect(0,0,8,8); _cx.drawImage(im,0,0,8,8); const d=_cx.getImageData(0,0,8,8).data; let r=0,g=0,b=0,n=0; for(let i=0;i<d.length;i+=4){ if(d[i+3]<20) continue; r+=d[i];g+=d[i+1];b+=d[i+2];n++ } if(!n) return null; return new THREE.Color(r/n/255,g/n/255,b/n/255).convertSRGBToLinear() }catch(e){ return null } }
function soften(m){
  if(!m.color) return;
  let c=m.color.clone(); if(m.map){ const a=avgMap(m.map); if(a) c.multiply(a) }
  const hsl={}; c.getHSL(hsl,THREE.SRGBColorSpace);
  let h=hsl.h,s=hsl.s,l=hsl.l;
  if(s<.12){ h=.08; s=.14; l=.58+l*.34 }      // gri/siyah: sıcak, yumuşak nötr
  else { s=Math.min(.6,s*.85); l=.3+l*.6 }   // projenin kendi tonu, sadece yumuşar
  m.color.setHSL(h,s,l,THREE.SRGBColorSpace);
  m.map=null; m.normalMap=null; m.bumpMap=null; m.roughnessMap=null; m.metalnessMap=null; m.aoMap=null;
  if(m.roughness!==undefined){ m.roughness=.92; m.metalness=0 } if(m.envMapIntensity!==undefined) m.envMapIntensity=.7;
  if(m.emissive&&m.emissive.getHex()===0) { /* ışıklar gece modu için dokunulmaz */ }
  m.needsUpdate=true;
}
function prepare(root){
  const box=new THREE.Box3().setFromObject(root), c=box.getCenter(new THREE.Vector3());
  root.position.sub(new THREE.Vector3(c.x,box.min.y,c.z)); root.updateMatrixWorld(true);
  const list=[];
  root.traverse(o=>{ if(o.isLine||o.isLineSegments||o.isPoints){ if(o.material&&o.material.color){ o.material=o.material.clone(); o.material.color.set(0xa08878); o.material.opacity=.7; o.material.transparent=true } return }
    if(!o.isMesh) return;
    if(!o.geometry.attributes.normal) o.geometry.computeVertexNormals();
    const m=o.material=o.material.clone(); soften(m);
    m.side=THREE.DoubleSide; o.castShadow=!m.transparent; o.receiveShadow=true;                                      // SketchUp yüzeyleri tek taraflı: delik görünmesin
    m.userData.orig={transparent:m.transparent, opacity:m.opacity, depthWrite:m.depthWrite};
    if(m.transparent||m.opacity<1){ m.depthWrite=false; m.userData.orig.depthWrite=false }   // perde, cam: arkası düzgün görünsün
    o.renderOrder=m.userData.orig.transparent?2:0;
    const b=new THREE.Box3().setFromObject(o), s=b.getSize(new THREE.Vector3());
    list.push({o,b,s,home:o.position.clone(),minY:b.min.y,foot:s.x*s.z,vol:s.x*s.y*s.z});
  });
  const fb=new THREE.Box3().setFromObject(root), size=fb.getSize(new THREE.Vector3());
  const big=size.x*size.z, mg=Math.max(size.x,size.z)*.03;
  // Mimari kabuk sabit kalır: zemin/tavan (geniş taban) ya da dış sınıra dayanan ince elemanlar (duvar, pencere, kapı)
  list.forEach(p=>{ const {b,s}=p, thin=Math.min(s.x,s.z)<.9, tall=s.y>Math.min(2.3,size.y*.45);
    const edge=b.min.x<fb.min.x+mg||b.max.x>fb.max.x-mg||b.min.z<fb.min.z+mg||b.max.z>fb.max.z-mg;
    p.fixed = p.foot>big*.25 || (edge&&(thin||tall)) || (tall&&Math.max(s.x,s.z)>1.0); });   // bölme duvarlar, gömme raflar, perdeler de sabit
  const mov=list.filter(p=>!p.fixed);
  mov.forEach(p=>p.rank=p.minY/size.y*100 - Math.log10(1+p.vol));
  mov.sort((a,b)=>a.rank-b.rank);
  // eşyalar 3 adımda: aşağıdan yukarı, büyükten küçüğe
  const S=Math.min(mov.length,2);
  mov.forEach((p,i)=>{ const step=Math.floor(i*S/Math.max(1,mov.length));
    p.delay=.3+step*.55; p.drop=size.y*.6});
  list.filter(p=>p.fixed).forEach(p=>{p.delay=0;p.drop=0});
  // gerçek zemin seviyesi: en geniş tabanlı yatay parçanın üst yüzü (modelin altındaki başıboş parçalar yanıltmasın)
  const floorPart=list.reduce((m,p)=>p.foot>m.foot&&p.s.y<.6?p:m,list[0]); const floorY=floorPart?floorPart.b.max.y:fb.min.y;
  // lambalar, şekline göre: tavandan/duvardan sarkan top ve avizeler + masa üstündeki lambalar
  const lamps=[], desks=[];
  const M4=new THREE.Matrix4(), bb=new THREE.Box3(), sz=new THREE.Vector3(), ctr=new THREE.Vector3();
  const test=(box,p)=>{ box.getSize(sz); box.getCenter(ctr);
    const bottom=box.min.y-floorY, d=[sz.x,sz.y,sz.z].sort((a,b)=>a-b), roundish=d[0]>.06&&d[2]/d[0]<2.4;
    if(bottom>1.6 && d[2]<1.4 && roundish){ lamps.push(new THREE.Vector3(ctr.x,box.min.y,ctr.z)); if(p) p.lamp=true; return true }
    if(bottom>.6 && bottom<1.05 && sz.y>.2 && sz.y<.8 && Math.max(sz.x,sz.z)<.55){ desks.push(new THREE.Vector3(ctr.x,box.max.y-.1,ctr.z)); if(p) p.lamp=true; return true }
    return false };
  list.forEach(p=>{ const o=p.o;
    if(o.isInstancedMesh){ if(!o.geometry.boundingBox) o.geometry.computeBoundingBox(); let any=false;
      for(let k=0;k<o.count;k++){ o.getMatrixAt(k,M4); bb.copy(o.geometry.boundingBox).applyMatrix4(M4).applyMatrix4(o.matrixWorld); if(test(bb,null)) any=true }
      if(any) p.lamp=true }
    else test(p.b,p) });
  if(new URLSearchParams(location.search).get('showlamps')) list.forEach(p=>{ if(p.lamp){ p.o.material=p.o.material.clone(); p.o.material.color&&p.o.material.color.set(0xff0000); if(p.o.material.map) p.o.material.map=null; p.o.material.userData.orig={transparent:false,opacity:1,depthWrite:true} } });
  const merge=(arr,r)=>{const o=[];arr.forEach(v=>{ if(!o.some(q=>Math.hypot(q.x-v.x,q.z-v.z)<r)) o.push(v) });return o};
  const lightGroup=new THREE.Group();
  merge(lamps,.6).slice(0,20).forEach(v=>{ const L=new THREE.PointLight(0xffffff,0,0,2); L.userData.kind='lamp';
    L.position.copy(root.worldToLocal(v.clone())).add(new THREE.Vector3(0,-.2,0)); lightGroup.add(L) });
  merge(desks,.4).slice(0,12).forEach(v=>{ const L=new THREE.PointLight(0xffffff,0,3,2); L.userData.kind='desk';
    L.position.copy(root.worldToLocal(v.clone())); lightGroup.add(L) });
  // tavan ızgarası: tavandan yayılan aydınlatma (Drawing Studio, Pop-Up gibi mekânlar için)
  lightGroup.userData.makeGrid=n=>{ lightGroup.children.filter(L=>L.userData.kind==='grid').forEach(L=>lightGroup.remove(L));
    for(let ix=0;ix<n;ix++) for(let iz=0;iz<n;iz++){ const L=new THREE.PointLight(0xffffff,0,0,2); L.userData.kind='grid';
      const w=new THREE.Vector3(fb.min.x+size.x*(ix+.5)/n, fb.min.y+size.y*.85, fb.min.z+size.z*(iz+.5)/n);
      L.position.copy(root.worldToLocal(w)); lightGroup.add(L) } };
  root.add(lightGroup);
  return {root,parts:list,size,az:openSide(root,fb),lightGroup};
}

function setFade(p,k){ p.o.visible=k>0; }   // saydamlık geçişi yok: takılmasın


const ease=x=>1-Math.pow(1-x,3);
const loader=new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const LAMP_POWER=1;


if(!document.getElementById('mk-css')){const st=document.createElement('style');st.id='mk-css';st.textContent=`
.mkm{position:absolute;left:0;top:0;width:0;height:0;z-index:6;pointer-events:none}
.mkm .dot{position:absolute;left:-10px;top:-10px;width:20px;height:20px;border-radius:50%;border:1px solid #7a1e30;background:rgba(255,255,255,.55);color:#7a1e30;font-family:inherit;font-weight:400;font-size:7px;line-height:18px;letter-spacing:.06em;text-align:center;pointer-events:auto;cursor:default;transition:background .25s,color .25s,transform .25s}
.mkm.open .dot{background:#7a1e30;color:#fff;transform:scale(1.12)}
.mkm .lab-x{position:absolute;left:18px;top:-6px;white-space:nowrap;font-size:8px;letter-spacing:.16em;text-transform:uppercase;color:#2b2522;text-shadow:0 0 6px #fff,0 0 3px #fff;pointer-events:none}
.mkm.l .lab{left:auto;right:18px}
.mkm .card b{display:block;font-weight:400;font-size:9.5px;letter-spacing:.16em;text-transform:uppercase;color:#2b2522;margin-bottom:4px}
.mkm .card{position:absolute;left:18px;top:-8px;width:190px;padding:7px 10px;background:rgba(255,255,255,.9);border-radius:3px;box-shadow:0 10px 24px -14px rgba(24,22,16,.35);opacity:0;transform:translateY(4px);transition:opacity .3s,transform .3s;pointer-events:none;font-size:9px;line-height:1.5;color:#6d6567}
.mkm.l .card{left:auto;right:18px;text-align:right}
.mkm.open .card{opacity:1;transform:none}
.mkt{position:absolute;left:0;top:0;width:240px;margin-left:0;text-align:left;pointer-events:none;z-index:6;transform-origin:0 0}
.mkt.hero b{font-size:10.5px;letter-spacing:.2em}.mkt.hero span{font-size:9.5px;margin-top:6px}
.mkt b{display:block;font-weight:400;font-size:8px;letter-spacing:.18em;text-transform:uppercase;color:#2b2522}
.mkt span{display:block;margin-top:5px;font-size:8.5px;line-height:1.5;color:#8a8486}
body.night .mkt b{color:#e9e1d6}
`;document.head.appendChild(st)}
export function createViewer(host,idx){
  const W=()=>Math.max(2,host.clientWidth), H=()=>Math.max(2,host.clientHeight);
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,premultipliedAlpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.setSize(W(),H(),false);
  renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.setClearColor(0x000000,0);
  renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.toneMapping=THREE.NeutralToneMapping; renderer.toneMappingExposure=1.0;
  const cv=renderer.domElement; cv.style.cssText='position:absolute;inset:0;z-index:1;width:100%;height:100%;display:block;background:transparent;touch-action:none'; host.appendChild(cv);
  const scene=new THREE.Scene(); scene.background=null; const BG_NIGHT=new THREE.Color('#000000');
  const pmrem=new THREE.PMREMGenerator(renderer);
  scene.environment=pmrem.fromScene(new RoomEnvironment(),.04).texture; scene.environmentIntensity=.85;
  const hemi=new THREE.HemisphereLight(0xfffaf4,0xe8d8cc,.75); scene.add(hemi);
  const sun=new THREE.DirectionalLight(0xfff0e0,1.0); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.bias=-.0003; sun.shadow.normalBias=.02; sun.shadow.radius=9; scene.add(sun,sun.target);
  const camera=new THREE.PerspectiveCamera(22,W()/H(),.1,2000);
  const mkComposer=(bs,bt)=>{const c=new EffectComposer(renderer); c.setPixelRatio(renderer.getPixelRatio()); c.setSize(W(),H());
    c.addPass(new RenderPass(scene,camera)); const g=new GTAOPass(scene,camera,W(),H()); g.blendIntensity=.4; c.addPass(g);
    let bl=null; if(bs>0){bl=new UnrealBloomPass(new THREE.Vector2(W(),H()),bs,.4,bt); c.addPass(bl)} c.addPass(new OutputPass()); return {c,g,bl}};
  const D=mkComposer(0,.95), N=mkComposer(0,.92);
  // night layers: dark disc (page-wide, never clipped) + lit night render on a 2D canvas above it, both masked by the same soft circle
  const css='radial-gradient(circle var(--r) at var(--x) var(--y),#000 45%,transparent 100%)';
  const nc=document.createElement('canvas'); nc.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:4;-webkit-mask-image:'+css+';mask-image:'+css+';--x:-999px;--y:-999px;--r:0.1px'; host.appendChild(nc); const nctx=nc.getContext('2d'); let ncOn=false;
  const controls=new OrbitControls(camera,cv); controls.enableDamping=true; controls.dampingFactor=.07; controls.enablePan=false;
  controls.minPolarAngle=Math.PI*.22; controls.maxPolarAngle=Math.PI*.4; controls.autoRotateSpeed=.5;
  let night=false,current=null,t0=0,building=false,fly=null,swayDir=1,mult=1; const P=PIECES[idx];
  const pageNight=()=>document.body.classList.contains('night');
  function applyNight(){ if(!current) return;
    const Nn=current.P.night||{color:0xffc27e,lamp:1,grid:2,amb:.15};
    scene.environmentIntensity=night?Nn.amb*.6:.55; hemi.intensity=night?Nn.amb:.45; hemi.color.set(night?Nn.color:0xffffff); sun.intensity=night?0:1.2;
    const G=current.lightGroup;
    if(current.P.lights && !G.userData.manual){ G.userData.manual=true; G.clear();
      const bulbGeo=new THREE.SphereGeometry(1,16,12);
      current.P.lights.forEach(l=>{ const L=new THREE.PointLight(0xffffff,0,0,2); L.userData.kind=l.k; L.position.copy(current.root.worldToLocal(new THREE.Vector3(l.x,l.y,l.z))); G.add(L);
        const glow=new THREE.Mesh(bulbGeo,new THREE.MeshBasicMaterial({color:0xffd9a0,transparent:true,opacity:0})); glow.scale.setScalar(l.k==='avize'?.14:.06); glow.position.copy(L.position); glow.userData.glow=true; G.add(glow) }) }
    if(!current.P.lights && G.children.filter(L=>L.userData.kind==='grid').length!==Nn.grid*Nn.grid) G.userData.makeGrid(Nn.grid);
    const h=current.size.y, nLamp=Math.max(1,G.children.filter(L=>L.userData.kind==='lamp').length);
    G.children.filter(o=>o.userData.glow).forEach(o=>o.material.opacity=night?.9:0);
    G.children.filter(o=>!o.userData.glow).forEach(L=>{ L.color.set(Nn.color);
      if(Nn.power&&Nn.power[L.userData.kind]!==undefined){ L.intensity=night?LAMP_POWER*Nn.power[L.userData.kind]:0; return }
      L.intensity=!night?0:(L.userData.kind==='lamp'? LAMP_POWER*(Nn.lamp||0)*h*h*.9*Math.min(1,3/nLamp) : L.userData.kind==='desk'? LAMP_POWER*(Nn.desk||0)*6 : LAMP_POWER*(Nn.gp||1)*h*h*1.1/(Nn.grid||1)) });
    current.parts.forEach(p=>{ if(!p.lamp) return; const m=p.o.material; if(!m.emissive) return; m.emissive.set(night?Nn.color:0x000000); m.emissiveIntensity=night?1.2:0 });
  }
  function build(){
    current.parts.forEach(p=>{p.o.position.copy(p.home); if(p.fixed){setFade(p,1);return} p.o.position.y+=p.drop;setFade(p,0)});
    t0=performance.now()/1000; building=true; controls.autoRotate=false; if(fly) camera.position.copy(fly.from);
  }

  // ---- hologram + visitor figures (abstract, faceless) ----
  const figGeo={body:new THREE.CapsuleGeometry(.2,.78,4,10), head:new THREE.SphereGeometry(.15,14,10), ring:new THREE.RingGeometry(.38,.44,32), cone:new THREE.CylinderGeometry(.34,.34,2.1,20,1,true)};
  function mkFig(u,holo){
    const g=new THREE.Group();
    const mat=holo? new THREE.MeshBasicMaterial({color:0xffb25a,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false}) : new THREE.MeshStandardMaterial({color:0x9d9892,roughness:.8,metalness:0});
    const b=new THREE.Mesh(figGeo.body,mat); b.position.y=.6; const hd=new THREE.Mesh(figGeo.head,mat); hd.position.y=1.43; g.add(b,hd);
    if(holo){ const rm=new THREE.MeshBasicMaterial({color:0xffc27e,transparent:true,opacity:.6,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
      const r=new THREE.Mesh(figGeo.ring,rm); r.rotation.x=-Math.PI/2; r.position.y=.02;
      const c=new THREE.Mesh(figGeo.cone,new THREE.MeshBasicMaterial({color:0xffb25a,transparent:true,opacity:.045,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide})); c.position.y=1.05; g.add(r,c); g.userData.holo=true; g.userData.mats=[mat,rm,c.material]; g.userData.base=[.55,.6,.045] }
    g.scale.setScalar(u); return g }
  function addFigures(cur,P){
    const sz=cur.size, u=Math.max(.6,sz.y*.3/1.7*1.0), F=new THREE.Group(); F.userData.walk=[];
    let hs,vs;
    if(idx===3){ hs=[[-10.3,3.3],[-5.7,-5.2],[-7.4,-6.9],[5.4,-5.2],[8.1,-6.9]]; vs=[{c:[-9.0,4.3],rx:1.1,rz:.7,sp:.35},{c:[-6.6,-6.0],rx:2.2,rz:1.0,sp:.3},{c:[6.7,-6.0],rx:2.6,rz:1.1,sp:.28}]; }
    else { const X=sz.x,Z=sz.z; hs=[[-X*.12,Z*.12],[X*.12,-Z*.1]]; vs=[{c:[0,0],rx:X*.22,rz:Z*.22,sp:.12},{c:[X*.05,Z*.05],rx:X*.3,rz:Z*.14,sp:-.09},{c:[-X*.1,-Z*.1],rx:X*.14,rz:Z*.3,sp:.1}]; }
    hs.forEach(([x,z],i)=>{ const f=mkFig(u,true); f.position.set(x,0,z); f.rotation.y=i*1.7; f.userData.ph=i*1.3; F.add(f) });
    vs.forEach((v,i)=>{ const f=mkFig(u,false); f.userData.v=v; f.userData.ph=i*2.1; F.add(f); F.userData.walk.push(f) });
    scene.add(F); cur.figs=F }
  function animFigures(t){
    const F=current&&current.figs; if(!F) return; F.visible=!building;
    F.children.forEach(f=>{
      if(f.userData.holo){ const fl=.8+.2*Math.sin(t*3+f.userData.ph)+(Math.sin(t*17+f.userData.ph*3)>.96?-.35:0);
        f.userData.mats.forEach((m,k)=>m.opacity=f.userData.base[k]*fl*(night?1.7:1)); f.position.y=.04*Math.sin(t*1.4+f.userData.ph) }
      else if(f.userData.v){ const v=f.userData.v, a=t*v.sp+f.userData.ph, pa=a-.05;
        const x=v.c[0]+Math.cos(a)*v.rx, z=v.c[1]+Math.sin(a)*v.rz; f.rotation.y=Math.atan2(x-(v.c[0]+Math.cos(pa)*v.rx), z-(v.c[1]+Math.sin(pa)*v.rz))*(v.sp<0?-1:1);
        f.position.set(x,Math.abs(Math.sin(t*3.2+f.userData.ph))*.025,z) } }) }
  async function load(){
    const g=new THREE.Group(); const parts=await Promise.all(P.f.map(u=>loader.loadAsync(u).then(r=>r.scene)));
    parts.forEach(s=>g.add(s)); current=prepare(g); current.P=P; scene.add(current.root); if(window.__FIGS) addFigures(current,P); night=false; applyNight();
    const R=current.size.length(), az=(P.az!==undefined?P.az:current.az);
    mult=Math.max(1,.95/(W()/H()))*(idx===0?1.25:idx===3?.72:1);
    sun.position.set(Math.sin(az+.5)*R, R*1.6, Math.cos(az+.5)*R);
    const sc=sun.shadow.camera; sc.left=sc.bottom=-R*.7; sc.right=sc.top=R*.7; sc.near=.1; sc.far=R*4; sc.updateProjectionMatrix();
    const ao={radius:Math.max(.25,R*.025),distanceExponent:1.4,thickness:1,scale:1.1,samples:16}; D.g.updateGtaoMaterial(ao); N.g.updateGtaoMaterial(ao);
    controls.target.set(0,current.size.y*.3,0); controls.minDistance=R*1.3*mult; controls.maxDistance=R*4*mult;
    controls.minAzimuthAngle=az-.55; controls.maxAzimuthAngle=az+.55;
    const dir=new THREE.Vector3(Math.sin(az)*.78,.62,Math.cos(az)*.78).normalize();
    fly={from:dir.clone().multiplyScalar(R*5.5*mult).add(controls.target),to:dir.clone().multiplyScalar(R*3.3*mult).add(controls.target)};
    build();
  }
  // spotlight state
  const tag=document.createElement('div'); tag.className='mkt'; tag.innerHTML='<b>'+(P.ct||'')+'</b><span>'+(P.cd||'')+'<br>Drag to rotate</span>'; host.appendChild(tag);
  let sx=0,sy=0,cx=0,cy=0,sr=0,srt=0; const marks=[]; const hovM=new Set();
  (P.marks||[]).forEach(m=>{const e=document.createElement('div');e.className='mkm '+(m.s||'r');e.innerHTML='<div class="dot">'+m.n+'</div><div class="card"><b>'+m.t+'</b>'+m.d+'</div>';host.appendChild(e);const d=e.querySelector('.dot');d.addEventListener('pointerenter',()=>hovM.add(e));d.addEventListener('pointerleave',()=>hovM.delete(e));marks.push({e,v:new THREE.Vector3(m.x,m.y,m.z),out:!!m.out,c:e.querySelector('.card')})});
  let pin=false,over=false,rbuf=null;
  cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect(); sx=e.clientX-r.left; sy=e.clientY-r.top; cx=e.clientX; cy=e.clientY; pin=true});
  cv.addEventListener('pointerleave',()=>{pin=false; over=false; srt=0; host.classList.remove('hov')});
  cv.addEventListener('pointerdown',()=>{controls.autoRotate=false;fly=null});
  function resize(){const w=W(),h=H(); renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix(); D.c.setSize(w,h); N.c.setSize(w,h); nc.width=cv.width; nc.height=cv.height}
  new ResizeObserver(resize).observe(host); resize();
  let vis=true; new IntersectionObserver(es=>{vis=es[0].isIntersecting}).observe(host);
  renderer.setAnimationLoop(()=>{
    if(!vis) return;
    const t=performance.now()/1000-t0;
    if(current&&building){
      let done=true;
      for(const p of current.parts){ if(p.fixed) continue;
        const k=Math.min(1,Math.max(0,(t-p.delay)/.5)); if(k<1) done=false;
        p.o.position.y=p.home.y+p.drop*(1-ease(k)); setFade(p,k); }
      const total=Math.max(...current.parts.map(p=>p.delay))+.7;
      if(fly){const k=ease(Math.min(1,t/total)); camera.position.lerpVectors(fly.from,fly.to,k); if(k>=1) fly=null}
      if(done){building=false; controls.autoRotate=true}
    }
    if(controls.autoRotate){ const a=controls.getAzimuthalAngle();
      if(a>controls.maxAzimuthAngle-.05) swayDir=-1; if(a<controls.minAzimuthAngle+.05) swayDir=1;
      controls.autoRotateSpeed=.5*(swayDir>0?-1:1); }
    controls.update(); if(!current) return; animFigures(performance.now()/1000);
    sr+=(srt-sr)*.14;
    { camera.updateMatrixWorld(); const sz=current.size,w=W(),h=H();
      if(!current.hull){ current.root.updateMatrixWorld(true); const pts=[],v=new THREE.Vector3();
        current.root.traverse(o=>{ if(!o.isMesh||!o.geometry.attributes.position) return; const a=o.geometry.attributes.position,st=Math.max(1,Math.floor(a.count/4000));
          for(let i=0;i<a.count;i+=st){ v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld); if(v.y<.35) pts.push([v.x,v.z]) } });
        pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]); const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]); const lo=[],up=[];
        for(const p of pts){ while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0) lo.pop(); lo.push(p) }
        for(const p of pts.slice().reverse()){ while(up.length>1&&cr(up[up.length-2],up[up.length-1],p)<=0) up.pop(); up.push(p) }
        const hl=lo.slice(0,-1).concat(up.slice(0,-1)); current.hull=hl.length>=3?hl:[[-sz.x/2,-sz.z/2],[sz.x/2,-sz.z/2],[sz.x/2,sz.z/2],[-sz.x/2,sz.z/2]]; }
      const hp=current.hull, cs=hp.map(([x,z])=>{const q=new THREE.Vector3(x,0,z).project(camera); return {x:(q.x+1)/2*w,y:(1-q.y)/2*h}});
      let bi=0,by=-1e9,n=cs.length; for(let i=0;i<n;i++){const a=cs[i],b=cs[(i+1)%n]; if(Math.hypot(a.x-b.x,a.y-b.y)<110) continue; const e=(a.y+b.y)/2; if(e>by){by=e;bi=i}}
      let p0=cs[bi],p1=cs[(bi+1)%n]; if(p0.x>p1.x){const t=p0;p0=p1;p1=t}
      const ang=Math.atan2(p1.y-p0.y,p1.x-p0.x), nx=-Math.sin(ang), ny=Math.cos(ang);
      tag.style.transform='translate('+(p0.x+nx*16)+'px,'+(p0.y+ny*16)+'px) rotate('+ang+'rad)';
      const d=camera.position.distanceTo(controls.target), R=sz.length()*.7; camera.near=Math.max(.5,d-R); camera.far=d+R; camera.updateProjectionMatrix(); }
    if(marks.length){ camera.updateMatrixWorld(); const w=W(),h=H(); let best=null,bd=75; const hv=[...hovM][0];
      let maxX=0; if(marks.some(k=>k.out)){ const sz=current.size,q=new THREE.Vector3(); for(const ax of [-1,1])for(const az of [-1,1])for(const ay of [0,1]){ q.set(ax*sz.x/2,ay*sz.y,az*sz.z/2).project(camera); maxX=Math.max(maxX,(q.x+1)/2*w) } }
      marks.forEach(k=>{ const v=k.v.clone(); v.project(camera); k.x=(v.x+1)/2*w; k.y=(1-v.y)/2*h; k.e.style.transform='translate('+k.x+'px,'+k.y+'px)'; if(k.out) k.c.style.left=Math.max(18,maxX-k.x+18)+'px'; if(pin){const d=Math.hypot(sx-k.x,sy-k.y); if(d<bd){bd=d;best=k}} });
      marks.forEach(k=>k.e.classList.toggle('open',hv?k.e===hv:k===best)) }
    const pn=pageNight();
    const nOn=!pn&&sr>2;
    if(nOn){
      night=true; applyNight(); N.c.render();
      if(nc.width!==cv.width){nc.width=cv.width;nc.height=cv.height}
      nctx.clearRect(0,0,nc.width,nc.height); nctx.drawImage(cv,0,0); ncOn=true;
      nc.style.setProperty('--x',sx+'px'); nc.style.setProperty('--y',sy+'px'); nc.style.setProperty('--r',sr+'px');
    } else if(ncOn){ nctx.clearRect(0,0,nc.width,nc.height); ncOn=false; nc.style.setProperty('--r','0.1px') }
    night=pn; applyNight(); D.c.render();
    if(pin){ const gl=renderer.getContext(), pr=renderer.getPixelRatio(), m=Math.round(14*pr);
      const x0=Math.max(0,Math.round(sx*pr)-m), y0=Math.max(0,Math.round((cv.height-sy*pr))-m), w=Math.min(cv.width-x0,2*m+1), h=Math.min(cv.height-y0,2*m+1);
      let hit=false; if(w>0&&h>0){ if(!rbuf||rbuf.length<w*h*4) rbuf=new Uint8Array(w*h*4); gl.readPixels(x0,y0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,rbuf); for(let i=3;i<w*h*4;i+=4){ if(rbuf[i]>12){hit=true;break} } }
      if(hit!==over){ over=hit; host.classList.toggle('hov',hit) }
      srt=hit?Math.min(innerWidth,innerHeight)*.17:0; }
  });
  load();
  return {renderer};
}
