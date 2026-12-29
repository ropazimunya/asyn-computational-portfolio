const $=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)],press=(b,v)=>b.setAttribute('aria-pressed',String(v));
let research=false,wantsError=true;
const names=Object.fromEntries([...'ACDEFGHIKLMNPQRSTVWY'].map((x,i)=>[x,'Ala Cys Asp Glu Phe Gly His Ile Lys Leu Met Asn Pro Gln Arg Ser Thr Val Trp Tyr'.split(' ')[i]]));
Object.assign(names,{S:'Ser',T:'Thr',V:'Val',W:'Trp',Y:'Tyr'});
const label=a=>names[a.aa]+' '+a.n;
const bands=[[90,'Very high','#0053d6'],[70,'Confident','#65cbf3'],[50,'Low','#ffdb13'],[-1,'Very low','#ff7d45']],band=a=>bands.find(b=>a.p>b[0]);
const nav=all('nav button'),sections=all('main>section');
let page=0,chosen=99,experimental=false,viewer,home,model,rotating=!matchMedia('(prefers-reduced-motion:reduce)').matches;
const paired=$('paired');
paired.append(document.querySelector('.mapcard'));
$('mapTools').prepend(document.querySelector('.mapSwitch'));
$('graph').after($('key'));
let pv,initial,marked,turning=rotating;
function motion(){
 if(!pv)return;
 pv.spin(turning&&!extraActive()&&page===1&&!document.hidden&&!paired.classList.contains('large')?'y':false,.32);
 $('turn').textContent=turning?'Pause rotation':'Start rotation'
}
$('turn').onclick=()=>{turning=!turning;motion()};
$('structure').addEventListener('pointerdown',()=>{turning=false;motion()});
document.addEventListener('visibilitychange',motion);

const exploreCard=document.querySelector('#explore .card'),exploreHome=exploreCard.parentNode;
let pointers=[],explorePins=[],savedExplore;
function addPin(layer,position,color,title){
 const [line,dot,tag]=['connector','pin','residueTag'].map(cls=>{
  const el=document.createElement('span');el.className=cls;el.style.background=color;layer.append(el);return el
 });
 tag.textContent=title;
 return {position,line,dot,tag}
}
function trackExplore(){if(page!==1&&viewer)projectPins(viewer,$('viewer'),explorePins)}

