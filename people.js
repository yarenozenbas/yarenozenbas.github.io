// Maket insanları: sade, eklemli figürler (oturan, ayakta duran, yürüyen)
import * as THREE from 'three';

const TOPS=[0xe9e2d4,0x8e9a86,0xb4694a,0x3d3b38,0x2f3a4a,0xc39a6b,0xd8cfc4,0x6b4f43];
const BOTTOMS=[0x34322f,0x4b5566,0xcbbfa9,0x5a4a3e,0x26292e];
const SKIN=[0xe8c4a8,0xc99a78,0x9a6b4c,0xf0d3bd,0x7a5139];
const HAIR=[0x2a211c,0x4a3326,0x161412,0x8a6a4a,0x6e6a66];

const mats={}; const M=c=>mats[c]||(mats[c]=new THREE.MeshStandardMaterial({color:c,roughness:.88,metalness:0}));
const G={
  head:new THREE.SphereGeometry(.105,20,14),
  hair:new THREE.SphereGeometry(.112,20,10,0,Math.PI*2,0,Math.PI*.55),
  bun:new THREE.SphereGeometry(.055,12,8),
  neck:new THREE.CylinderGeometry(.045,.05,.08,10),
  torso:new THREE.CapsuleGeometry(.14,.3,6,16),
  pelvis:new THREE.CapsuleGeometry(.13,.06,6,16),
  thigh:new THREE.CapsuleGeometry(.068,.34,6,12),
  shin:new THREE.CapsuleGeometry(.052,.36,6,12),
  foot:new THREE.BoxGeometry(.09,.06,.24),
  uarm:new THREE.CapsuleGeometry(.046,.22,6,10),
  farm:new THREE.CapsuleGeometry(.04,.2,6,10),
  hand:new THREE.SphereGeometry(.042,10,8),
  skirt:new THREE.CylinderGeometry(.15,.24,.42,16,1,true),
};
const mesh=(g,m,parent,x=0,y=0,z=0)=>{ const o=new THREE.Mesh(g,m); o.position.set(x,y,z); o.castShadow=true; o.receiveShadow=true; parent.add(o); return o };
let seed=7; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647; const pick=a=>a[Math.floor(rnd()*a.length)];

// figür +z yönüne bakar; kökü ayak tabanında (y=0)
export function makePerson(o={}){
  const top=M(o.top??pick(TOPS)), bot=M(o.bottom??pick(BOTTOMS)), skin=M(o.skin??pick(SKIN)), hair=M(o.hair??pick(HAIR)), shoe=M(0x1f1d1b);
  const s=o.scale??(.94+rnd()*.12), skirt=o.skirt??(rnd()<.3);
  const root=new THREE.Group(), body=new THREE.Group(); root.add(body); body.scale.setScalar(s);
  const hip=new THREE.Group(); hip.position.y=.92; body.add(hip);
  mesh(G.pelvis,bot,hip,0,.02,0).scale.set(1.15,1,.8);
  const torso=new THREE.Group(); torso.position.y=.08; hip.add(torso);
  mesh(G.torso,top,torso,0,.26,0).scale.set(1.18,1,.72);
  mesh(G.neck,skin,torso,0,.56,0);
  const head=new THREE.Group(); head.position.y=.6; torso.add(head);
  mesh(G.head,skin,head,0,.1,0).scale.set(.92,1,1);
  mesh(G.hair,hair,head,0,.11,-.008).scale.set(.95,1,1.04);
  if(o.bun??(rnd()<.35)) mesh(G.bun,hair,head,0,.17,-.09);
  const legs=[], arms=[];
  for(const sd of [-1,1]){
    const th=new THREE.Group(); th.position.set(.085*sd,0,0); hip.add(th);
    mesh(G.thigh,bot,th,0,-.22,0);
    const kn=new THREE.Group(); kn.position.y=-.44; th.add(kn);
    mesh(G.shin,bot,kn,0,-.21,0);
    mesh(G.foot,shoe,kn,0,-.45,.05);
    legs.push({th,kn});
    const sh=new THREE.Group(); sh.position.set(.2*sd,.5,0); torso.add(sh); sh.rotation.z=.06*sd;
    mesh(G.uarm,top,sh,0,-.14,0);
    const el=new THREE.Group(); el.position.y=-.29; sh.add(el);
    mesh(G.farm,skin,el,0,-.13,0);
    mesh(G.hand,skin,el,0,-.27,0);
    arms.push({sh,el});
  }
  if(skirt && o.pose!=='sit') mesh(G.skirt,bot,hip,0,-.16,0);
  return {root,body,hip,torso,head,legs,arms,phase:rnd()*6.28};
}

