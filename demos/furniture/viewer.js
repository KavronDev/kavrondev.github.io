import * as T from './vendor/three.module.js';
export function createViewer(host){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.1,100);
 let renderer=null;const canvas=document.createElement('canvas');
 if(canvas.getContext('webgl2',{alpha:true,antialias:true})){renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setClearColor(0,0);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;host.append(renderer.domElement)}
 else host.append(canvas);
 const ctx=renderer?null:canvas.getContext('2d');
 
 scene.add(new T.HemisphereLight(0xfff0dd,0x68594d,2.4));
 for(const [pos,color,intensity] of [[[4,7,6],0xffe5cd,3.6],[[-5,3,-4],0xb4c2cc,2],[[0,2,7],0xffffff,1.0]]){const l=new T.DirectionalLight(color,intensity);l.position.set(...pos);scene.add(l)}
 let object, key='', current=0;
 const material=(color,rough=.8)=>new T.MeshStandardMaterial({color,roughness:rough});
 const wood=material('#785038',.54), darkWood=material('#573522',.63);
 function rounded(w,h,d,r=.12){
  const g=new T.BoxGeometry(w,h,d,8,8,8),p=g.attributes.position,n=g.attributes.normal;
  for(let i=0;i<p.count;i++){const v=new T.Vector3().fromBufferAttribute(p,i),c=new T.Vector3(T.MathUtils.clamp(v.x,-w/2+r,w/2-r),T.MathUtils.clamp(v.y,-h/2+r,h/2-r),T.MathUtils.clamp(v.z,-d/2+r,d/2-r));const dir=v.clone().sub(c).normalize();v.copy(c).addScaledVector(dir,r);p.setXYZ(i,...v);n.setXYZ(i,...dir)}
  return g;
 }
 const mesh=(g,m,x,y,z,sx=1,sy=1,sz=1)=>{const a=new T.Mesh(g,m);a.position.set(x,y,z);a.scale.set(sx,sy,sz);object.add(a);return a};
 const box=(w,h,d,r,m,x,y,z)=>mesh(rounded(w,h,d,r),m,x,y,z);
 const ell=(x,y,z,rx,ry,rz,m)=>mesh(new T.SphereGeometry(1,26,18),m,x,y,z,rx,ry,rz);
 function leg(x,y,z,h,r,m=wood,lean=0){const o=mesh(new T.CylinderGeometry(r*.75,r,h,24),m,x,y,z);o.rotation.z=lean;return o}
 function tube(points,r,m){const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));return mesh(new T.TubeGeometry(path,64,r,16,false),m,0,0,0)}
 // Small procedural weave; licensed/generated original geometry, not an exact manufacturer's CAD.
 const textureCanvas=document.createElement('canvas');textureCanvas.width=textureCanvas.height=128;const cx=textureCanvas.getContext('2d');cx.fillStyle='#c8c6bd';cx.fillRect(0,0,128,128);
 let seed=29;for(let y=0;y<128;y+=2)for(let x=0;x<128;x+=2){seed=(seed*1664525+1013904223)>>>0;const v=155+(seed%75);cx.fillStyle='rgb('+v+','+v+','+v+')';cx.fillRect(x,y,2,2)}
 const fabricMap=new T.CanvasTexture(textureCanvas);fabricMap.wrapS=fabricMap.wrapT=T.RepeatWrapping;fabricMap.repeat.set(4,4);
 function product(id,color){
  if(key===id+color)return;key=id+color;
  if(object){scene.remove(object);object.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material!==wood&&o.material!==darkWood)o.material.dispose()})}
  object=new T.Group();scene.add(object);
  const fabric=material(color,.94);fabric.bumpMap=fabricMap;fabric.bumpScale=.043;
  const cloth=material(color,.91);cloth.bumpMap=fabricMap;cloth.bumpScale=.025;
  const seat=(w,h,d,r,x,y,z)=>box(w,h,d,r,fabric,x,y,z);
  if(id==='sofa'){
    box(3.9,.24,1.52,.11,darkWood,0,.23,.03);
    seat(4.14,.55,1.78,.26,0,.60,.09);
    seat(3.85,.36,1.43,.17,0,.89,.20);
    const back=seat(3.65,.80,.58,.27,0,1.30,-.59);back.rotation.x=-.12;
    box(.60,.54,.19,.09,cloth,.85,1.40,-.29).rotation.z=-.16;
    box(.78,.44,.19,.09,cloth,1.20,1.12,-.08).rotation.z=.12;
    for(const sign of [-1,1]){let arm=seat(.53,1.00,1.62,.25,sign*1.88,1.08,.03);arm.rotation.y=sign*.12;arm.rotation.z=sign*.1}
  }else if(id==='lounge'){
    seat(1.85,.55,1.56,.27,0,.69,.05);
    const back=ell(0,1.38,-.45,.89,.93,.39,fabric);back.rotation.x=-.24;
    for(const sign of [-1,1]){const arm=ell(sign*.73,.96,-.07,.28,.45,.68,cloth);arm.rotation.y=sign*.17;leg(sign*.61,.30,.52,.55,.12,darkWood,sign*-.13);leg(sign*.61,.29,-.51,.53,.12,darkWood,sign*-.1)}
  }else if(id==='chair'){
    const oak=material(color,.55), cane=material('#d2b58c',.88);
    for(const sign of [-1,1]){leg(sign*.53,.50,.44,.96,.068,oak,sign*-.05);leg(sign*.53,.50,-.44,.96,.068,oak,sign*-.05);leg(sign*.54,1.29,-.44,.85,.06,oak)}
    box(1.23,.19,1.13,.09,oak,0,1.00,.02);box(1.2,.19,1.11,.09,cane,0,1.10,.06);
    box(1.31,.44,.15,.064,oak,0,1.75,-.45);box(1.16,.32,.16,.063,cane,0,1.75,-.39);
    for(let i=-5;i<=5;i++)box(.016,.30,.017,.006,wood,i*.096,1.75,-.30);
    for(let j=-3;j<=3;j++)box(1.04,.018,.018,.006,wood,0,1.75+j*.041,-.29);
  }else if(id==='lamp'){
    const shadeMat=material('#e7b966',.42), brass=material('#bf8750',.4);
    ell(0,.11,0,.48,.11,.48,wood);
    ell(0,.49,0,.47,.49,.47,wood);
    ell(0,.92,0,.20,.38,.20,wood);
    leg(0,1.24,0,.22,.075,brass);
    const points=[];for(let i=0;i<=24;i++){let a=Math.PI/2*i/24;points.push(new T.Vector2(.86*Math.sin(a),.58*Math.cos(a)))}
    const dome=mesh(new T.LatheGeometry(points,48),shadeMat,0,1.30,0);dome.material.side=T.DoubleSide;ell(0,1.28,0,.86,.035,.86,brass);
  }
  const bounds=new T.Box3().setFromObject(object),center=bounds.getCenter(new T.Vector3());object.children.forEach(o=>o.position.sub(center));
  const size=bounds.getSize(new T.Vector3());const scale=(id==="sofa"?4.6:3.3)/Math.max(size.x,size.y,size.z);object.scale.setScalar(scale);
  angle(current);
 }
 // CPU triangle renderer fallback for mobile/VMs lacking WebGL. Genuine geometry, depth and illumination.
 function software(w,h){
  if(!object)return;const dpr=Math.min(devicePixelRatio,1.5);canvas.width=Math.floor(w*dpr);canvas.height=Math.floor(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
  const triangles=[],light=new T.Vector3(.45,.8,.95).normalize(),fill=new T.Vector3(-.65,.35,-.6).normalize();
  const pv=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  object.traverse(o=>{if(!o.isMesh)return;
   const g=o.geometry, pos=g.attributes.position, nor=g.attributes.normal, ix=g.index;
   const mvp=new T.Matrix4().multiplyMatrices(pv,o.matrixWorld),nm=new T.Matrix3().getNormalMatrix(o.matrixWorld),points=[],normals=[];
   for(let i=0;i<pos.count;i++){const p=new T.Vector3().fromBufferAttribute(pos,i).applyMatrix4(mvp);points.push([(p.x+1)*w/2,(1-p.y)*h/2,p.z]);normals.push(new T.Vector3().fromBufferAttribute(nor,i).applyMatrix3(nm).normalize())}
   const color=o.material.color.clone().convertLinearToSRGB();
   for(let i=0;i<(ix?ix.count:pos.count);i+=3){let a=ix?ix.getX(i):i,b=ix?ix.getX(i+1):i+1,c=ix?ix.getX(i+2):i+2;const A=points[a],B=points[b],C=points[c];
    if((B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0])>=0)continue;
    const n=normals[a].clone().add(normals[b]).add(normals[c]).normalize(),l=.55+.42*Math.max(0,n.dot(light))+.17*Math.max(0,n.dot(fill));
    const rgb=[color.r,color.g,color.b].map(v=>Math.min(255,Math.floor(v*l*255)));triangles.push({A,B,C,z:(A[2]+B[2]+C[2])/3,fill:'rgb('+rgb.join(',')+')'})
   }
  });
  triangles.sort((a,b)=>b.z-a.z);
  for(const {A,B,C,fill} of triangles){ctx.beginPath();ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1]);ctx.lineTo(C[0],C[1]);ctx.closePath();ctx.fillStyle=fill;ctx.strokeStyle=fill;ctx.lineWidth=.4;ctx.fill();ctx.stroke()}
 }
 function draw(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.position.set(0,1.4,Math.max(6.5,6.0/camera.aspect));camera.lookAt(0,0,0);camera.updateProjectionMatrix();if(renderer){renderer.setSize(w,h,false);renderer.render(scene,camera)}else software(w,h)}

 function angle(v){current=v;if(object)object.rotation.y=T.MathUtils.degToRad(v+12);draw()}
 new ResizeObserver(draw).observe(host);
 return{product,angle}
}
