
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
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const MOB=matchMedia('(pointer:coarse)').matches||innerWidth<=820;

const PIECES=[
  {f:['m/e573cd7f8e2873eab705c354d9e3b9c3.glb'], fm:['m/d835fe25a7f2ec861a892ca424294bec.glb'], ct:'Reading room', cd:'The library hall, where the collection is read, studied and kept.', t:'Okuma odası', p:'Rare Works — nadir eserler kütüphanesi ve müzesi', q:'What if a museum could stop time?', loc:'Beyazıt, İstanbul', area:'80 m²', year:'2026', az:0.785, nfixV:['[Wood_Cherry_Original]'], recolor:{'Material~1':0x5b1c1e,'1dhandle':0xc8ab86,'Pink Painted Plaster (V3DKNO)':0xf0d3da}, tint:{'Loop Pile Carpet (ZQC6MN) copy':0xc9b9a4}, night:{color:0xffe2c0, grid:2, gp:.35, lamp:.7, desk:.3, amb:.22, power:{avize:24,sarkit:9,aplik:3.5}}},
  {ct:'Drawing Studio', cd:'The design area: where the collection is drawn.', f:['m/bcb82192f575c7eb9da1c4e2c9a51c7e.glb'], fm:['m/09ab03ba9ca4017a8889444f91754654.glb'], t:'Drawing Studio', p:'Fashionworks — Bulgur Palas · tasarım bölgesi', q:'What if a building could make a collection, floor by floor?', loc:'Bulgur Palas, İstanbul', area:'49.30 m²', year:'2025', az:2.356, rot:.5, sway:.22, matte:1, nfix:1, hideHigh:.55, softMirror:1, glass:['5ee87629c2499909548001f38b51cce0','bed2d8cdbc95467f05c69f039b2','7b865e1a75bcb08ccf4f1ce27ae90c34'], recolor:{'<auto>16':0xf1eee9,'MT (5)':0xf1eee9,'MT (10)':0xf1eee9}, night:{color:0xfff0dc, lamp:.6, grid:3, amb:.22}},
  {ct:'Pop-Up Store', cd:'The community area: young brands under the arches.', f:['m/9f2803785c04d2410c3787083d20390f.glb'], fm:['m/90d52b7a4c05e197aaa47b3c4b332d66.glb'], t:'Pop-Up Store', p:'Fashionworks — Bulgur Palas · topluluk bölgesi', q:'Genç markalar, kemerlerin arasında.', loc:'Bulgur Palas, İstanbul', area:'24.30 m²', year:'2025', az:-1.856, rot:.5, sway:.22, hideHigh:.6, noCeil:1, opaque:['[Translucent_Glass_Blue]'], glass:['asdad','<auto>4','<auto>3'], recolor:{'MT (10)':0xf4f1ec,'<auto>74':0xebe6e0,'[Mirror 01]':0xeceef0}, tint:{'istockphoto-183037217-612x612':0xd9d1c5,'Douglas_Fir':0xf3dcbc}, night:{color:0xffeedd, lamp:.45, desk:.8, grid:2, gp:.45, amb:.2}},
  {f:['m/80596e08f0b9ea286489f2790c779f1e.glb'], fm:['m/e504177af447d068ec55d7c4cf7cabda.glb'], ct:'Exhibition clusters', cd:'Three time capsules: the study, the mansion salon and the collection room.', t:'Birinci kat', p:'Rare Works — sergi kümeleri', q:'Three rooms, one collection.', loc:'Beyazıt, İstanbul', area:'80 m²', year:'2026', az:-0.715, night:{color:0xffe2c0, lamp:.5, grid:3, gp:1.6, amb:.35}, marks:[{x:-4.0,y:4.4,z:-10.0,s:'r',n:'01',t:'Study Room',d:'Working life. A study kept as it was left, desk and books in use.'},{x:6.6,y:4.4,z:-7.7,s:'r',n:'02',t:'Life at the Mansion',d:'A salon set for conversation, the past present in the room.'},{x:6.6,y:4.4,z:6.8,s:'r',out:1,n:'03',t:'Collection Room',d:'Objects and volumes of the collection, shown close and in context.'}]},
  {ct:'Design Studio', cd:'The design studio on the ground floor.', f:['m/7b56f022707b45102fa0c991b955fd6b.glb'], fm:['m/de0541e97211659b3af7fa56f5c9f515.glb'], t:'Design Studio', p:'Fashionworks — Bulgur Palas · tasarım bölgesi', q:'What if a building could make a collection, floor by floor?', loc:'Bulgur Palas, İstanbul', area:'49.30 m²', year:'2025', az:-2.356, rot:.5, sway:.22, matte:1, hideHigh:.5, night:{color:0xfff0dc, lamp:.6, grid:3, amb:.22}},
  {ct:'Temporary exhibition', cd:'The first hall on the ground floor, for changing shows.', f:['m/d52fc2a3caf59a6a6c839b495d530d10.glb'], t:'Zemin kat', p:'Rare Works — zemin kat', q:'The street walks in.', loc:'Beyazıt, İstanbul', area:'', year:'2025', rot:.5, sway:.22, matte:1, night:{color:0xfff0dc, lamp:.6, grid:3, amb:.22}},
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

// SketchUp aktarımında bazı parçaların normalleri yüzeyin tersine bakıyor: ışık ters hesaplanıp parça siyah görünüyor. Örnekleyip tespit eder, çevirir.
function fixNormals(o){ const g=o.geometry; if(o.isInstancedMesh||g.userData.nfix!==undefined) return; g.userData.nfix=0;
  const P=g.attributes.position,N=g.attributes.normal,I=g.index; if(!P||!N) return; const cnt=I?I.count:P.count; const step=Math.max(3,Math.floor(cnt/3/400)*3); let ag=0,di=0;
  const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),n=new THREE.Vector3(),vn=new THREE.Vector3();
  for(let t=0;t+2<cnt;t+=step){ const i0=I?I.getX(t):t,i1=I?I.getX(t+1):t+1,i2=I?I.getX(t+2):t+2; a.fromBufferAttribute(P,i0); b.fromBufferAttribute(P,i1); c.fromBufferAttribute(P,i2); n.subVectors(b,a).cross(c.sub(a)); vn.fromBufferAttribute(N,i0); const d=n.dot(vn); if(d>0) ag++; else if(d<0) di++ }
  if(di>5&&di>ag*4){ for(let i=0;i<N.count;i++) N.setXYZ(i,-N.getX(i),-N.getY(i),-N.getZ(i)); N.needsUpdate=true; g.userData.nfix=1 } }
