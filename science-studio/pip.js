// Original procedural characters. All coordinates are in illustration space.
function makeCast(canvas){
 const T=THREE,V=T.Vector3, world=new T.Scene(),camera=new T.OrthographicCamera(0,540,350,0,1,1500);
 camera.position.z=800;
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
 renderer.setSize(1080,700,false);
 const group=(parent=world)=>{let o=new T.Group();parent.add(o);return o};
 const sphere=new T.SphereGeometry(1,48,32);
 function mesh(parent,geo,mat,x=0,y=0,z=0){
  const o=new T.Mesh(geo,mat);o.position.set(x,y,z);parent.add(o);return o
 }
 const plain=color=>new T.MeshBasicMaterial({color,side:T.DoubleSide});
 // Pearlescent surfaces with broad softbox reflections and an iridescent rim.
 function pearl(top,mid,low,face=0){
  return new T.ShaderMaterial({uniforms:{a:{value:new T.Color(top)},b:{value:new T.Color(mid)},c:{value:new T.Color(low)},face:{value:face}},
   vertexShader:`varying vec3 N;varying vec3 P;void main(){P=position;N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 N;varying vec3 P;uniform vec3 a,b,c;uniform float face;
   float sq(vec2 v){return dot(v,v);}
   void main(){
   vec3 n=normalize(N);float rim=1.-max(n.z,0.);
   float l=dot(n,normalize(vec3(-.44,.72,.75)));
   vec3 col=mix(c,b,smoothstep(-.68,.42,l));col=mix(col,a,smoothstep(.05,.86,n.y));
   col+=vec3(.18,.22,.25)*pow(rim,2.)+vec3(.05,.06,.105)*(1.+cos(9.*rim+3.*n.x));
   if(face>.5){
    col=mix(col,vec3(.99,.81,.78),.39*exp(-sq((P.xy-vec2(.1,-.3))*vec2(1.5,2.7))));
    col=mix(col,vec3(1.,.13,.26),.62*exp(-sq((abs(P.xy-vec2(0.,-.24))-vec2(.57,0.))*vec2(5.4,6.2))));
   }
   col+=vec3(.98,.95,1.)*(pow(max(0.,dot(n,normalize(vec3(-.38,.67,.65)))),110.)+ .8*pow(max(0.,dot(n,normalize(vec3(.53,.52,.7)))),170.));
   col+=vec3(.85,.9,1.)*smoothstep(.72,.96,rim)+vec3(.14,.18,.21)*exp(-pow(abs(rim-.59)*19.,2.));
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
   }`})
 }
 const skin=pearl('#7fdadf','#d4c6ff','#9561c9',1),coral=pearl('#ffbcae','#ff6d8c','#bd315a'),rose=pearl('#ffa9b5','#ff7494','#c92854'),mint=pearl('#78f7c3','#34c590','#137865'),gold=pearl('#ffde6c','#ffb637','#bc5d09'),sunny=pearl('#ffde84','#ffcc5b','#ea8522',1);
 const white=plain(0xffffff),ink=plain(0x2a1727),blush=plain(0xf65c7c),vein=plain(0xdcffe3);
 function ball(g,m,x,y,z,r,h=r,d=r){const o=mesh(g,sphere,m,x,y,z);o.scale.set(r,h,d);return o}
 function curve(g,m,pts,width,segments=18){
  const path=new T.CatmullRomCurve3(pts.map(p=>new V(...p)));
  const geo=new T.TubeGeometry(path,segments,typeof width==='number'?width:1,8,false);
  if(typeof width==='function'){
   const pos=geo.attributes.position;
   for(let i=0;i<=segments;i++){let origin=path.getPointAt(i/segments),k=width(i/segments);
    for(let j=0;j<9;j++){let a=i*9+j,p=new V().fromBufferAttribute(pos,a).sub(origin).multiplyScalar(k).add(origin);pos.setXYZ(a,p.x,p.y,p.z)}
   }geo.computeVertexNormals()
  }
  return mesh(g,geo,m)
 }
 const root=group(),head=group(root),sprout=group(head),fronds=[],eyes=[],lumi=group(),glass=group(head);
 const skull=sphere.clone(),pos=skull.attributes.position;
 for(let j=0;j<pos.count;j++)pos.setX(j,pos.getX(j)*(1-.115*pos.getY(j)));
 skull.computeVertexNormals();mesh(head,skull,skin).scale.set(95,69,71);
 const black=plain(0x170f1e);
 for(const side of [-1,1]){
  const eye=group(head);eyes.push(eye);eye.position.set(side*37,2,65);eye.rotation.y=side*.25;
  ball(eye,black,0,0,0,12.8,17,6);
  ball(eye,plain(0x543641),0,-6,3,10,9,3);
  ball(eye,plain(0x110e1b),0,3,3.1,11,12,3);
  ball(eye,white,-3,6,6,4.7);ball(eye,white,5,-5,6,2);
  for(let i=-1;i<=1;i++)curve(head,blush,[[side*53+i*5-2,-19,61],[side*53+i*5+2,-14,61]],.83,5);
  for(let k=-1;k<=1;k++){
   const fin=group(head);fronds.push({fin,k,side});fin.position.set(side*77,k*19,0);fin.scale.x=side;
   const len=k===1?62:k===0?76:61;
   const p=t=>[len*t, (k*31+8)*t+14*t*t-6*Math.sin(t*Math.PI),-12*t+6*Math.sin(t*Math.PI)];
   curve(fin,coral,[0,.25,.5,.75,1].map(p),t=>10.5*Math.pow(1-t,.7)+.15);
   for(let j=1;j<=21;j++){
    const t=j/23,[x,y,z]=p(t);
    const h=(5+12*Math.sin(t*3.14))*(1-t*.32);
    for(const sign of [-1,1]){
     let dx=sign*(k*-.5-.22);
     curve(fin,rose,[[x,y,z],[x+3+dx*h*.5,y+sign*h*.68,z+2],[x+11+dx*h,y+sign*h,z+1],[x+14+dx*h,y+sign*h*1.13,z-1]],u=>1.65*(1-u)+.07,8)
    }
   }
  }
 }
 curve(head,ink,[[-15,-12,70],[-10,-18,70],[0,-20,70],[10,-18,70],[15,-12,70]],1.65);
 sprout.position.set(0,63,1);
 curve(sprout,mint,[[0,0,0],[4,14,0],[3,25,0],[-5,37,1]],2.5);
 for(let side of [-1,1]){
  const leaf=group(sprout);leaf.position.set(3,side===1?17:25,0);leaf.rotation.z=side===1?-.99:.65;
  ball(leaf,mint,0,24,0,14,26,6);
  curve(leaf,vein,[[0,0,2],[0,16,6],[0,31,6],[0,46,3]],.68)
 }
 ball(lumi,sunny,0,0,0,45);
 for(let side of [-1,1]){
  curve(lumi,ink,[[side*16-7,2,43],[side*16-5,7,44],[side*16,9,44],[side*16+5,7,44],[side*16+7,2,43]],1.9);
  ball(lumi,blush,side*24,-9,39,5.5,2.7,1)
 }
 ball(lumi,ink,0,-10,45,5.5,6,1);ball(lumi,blush,0,-12,46,4,3.7,1);
 mesh(glass,new T.TorusGeometry(27,3.7,12,64),plain(0x4541af),48,-2,86);
 curve(glass,ink,[[67,-21,85],[93,-51,85]],5);
 curve(glass,white,[[29,4,87],[34,12,87],[42,16,87]],1.9);
 const gems=[pearl('#91f4ed','#42cbd4','#126cad'),pearl('#fed1ac','#ff9880','#de5a75'),pearl('#bdbfff','#9b8cf7','#563bba')];
 const beads=[],N=27;
 for(let i=0;i<N;i++){
  let special=i===9||i===26;
  const bead=ball(root,special?gold:gems[i%3],0,0,0,1);beads.push(bead);
  if(special){const shape=new T.Shape();for(let j=0;j<10;j++){
    let ang=Math.PI*.5+j*Math.PI/5,r=j%2?.26:.64;shape[j?'lineTo':'moveTo'](r*Math.cos(ang),r*Math.sin(ang))
   }shape.closePath();mesh(bead,new T.ShapeGeometry(shape),white,0,0,1.02)}
 }
 function path(points){return new T.CatmullRomCurve3(points.map(p=>new V(...p))).getSpacedPoints(N-1)}
 const folded=path([[116,193,-36],[74,240,-30],[102,285,-11],[186,285,9],[253,246,15],[302,174,0],[365,120,-28],[444,132,-12],[480,200,3],[450,275,26],[371,301,30],[291,263,21]]);
 const loose=path([[91,174,-35],[45,243,-22],[95,293,0],[217,275,10],[300,153,-8],[400,116,0],[486,195,12],[485,285,24]]);
 function place(g,x,y,k){g.position.set(x,350-y,0);g.scale.setScalar(k)}
 let last=-1;
 return (i,n,v,t,motion)=>{
  const phase=motion?t*.002:0,bob=3*Math.sin(phase);
  if(!motion&&last===i+':'+n+':'+v)return;
  last=motion?-1:i+':'+n+':'+v;
  const folding=i===0&&n===0;
  root.visible=i!==4;glass.visible=i===3;lumi.visible=folding||i===2||i===3||i===1;
  beads.forEach(b=>b.visible=folding);
  if(folding){
   place(head,142+v*6,148+bob,.81);place(lumi,433,61-bob,.68);
   for(let j=0;j<N;j++){
    const p=loose[j].clone().lerp(folded[j],v);
    beads[j].position.set(p.x,350-p.y+bob*.6,p.z);
    beads[j].scale.setScalar((j===9||j===26?19:17.6)*(1+p.z*.0016));
   }
  }else if(i===0){if(n<3)place(head,270,87+bob,.6);else place(head,79,78+bob,.44)}
  else if(i===1){
   place(head,...[[95,79+bob,.55],[455,195+bob,.38],[461,66+bob,.39]][n]);
   place(lumi,...[[367,82-bob,.4],[46+390*v,205-bob,.29],[148+204*v,176,.52]][n])
  }else if(i===2){place(head,96,73+bob,.47);place(lumi,82+223*v,175+(1-v)*bob,1)}
  else if(i===3){place(head,202,180+bob,1.26);place(lumi,447,218-bob,1.25)}
  head.rotation.set(.025*Math.cos(phase),.13+.13*Math.sin(phase*.61),-.046+.045*Math.sin(phase*.71));
  lumi.rotation.z=.15*Math.sin(phase*.8);
  sprout.rotation.z=.09*Math.sin(phase+.3);
  fronds.forEach(({fin,k,side})=>{fin.rotation.z=side*.074*Math.sin(phase*1.5+k*.75);fin.rotation.y=.14*Math.sin(phase+k)});
  eyes.forEach(eye=>eye.scale.y=motion?1-.94*Math.pow(Math.max(0,Math.cos(t*.00165+2)),180):1);
  renderer.render(world,camera)
 }
}
