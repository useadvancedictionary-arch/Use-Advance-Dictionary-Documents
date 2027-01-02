'use strict';
// Puzzle Studio: a fully client-side preview; no storage, telemetry, network services or accounts.
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const N = 5;
const shapes = [
 {id:'star', label:'Star', polygon:[[.5,.02],[.64,.34],[.98,.38],[.73,.61],[.8,.96],[.5,.78],[.2,.96],[.27,.61],[.02,.38],[.36,.34]]},
 {id:'oval', label:'Oval', test:(x,y)=>((x-.5)/.49)**2+((y-.5)/.40)**2<=1},
 {id:'diagonal', label:'Diagonal', polygon:[[0,.27],[.27,0],[1,.73],[.73,1]]},
 {id:'cross', label:'Cross', polygon:[[.31,0],[.69,0],[.69,.31],[1,.31],[1,.69],[.69,.69],[.69,1],[.31,1],[.31,.69],[0,.69],[0,.31],[.31,.31]]},
 {id:'ring', label:'Ring', test:(x,y)=>{let d=Math.hypot(x-.5,y-.5);return d<=.49&&d>=.23}},
 {id:'parallelogram', label:'Parallelogram', polygon:[[.28,.05],[1,.05],[.72,.95],[0,.95]]}
];
function insidePolygon(x,y,poly){
 let result=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const [a,b]=poly[i],[c,d]=poly[j];
  if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)result=!result;
 }
 return result;
}
function activeTiles(shape){
 const contains=shape.test||((x,y)=>insidePolygon(x,y,shape.polygon));
 return Array.from({length:N*N},(_,i)=>i).filter(i=>{
  let hit=0;
  for(let x=0;x<24;x++)for(let y=0;y<24;y++){
   if(contains((i%N+(x+.5)/24)/N,(Math.floor(i/N)+(y+.5)/24)/N))hit++;
  }
  return hit>=10; // do not include nearly invisible corner slivers
 });
}
const shapeOptions=$('#shapes'), board=$('#shape-board'), preview=$('#preview-image'), picSelect=$('#picture-select');
let selectedShape=shapes[0], slots=[], pieces=[], selected=null, hintPair=[], moves=0, reveal=false, solved=false;
for(const shape of shapes){
 const button=document.createElement('button');
 button.type='button';button.dataset.shape=shape.id;button.className='shape-choice';button.setAttribute('aria-pressed', String(shape===selectedShape));
 const thumb=document.createElement('span');thumb.className='shape-icon '+shape.id+'-shape';thumb.setAttribute('aria-hidden','true');
 const label=document.createElement('span');label.textContent=shape.label;button.append(thumb,label);
 button.addEventListener('click',()=>newShape(shape));shapeOptions.append(button);
}
function shuffled(array){
 const result=[...array];
 for(let i=result.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[result[i],result[j]]=[result[j],result[i]]}
 if(result.every((p,i)=>p===array[i]))[result[0],result[1]]=[result[1],result[0]];
 return result;
}
function newShape(shape=selectedShape){
 selectedShape=shape;slots=activeTiles(shape);pieces=shuffled(slots);selected=null;hintPair=[];moves=0;reveal=false;solved=false;
 $$('.shape-choice').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.shape===shape.id)));
 board.className='shape-board '+shape.id+'-shape';board.style.setProperty('--picture','url("'+picSelect.value+'")');board.replaceChildren();
 for(let pos=0;pos<slots.length;pos++){
  const location=slots[pos],button=document.createElement('button');
  button.type='button';button.className='shape-tile';button.dataset.position=String(pos);button.dataset.target=String(location);button.style.gridColumn=location%N+1;button.style.gridRow=Math.floor(location/N)+1;
  button.addEventListener('click',()=>swap(pos));board.append(button);
 }
 $('#board-title').textContent=shape.label+' swap';
 preview.src=picSelect.value;
 preview.alt='Original picture reference: '+picSelect.options[picSelect.selectedIndex].text;
 renderShape();
}
function renderShape(){
 const correct=pieces.filter((p,i)=>p===slots[i]).length;solved=correct===slots.length;
 [...board.children].forEach((button,pos)=>{
  const source=reveal?slots[pos]:pieces[pos];
  button.style.backgroundPosition=(source%N*25)+'% '+Math.floor(source/N)*25+'%';
  button.classList.toggle('selected',pos===selected&&!reveal);
  button.classList.toggle('hinted',hintPair.includes(pos)&&!reveal);
  button.dataset.source=pieces[pos];
  button.setAttribute('aria-pressed',String(pos===selected&&!reveal));
  button.setAttribute('aria-label','Tile row '+(Math.floor(slots[pos]/N)+1)+', column '+(slots[pos]%N+1)+(pieces[pos]===slots[pos]?', correctly placed':'')+(hintPair.includes(pos)?', hint tile':''));
  button.disabled=reveal||solved;
 });
 $('#moves').textContent=moves;
 $('#shape-progress').max=slots.length;$('#shape-progress').value=correct;
 $('#shape-status').textContent=solved?'Puzzle complete! '+slots.length+' tiles placed.':reveal?'Showing original arrangement.':correct+' of '+slots.length+' tiles correct'+(hintPair.length?' · Swap the highlighted tiles.':'');
 $('#hint').disabled=solved||reveal;
 $('#reference-toggle').textContent=reveal?'Return to puzzle':'Show solved picture';
 $('#reference-toggle').setAttribute('aria-pressed',String(reveal));
 board.classList.toggle('complete',solved);board.classList.toggle('reference',reveal);
}
function swap(pos){
 if(solved||reveal)return;
 if(selected===pos){selected=null;hintPair=[]}
 else if(selected===null){selected=pos;hintPair=[]}
 else{[pieces[selected],pieces[pos]]=[pieces[pos],pieces[selected]];moves++;selected=null;hintPair=[]}
 renderShape();
}
$('#shuffle').addEventListener('click',()=>newShape());
picSelect.addEventListener('change',()=>newShape());
$('#reference-toggle').addEventListener('click',()=>{reveal=!reveal;selected=null;hintPair=[];renderShape()});
$('#hint').addEventListener('click',()=>{
 if(solved||reveal)return;
 const wrong=pieces.findIndex((p,i)=>p!==slots[i]);
 const destination=slots.indexOf(pieces[wrong]);selected=wrong;hintPair=[wrong,destination];renderShape();board.children[destination].focus();
});