// köşe başına kontrol: yüzey normali üçgenin yönüne ters bakıyorsa çevir (yarı siyah sütun/masa görünümü)
function fixNormalsV(o){ if(o.isInstancedMesh) return; let g=o.geometry; const P=g.attributes.position,N=g.attributes.normal,I=g.index; if(!P||!N) return;
  const cnt=I?I.count:P.count, sc=new Float32Array(P.count), a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),n=new THREE.Vector3(),vn=new THREE.Vector3();
  for(let t=0;t+2<cnt;t+=3){ const i0=I?I.getX(t):t,i1=I?I.getX(t+1):t+1,i2=I?I.getX(t+2):t+2; a.fromBufferAttribute(P,i0); b.fromBufferAttribute(P,i1); c.fromBufferAttribute(P,i2); n.subVectors(b,a).cross(c.sub(a));
    for(const i of [i0,i1,i2]){ vn.fromBufferAttribute(N,i); sc[i]+=Math.sign(n.dot(vn)) } }
  let bad=0; for(let i=0;i<sc.length;i++) if(sc[i]<0) bad++; if(!bad) return;
  g=o.geometry=g.clone(); const N2=new THREE.BufferAttribute(new Float32Array(N.count*3),3);
  for(let i=0;i<N.count;i++){ vn.fromBufferAttribute(N,i).normalize(); if(sc[i]<0) vn.negate(); N2.setXYZ(i,vn.x,vn.y,vn.z) } g.setAttribute('normal',N2) }
