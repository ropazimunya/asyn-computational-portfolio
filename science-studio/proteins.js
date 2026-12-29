const proteins={
 P69905:['Hemoglobin α',142,'Oxygen transport','Adult hemoglobin normally brings two α and two β chains together. This view shows one human α chain. It leaves out the other chains and heme.','Compare the ends with the folded core. Local confidence in one chain cannot establish how well the full assembly carries oxygen.'],
 P01308:['Insulin precursor',110,'Protein processing','The human insulin gene encodes a precursor. Processing removes the signal peptide and C-peptide, leaving the mature A and B chains linked by disulfide bonds.','Move along the precursor and compare the scores. Use UniProt to identify the processed segments. Confidence alone cannot identify cleavage sites.'],
 P61626:['Lysozyme C',148,'Enzyme structure','Human lysozyme helps break down bacterial cell walls. This prediction includes the signal peptide of the precursor.','Compare the beginning of the sequence with the compact enzyme domain. A high score describes predicted local structure. Enzyme activity needs separate evidence.'],
 P37840:['α-Synuclein',140,'Intrinsic disorder','GFP has a recognizable barrel. Free α-synuclein in solution is intrinsically disordered. It samples many shapes, called a conformational ensemble. How can one residue still score highly?','Check even the highest score. Low confidence can be consistent with disorder, but the score alone cannot prove flexibility.']
};
let libViewer,libModel,libHome,libPins=[],libTurning=!reduced,libToken=0,libCurrent;
const libCache=new Map();
function extraActive(){return !research&&(page===0||page===1)&&$('proteinChoice').value!=='P42212'}
function libMotion(){
 if(libViewer)libViewer.spin(extraActive()&&libTurning&&!document.hidden&&!$('libraryBody').hidden?'y':false,.32);
 $('libSpin').textContent=libTurning?'Pause rotation':'Start rotation'
}
function initLibrary(){
 initSyn();
 $('proteinChoice').onchange=()=>tab(page);
 $('returnGfp').onclick=()=>{$('proteinChoice').value='P42212';tab(page)};
 $('retryProtein').onclick=()=>{libCache.delete($('proteinChoice').value);showLibrary()};
 $('libSpin').onclick=()=>{libTurning=!libTurning;libMotion()};
 $('libReset').onclick=()=>{libViewer?.setView(libHome);libViewer?.render()};
 $('libScene').onpointerdown=()=>{libTurning=false;libMotion()};
 document.addEventListener('visibilitychange',libMotion);
 $('libSlider').oninput=()=>{libCurrent.pos=+$('libSlider').value;libMark()};
 for(const [id,prop] of [['libLow','low'],['libHigh','high']])$(id).onclick=()=>{libCurrent.pos=libCurrent[prop];libMark()};
 for(const id of ['libA','libB'])$(id).onchange=()=>{libCurrent[id]=Math.max(1,Math.min(libCurrent.rows.length,Math.round(+$(id).value)||1));libMark()};
 $('libSwap').onclick=()=>{const d=libCurrent;[d.libA,d.libB]=[d.libB,d.libA];libMark()};
 $('libHeat').onclick=e=>{const d=libCurrent,b=e.target.getBoundingClientRect(),n=d.rows.length;d.libA=Math.min(n,1+Math.floor((e.clientY-b.top)*n/b.height));d.libB=Math.min(n,1+Math.floor((e.clientX-b.left)*n/b.width));libMark()}
}
async function libGet(id,kind){
 const url='https://alphafold.ebi.ac.uk/files/AF-'+id+'-F1-'+kind+'_v6.'+(kind==='model'?'pdb':'json');
 const response=await fetch(url,{referrerPolicy:'no-referrer',signal:AbortSignal.timeout(13000)});
 if(!response.ok)throw Error('Download failed');
 return response.text()
}
async function showLibrary(){
 const token=++libToken,id=$('proteinChoice').value;
 $('library').hidden=research||page>1;
 $('extraLesson').hidden=!extraActive();
 $('explore').hidden=page!==0||extraActive();$('maps').hidden=page!==1||extraActive();
 $('libraryBody').hidden=true;libMotion();
 if(!extraActive())return;
 const syn=id==='P37840';
 for(const el of ['synStart','synLesson','synProfile','synPair'])$(el).hidden=!syn;
 $('libLow').parentNode.hidden=syn;
 const [name,n,topic,intro,tip]=proteins[id];
 $('proteinName').textContent=name;$('proteinId').textContent=topic+' · Human · '+id;
 $('proteinIntro').textContent=intro;$('libTip').textContent=tip;
 $('libDb').href='https://alphafold.ebi.ac.uk/entry/'+id;
 $('libUni').href='https://www.uniprot.org/uniprotkb/'+id+'/entry';
 $('libraryStatus').textContent='Loading the predicted structure…';$('retryProtein').hidden=true;
 try{
  let d=libCache.get(id);
  if(!d){
   const pdb=await libGet(id,'model');
   const rows=pdb.split('\n').filter(l=>l.startsWith('ATOM')&&l.slice(12,16).trim()==='CA').map(l=>({name:l.slice(17,20).trim(),n:+l.slice(22,26),p:+l.slice(60,66),position:{x:+l.slice(30,38),y:+l.slice(38,46),z:+l.slice(46,54)}}));
   if(rows.length!==n||rows.some((a,i)=>a.n!==i+1||!(a.p>=0&&a.p<=100)))throw Error();
   const sorted=[...rows].sort((a,b)=>a.p-b.p);
   d={rows,pdb,low:sorted[0].n,high:sorted[n-1].n,pos:sorted[n-1].n,libA:sorted[n-1].n,libB:sorted[0].n};
   libCache.set(id,d)
  }
  if(token!==libToken)return;
  libCurrent=d;if(syn)buildProfile(d);
  $('libExplore').hidden=page!==0;$('libMap').hidden=page!==1;
  $('libraryBody').hidden=false;
  $('libraryStatus').textContent='AlphaFold DB · AF-'+id+'-F1 · v6 · '+n+' residues';
  if(!libViewer){
   libViewer=$3Dmol.createViewer($('libScene'),{backgroundColor:'white',antialias:true});
   const layer=document.createElement('div');layer.id='libPins';$('libScene').append(layer);
   libViewer.setViewChangeCallback(()=>projectPins(libViewer,$('libScene'),libPins));
   new ResizeObserver(()=>{if($('libScene').clientWidth){libViewer.resize();libViewer.render()}}).observe($('libScene'))
  }
  libPins=[];libViewer.resize();libViewer.removeAllModels();libModel=libViewer.addModel(d.pdb,'pdb');
  libModel.setStyle({},{cartoon:{colorfunc:a=>band(d.rows[a.resi-1])[2]}});
  libViewer.zoomTo();libHome=libViewer.getView();
  for(const key of ['libSlider','libA','libB'])$(key).max=n;
  $('libSlider').style.background='linear-gradient(90deg,'+d.rows.map((row,i)=>band(row)[2]+' '+100*i/n+'% '+100*(i+1)/n+'%').join(',')+')';
  libMark();libMotion()
 }catch{
  if(token===libToken){$('libraryStatus').textContent='Could not display this prediction. Retry or use the AlphaFold DB link below.';$('libraryBody').hidden=true;$('retryProtein').hidden=false}return
 }
 if(page!==1)return;
 const d=libCurrent;
 $('libChart').hidden=true;$('libMapStatus').textContent='Loading the aligned error matrix…';
 try{
  if(!d.pae){
   const m=JSON.parse(await libGet(id,'predicted_aligned_error'))[0].predicted_aligned_error;
   if(m.length!==n||!m.every(row=>row.length===n&&row.every(v=>Number.isFinite(v)&&v>=0)))throw Error();
   d.pae=m
  }
  if(token!==libToken)return;
  $('libMapStatus').textContent='Rows align on A. Columns score B. Select a square or enter two positions.';$('libChart').hidden=false;
  const c=$('libHeat');c.width=c.height=n;
  const ctx=c.getContext('2d'),pixels=ctx.createImageData(n,n);
  d.pae.forEach((row,i)=>row.forEach((v,j)=>{const q=Math.min(1,v/30);pixels.data.set([239*q,91+158*q,43+192*q,255],4*(i*n+j))}));
  ctx.putImageData(pixels,0,0);libMark()
 }catch{if(token===libToken){$('libMapStatus').textContent='The PAE file is unavailable. The structure still shows local confidence.';$('retryProtein').hidden=false}}
}
function libMark(){
 const d=libCurrent,a=d.rows[d.pos-1],n=d.rows.length;
 const title=i=>d.rows[i-1].name+' '+i;
 $('libSlider').value=d.pos;$('libResidue').textContent=title(d.pos)+' · '+d.pos+' of '+n;
 $('libScore').textContent=a.p.toFixed(2)+' / 100 · '+band(a)[1]+' confidence';
 if($('proteinChoice').value==='P37840')markSyn(d);
 $('libPins').replaceChildren();libPins=[];
 const points=page===0?[d.pos]:[...new Set([d.libA,d.libB])];
 points.forEach((i,j)=>libPins.push(addPin($('libPins'),d.rows[i-1].position,j?'#a13a09':'#473bb0',(page===0?'':points.length===1?'A/B ':j?'B ':'A ')+title(i))));
 libViewer.render();projectPins(libViewer,$('libScene'),libPins);
 if(page===1&&d.pae){
  $('libA').value=d.libA;$('libB').value=d.libB;
  $('libPin').style.left=(d.libB-.5)*100/n+'%';$('libPin').style.top=(d.libA-.5)*100/n+'%';
  $('libPair').textContent='Aligned on '+title(d.libA)+', the expected error at '+title(d.libB)+' is '+d.pae[d.libA-1][d.libB-1].toFixed(1)+' Å.'
 }
}
function initSyn(){
 const evidence=[
 ['Solution X-ray scattering','Researchers measured how X-rays scattered from free α-synuclein molecules. A range of shapes could account for the measurements. The experiment gives information about the ensemble, without identifying a single shape at a specific instant.','Dey et al. · 2025 · PubMed ↗','https://pubmed.ncbi.nlm.nih.gov/39674478/'],
 ['Membrane association','When α-synuclein binds lipid membranes, parts of the chain can adopt helical shapes. The way lipids pack together can affect how the protein binds. A prediction for an isolated chain leaves out this environment.','Membrane binding study · 2025 · PubMed ↗','https://pubmed.ncbi.nlm.nih.gov/41428873/'],
 ['Cryo-electron microscopy','Multiple α-synuclein molecules can assemble into a fibril with an ordered core rich in β-sheets. The linked structure shows one rod-shaped form. Its repeating arrangement belongs to the assembly.','Rod fibril · PDB 6CU7 ↗','https://www.rcsb.org/structure/6CU7']
 ];
 function context(i){
  const [method,description,source,url]=evidence[i];
  $('synMethod').textContent=method;$('synFinding').textContent=description;$('synSource').href=url;$('synSource').textContent=source;
  stepButtons('synContexts',i,context)
 }
 context(0);
 $('synStart').onclick=()=>$('synLesson').scrollIntoView({block:'start'});
 $('synLeu').onclick=()=>{libCurrent.pos=38;libMark()};
 $('synGly').onclick=()=>{libCurrent.pos=106;libMark()};
 $('synPlot').onclick=e=>{const box=$('synPlot').getBoundingClientRect();libCurrent.pos=Math.max(1,Math.min(140,1+Math.floor(((e.clientX-box.left)*360/box.width-31)/2.3)));libMark()};
 [...$('synQuiz').children].forEach((b,i)=>b.onclick=()=>{
  [...$('synQuiz').children].forEach(x=>press(x,x===b));
  $('synResult').textContent=['Look at Gly 106 too. The score at one position cannot establish a stable fold for all 140 residues.','Exactly. High local confidence can coexist with a flexible chain. Evidence for disorder comes from experiments on the protein.','pLDDT estimates local prediction confidence. It does not measure how fast a residue moves or how long it stays in place.'][i]
 });
 $('synCompare').onclick=()=>{
  if(!libCurrent||libCurrent.rows.length!==140){tab(1);return}
  libCurrent.libA=38;libCurrent.libB=106;tab(1)
 }
}
function buildProfile(d){
 $('synLeu').textContent='Leu 38 · '+d.rows[37].p.toFixed(2);
 $('synGly').textContent='Gly 106 · '+d.rows[105].p.toFixed(2);
 const x=i=>31+(i-1)*2.3;
 $('synPlot').innerHTML=[0,50,70,90,100].map(v=>'<path d="M31 '+(116-v)+'h322" stroke="#d7d8ed"/><text x="26" y="'+(119-v)+'" text-anchor="end">'+v+'</text>').join('')+
 d.rows.map(a=>'<rect x="'+x(a.n)+'" y="'+(116-a.p)+'" width="2.3" height="'+a.p+'" fill="'+band(a)[2]+'"/>').join('')+
 [1,38,70,106,140].map(n=>'<text x="'+x(n)+'" y="134" text-anchor="middle">'+n+'</text>').join('')+
 '<path id="synLine" stroke="#211545" stroke-width="1.5"/><circle id="synDot" r="4" fill="#211545" stroke="white" stroke-width="1.5"/>'
}
function markSyn(d){
 const a=d.rows[d.pos-1],x=32.15+(a.n-1)*2.3;
 $('synLine').setAttribute('d','M'+x+' 9V119');$('synDot').setAttribute('cx',x);$('synDot').setAttribute('cy',116-a.p);
 press($('synLeu'),d.pos===38);press($('synGly'),d.pos===106);
 $('libTip').textContent=d.pos===38?'The model is confident about the neighborhood of Leu 38. This score cannot tell us how often that shape occurs in solution.':d.pos===106?'The model has very low confidence around Gly 106. Its precise position deserves caution. This score alone cannot prove disorder.':'This score applies to the local structure at position '+a.n+'. Compare the scores at Leu 38 and Gly 106.';
 if(page===1&&d.pae)$('synPair').textContent='Local confidence at A is '+d.rows[d.libA-1].p.toFixed(2)+' and at B is '+d.rows[d.libB-1].p.toFixed(2)+' out of 100. The error above describes their relative placement in the prediction. It does not measure movement.'
}
