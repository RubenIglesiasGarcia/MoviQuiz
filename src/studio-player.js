import * as T from 'three';

const fabric = (color, roughness=.82) => new T.MeshStandardMaterial({color,roughness});
function part(parent,geometry,material,x=0,y=0,z=0){
  const mesh=new T.Mesh(geometry,material);
  mesh.position.set(x,y,z);
  parent.add(mesh);
  return mesh;
}

// Cross sections run from bottom to top. Each has independent width, depth
// and centre, so the silhouette can change in both front and profile views.
function loft(parent,material,rows,deform,segments=20){
  const positions=[],uv=[],indices=[];
  rows.forEach(([y,width,depth,z=0,x=0],i)=>{
    for(let j=0;j<segments;j++){
      const t=j*2*Math.PI/segments, u=Math.sin(t), v=Math.cos(t);
      const p=new T.Vector3(x+width*u,y,z+depth*v);
      if(deform) deform(p,u,v,i);
      positions.push(p.x,p.y,p.z);
      uv.push(j/segments,i/(rows.length-1));
      if(i){
        const a=(i-1)*segments+j,b=(i-1)*segments+(j+1)%segments;
        indices.push(a,b,a+segments,b,b+segments,a+segments);
      }
    }
  });
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return part(parent,g,material);
}

function sweep(parent,m,points,radii,steps=8){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  const g=new T.TubeGeometry(curve,steps,1,7,false);
  const a=g.attributes.position;
  for(let i=0;i<=steps;i++){
    const t=i/steps,center=curve.getPointAt(t),k=t*(radii.length-1),j=Math.floor(k);
    const r=T.MathUtils.lerp(radii[j],radii[Math.min(j+1,radii.length-1)],k-j);
    for(let n=0;n<8;n++){
      const index=i*8+n;
      const p=new T.Vector3().fromBufferAttribute(a,index).sub(center).multiplyScalar(r).add(center);
      a.setXYZ(index,p.x,p.y,p.z);
    }
  }
  g.computeVertexNormals();
  return part(parent,g,m);
}

function hand(arm,skin,s,batch){
  const fingers=new T.Group();
  fingers.name='fingers';
  arm.add(fingers);
  fingers.position.y=-.789;
  loft(arm,skin,[[-.832,.024,.044,.078],[-.81,.043,.064,.071],[-.744,.048,.061,.053],[-.685,.038,.041,.046]],null,12);
  for(let i=0;i<4;i++){
    const z=.026+i*.029,tip=-.88-[0,.026,.037,.021][i];
    sweep(fingers,skin,[[0,-.789,z],[s*.006,-.842,z+.012],[-s*.024,tip,z+.022],[-s*.05,tip+.013,z+.022]],[.018,.016,.014,.002],6);
  }
  sweep(arm,skin,[[-s*.014,-.748,.078],[-s*.034,-.78,.128],[-s*.046,-.83,.136],[-s*.048,-.842,.132]],[.029,.023,.019,.002]);
  for(const digit of fingers.children) digit.position.y=.789;
  batch(fingers);
  fingers.rotation.z=-s*.18;
  arm.userData.grip=[0,-.81,.087];
  arm.userData.wrist=[0,-.675,.045];
}

export function studioBody({root,torso,arms,legs,skin,shirt,dark,white,gold},batch){
  const trim=fabric(shirt.color.clone().multiplyScalar(.42)),pants=fabric(0x202940);
  shirt.roughness=.88;
  skin.roughness=.61;
  loft(torso,skin,[[1.83,.155,.132],[1.97,.084,.085],[2.12,.092,.095],[2.18,0,0]]);
  loft(torso,pants,[[1,.01,.01],[1.057,.211,.144],[1.16,.244,.173],[1.29,.214,.15],[1.3,0,0]]);
  const jersey=[[1.155,0,0],[1.16,.245,.177],[1.19,.25,.18],[1.226,.235,.174],[1.26,.248,.18],[1.29,.227,.157],[1.34,.23,.164],[1.46,.22,.156],[1.58,.248,.17],[1.73,.284,.194],[1.825,.31,.169],[1.885,.295,.144],[1.922,.212,.126],[1.96,.122,.115],[1.96,0,0]];
  loft(torso,shirt,jersey,(p,u,v,i)=>{
    if(i>1&&i<8){
      p.y+=.028*u*Math.sin(i*.8)+.012*v;
      p.z+=.008*v*Math.sin(10*u+i*.6);
    }
  },32);
  loft(torso,trim,[[1.931,.165,.141],[1.974,.127,.123],[1.98,.088,.09]],(p,u,v)=>p.y-=.021*Math.max(v,0)**5);
  sweep(torso,gold,[[.089,1.77,.181],[.127,1.739,.176],[.178,1.8,.141]],[.01,.016,.003]);
  for(const s of [-1,1]){
    const arm=new T.Group(),leg=new T.Group();
    arm.position.set(s*.308,1.815,0);
    arm.rotation.z=s*.13;
    torso.add(arm); arms.push(arm);
    root.add(leg); legs.push(leg);
    leg.position.set(s*.132,1.155,0);
    loft(arm,skin,[[-.734,0,0,.048],[-.70,.041,.042,.047],[-.63,.045,.049,.033],[-.51,.067,.074,.004],[-.43,.068,.075,-.021],[-.39,.06,.065,-.028],[-.31,.074,.08,-.012],[-.18,.084,.093],[0,0,0]]);
    loft(arm,shirt,[[-.254,0,0],[-.25,.094,.101],[-.2,.102,.107],[-.16,.097,.109],[-.078,.111,.125],[.012,.108,.122],[.068,.078,.092,0,-s*.024],[.092,0,0,0,-s*.06]]);
    loft(arm,trim,[[-.256,.095,.102],[-.228,.1,.107]]);
    hand(arm,skin,s,batch);
    loft(leg,pants,[[-1,.068,.074],[-.958,.075,.08],[-.92,.069,.076],[-.88,.08,.094,-.01],[-.74,.092,.113,-.02],[-.639,.09,.093],[-.59,.102,.11,.018],[-.556,.096,.105,.019],[-.47,.108,.12,.012],[-.24,.129,.15],[0,.128,.153],[.09,0,0]]);
    loft(leg,white,[[-1.147,0,0,.065],[-1.146,.102,.189,.066],[-1.102,.106,.192,.066],[-1.09,.099,.18,.066]]);
    loft(leg,shirt,[[-1.106,.102,.189,.066],[-1.06,.099,.175,.057],[-1.037,.091,.149,.04],[-.983,.086,.102],[-.963,.077,.087],[-.963,0,0]]);
    for(let i=0;i<3;i++) sweep(leg,white,[[-.056,-1.03-i*.014,.093+i*.028],[0,-1.009-i*.018,.115+i*.028],[.056,-1.03-i*.014,.093+i*.028]],[.004,.008,.004],4);
    sweep(leg,dark,[[s*.108,-.13,.089],[s*.102,-.361,.07],[s*.089,-.524,.066]],[.006,.008,.003]);
  }
}