function prepare(root,idx){
  const box=new THREE.Box3().setFromObject(root), c=box.getCenter(new THREE.Vector3());
  root.position.sub(new THREE.Vector3(c.x,box.min.y,c.z)); root.updateMatrixWorld(true);
  const list=[];
  root.traverse(o=>{ if(!o.isMesh) return;
    if(!o.geometry.attributes.normal) o.geometry.computeVertexNormals();
    if((idx===3&&o.material.name!=='*1')||(PIECES[idx]&&PIECES[idx].nfix)) fixNormals(o);
    if(PIECES[idx]&&PIECES[idx].nfixV&&PIECES[idx].nfixV.includes(o.material.name)) fixNormalsV(o);   // *1 = pencere çerçeveleri: siyah çizgi görünümü tasarımın parçası, dokunma
    const src0=o.material.uuid; const m=o.material=o.material.clone(); m.userData.src=src0;
    if(idx===3&&m.isMeshStandardMaterial){   // SketchUp aktarımı: metalness 1 olan dokulu koltuklar ve camlar siyah görünüyordu; ekran panelleri üst üste biniyordu (titreme)
      if(m.transparent||m.opacity<1){ if(m.metalness>.5){ m.metalness=0; m.roughness=Math.min(m.roughness,.08) } }
      else if(m.map&&m.metalness>=.9){ m.metalness=.05; m.roughness=Math.max(m.roughness,.7) }
      else if(!m.map&&/black/i.test(m.name)){ m.color.set(0x5a4a3e); m.metalness=0; m.roughness=.5 }
      if(/CHARCOAL/.test(m.name)){ m.polygonOffset=true; m.polygonOffsetFactor=2; m.polygonOffsetUnits=2 } }
    if(!m.polygonOffset&&!m.transparent){ let h=0; const nm=(m.name||'')+(m.map&&m.map.uuid?'t':''); for(let q=0;q<nm.length;q++) h=(h*31+nm.charCodeAt(q))|0; const k=Math.abs(h)%6; if(k){ m.polygonOffset=true; m.polygonOffsetFactor=-k*.6; m.polygonOffsetUnits=-k*3 } }   // üst üste binen SketchUp yüzeyleri titremesin
    if(PIECES[idx]&&PIECES[idx].matte&&m.isMeshStandardMaterial&&!m.transparent&&m.opacity>=1){ m.metalness=0; m.roughness=Math.max(m.roughness,.92); if(!m.map){ const mx=Math.max(m.color.r,m.color.g,m.color.b); if(mx>.82) m.color.multiplyScalar(.82/mx) } }   // Design Studio: masalar parlamasın
    if(PIECES[idx]&&PIECES[idx].softMirror&&m.isMeshStandardMaterial){ if(/Mirror/i.test(m.name)){ m.map=null; m.color.set(0xd9d1c6); m.metalness=0; m.roughness=.85; m.envMapIntensity=0 } else if(!m.map&&!m.transparent&&Math.max(m.color.r,m.color.g,m.color.b)<.26){ m.color.set(0x8a817b) } }
    if(PIECES[idx]&&PIECES[idx].flat){ m.flatShading=true }
    { const P1=PIECES[idx]||{}, nm1=m.name||'';
      if(/brick|plywood/i.test(nm1)&&m.map){ brickUV(o); m.map=m.map.clone(); m.map.wrapS=m.map.wrapT=THREE.RepeatWrapping; m.map.needsUpdate=true }   // tuğla her duvarda görünsün (bazı duvarlarda doku gerilmişti)
      if(P1.opaque&&P1.opaque.includes(nm1)){ m.transparent=false; m.opacity=1; m.depthWrite=true }   // kumaşlar: şeffaf değil
      if(P1.glass&&P1.glass.includes(nm1)){ m.transparent=true; m.opacity=.38; m.metalness=0; m.roughness=.08; m.depthWrite=false; m.envMapIntensity=1.2 }   // renkli cam paneller
      if(P1.recolor&&P1.recolor[nm1]!==undefined){ m.color.set(P1.recolor[nm1]); m.map=null; m.metalness=0; m.roughness=Math.max(m.roughness,.7); if(!o.isInstancedMesh){ o.geometry=o.geometry.clone(); o.geometry.deleteAttribute('normal'); o.geometry.computeVertexNormals() } }   // ters normaller masayı gölgede gibi gösteriyordu
      if(P1.tint&&P1.tint[nm1]!==undefined){ m.color.set(P1.tint[nm1]) }
      if(m.transparent){ m.polygonOffset=true; m.polygonOffsetFactor=-2; m.polygonOffsetUnits=-8 } }   // cam, altındaki yüzeyle titreşmesin
    m.side=THREE.DoubleSide; o.castShadow=!m.transparent; o.receiveShadow=true;                                      // SketchUp yüzeyleri tek taraflı: delik görünmesin
    m.userData.orig={transparent:m.transparent, opacity:m.opacity, depthWrite:m.depthWrite};
    if(m.transparent||m.opacity<1){ m.depthWrite=false; m.userData.orig.depthWrite=false }   // perde, cam: arkası düzgün görünsün
    o.renderOrder=m.userData.orig.transparent?2:0;
    const b=new THREE.Box3().setFromObject(o), s=b.getSize(new THREE.Vector3());
    list.push({o,b,s,home:o.position.clone(),minY:b.min.y,foot:s.x*s.z,vol:s.x*s.y*s.z});
  });
  { const P0=PIECES[idx]; if(P0&&P0.hideHigh){ const fb0=new THREE.Box3().setFromObject(root), sz0=fb0.getSize(new THREE.Vector3()), big0=sz0.x*sz0.z;   // tavandan sarkan lambalar/paneller izometrik görünümü kapatıyor
      for(let q=list.length-1;q>=0;q--){ const p=list[q]; const mg0=Math.max(sz0.x,sz0.z)*.04, edge0=p.b.min.x<fb0.min.x+mg0||p.b.max.x>fb0.max.x-mg0||p.b.min.z<fb0.min.z+mg0||p.b.max.z>fb0.max.z-mg0; const vert0=p.s.y>Math.max(p.s.x,p.s.z)*.6; if(!(edge0&&vert0) && p.b.min.y>fb0.min.y+sz0.y*P0.hideHigh && p.foot<big0*.25){ p.o.visible=false; list.splice(q,1) } } } }
  { const P0=PIECES[idx]; if(P0&&P0.noCeil){ const fc=new THREE.Box3().setFromObject(root), sc=fc.getSize(new THREE.Vector3());   // tavan: içerisi görünsün diye yalnızca tavan kaldırılır, duvarlar tam boy
      for(let q=list.length-1;q>=0;q--){ const p=list[q]; if(p.b.min.y>fc.min.y+sc.y*.72 && p.s.y<sc.y*.25){ p.o.visible=false; list.splice(q,1) } } } }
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
  mergeFixed(root,list);
  return {root,parts:list,size,az:openSide(root,fb),lightGroup};
}

