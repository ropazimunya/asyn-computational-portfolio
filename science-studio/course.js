const routes=['#explore','#map','#detective','','#fold','#alphafold','#interpret'];
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
let bio=0,level=0,afStep=0,foldViewer,foldModel,foldMoving=!reduced,pipIntro;
function stepButtons(id,k,fn){
 [...$(id).children].forEach((b,j)=>{press(b,j===k);b.onclick=()=>fn(j)})
}
function geneStory(k){
 bio=k;stepButtons('bioSteps',k,geneStory);
 const dna=['ATG','TCT','AAA','GGT','GAA'],aa=['Met','Ser','Lys','Gly','Glu'];
 const colors=['#5347cd','#008577','#bc502d','#1e6bc0','#9b3585'];
 const wave=(x,d)=>95+42*Math.sin(x*.034+d);
 let svg='<defs><linearGradient id="thread"><stop stop-color="#5045c8"/><stop offset="1" stop-color="#9385fb"/></linearGradient></defs>';
 for(let i=0;i<41;i++){
  const x=30+i*11;
  svg+='<path class="stepIn" style="--i:'+i/6+'" d="M'+x+' '+wave(x,0)+'V'+wave(x,Math.PI)+'" stroke="'+colors[i%5]+'" opacity=".55" stroke-width="4" stroke-linecap="round"/>'
 }
 for(let j=0;j<2;j++){
  const pts=Array.from({length:221},(_,i)=>{let x=30+i*2;return x+','+wave(x,j*Math.PI)}).join(' ');
  svg+='<polyline points="'+pts+'" stroke="'+(j?'#05867e':'url(#thread)')+'" stroke-width="9" stroke-linecap="round" fill="none"/>'
 }
 if(k===1)svg='<g transform="translate(0,-19) scale(1,.81)">'+svg+'</g><path class="grow" d="M26 177H474" stroke="#5146c6" stroke-width="6" stroke-linecap="round"/>';
 if(k===2)svg='<path class="grow" d="M26 177H474" stroke="#5146c6" stroke-width="6"/><path class="grow" d="M70 76H430" stroke="#9e9bc9" stroke-width="6"/><rect class="reader" x="30" y="123" width="80" height="89" rx="32" fill="#edc768" opacity=".39"/>';
 for(let i=0;i<5;i++){
  let x=70+90*i;
  svg+='<g class="stepIn" style="--i:'+i+'"><rect x="'+(x-34)+'" y="157" width="68" height="40" rx="11" fill="#eeedff"/><text x="'+x+'" y="184" font-family="monospace" font-weight="bold" fill="#43389b">'+(k?dna[i].replaceAll('T','U'):dna[i])+'</text>';
  if(k===2)svg+='<circle cx="'+x+'" cy="76" r="28" fill="'+colors[i]+'"/><text x="'+x+'" y="83" fill="white">'+r[i].aa+'</text><text x="'+x+'" y="34" fill="'+colors[i]+'" font-size="15">'+aa[i]+'</text>';
  svg+='</g>'
 }
 $('story').innerHTML=svg+'<text x="250" y="229" font-size="14" fill="#53587b">'+['Coding DNA · illustrative codons','Messenger RNA · illustrative codons','mRNA → the first five amino acids of GFP'][k]+'</text>';
 $('bioTitle').textContent=['01   /   The instructions','02   /   Making a copy','03   /   Building the chain'][k];
 $('bioText').textContent=['A gene stores instructions in DNA. The letters below the double helix show one possible coding sequence for the start of GFP.','During transcription, a complementary RNA copy is made from the template strand. The mRNA matches the coding strand shown here, with U in place of T.','A ribosome reads the mRNA three letters at a time. Each of these codons specifies an amino acid. Peptide bonds join the amino acids into a chain.'][k];
 $('bioNote').textContent=['Look for ATG. What changes when the cell makes RNA?','ATG became AUG. Follow AUG into the next step to see which amino acid it specifies.','AUG gives methionine (M). Now look for MSKGE at the beginning of the 238-residue GFP sequence.'][k];
 $('bioNext').textContent=['Make mRNA →','Build the chain →','Explore the fold →'][k];
 $('bioNext').onclick=()=>k<2?geneStory(k+1):tab(4);
 $('replay').onclick=()=>geneStory(k);
 if(!pipIntro)try{pipIntro=makeCast($('coach'));pipIntro(1,0,1,0,false)}catch{$('coach').hidden=true}
}
function turnFold(){
 if(foldViewer)foldViewer.spin(foldMoving&&!document.hidden&&((page===4&&level>0)||(page===5&&afStep===2))?'y':false,.33);
 $('foldSpin').textContent=foldMoving?'Pause rotation':'Start rotation'
}
function showFold(k){
 stopTrace();
 $('trace').hidden=!k;
 level=k;stepButtons('levels',k,showFold);
 $('levelTitle').textContent=['The sequence','A strand in the wall','The GFP barrel'][k];
 $('levelText').textContent=['Each letter stands for one amino acid. Read the chain in order. Pink marks positions 92–100, the stretch we will follow into the fold.','Backbone hydrogen bonds help stabilize α-helices and β-sheets. The pink segment is one β-strand. Watch where it sits relative to the neighboring strands.','The chain packs into a three-dimensional structure. GFP’s β-strands form a barrel around a central helix. Look for the pink strand on the barrel wall.'][k];
 $('foldLabel').textContent=['GFP · 238 amino acids','YVQERTIFF · residues 92–100','Predicted GFP · P42212'][k];
 $('chain').hidden=!!k;$('foldScene').hidden=$('foldSpin').hidden=!k;
 $('foldCaption').textContent=k?'Pink marks a selection. The rotation shows a predicted structure, not the physical folding pathway.':'The first five residues are MSKGE. The numbers mark the first position on each line.';
 if(k){
  $('fold').querySelector('.plate').insertBefore($('foldScene'),$('chain'));
  if(!foldViewer&&window.$3Dmol){
   foldViewer=$3Dmol.createViewer($('foldScene'),{backgroundColor:'white',antialias:true});
   foldModel=foldViewer.addModel(coords.model,'pdb');
   $('foldScene').onpointerdown=()=>{foldMoving=false;turnFold()};
   new ResizeObserver(()=>{if($('foldScene').clientWidth){foldViewer.resize();foldViewer.render()}}).observe($('foldScene'))
  }
  if(foldViewer){
   foldViewer.resize();foldModel.setStyle({},{cartoon:{colorfunc:a=>a.resi>=92&&a.resi<=100?'#df3283':k===1?'#bbbee7':'#4246bb'}});
   foldViewer.zoomTo();faceStrand(foldViewer);foldViewer.zoom(k===1?1.18:1.07);foldViewer.render()
  }else $('foldScene').textContent='3D requires WebGL. Follow the pink strand in the sequence.'
 }
 $('levelNext').textContent=['Find the strand →','See the barrel →','How AlphaFold works →'][k];
 $('levelNext').onclick=()=>k<2?showFold(k+1):tab(5);turnFold()
}
function predict(k){
 afStep=k;stepButtons('afSteps',k,predict);
 $('afTitle').textContent=['Compare related sequences','Build a picture of residue pairs','Predict coordinates'][k];
 $('afText').textContent=['In this simplified alignment, two highlighted columns change together. Patterns like this across many related proteins can give clues about which positions interact.','A pair representation stores information about relationships between positions. A change in two columns alone cannot establish physical contact.','The model uses these relationships to predict a 3D structure. This is the stored GFP prediction. The tutorial does not run AlphaFold or simulate folding.'][k];
 if($('afArt').contains($('foldScene')))$('chain').before($('foldScene'));
 if(k===0)$('afArt').innerHTML=['AVKSLVDE','AVRSIVEE','AVKTLIDE','AIRSLVEE'].map(row=>'<div>'+[...row].map((v,j)=>'<span class="'+([2,6].includes(j)?'hot':'')+'">'+v+'</span>').join('')+'</div>').join('')+'<small>Illustrative alignment · invented examples</small>';
 if(k===1)$('afArt').innerHTML='<div class="pairGrid">'+Array.from({length:64},(_,i)=>'<i class="'+([22,50].includes(i)?'hot':'')+'"></i>').join('')+'</div><small>Positions 3 and 7 · schematic, not PAE data</small>';
 if(k===2){
  $('afArt').replaceChildren();
  if(!foldViewer){const prior=level;showFold(2);level=prior}
  $('afArt').append($('foldScene'));$('foldScene').hidden=false;
  if(foldViewer){foldViewer.resize();foldModel.setStyle({},{cartoon:{color:'#4246bb'}});foldViewer.zoomTo();foldViewer.render()}
 }
 $('afNext').textContent=['Inspect pairs →','See the prediction →','Compare GFP →'][k];
 $('afNext').onclick=()=>k<2?predict(k+1):tab(0);turnFold()
}
function chapter(i){
 stopTrace();
 if(i===3)geneStory(bio);
 if(i===4)showFold(level);
 if(i===5)predict(afStep);
 if(i===6)$('reportPAE').textContent=pae?(research?'Local matrix · identity unverified. ':'AlphaFold DB v6. ')+'Aligning on Phe 99 gives '+pae[98][234].toFixed(1)+' Å at Glu 235. Reversing the pair gives '+pae[234][98].toFixed(1)+' Å. These are expected errors from the loaded matrix. The predicted Cα distance is '+matrix[98][234].toFixed(2)+' Å.':research?'Load your GFP JSON in the Map chapter to compare the two alignment directions.':'Open the map to load predicted error values. The distance between two atoms alone cannot tell you the error.';
 turnFold()
}
let twin,twinModel,twinPins=[],compare=true,syncing=false,strand=false;
const selectedStrand=n=>page===0&&strand&&n>=92&&n<=100;
function sync(source){
 if(!twin||syncing||page!==0||!compare)return;
 syncing=true;
 try{
  (source===viewer?twin:viewer).setView(source.getView());
  projectPins(twin,$('twinScene'),twinPins);
  trackExplore()
 }finally{syncing=false}
}
function twinUpdate(){
 const enabled=page===0&&compare&&!!viewer;
 $('twin').hidden=!enabled;
 press($('both'),enabled);
 if(page===0&&compare)press($('pred'),false);
 if(!enabled)return;
 if(!twin){
  twin=$3Dmol.createViewer($('twinScene'),{backgroundColor:'white',antialias:true});
  twinModel=twin.addModel(coords.exp,'pdb');
  const overlay=document.createElement('div');overlay.id='twinPins';$('twinScene').append(overlay);
  twin.setViewChangeCallback(()=>sync(twin));
  $('twinScene').onpointerdown=()=>{rotating=false;spin()};
  new ResizeObserver(()=>{if(!$('twin').hidden&&page===0){twin.resize();sync(viewer)}}).observe($('twinScene'))
 }
 syncing=true;
 try{
  viewer.resize();twin.resize();
  twinModel.setStyle({},{cartoon:{colorfunc:a=>selectedStrand(a.resi)?'#df3283':'#148477'}});
  twinPins=[];$('twinPins').replaceChildren();
  const a=r[chosen-1];
  if(a.exp){const [x,y,z]=a.exp;twinPins.push(addPin($('twinPins'),{x,y,z},chosen===235?'#a13a09':'#473bb0',label(a)))}
  $('twinNote').textContent=a.exp?'':[1,80].includes(chosen)?'Residue identity differs':label(a)+' · No matching coordinates';
  $('modelHint').textContent='Drag either structure to rotate both. Prediction colors show local confidence. Teal shows experimental coordinates.'+(strand?' Pink marks the selected strand.':'');
  twin.render()
 }finally{syncing=false}
 sync(viewer)
}
function courseSetup(){
 $('trace').onclick=traceChain;
 $('byConfidence').onchange=update;
 $('foldSpin').onclick=()=>{foldMoving=!foldMoving;turnFold()};
 document.addEventListener('visibilitychange',turnFold);
 for(let i=0;i<238;i+=20){
  const line=document.createElement('div');line.innerHTML='<small>'+String(i+1).padStart(3,'0')+'</small>'+r.slice(i,i+20).map(a=>'<span class="'+(a.n>=92&&a.n<=100?'pink':'')+'">'+a.aa+'</span>').join('');
  $('chain').append(line)
 }
 function chooseView(kind){
  compare=kind==='both';$('twin').hidden=!compare;
  changeView(kind==='exp');if(viewer)viewer.resize();update()
 }
 for(const id of ['pred','exp','both'])$(id).onclick=()=>chooseView(id);
 for(const a of r){
  const make=container=>{
   const b=document.createElement('button');b.textContent=a.aa;b.title=label(a);b.setAttribute('aria-label',label(a)+' in sequence');b.dataset.pos=a.n;
   b.onclick=()=>{strand=a.n>=92&&a.n<=100;chooseView('both');select(a.n)};
   $(container).append(b)
  };
  make('allLetters');if(a.n>=92&&a.n<=100)make('strandLetters')
 }
 $('focusStrand').onclick=()=>{
  strand=true;rotating=false;spin();chooseView('both');select(99);
  if(viewer){viewer.zoomTo({resi:[92,93,94,95,96,97,98,99,100]});faceStrand(viewer);viewer.zoom(.79);viewer.render();sync(viewer)}
  $('views').scrollIntoView({block:'center'})
 };
 $('whole').onclick=()=>{if(viewer){viewer.setView(home);viewer.render();sync(viewer)}};
 $('clearStrand').onclick=()=>{strand=false;update();$('whole').click()};
 for(const [id,v] of Object.entries({leftTurn:-20,rightTurn:20,closer:1.17,wider:1/1.17})){
  $(id).onclick=()=>{if(!viewer)return;rotating=false;spin();if(Math.abs(v)>2)viewer.rotate(v,'y');else viewer.zoom(v);viewer.render();sync(viewer)}
 }
 $('reverse').onclick=()=>{
  if(active===matrix){$('reverseNote').textContent='Select Predicted error above or load a GFP PAE file first.';return}
  const a=A,b=B;pair(b,a);
  $('reverseNote').textContent='Aligned on '+label(r[a-1])+', the expected error at '+label(r[b-1])+' is '+active[a-1][b-1].toFixed(1)+' Å. Aligned on '+label(r[b-1])+', the error at '+label(r[a-1])+' is '+active[b-1][a-1].toFixed(1)+' Å.'
 }
}
function faceStrand(v){
 const view=v.getView();v.setView([...view.slice(0,4),0,0,0,1]);v.rotate(113,'y')
}
let traceFrame;
function stopTrace(){
 cancelAnimationFrame(traceFrame);$('traceCanvas')?.remove();
 $('traceStatus').textContent='';$('trace').textContent='Trace the chain →'
}
function traceChain(){
 if($('traceCanvas')){stopTrace();return}
 if(!foldViewer)return;
 const host=$('foldScene'),c=document.createElement('canvas');
 c.id='traceCanvas';host.append(c);$('trace').textContent='Clear trace';
 const start=performance.now();
 const draw=time=>{
  const box=host.getBoundingClientRect();
  if(!box.width||page!==4){stopTrace();return}
  const n=reduced?238:Math.min(238,Math.floor((time-start)/30)+1);
  const points=foldViewer.modelToScreen(r.slice(0,n).map(a=>({x:a.model[0],y:a.model[1],z:a.model[2]})));
  c.width=box.width*2;c.height=box.height*2;
  const ctx=c.getContext('2d');ctx.scale(2,2);ctx.lineWidth=2.5;ctx.lineJoin='round';ctx.strokeStyle='#ec7f26';ctx.beginPath();
  let x,y;
  for(const p of points){x=p.x-box.left-scrollX;y=p.y-box.top-scrollY;ctx.lineTo(x,y)}
  ctx.stroke();ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fillStyle='#933517';ctx.fill();
  ctx.strokeStyle='white';ctx.stroke();
  const note='Position '+n+' of 238 · '+label(r[n-1]);
  if($('traceStatus').textContent!==note)$('traceStatus').textContent=note;
  traceFrame=requestAnimationFrame(draw)
 };
 traceFrame=requestAnimationFrame(draw)
}