// Real Nonograms: clues are computed from the target mosaic, not fixed labels.
const patterns=[
 {label:'Heart',rows:['01010','11111','11111','01110','00100']},
 {label:'Sailboat',rows:['00100','00110','00111','11111','11110']},
 {label:'Flower',rows:['00100','01110','11111','00100','01110']},
 {label:'House',rows:['00100','01110','11111','11011','11011']}
];
const nonoSelect=$('#nonogram-select'),nonoBoard=$('#nonogram-board');
let activePattern=0,target=[],cells=[],nonoMoves=0,tool='fill',nonoSolved=false;
for(const [i,pattern] of patterns.entries()){const o=document.createElement('option');o.value=i;o.textContent='Puzzle '+(i+1);nonoSelect.append(o)}
function runs(arr){const result=[];let count=0;for(const x of arr){if(x)count++;else if(count){result.push(count);count=0}}if(count)result.push(count);return result.length?result:[0]}
function nonoNew(index=activePattern){
 activePattern=Number(index);nonoSelect.value=activePattern;target=patterns[activePattern].rows.flatMap(s=>[...s].map(Number));cells=Array(N*N).fill(0);nonoMoves=0;nonoSolved=false;nonoBoard.replaceChildren();
 nonoBoard.style.setProperty('--n',N);
 const corner=document.createElement('div');corner.className='nono-corner';corner.textContent='5 × 5';nonoBoard.append(corner);
 for(let c=0;c<N;c++){const clue=document.createElement('div');clue.className='nono-col-clue';const groups=runs(Array.from({length:N},(_,r)=>target[r*N+c]));clue.setAttribute('aria-label','Column '+(c+1)+' clue: '+groups.join(', '));for(const group of groups){const span=document.createElement('span');span.textContent=group;clue.append(span)}nonoBoard.append(clue)}
 for(let r=0;r<N;r++){
  const clue=document.createElement('div');clue.className='nono-row-clue';const groups=runs(target.slice(r*N,r*N+N));clue.textContent=groups.join(' ');clue.setAttribute('aria-label','Row '+(r+1)+' clue: '+groups.join(', '));nonoBoard.append(clue);
  for(let c=0;c<N;c++){
   const i=r*N+c,button=document.createElement('button');button.type='button';button.className='nono-cell';button.dataset.cell=i;
   button.addEventListener('click',()=>nonoAct(i));button.addEventListener('contextmenu',e=>{e.preventDefault();nonoAct(i,'mark')});nonoBoard.append(button);
  }
 }
 $('#nonogram-board-title').textContent='Puzzle '+(activePattern+1)+' · '+N+' × '+N;
 $('#nono-status').textContent='Use the number clues to begin.';
 nonoRender();
}
function nonoAct(i,action=tool){
 if(nonoSolved)return;
 const next=action==='erase'?0:action==='fill'?(cells[i]===1?0:1):(cells[i]===-1?0:-1);
 if(cells[i]===next)return;
 cells[i]=next;nonoMoves++;$('#nono-status').textContent='Keep following the row and column clues.';nonoRender();
}
function nonoRender(){
 nonoSolved=cells.every((value,i)=>(value===1)===(target[i]===1));
 $$('.nono-cell').forEach((button,i)=>{button.classList.toggle('filled',cells[i]===1);button.classList.toggle('marked',cells[i]===-1);button.textContent=cells[i]===-1?'×':'';button.setAttribute('aria-label','Row '+(Math.floor(i/N)+1)+', column '+(i%N+1)+': '+(cells[i]===1?'filled':cells[i]===-1?'marked empty':'blank'));button.setAttribute('aria-pressed',String(cells[i]===1));button.disabled=nonoSolved});
 $('#nono-moves').textContent=nonoMoves;
 if(nonoSolved)$('#nono-status').textContent='Puzzle complete! You uncovered '+patterns[activePattern].label.toLowerCase()+'.';
}
function chooseTool(next){tool=next;$$('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tool===tool)))}
$$('[data-tool]').forEach(b=>b.addEventListener('click',()=>chooseTool(b.dataset.tool)));
nonoSelect.addEventListener('change',()=>nonoNew(nonoSelect.value));
$('#nono-reset').addEventListener('click',()=>nonoNew());
$('#nono-next').addEventListener('click',()=>nonoNew((activePattern+1)%patterns.length));
$('#nono-check').addEventListener('click',()=>{
 if(nonoSolved)return;
 const wrong=cells.filter((v,i)=>v===1&&!target[i]).length;
 $('#nono-status').textContent=wrong?wrong+' filled '+(wrong===1?'cell conflicts':'cells conflict')+' with the puzzle. Review the clues.':'No incorrect filled cells. Continue using the clues.';
});
$$('[data-kind]').forEach(button=>button.addEventListener('click',()=>{
 const kind=button.dataset.kind;$$('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 $('#shape-studio').hidden=kind!=='shape';$('#nonogram-studio').hidden=kind!=='nonogram';
}));
newShape();nonoNew();