// hareket etmeyen parçalar malzemeye göre tek parçada birleşir: binlerce çizim yerine birkaç tane (telefonda hızlı açılır)
function brickUV(o){ let g=o.geometry; if(!g.attributes.position) return; o.updateMatrixWorld(true); g=g.index?g.toNonIndexed():g.clone();
  const P=g.attributes.position, M=o.matrixWorld, a=new THREE.Vector3(), b=new THREE.Vector3(), c=new THREE.Vector3(), n=new THREE.Vector3(), uv=new Float32Array(P.count*2), S=1/1.4, W=[a,b,c];
  for(let t=0;t+2<P.count;t+=3){ a.fromBufferAttribute(P,t).applyMatrix4(M); b.fromBufferAttribute(P,t+1).applyMatrix4(M); c.fromBufferAttribute(P,t+2).applyMatrix4(M);
    n.subVectors(b,a).cross(new THREE.Vector3().subVectors(c,a)); const ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z);
    for(let k=0;k<3;k++){ const v=W[k]; let u,w; if(ay>=ax&&ay>=az){u=v.x;w=v.z} else if(ax>=az){u=v.z;w=v.y} else {u=v.x;w=v.y} uv[(t+k)*2]=u*S; uv[(t+k)*2+1]=w*S } }
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2)); o.geometry=g }
function toF(g,M){ const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,n=P.count,v=new THREE.Vector3(),nm=new THREE.Matrix3().getNormalMatrix(M);
  const pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=U?new Float32Array(n*2):null;
  for(let i=0;i<n;i++){ v.fromBufferAttribute(P,i).applyMatrix4(M); pos[i*3]=v.x;pos[i*3+1]=v.y;pos[i*3+2]=v.z;
    if(N){ v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize(); nor[i*3]=v.x;nor[i*3+1]=v.y;nor[i*3+2]=v.z }
    if(U){ uv[i*2]=U.getX(i); uv[i*2+1]=U.getY(i) } }
  const r=new THREE.BufferGeometry(); r.setAttribute('position',new THREE.BufferAttribute(pos,3)); r.setAttribute('normal',new THREE.BufferAttribute(nor,3)); if(uv) r.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  const I=g.index; const idx=new Uint32Array(I?I.count:n); for(let i=0;i<idx.length;i++) idx[i]=I?I.getX(i):i; r.setIndex(new THREE.BufferAttribute(idx,1)); return r }