export function studioFace(head,skin,hair,dark,white,hat,photo,batch){
  head.position.y=2.242;
  head.scale.setScalar(photo ? .487 : .427);
  const facialFeatures=[],eyes=[],brows=[];
  const iris=fabric(0x34615d,.34), highlight=fabric(0x724653,.64);
  const detail=new T.Group();
  head.add(detail);
  facialFeatures.push(detail);
  const oval=(parent,m,x,y,z,w,h,d)=>{
    const o=part(parent,new T.SphereGeometry(1,16,10),m,x,y,z);
    o.scale.set(w,h,d);
    return o;
  };
  loft(head,skin,[[-.55,0,0,.165],[-.529,.154,.212,.152],[-.46,.262,.312,.11],[-.345,.367,.384,.059],[-.207,.424,.435,.024],[-.071,.462,.454,.012],[.064,.456,.446],[.175,.457,.466],[.305,.448,.46,-.008],[.434,.397,.407,-.025],[.54,.291,.325,-.036],[.604,.15,.193,-.043],[.634,0,0]],(p,u,v,i)=>{
    if(v>0){
      p.z+=v*u*u*.15;
      if(i===6)p.z-=.036*Math.sin(u*3)**2;
      if(i===5)p.z+=.028*Math.sin(u*3)**2;
    }
  },32);
  for(const s of [-1,1]){
    oval(head,skin,s*.449,-.064,-.012,.077,.124,.065);
    sweep(detail,skin,[[s*.063,.017,.444],[s*.036,-.089,.507],[0,-.116,.533]],[.005,.046,.023]);
    const socket=new T.Group();
    socket.position.set(s*.185,.068,.408);
    socket.rotation.y=s*.27;
    head.add(socket);
    eyes.push([socket,1]); facialFeatures.push(socket);
    oval(socket,white,0,0,0,.117,.064,.046);
    oval(socket,iris,0,.003,.035,.057,.061,.018);
    oval(socket,dark,0,.004,.048,.03,.039,.009);
    oval(socket,white,-.016,.028,.056,.014,.014,.006);
    sweep(socket,dark,[[-s*.119,-.01,0],[-s*.047,.057,.026],[s*.053,.062,.025],[s*.132,.018,0]],[.002,.01,.014,.001]);
    const brow=sweep(head,hair,[[-s*.12,-.014,.028],[-s*.053,.003,.014],[s*.054,.008,-.015],[s*.139,-.047,-.076]],[.009,.029,.022,.001]);
    brow.position.set(s*.19,.224,.439);
    facialFeatures.push(brow); brows.push(brow);
  }
  sweep(detail,skin,[[0,.165,.437],[0,-.019,.474],[0,-.106,.506],[0,-.15,.473]],[.018,.041,.058,.018]);
  const mouth=oval(head,dark,0,-.252,.458,.12,.026,.018);
  facialFeatures.push(mouth);
  for(const s of [-1,1]) sweep(detail,dark,[[0,-.254,.463],[s*.089,-.245,.466],[s*.146,-.202,.45]],[.01,.015,.001]);
  batch(detail);
  const style=new T.Group();
  head.add(style);
  loft(style,hair,[[0,.474,.487,-.023],[.36,.498,.51,-.034],[.488,.446,.457,-.037],[.586,.33,.365,-.042],[.65,.19,.228,-.057],[.672,0,0]],(p,u,v,i)=>{
    if(i===0)p.y=.042+.39*v+.039*u;
    if(i===1)p.y+=.124*v;
  },32);
  const low=hat==='none'||['fox','dragon','cat'].includes(hat);
  if(low){
    for(let i=0;i<13;i++){
      const t=i/12,x=-.39+.74*t;
      const line=[[x,.384+.071*t,.435-.15*Math.abs(t-.5)*2],[x-.048,.51+.089*t,.462-.205*(2*t-1)**2],[x-.109,.61+.087*Math.sin(t*3),.231],[x-.073,.568,-.198]];
      sweep(style,hair,line,[.006,.082,.094,.008],11);
      if(i%2===0)sweep(style,highlight,line.map(([x,y,z])=>[x,y+.046,z+.065]),[.001,.008,.004,.001],10);
    }
  }
  batch(style);
  return {eyes,brows,mouth,facialFeatures};
}