function placePointers(){
 if(page===1)projectPins(pv,$('structure'),pointers)
}
function projectPins(scene,container,pins){
 if(!pins.length||!container.clientWidth)return;
 const box=container.getBoundingClientRect();
 const points=scene.modelToScreen(pins.map(p=>p.position));
 pins.forEach(({line,dot,tag},i)=>{
  const x=points[i].x-box.left-window.scrollX,y=points[i].y-box.top-window.scrollY;
  const tx=Math.min(box.width-51,Math.max(51,x+(i?55:-55)));
  const ty=Math.min(box.height-17,Math.max(17,y+(i?54:-54)));
  const visible=x>=0&&x<=box.width&&y>=0&&y<=box.height;
  for(const el of [line,dot,tag])el.style.visibility=visible?'visible':'hidden';
  tag.style.transform='translate('+tx+'px,'+ty+'px) translate(-50%,-50%)';
  dot.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%)';
  line.style.width=Math.hypot(tx-x,ty-y)+'px';
  line.style.transform='translate('+x+'px,'+y+'px) rotate('+Math.atan2(ty-y,tx-x)+'rad)';
 })
}
function renderPair(){
 if(extraActive()||page!==1||paired.classList.contains('large')||!window.$3Dmol)return;
 if(!pv){
  try{
   pv=$3Dmol.createViewer($('structure'),{backgroundColor:'white',antialias:true});
   const overlay=document.createElement('div');overlay.id='pointers';$('structure').append(overlay);
   pv.setViewChangeCallback(placePointers);
   const m=pv.addModel(coords.model,'pdb');
   const colors=['#0053d6','#65cbf3','#ffdb13','#ff7d45'];
   m.setStyle({},{cartoon:{colorfunc:atom=>colors[bands.indexOf(band(r[atom.resi-1]))]}});
   pv.zoomTo();pv.rotate(23,'x');pv.rotate(22,'z');pv.zoom(1.10);initial=pv.getView();
   $('recenter').onclick=()=>{pv.setView(initial);pv.render()};
   new ResizeObserver(()=>{if(page===1&&$('structure').clientWidth){pv.resize();pv.render()}}).observe($('structure'))
  }catch{paired.classList.add('large');$('expand').hidden=true;return}
 }
 pv.resize();
 if(marked!==A+'-'+B){
  pointers=[];$('pointers').replaceChildren();
  for(const n of new Set([A,B])){
   const [x,y,z]=r[n-1].model,position={x,y,z},color=n===A?'#473bb0':'#a13a09';
   pointers.push(addPin($('pointers'),position,color,(A===B?'A/B':n===A?'A':'B')+' · '+label(r[n-1])))
  }
  marked=A+'-'+B;
 }
 pv.render();placePointers()
}
$('expand').onclick=()=>{const expanded=paired.classList.toggle('large');$('expand').textContent=expanded?'Show structure':'Expand map';renderPair();motion()};
function tab(i){
 history.replaceState(null,'',location.pathname+location.search+routes[i]);
 const previous=page;
 if(previous!==2&&i===2)savedExplore={chosen,experimental,rotating,angle:viewer?.getView()};
 page=i;sections.forEach((s,j)=>{s.hidden=i!==j;press(nav.find(b=>+b.dataset.page===j),i===j)});
 window.scrollTo(0,0);
 if(i===2)showEvidence();
 else if(previous===2){
  exploreHome.append(exploreCard);
  if(viewer)viewer.setView(savedExplore.angle);rotating=savedExplore.rotating;chosen=savedExplore.chosen;changeView(savedExplore.experimental);update()
 }
 showLibrary();
 if(!i&&viewer&&!extraActive()){viewer.resize();update();viewer.render()}
 chapter(i);
 if(!extraActive())renderPair();motion();spin();drawGuide();if(i===1&&!extraActive()&&!research&&!guidedData)loadGuided()
}
nav.forEach((b,i)=>b.onclick=()=>tab(+b.dataset.page));all('[data-go]').forEach(b=>b.onclick=()=>tab(+b.dataset.go));
let artists=[];
function drawGuide(){try{
 if(page!==0&&page!==2)return;
 let id=page===0?'pip':'detective';
 if(!artists[page])artists[page]=makeCast($(id));
 artists[page](page===0?1:3,0,1,0,false)
 }catch(e){console.warn(e);$('detective').hidden=$('pip').hidden=true}}