function sitPose(p,lean=.12,arms='table'){
  p.hip.position.y=.47; p.torso.rotation.x=lean; p.head.rotation.x=.25;
  p.legs.forEach((l,i)=>{ l.th.rotation.x=-Math.PI/2+.05; l.th.rotation.y=(i?-1:1)*.06; l.kn.rotation.x=Math.PI/2-.05 });
  p.arms.forEach((a,i)=>{ if(arms==='table'){ a.sh.rotation.x=-.75; a.el.rotation.x=-.9; a.sh.rotation.z=(i?1:-1)*.12 } else { a.sh.rotation.x=-.35; a.el.rotation.x=-1.1 } });
}
function standPose(p){ p.arms.forEach((a,i)=>{ a.sh.rotation.x=.05; a.el.rotation.x=-.12 }); p.head.rotation.x=.05 }

// spec: {k:'sit'|'stand'|'walk', x,z,ry, path:[[x,z],...], speed}
export function makeCrowd(specs,toLocal,floorY){
  const group=new THREE.Group(), actors=[];
  specs.forEach((sp,i)=>{ seed=1000+i*97; const p=makePerson({pose:sp.k,...(sp.look||{})});
    if(sp.k==='sit'){ sitPose(p,sp.lean??.12,sp.arms); p.root.position.copy(toLocal(sp.x,(sp.y??floorY),sp.z)); p.root.rotation.y=sp.ry||0 }
    else if(sp.k==='stand'){ standPose(p); p.root.position.copy(toLocal(sp.x,floorY,sp.z)); p.root.rotation.y=sp.ry||0 }
    else { const pts=sp.path.map(([x,z])=>toLocal(x,floorY,z)); const segs=[]; let L=0;
      const loop=sp.loop!==false, n=pts.length;
      for(let k=0;k<(loop?n:n-1);k++){ const a=pts[k], b=pts[(k+1)%n], d=a.distanceTo(b); segs.push({a,b,d,L}); L+=d }
      p.walk={segs,L,loop,speed:sp.speed||.55,s:rnd()*L,dir:1,ry:0};
    }
    group.add(p.root); actors.push(p) });
  const v=new THREE.Vector3();
  function update(dt,time){
    for(const p of actors){
      if(p.walk){ const w=p.walk; w.s+=w.speed*dt*w.dir;
        if(w.loop) w.s=(w.s%w.L+w.L)%w.L; else if(w.s>w.L||w.s<0){ w.dir*=-1; w.s=Math.max(0,Math.min(w.L,w.s)) }
        const sg=w.segs.find(q=>w.s>=q.L&&w.s<=q.L+q.d)||w.segs[0];
        v.lerpVectors(sg.a,sg.b,(w.s-sg.L)/sg.d); p.root.position.copy(v);
        let tgt=Math.atan2(sg.b.x-sg.a.x,sg.b.z-sg.a.z); if(w.dir<0) tgt+=Math.PI;
        let d=((tgt-w.ry+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI; w.ry+=d*Math.min(1,dt*6); p.root.rotation.y=w.ry;
        const ph=w.s/ .62*Math.PI*w.dir + p.phase, sw=Math.sin(ph);
        p.legs[0].th.rotation.x=sw*.42; p.legs[1].th.rotation.x=-sw*.42;
        p.legs[0].kn.rotation.x=Math.max(0,-Math.cos(ph))*.6+.05; p.legs[1].kn.rotation.x=Math.max(0,Math.cos(ph))*.6+.05;
        p.arms[0].sh.rotation.x=-sw*.35; p.arms[1].sh.rotation.x=sw*.35; p.arms.forEach(a=>a.el.rotation.x=-.25);
        p.hip.position.y=.92-Math.abs(Math.cos(ph))*.025; p.torso.rotation.y=sw*.06;
      } else { const t=time+p.phase; p.torso.rotation.z=Math.sin(t*.6)*.012; p.head.rotation.y=Math.sin(t*.35)*.18 }
    }
  }
  update(0,0);
  return {group,update,actors};
}