function mergeFixed(root,list){ try{
  root.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(), G=new Map();
  list.forEach(p=>{ const o=p.o; if(!p.fixed||p.lamp||o.isInstancedMesh||o.isSkinnedMesh||!o.visible||Array.isArray(o.material)||o.material.transparent||o.material.opacity<1||o.geometry.groups.length>1) return;
    const k=(o.material.userData.src||o.material.uuid)+'|'+!!o.geometry.attributes.uv; if(!G.has(k)) G.set(k,[]); G.get(k).push(p) });
  G.forEach(arr=>{ if(arr.length<2) return; const gs=arr.map(p=>toF(p.o.geometry,new THREE.Matrix4().multiplyMatrices(inv,p.o.matrixWorld)));
    const mg=mergeGeometries(gs,false); if(!mg) return; mg.computeBoundingBox(); mg.computeBoundingSphere();
    const o0=arr[0].o, me=new THREE.Mesh(mg,o0.material); me.castShadow=o0.castShadow; me.receiveShadow=o0.receiveShadow; me.renderOrder=o0.renderOrder; root.add(me);
    arr.forEach(p=>{ if(p.o.parent) p.o.parent.remove(p.o); const i=list.indexOf(p); if(i>=0) list.splice(i,1) });
    const b=new THREE.Box3().setFromObject(me); list.push({o:me,b,s:b.getSize(new THREE.Vector3()),home:me.position.clone(),fixed:true,delay:0,drop:0,minY:b.min.y,foot:0,vol:0}) });
}catch(e){ console.warn('merge',e) } }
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
.mkm.open .card{opacity:1;transform:none}.mkm .dot{cursor:pointer}.mkm .dot::before{content:'';position:absolute;inset:-12px;border-radius:50%}.mkm .tl{position:absolute;left:0;top:-27px;transform:translateX(-50%);white-space:nowrap;font-size:7.5px;letter-spacing:.16em;text-transform:uppercase;color:#7a1e30;text-shadow:0 0 6px #fff,0 0 3px #fff,0 0 2px #fff;pointer-events:none;transition:opacity .25s}.mkm.open .tl{opacity:0}
.mkt{position:absolute;left:0;top:0;width:240px;margin-left:0;text-align:left;pointer-events:none;z-index:6;transform-origin:0 0}
.mkt.hero b{font-size:10.5px;letter-spacing:.2em}.mkt.hero span{font-size:9.5px;margin-top:6px}
.mkt b{display:block;font-weight:400;font-size:8px;letter-spacing:.18em;text-transform:uppercase;color:#2b2522}
.mkt span{display:block;margin-top:5px;font-size:8.5px;line-height:1.5;color:#8a8486}
body.night .mkt b{color:#e9e1d6}
`;document.head.appendChild(st)}

// ---- duvar saatleri: gerçek zamanlı analog saat, modelin içinde (kanvas dokulu düzlem) ----
function clockTex(){ const c=document.createElement('canvas'); c.width=c.height=256; const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; return {c,t,g:c.getContext('2d'),last:-1}; }
function drawClock(k,off){
  const d=new Date(Date.now()+(off||0)*60000), s=d.getSeconds()+d.getMilliseconds()/1000, m=d.getMinutes()+s/60, h=(d.getHours()%12)+m/60, g=k.g, R=124;
  g.clearRect(0,0,256,256); g.save(); g.translate(128,128);
  g.beginPath(); g.arc(0,0,R,0,7); g.fillStyle='#f3ece0'; g.fill(); g.lineWidth=9; g.strokeStyle='#2b2522'; g.stroke();
  g.strokeStyle='#2b2522'; for(let i=0;i<12;i++){ g.save(); g.rotate(i*Math.PI/6); g.lineWidth=i%3?3:6; g.beginPath(); g.moveTo(0,-R+16); g.lineTo(0,-R+(i%3?28:34)); g.stroke(); g.restore() }
  const hand=(a,len,w,col)=>{ g.save(); g.rotate(a); g.strokeStyle=col; g.lineWidth=w; g.lineCap='round'; g.beginPath(); g.moveTo(0,len*.14); g.lineTo(0,-len); g.stroke(); g.restore() };
  hand(h/12*Math.PI*2,R*.5,9,'#2b2522'); hand(m/60*Math.PI*2,R*.78,6,'#2b2522'); hand(Math.floor(s)/60*Math.PI*2,R*.84,3,'#7a1e30');
  g.beginPath(); g.arc(0,0,7,0,7); g.fillStyle='#7a1e30'; g.fill(); g.restore(); k.t.needsUpdate=true; }
export function createViewer(host,idx,opts){ const FREE=!!(opts&&opts.free);
  const W=()=>Math.max(2,host.clientWidth), H=()=>Math.max(2,host.clientHeight);
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,premultipliedAlpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,MOB?1.5:2)); renderer.setSize(W(),H(),false);
  renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.setClearColor(0x000000,0);
  renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.toneMapping=THREE.NeutralToneMapping; renderer.toneMappingExposure=1.0;
  const cv=renderer.domElement; cv.style.cssText='position:absolute;inset:0;z-index:1;width:100%;height:100%;display:block;background:transparent;touch-action:none'; host.appendChild(cv);
  // yükleniyor göstergesi + döndürme simgesi (yazı yok)
  if(!document.getElementById('mkui')){ const st=document.createElement('style'); st.id='mkui'; st.textContent=`
  .mkload{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;pointer-events:none;transition:opacity .5s}
  .mkload i{width:34px;height:34px;border-radius:50%;border:2px solid rgba(120,100,95,.18);border-top-color:rgba(120,100,95,.75);animation:mkspin .9s linear infinite}
  .mkload b{font:400 10px/1 'Poppins',system-ui,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:rgba(110,92,88,.75)}
  @keyframes mkspin{to{transform:rotate(360deg)}}
  .mkrot{position:absolute;left:50%;bottom:8%;z-index:3;width:90px;height:90px;margin-left:-45px;pointer-events:none;opacity:0;transition:opacity .6s;filter:drop-shadow(0 2px 8px rgba(255,255,255,.9))}
  .mkrot.on{opacity:.9}
  .mkrot svg{width:100%;height:100%;overflow:visible}
  .mkrot .hand{animation:mksw 2.2s ease-in-out infinite;transform-origin:32px 40px}
  @keyframes mksw{0%,100%{transform:translateX(-9px) rotate(-6deg)}50%{transform:translateX(9px) rotate(6deg)}}`; document.head.appendChild(st) }
  if(getComputedStyle(host).position==='static') host.style.position='relative';
  const ldEl=document.createElement('div'); ldEl.className='mkload'; ldEl.innerHTML='<i></i><b>loading</b>'; host.appendChild(ldEl);
  const rotEl=document.createElement('div'); rotEl.className='mkrot'; rotEl.innerHTML='<svg viewBox="0 0 64 64" fill="none" stroke="#6e5c58" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 22c6-7 14-10 22-10s16 3 22 10" opacity=".95"/><path d="M10 22l1-7M10 22l7 1M54 22l-1-7M54 22l-7 1"/><g class="hand"><path d="M27 52V33a3 3 0 016 0v9m0-4a3 3 0 016 0v4m0-2a3 3 0 016 0v6c0 7-4 11-11 11h-2c-4 0-6-2-8-5l-5-8a3 3 0 015-3l3 4" fill="rgba(255,255,255,.85)"/></g></svg>'; host.appendChild(rotEl);
  let hintGone=false; const hideHint=()=>{ if(hintGone) return; hintGone=true; rotEl.classList.remove('on'); setTimeout(()=>rotEl.remove(),700) };
  cv.addEventListener('pointerdown',hideHint,{once:true}); cv.addEventListener('wheel',hideHint,{once:true,passive:true});
  const loadDone=()=>{ ldEl.style.opacity=0; setTimeout(()=>ldEl.remove(),600); if(!hintGone) setTimeout(()=>{ if(!hintGone) rotEl.classList.add('on') },500) };
  const LDSZ={'e504177af447d068ec55d7c4cf7cabda':15838968,'7b56f022707b45102fa0c991b955fd6b':5399720,'de0541e97211659b3af7fa56f5c9f515':4841040,'80596e08f0b9ea286489f2790c779f1e':26239520,'bcb82192f575c7eb9da1c4e2c9a51c7e':28695272,'d52fc2a3caf59a6a6c839b495d530d10':8054372,'e573cd7f8e2873eab705c354d9e3b9c3':9966744,'90d52b7a4c05e197aaa47b3c4b332d66':9296120,'d835fe25a7f2ec861a892ca424294bec':5767400,'09ab03ba9ca4017a8889444f91754654':13911248,'9f2803785c04d2410c3787083d20390f':22018428}; const ldProg={}; const ldTick=(u,e)=>{ if(e&&(e.total||LDSZ[(u.match(/[0-9a-f]{32}/)||[])[0]])){ const T=LDSZ[(u.match(/[0-9a-f]{32}/)||[])[0]]||e.total; ldProg[u]=Math.min(1,e.loaded/T); const v=Object.values(ldProg); const p=Math.round(100*v.reduce((a,b)=>a+b,0)/Math.max(v.length,1)); const b=ldEl.querySelector('b'); if(b) b.textContent='loading '+p+'%' } };
  const scene=new THREE.Scene(); window.__mkScene=scene; scene.background=null; const BG_NIGHT=new THREE.Color('#000000');
  const pmrem=new THREE.PMREMGenerator(renderer);
  scene.environment=pmrem.fromScene(new RoomEnvironment(),.04).texture; scene.environmentIntensity=.55;
  const hemi=new THREE.HemisphereLight(0xffffff,0xd6cdc3,.45); scene.add(hemi);
  const sun=new THREE.DirectionalLight(0xfff3e4,1.2); sun.castShadow=true; sun.shadow.mapSize.set(MOB?1024:2048,MOB?1024:2048); sun.shadow.bias=-.0003; sun.shadow.normalBias=.02; sun.shadow.radius=4; scene.add(sun,sun.target);
  const camera=new THREE.PerspectiveCamera(22,W()/H(),.1,2000); window.__mkCam=camera; window.__mkR=renderer; window.__THREE=THREE;
  const mkComposer=(bs,bt)=>{const c=new EffectComposer(renderer); c.setPixelRatio(renderer.getPixelRatio()); c.setSize(W(),H());
    c.addPass(new RenderPass(scene,camera)); let g=null; if(!MOB){ g=new GTAOPass(scene,camera,W(),H()); g.blendIntensity=.85; c.addPass(g) }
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
    const LK=night?1:.85;   // gündüz de lambalar yarı güçte yanar: tezdeki sıcak, ışıklı izometri havası
    scene.environmentIntensity=night?Nn.amb*.6:.24; hemi.intensity=night?Nn.amb:.2; hemi.color.set(night?Nn.color:0xffe9d4); sun.intensity=night?0:.75; sun.color.set(0xffdfba);
    const G=current.lightGroup;
    if(current.P.lights && !G.userData.manual){ G.userData.manual=true; G.clear();
      const bulbGeo=new THREE.SphereGeometry(1,16,12);
      current.P.lights.forEach(l=>{ const L=new THREE.PointLight(0xffffff,0,0,2); L.userData.kind=l.k; L.position.copy(current.root.worldToLocal(new THREE.Vector3(l.x,l.y,l.z))); G.add(L);
        const glow=new THREE.Mesh(bulbGeo,new THREE.MeshBasicMaterial({color:0xffd9a0,transparent:true,opacity:0})); glow.scale.setScalar(l.k==='avize'?.14:.06); glow.position.copy(L.position); glow.userData.glow=true; G.add(glow) }) }
    if(!current.P.lights && G.children.filter(L=>L.userData.kind==='grid').length!==Nn.grid*Nn.grid) G.userData.makeGrid(Nn.grid);
    const h=current.size.y, nLamp=Math.max(1,G.children.filter(L=>L.userData.kind==='lamp').length);
    G.children.filter(o=>o.userData.glow).forEach(o=>o.material.opacity=night?.9:.6);
    G.children.filter(o=>!o.userData.glow).forEach(L=>{ L.color.set(Nn.color);
      if(Nn.power&&Nn.power[L.userData.kind]!==undefined){ L.intensity=LK*LAMP_POWER*Nn.power[L.userData.kind]; return }
      L.intensity=LK*(L.userData.kind==='lamp'? LAMP_POWER*(Nn.lamp||0)*h*h*.9*Math.min(1,3/nLamp) : L.userData.kind==='desk'? LAMP_POWER*(Nn.desk||0)*6 : LAMP_POWER*(Nn.gp||1)*h*h*1.1/(Nn.grid||1)) });
    current.parts.forEach(p=>{ if(!p.lamp) return; const m=p.o.material; if(!m.emissive) return; m.emissive.set(Nn.color); m.emissiveIntensity=night?1.2:.6 });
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
    if(false){ hs=[[-10.3,3.3],[-5.7,-5.2],[-7.4,-6.9],[5.4,-5.2],[8.1,-6.9]]; vs=[{c:[-9.0,4.3],rx:1.1,rz:.7,sp:.35},{c:[-6.6,-6.0],rx:2.2,rz:1.0,sp:.3},{c:[6.7,-6.0],rx:2.6,rz:1.1,sp:.28}]; }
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

  function addClocks(cur){ const G=new THREE.Group(); G.userData.ks=[];
    (P.clocks||[]).forEach(c=>{ const k=clockTex(); const m=new THREE.Mesh(new THREE.PlaneGeometry(c.r*2,c.r*2),new THREE.MeshBasicMaterial({map:k.t,transparent:true,toneMapped:false,side:THREE.DoubleSide,depthWrite:false}));
      m.position.set(c.x,c.y,c.z); m.rotation.y=c.ry||0; m.renderOrder=3; G.add(m); G.userData.ks.push({k,off:c.off||0}) });
    cur.root.add(G); cur.clocks=G; }
  function tickClocks(){ const G=current&&current.clocks; if(!G) return; G.visible=!building; const n=Math.floor(Date.now()/1000);
    G.userData.ks.forEach(o=>{ if(o.k.last!==n){ o.k.last=n; drawClock(o.k,o.off) } }) }
  async function load(){
    const g=new THREE.Group(); const parts=await Promise.all(((MOB&&P.fm)?P.fm:P.f).map(u=>loader.loadAsync(u,e=>ldTick(u,e)).then(r=>r.scene)));
    parts.forEach(s=>g.add(s)); current=prepare(g,idx); current.P=P; if(P.cut){ const bb=new THREE.Box3().setFromObject(current.root), pl=new THREE.Plane(new THREE.Vector3(0,-1,0), bb.min.y+P.cut); current.root.traverse(o=>{ if(o.isMesh&&o.material){ o.material.clippingPlanes=[pl]; o.material.clipShadows=true } }); renderer.localClippingEnabled=true } addClocks(current); scene.add(current.root); loadDone(); if(window.__FIGS) addFigures(current,P); night=false; applyNight();
    const R=current.size.length(), az=(P.az!==undefined?P.az:current.az);
    mult=Math.max(1,.95/(W()/H()))*(idx===0?.82:idx===3?.72:idx===2?.78:idx===5?.8:idx===4?.74:1)*(FREE?.7:1);
    sun.position.set(Math.sin(az+.5)*R, R*1.6, Math.cos(az+.5)*R);
    const sc=sun.shadow.camera; sc.left=sc.bottom=-R*.7; sc.right=sc.top=R*.7; sc.near=.1; sc.far=R*4; sc.updateProjectionMatrix();
    const ao={radius:Math.max(.25,R*.025),distanceExponent:1.4,thickness:1,scale:1.1,samples:16}; if(D.g) D.g.updateGtaoMaterial(ao); if(N.g) N.g.updateGtaoMaterial(ao);
    controls.target.set(0,current.size.y*.3,0); controls.minDistance=R*1.3*mult; controls.maxDistance=R*4*mult;
    current.az0=az; const RT=P.rot||.5; controls.minAzimuthAngle=az-RT; controls.maxAzimuthAngle=az+RT;
    if(FREE){ controls.minDistance=R*.25; controls.maxDistance=R*5; controls.minPolarAngle=.05; controls.maxPolarAngle=Math.PI*.495; controls.minAzimuthAngle=-Infinity; controls.maxAzimuthAngle=Infinity; controls.enablePan=true; controls.screenSpacePanning=true; controls.zoomSpeed=1.1; controls.zoomToCursor=true }
    const dir=new THREE.Vector3(Math.sin(az)*.78,.62,Math.cos(az)*.78).normalize();
    fly={from:dir.clone().multiplyScalar(R*5.5*mult).add(controls.target),to:dir.clone().multiplyScalar(R*3.3*mult).add(controls.target)};
    build();
  }
  // spotlight state
  const tag=document.createElement('div'); tag.className='mkt'; tag.innerHTML='<b>'+(P.ct||'')+'</b><span>'+(P.cd||'')+'</span>'+(opts&&opts.link?'<a class="mkmag" href="'+opts.link+'" aria-label="Yakından incele" title="Yakından incele"><svg viewBox="0 0 16 16"><circle cx="6.5" cy="6.5" r="4.6"/><path d="M10 10l4.4 4.4"/></svg></a>':''); host.appendChild(tag);
  let sx=0,sy=0,cx=0,cy=0,sr=0,srt=0; const marks=[]; const hovM=new Set();
  (P.marks||[]).forEach(m=>{const e=document.createElement('div');e.className='mkm '+(m.s||'r');e.innerHTML='<div class="dot">'+m.n+'</div><div class="card"><b>'+m.t+'</b>'+m.d+'</div>';host.appendChild(e);const d=e.querySelector('.dot');d.addEventListener('pointerenter',ev=>{if(ev.pointerType==='mouse')hovM.add(e)});d.addEventListener('pointerleave',ev=>{if(ev.pointerType==='mouse')hovM.delete(e)});d.addEventListener('click',ev=>{ev.stopPropagation();const was=hovM.has(e);hovM.clear();if(!was)hovM.add(e)});marks.push({e,v:new THREE.Vector3(m.x,m.y,m.z),out:!!m.out,c:e.querySelector('.card')})});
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
      if(done){building=false; controls.autoRotate=!FREE; if(opts&&opts.onready) opts.onready()}
    }
    if(controls.autoRotate){ const a=controls.getAzimuthalAngle();
      const z0=(current&&current.az0!==undefined)?current.az0:a; const SW=(current&&current.P&&current.P.sway)||.22; if(a>z0+SW) swayDir=-1; if(a<z0-SW) swayDir=1;
      controls.autoRotateSpeed=.5*(swayDir>0?-1:1); }
    controls.update(); if(!current) return; animFigures(performance.now()/1000); tickClocks();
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
      let bi=0,by=-1e9,n=cs.length,rt=null;   // sağ kenar: sağa doğru yükselen, en sağdaki ön kenar
      for(let i=0;i<n;i++){const a=cs[i],b=cs[(i+1)%n]; if(Math.hypot(a.x-b.x,a.y-b.y)<50) continue; const l=a.x<b.x?a:b, r=a.x<b.x?b:a; if(r.y>=l.y-2) continue; const sc=(l.x+r.x)/2+(l.y+r.y)/2+Math.hypot(a.x-b.x,a.y-b.y)*.3; if(!rt||sc>rt.sc) rt={sc,l,r}}
      for(let i=0;i<n;i++){const a=cs[i],b=cs[(i+1)%n]; if(Math.hypot(a.x-b.x,a.y-b.y)<110) continue; const e=(a.y+b.y)/2; if(e>by){by=e;bi=i}}
      let p0=rt?rt.l:cs[bi],p1=rt?rt.r:cs[(bi+1)%n]; if(p0.x>p1.x){const t=p0;p0=p1;p1=t}
      const ang=Math.atan2(p1.y-p0.y,p1.x-p0.x), nx=-Math.sin(ang), ny=Math.cos(ang);
      tag.style.transform='translate('+(p1.x+nx*16)+'px,'+(p1.y+ny*16)+'px) rotate('+ang+'rad) translate(-100%,0)'; tag.style.setProperty('--ang',ang+'rad');
      const d=camera.position.distanceTo(controls.target), R=sz.length()*.7; if(FREE){ camera.near=.1; camera.far=d+R*4 } else { camera.near=Math.max(.5,d-R); camera.far=d+R }; camera.updateProjectionMatrix(); }
    if(marks.length){ camera.updateMatrixWorld(); const w=W(),h=H(); let best=null,bd=75; const hv=[...hovM][0];
      let maxX=0; if(marks.some(k=>k.out)){ const sz=current.size,q=new THREE.Vector3(); for(const ax of [-1,1])for(const az of [-1,1])for(const ay of [0,1]){ q.set(ax*sz.x/2,ay*sz.y,az*sz.z/2).project(camera); maxX=Math.max(maxX,(q.x+1)/2*w) } }
      marks.forEach(k=>{ const v=k.v.clone(); v.project(camera); k.x=(v.x+1)/2*w; k.y=(1-v.y)/2*h; k.e.style.transform='translate('+k.x+'px,'+k.y+'px)'; if(k.out) k.c.style.left=Math.max(18,maxX-k.x+18)+'px'; if(pin){const d=Math.hypot(sx-k.x,sy-k.y); if(d<bd){bd=d;best=k}} });
      marks.forEach(k=>k.e.classList.toggle('open',hv?k.e===hv:k===best)) }
    const pn=pageNight();
    const nOn=false;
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