function spin(){if(!viewer)return;viewer.spin(rotating&&!extraActive()&&(page===0||page===2)&&!document.hidden?'y':false,.36);$('spin').textContent=rotating?'Ⅱ':'▷';$('spin').setAttribute('aria-label',rotating?'Pause rotation':'Start rotation')}
$('spin').onclick=()=>{rotating=!rotating;spin()};
document.addEventListener('visibilitychange',spin);
$('viewer').addEventListener('pointerdown',()=>{rotating=false;spin()});
$('reset').onclick=()=>{if(viewer){viewer.setView(home);viewer.render()}};
function setup(){
 try{
  viewer=$3Dmol.createViewer($('viewer'),{backgroundColor:'white',antialias:true});
  const layer=document.createElement('div');layer.id='explorePins';$('viewer').append(layer);
  viewer.setViewChangeCallback(()=>{trackExplore();sync(viewer)});
  model=viewer.addModel(coords.model,'pdb');viewer.zoomTo();viewer.rotate(23,'x');viewer.rotate(22,'z');viewer.zoom(1.22);home=viewer.getView();
  new ResizeObserver(()=>{if(page===0||page===2){viewer.resize();viewer.render()}}).observe($('viewer'))
 }catch(e){viewer=null;$('viewer').innerText='3D requires WebGL. The residue scores and map are still available.'}
}
function styleModel(){
 if(!viewer)return;
 
 model.setStyle({},{cartoon:{colorfunc:atom=>selectedStrand(atom.resi)?'#df3283':experimental?'#148477':page===0&&!$('byConfidence').checked?'#736abd':r[atom.resi-1]?band(r[atom.resi-1])[2]:'#c3c3ee'}});
 explorePins=[];$('explorePins').replaceChildren();
 const pairCase=page===2&&current!==1;
 for(const n of pairCase?[99,235]:[chosen]){
  const point=experimental?r[n-1].exp:r[n-1].model;
  if(!point)continue;
  const [x,y,z]=point;
  explorePins.push(addPin($('explorePins'),{x,y,z},n===235?'#a13a09':'#473bb0',label(r[n-1])))
 }
 viewer.render();trackExplore()
}
function changeView(useExp){
 if(experimental===useExp)return;
 experimental=useExp;
 if(viewer){let v=viewer.getView();viewer.removeAllModels();model=viewer.addModel(coords[useExp?'exp':'model'],'pdb');viewer.setView(v)}
 update()
}
$('pred').onclick=()=>changeView(false);$('exp').onclick=()=>changeView(true);
function select(n){chosen=Math.max(1,Math.min(238,n));update()}
$('position').oninput=e=>select(+e.target.value);$('next').onclick=()=>select(chosen+1);$('prev').onclick=()=>select(chosen-1);
$('position').style.background='linear-gradient(90deg,'+r.map((a,i)=>band(a)[2]+' '+i/238*100+'% '+(i+1)/238*100+'%').join(',')+')';
all('[data-n]').forEach(b=>b.onclick=()=>select(+b.dataset.n));
function update(){
 const a=r[chosen-1],b=band(a),mismatch=[1,80].includes(chosen);
 $('prev').disabled=chosen===1;$('next').disabled=chosen===238;
 press($('pred'),!experimental);press($('exp'),experimental);
 all('[data-n]').forEach(e=>press(e,+e.dataset.n===chosen));
 $('score').innerHTML=a.p.toFixed(2)+'<small> / 100</small>';$('band').textContent=b[1]+' confidence';
 $('tick').style.left='calc('+a.p+'% - 2px)';$('position').value=chosen;$('position').setAttribute('aria-valuetext',label(a));
 $('selected').textContent=label(a)+(experimental?' · 1GFL':' · pLDDT '+a.p.toFixed(2));
 $('modelHint').textContent=experimental?(a.exp?'The dot marks the matching Cα atom in the experimental structure.':'No matching Cα marker. Switch to Prediction to locate this residue.'):page===2&&current===2?'Follow the two dots as GFP rotates. Their 3D distance stays the same.':'The dot tracks the Cα atom, even on the far side. Drag to rotate.';
 $('modelname').textContent=experimental?'1GFL  /  Chain A':'AlphaFold  /  P42212';
 $('legend').innerHTML=experimental?'<span style="--c:#148477">Experimental backbone</span>':bands.map((b,i)=>'<span style="--c:'+b[2]+'">'+['>90','>70–90','>50–70','≤50'][i]+'</span>').join('');
 $('missing').hidden=!experimental||!!a.exp;
 $('missing').textContent=mismatch?'Different residue identity':label(a)+' · No matching coordinates';
 $('insight').textContent=label(a)+(a.exp?' has matching coordinates in the experimental structure.':mismatch?' differs in identity at this position in 1GFL.':chosen>=231?' is in the sequence, but 1GFL has no coordinates for it.':' has no matching marker in this comparison.');
 $('tip').textContent=chosen===99?'Try Glu 235 next. Does a lower score mean that part of the protein is missing?':chosen===235?'The sequence still contains Glu 235. Missing coordinates alone cannot tell us how the tail moves.':'A pLDDT score tells you about the local structure around this position. It isn’t a percentage of the whole protein that’s correct.';
 styleModel();
 if(page===0){
  twinUpdate();
  $('colorChoice').hidden=experimental;
  if(!$('byConfidence').checked&&!experimental){
   $('legend').textContent='Purple · predicted backbone';
   $('modelHint').textContent=compare?'Drag either structure to rotate both. Teal shows the experimental structure.':'Drag to rotate. The dot tracks the selected Cα atom.'
  }
  all('[data-pos]').forEach(b=>press(b,+b.dataset.pos===chosen));
  press($('focusStrand'),strand);
  $('clearStrand').disabled=!strand
 }
}
const matrix=r.map(a=>r.map(b=>Math.hypot(...a.model.map((v,i)=>v-b.model[i]))));
let pae=null,active=matrix,A=99,B=235;
const near=r.filter(a=>Math.abs(a.n-99)>50).sort((a,b)=>matrix[98][a.n-1]-matrix[98][b.n-1])[0].n;
for(const menu of [$('anchor'),$('target')]){r.forEach(a=>menu.add(new Option(label(a),a.n)));menu.onchange=()=>pair(+$('anchor').value,+$('target').value)}
$('near').onclick=()=>pair(99,near);$('far').onclick=()=>pair(99,235);$('swap').onclick=()=>pair(B,A);
let zoomed=false,xStart=1,yStart=1,span=238;
function cell(e){
 const rect=$('map').getBoundingClientRect(),index=t=>Math.min(span-1,Math.max(0,Math.floor(t*span)));
 return [yStart+index((e.clientY-rect.top)/rect.height),xStart+index((e.clientX-rect.left)/rect.width)]
}
function cursor(a,b){
 const x=100*(b-xStart+.5)/span+'%',y=100*(a-yStart+.5)/span+'%';
 $('guides').style.setProperty('--x',x);$('guides').style.setProperty('--y',y);
 $('pairName').textContent='A · '+label(r[a-1])+'    /    B · '+label(r[b-1]);
 $('pairValue').textContent=active[a-1][b-1].toFixed(active===matrix?2:1)+' Å'
}
$('map').onclick=e=>pair(...cell(e));
$('map').onpointermove=e=>{if(e.pointerType==='mouse')cursor(...cell(e))};
$('map').onpointerleave=()=>cursor(A,B);
$('magnify').onclick=()=>{zoomed=!zoomed;drawMap()};
function teach(a,b){
 const error=active!==matrix,tail=a===99&&b===235,other=tail?near:235;
 const name=n=>label(r[n-1]),value=(x,y)=>active[x-1][y-1].toFixed(error?1:2)+' Å';
 $('question').textContent=error?'What does one green square mean?':'How far apart are these two points?';
 $('answer').textContent=error?
 'Imagine holding '+name(a)+' still. The predicted position of '+name(b)+' has an expected error of '+value(a,b)+'. Darker green means less uncertainty.':
 name(a)+' and '+name(b)+' are '+Math.abs(a-b)+' steps apart along the chain. In the folded model, their Cα atoms are '+value(a,b)+' apart.';
 if(a===99&&(tail||b===near)){
  const x=active[98][near-1],y=active[98][234];
  $('question').textContent=error?'Which position is more certain?':'Can distant parts of a chain meet?';
  $('answer').textContent=error?
   'Hold Phe 99 still. The expected error is '+value(99,near)+' at '+name(near)+' and '+value(99,235)+' at Glu 235 in the tail. '+(x===y?'The two estimates are equal.':'The darker square shows less uncertainty at '+name(x<y?near:235)+'.'):
   name(near)+' is '+Math.abs(near-99)+' steps from Phe 99 along the chain, yet the fold brings them within '+value(99,near)+' of each other. The tail at Glu 235 is '+value(99,235)+' from Phe 99.';
  const text=$('answer').textContent,part=name(b);
  const i=text.indexOf(part);
  const emphasis=document.createElement('strong');emphasis.textContent=part;
  $('answer').replaceChildren(text.slice(0,i),emphasis,text.slice(i+part.length));
 }
 $('tryPair').textContent=tail?'Try a nearby pair →':'Try the tail →';
 $('tryPair').onclick=()=>pair(99,other);
 $('meaning').textContent=error?'Pick a square to mark both residues on GFP. Each row fixes A and each column selects B.':'Pick a square to mark both residues on GFP. Darker purple means closer together.';
}
function pair(a,b){
 $('reverseNote').textContent='';
 A=a;B=b;explainPair();renderPair();teach(a,b);$('anchor').value=a;$('target').value=b;
 if(b<xStart||b>=xStart+span||a<yStart||a>=yStart+span){drawMap();return}
 cursor(a,b);
 const v=active[a-1][b-1],error=active!==matrix;
 $('distance').textContent=v.toFixed(error?1:2)+' Å';
 $('mapnote').textContent=error?'Expected position error at '+label(r[b-1])+' when aligned on '+label(r[a-1])+'. Lower values indicate greater relative confidence.':a===b?'Both positions point to the same atom.':label(r[a-1])+' and '+label(r[b-1])+' are '+Math.abs(a-b)+' positions apart in sequence. The number above measures their separation in 3D.';
 $('expertMap').textContent=error?'The matrix can be asymmetric. Swap A and B to check the reverse alignment.':'Cα coordinates in Å · A ('+r[a-1].model.join(', ')+') · B ('+r[b-1].model.join(', ')+')';
 press($('near'),a===99&&b===near);press($('far'),a===99&&b===235)
}
function drawMap(){
 const ctx=$('map').getContext('2d'),error=active!==matrix;
 const stops=error?[0,5,10,15,20,25,30]:[0,5,10,15,20,25,30,40];
 const colors=error?['#005b2b','#27904b','#53ae62','#79ca78','#a5dc97','#cfedc0','#eff9eb']:['#180f46','#382476','#5441b2','#7763da','#a595f0','#d2bef9','#f9dbe5','#fff5d5'];
 $('key').innerHTML=stops.map((v,i)=>'<span style="--shade:'+colors[i]+'">'+v+(i===stops.length-1?'+':'')+'</span>').join('');
 $('key').style.setProperty('--ramp','linear-gradient(to right,'+colors.map((c,i)=>c+' '+100*stops[i]/stops.at(-1)+'%').join(',')+')');
 $('key').querySelectorAll('span').forEach((el,i)=>el.style.left=100*stops[i]/stops.at(-1)+'%');
 $('xaxis').dataset.title=error?'Scored residue (B)':'Residue B';
 $('yaxis').dataset.title=error?'Aligned residue (A)':'Residue A';
 $('meaning').textContent=error?'Dark green = lower predicted error. Pale green = higher error.':'Dark purple = closer together. Pale peach = farther apart.';
 span=zoomed?79:238;
 const start=n=>Math.max(1,Math.min(239-span,n-Math.floor(span/2)));
 xStart=start(B);yStart=start(A);
 $('magnify').textContent=zoomed?'Full map':'Zoom 3×';press($('magnify'),zoomed);
 for(const [axis,origin] of [['xaxis',xStart],['yaxis',yStart]]){
  const ticks=zoomed?[0,19,39,59,78]:[0,49,99,149,199,237];
  $(axis).innerHTML=ticks.map(t=>'<span style="--at:'+((t+.5)*100/span)+'%">'+(origin+t)+'</span>').join('')
 }
 $('map').width=$('map').height=span;
 const image=ctx.createImageData(span,span),rgb=colors.map(c=>[1,3,5].map(k=>parseInt(c.slice(k,k+2),16)));
 for(let i=0;i<span;i++)for(let j=0;j<span;j++){
  const value=active[yStart-1+j][xStart-1+i],offset=(j*span+i)*4;
  let k=0;while(k<stops.length-2&&value>=stops[k+1])k++;
  const fraction=Math.min(1,(value-stops[k])/(stops[k+1]-stops[k]));
  for(let m=0;m<3;m++)image.data[offset+m]=rgb[k][m]+fraction*(rgb[k+1][m]-rgb[k][m]);
  image.data[offset+3]=255
 }
 ctx.putImageData(image,0,0);
 press($('errorMode'),error);press($('distanceMode'),!error);
 $('maptitle').textContent=error?'Predicted aligned error · Å':'Cα distance · Å';

 $('maps').querySelector('h1').innerHTML=error?'How <i>uncertain?</i>':'Close in <i>space?</i>';
 $('maps').querySelector('.copy p').textContent=error?'Align on A and read the expected error at B. Select a square, then zoom in to inspect its neighbors.':'Tap any square or select two residues to measure how far apart they sit in the GFP prediction.';
 $('maps').querySelector('.expert').hidden=error;
 pair(A,B)
}
let guidedData=null,userData=null,localName='',loading=false,requestId=0;
const paeURL='https://alphafold.ebi.ac.uk/files/AF-P42212-F1-predicted_aligned_error_v6.json';
function validatePae(data){
 const m=data?.[0]?.predicted_aligned_error;
 if(!Array.isArray(data)||data.length!==1||!Array.isArray(m)||m.length!==238||!m.every(row=>Array.isArray(row)&&row.length===238&&row.every(n=>Number.isFinite(n)&&n>=0)))throw Error('Invalid matrix');
 return m
}
async function fetchGfp(){
 const reply=await fetch(paeURL,{referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)});
 if(!reply.ok)throw Error();
 const raw=await reply.text();
 return {raw,m:validatePae(JSON.parse(raw))}
}
function explainPair(){
 if(!research||!userData)return;
 $('indices').textContent='predicted_aligned_error['+(A-1)+']['+(B-1)+'] = '+userData[A-1][B-1]+' Å';
 $('comparison').textContent='Align on '+label(r[A-1])+' and score '+label(r[B-1])+'. Reverse the alignment and the expected error is '+userData[B-1][A-1]+' Å.';
}
function refreshSource(){
 $('sample').hidden=!userData;
 $('inspectHint').textContent=userData?'JSON indices start at zero. Subtract one from each residue number to find the corresponding row and column.':'Load the matrix to inspect its rows and columns. Until then the purple map shows distances only.';
 $('status').textContent=active===matrix?(loading&&!research?'Loading GFP PAE. Showing distances for now.':'Distance · predicted Cα coordinates · Å'):research?'Local JSON · '+localName+' · 238 × 238 · Verify the entry and release yourself.':'AlphaFold DB · AF-P42212-F1 · v6 · 238 × 238';
 $('load').hidden=research||loading||!!guidedData;
 $('errorMode').disabled=(research&&!userData)||(!research&&loading);
 $('errorMode').textContent=loading&&!research?'Loading PAE…':'Predicted error';
 $('backmap').hidden=active===matrix;
 $('sample').querySelector('#showPlot').textContent=active===matrix?'Show PAE heatmap ↓':'View heatmap ↓';
 explainPair()
}
function displayData(useError){
 wantsError=useError;pae=research?userData:guidedData?.m||null;
 active=useError&&pae?pae:matrix;
 drawMap();refreshSource();
 if(page===6)chapter(6)
}
async function loadGuided(){
 if(research||loading)return;
 if(guidedData){displayData(true);return}
 loading=true;wantsError=true;refreshSource();
 try{
  guidedData=await fetchGfp();
  if(!research){displayData(wantsError);if(page===6)chapter(6)}
 }catch{guidedData=null}
 finally{
  loading=false;refreshSource();
  if(!guidedData&&!research)$('status').textContent='GFP download unavailable. Retry or load your file in Research mode. The map shows distances.'
 }
}
function setMode(on){
 research=on;if(on)$('proteinChoice').value='P42212';showLibrary();spin();motion();document.body.classList.toggle('advanced',on);
 press($('mode'),!on);press($('research'),on);
 $('researchPath').hidden=!on;$('guidedPath').hidden=on;$('expertMap').hidden=!on;
 displayData(true);
 if(page===1&&!extraActive()&&!on&&!guidedData)loadGuided();
 if(page===1)window.scrollTo(0,0)
}
$('mode').onclick=()=>setMode(false);
$('research').onclick=$('toResearch').onclick=()=>setMode(true);
$('load').onclick=loadGuided;
$('getExample').onclick=async()=>{
 const btn=$('getExample');btn.disabled=true;$('downloadState').textContent='Preparing the database file…';
 try{
  const data=guidedData||await fetchGfp();
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([data.raw],{type:'application/json'}));
  link.download=paeURL.split('/').pop();link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  $('downloadState').textContent='Select the downloaded v6 file in step 2.'
 }catch{$('downloadState').textContent='Use the AlphaFold DB link above to download the file.'}
 finally{btn.disabled=false}
};
$('file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 const id=++requestId;e.target.value='';
 try{
  if(f.size>5000000)throw Error();
  const m=validatePae(JSON.parse(await f.text()));if(id!==requestId)return;
  userData=m;localName=f.name;
  $('fileState').textContent='Loaded '+localName+' · 238 × 238. Dimensions alone cannot verify identity.';
  if(research){displayData(true);$('inspect').scrollIntoView({block:'start'})}
 }catch{
  if(id===requestId)$('fileState').textContent='Could not read '+f.name+'. Choose a GFP PAE JSON under 5 MB with 238 rows and columns. '+(userData?'Still using '+localName+'.':'No matrix loaded.')
 }
};
$('flip').onclick=()=>{displayData(true);pair(B,A)};
$('examplePair').onclick=()=>{displayData(true);pair(99,235)};
$('showPlot').onclick=()=>{displayData(true);$('mapTools').scrollIntoView({block:'start'})};
$('distanceMode').onclick=$('backmap').onclick=()=>displayData(false);
$('errorMode').onclick=()=>research?displayData(true):loadGuided();
const cases=[
 ['“Phe 99 scored 98.88, so the whole model is 98.88% accurate.”','Phe 99 · pLDDT 98.88 / 100. Glu 235 · pLDDT 63.56 / 100.',['The entire model is experimentally verified.','The model has higher local confidence at Phe 99.','Both positions are equally reliable.'],1,'pLDDT describes local confidence. A score at one residue cannot certify the whole structure.'],
 ['“Glu 235 is missing from the protein.”','GFP’s sequence includes Glu 235. Chain A of 1GFL has no coordinates for residues 231–238.',['The coordinates are missing. The sequence includes Glu 235.','The structure proves Glu 235 was deleted.','The tail must always be moving.'],0,'Missing coordinates do not establish deletion or a specific behavior in solution.'],
 ['“The distance between these residues tells us the prediction error.”','The predicted Cα atoms of Phe 99 and Glu 235 are '+matrix[98][234].toFixed(2)+' Å apart.',['The predicted error equals the distance.','Large separation always implies low confidence.','We need the PAE value to discuss relative confidence.'],2,'Distance measures geometry. PAE estimates positional error after alignment. Both use ångströms.']
];
let current=0,correct=0;
function showEvidence(){
 if(viewer)viewer.setView(home);
 $('twin').hidden=true;$('caseView').append(exploreCard);$('caseView').classList.toggle('compare',current===1);
 chosen=current===1?235:99;
 changeView(current===1);
 if(viewer)viewer.resize();
 update();spin()
}
function showCase(){
 if(page===2)showEvidence();
 let [claim,evidence,choices,right,why]=cases[current];$('count').textContent='Case '+(current+1)+' of 3';$('claim').textContent=claim;$('evidence').textContent=evidence;
 $('feedback').textContent='';$('options').replaceChildren();$('advance').hidden=true;
 choices.forEach((item,j)=>{let btn=document.createElement('button');btn.textContent=item;btn.onclick=()=>{
  const ok=j===right;correct+=+ok;
  [...$('options').children].forEach((x,k)=>{x.disabled=true;x.style.opacity=1;if(k===right)x.className='right';else if(k===j)x.className='wrong'});
  $('feedback').textContent=(ok?'Correct. ':'Look again. ')+why+(current===2?' You answered '+correct+' of 3 correctly.':'');
  $('advance').hidden=false;$('advance').textContent=current===2?'Try again ↺':'Next case →'
 };$('options').append(btn)})
}
$('advance').onclick=()=>{current=(current+1)%3;if(!current)correct=0;showCase();window.scrollTo(0,0)};
initLibrary();history.scrollRestoration='manual';setup();courseSetup();update();drawMap();refreshSource();showCase();
const openRoute=()=>{const i=routes.indexOf(location.hash);tab(i<0?3:i)};
window.addEventListener('hashchange',openRoute);openRoute();
