const $=id=>document.getElementById(id)
function read(k,fallback){try{return JSON.parse(localStorage.getItem('olab.'+k))??fallback}catch{return fallback}}
function save(k,v){try{localStorage.setItem('olab.'+k,JSON.stringify(v))}catch{}}
let liveSpeeds=validSpeeds(read('speeds',defaultSpeeds))
let rating=read('rating',1500),sound=read('sound',true),hidden=read('hidden',false)
let trail=[],game=new Chess(),side='w',bottom='w',picked=null,drag=null,round=0,thinking=false,moves=[],error='',key='',sourceGame=new Chess(),chosen='',latest=null,ctx,toastTimer
let fmt=new Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:1})
let files='abcdefgh',types={p:'pawn',n:'knight',r:'rook',q:'queen',k:'king',b:'bishop'}
let board=$('board')
for(let id of ['sound','undo','roll','flip','reset','config','minus','plus','freqTitle','eye','close'])$(id).insertAdjacentHTML('afterbegin',icon(id))
$('white').insertAdjacentHTML('afterbegin',piece({color:'w',type:'k'}))
$('black').insertAdjacentHTML('afterbegin',piece({color:'b',type:'k'}))
function notify(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3600)}
function tone(capture){
 if(!sound)return
 try{
 ctx??=new AudioContext()
 const t=ctx.currentTime
 for(let h of [1,2.4,4.1]){
 let o=ctx.createOscillator(),gain=ctx.createGain()
 o.frequency.setValueAtTime((capture?390:530)*h,t)
 o.frequency.exponentialRampToValueAtTime((capture?135:230)*h,t+.055)
 gain.gain.setValueAtTime(.09/h,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.093)
 o.connect(gain).connect(ctx.destination);o.start();o.stop(t+.1)
 }
 }catch{}
}
function titled(id,img,title){let e=$(id);e.title=title;e.setAttribute('aria-label',title);e.innerHTML=icon(img)}
function settings(){
 const activeSpeeds=key?liveSpeeds:localSpeeds
 const labels=activeSpeeds.map(s=>speedNames[s]).join(', ')
 $('speedSummary').textContent=activeSpeeds.length===6?'All time controls':labels.length>34?activeSpeeds.length+' selected':labels
 $('timeControls').title=labels
 $('rating').value=rating
 $('minus').disabled=rating<=0;$('plus').disabled=rating>=4000
 $('pool').textContent=range(rating,!!key)+' pool'
 $('white').setAttribute('aria-pressed',side==='w');$('black').setAttribute('aria-pressed',side==='b')
 $('source').innerHTML=icon('db')+(key?'Lichess · Live explorer':'Lichess · Jul–Sep 2026')+icon('info')
 $('connect').innerHTML=icon(key?'check':'link')+(key?'Lichess connected':'Sign in with Lichess')
 titled('sound',sound?'sound':'mute',sound?'Mute sound':'Enable sound')
 titled('eye',hidden?'hide':'eye',hidden?'Show frequencies':'Hide frequencies')
}
let ground
const color=c=>c==='w'?'white':'black'
function paint(animate=false){
 const dests=new Map(),canMove=!game.game_over()&&game.turn()===side&&!thinking
 if(canMove)for(const m of game.moves({verbose:true})){
   if(!dests.has(m.from))dests.set(m.from,[])
   dests.get(m.from).push(m.to)
 }
 const opt={fen:game.fen(),orientation:color(bottom),turnColor:color(game.turn()),check:game.in_check(),
   lastMove:latest?[latest.from,latest.to]:undefined,selected:undefined,
   animation:{enabled:animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches,duration:200},
   movable:{free:false,color:canMove?color(side):undefined,dests,events:{after:(a,b)=>{if(!tryMove(a,b,false))paint()}}},
   premovable:{enabled:false},disableContextMenu:true,blockTouchScroll:true}
 if(!ground)ground=Chessground(board,opt)
 else ground.set(opt)
}
function titleText(){
 const k=positionKey(game)
 if(!game.history().length)return 'Starting position'
 if(names[k])return names[k][1]
 let copy=new Chess(),last=''
 for(let m of game.history()){copy.move(m);let n=names[positionKey(copy)];if(n)last=n[1]}
 return last||'Open practice'
}
let renderedLine
function notationRows(line){
 let rows=''
 function cell(i){
   if(i>=line.length)return '<td></td>'
   const label=Math.floor(i/2)+1+(i%2?'... ':'. ')+line[i]
   return '<td><button data-ply="'+(i+1)+'" title="Go to '+label+'" aria-label="'+label+'">'+line[i]+'</button></td>'
 }
 for(let i=0;i<line.length;i+=2){
   rows+='<tr><th scope="row">'+(i/2+1)+'.</th>'+cell(i)+cell(i+1)+'</tr>'
 }
 return rows
}
function renderHistory(at){
 const rows=$('scoreRows'),scroll=$('scoreScroll')
 const line=trail.join(' ')
 // Keep the buttons in place during review so keyboard focus stays on the list.
 if(line!==renderedLine){
   rows.innerHTML=notationRows(trail)
   renderedLine=line
 }
 $('history').dataset.empty=String(!trail.length)
 $('scoreEmpty').hidden=!!trail.length
 $('firstPly').disabled=$('prevPly').disabled=at===0
 $('nextPly').disabled=$('lastPly').disabled=at===trail.length
 const previous=rows.querySelector('[aria-current="true"]')
 if(previous)previous.setAttribute('aria-current','false')
 if(!at){scroll.scrollTop=0;return}
 const active=rows.querySelector('[data-ply="'+at+'"]')
 if(!active)return
 active.setAttribute('aria-current','true')
 // Scroll just the notation table, keeping the board in view.
 const rect=active.getBoundingClientRect(),view=scroll.getBoundingClientRect()
 const top=view.top+$('scoreHead').offsetHeight
 if(rect.top<top)scroll.scrollTop-=top-rect.top+3
 else if(rect.bottom>view.bottom)scroll.scrollTop+=rect.bottom-view.bottom+3
}
function refresh(animate=false){
 settings()
 const hist=game.history({verbose:true})
 const reviewing=hist.length<trail.length
 latest=hist.at(-1);picked=null
 paint(animate)
 let name=titleText()
 $('opening').textContent=name;$('opening').title=name
 $('status').textContent=reviewing?'Review · '+hist.length+' / '+trail.length:game.in_checkmate()?'Checkmate':game.in_draw()?'Draw':thinking?'Choosing reply':game.turn()!==side?(error?'Paused':'End of book'):game.in_check()?'In check':'Your move'
 $('status').classList.toggle('busy',reviewing||thinking||game.turn()!==side||game.game_over())
 $('undo').disabled=!hist.some(m=>m.color===side)
 $('roll').disabled=thinking||!latest||latest.color===side
 renderHistory(hist.length)
 table()
}
function table(){
 const n=total(moves),history=sourceGame.history(),ply=history.length
 const label=ply?'After '+Math.ceil(ply/2)+(ply%2?'. ':'... ')+history.at(-1):'White’s first move'
 $('caption').textContent=label+(n?' · '+fmt.format(n)+' games':'')
 $('caption').title=n?n.toLocaleString('en')+' games represented':''
 const rows=$('rows')
 const actual=moves.find(m=>m.san===chosen)
 $('result').hidden=hidden||!actual?.results
 if(actual?.results)$('result').textContent=actual.san+'  ·  '+actual.results.map((n,i)=>['White','Draw','Black'][i]+' '+(100*n/actual.count).toFixed(1)+'%').join('  /  ')
 $('cols').hidden=!!error||!n||hidden
 rows.scrollTop=0
 const empty=(msg,btn,fn)=>{
 rows.innerHTML='<div class="empty" role="status"><span></span>'+(btn?'<button class="btn">'+btn+'</button>':'')+'</div>'
 rows.querySelector('span').textContent=msg
 if(btn)rows.querySelector('button').onclick=fn
 }
 if(error.startsWith('Sign in')){empty(error,'Sign in with Lichess',connection);return}
 if(error&&game.history().length<trail.length){empty(error,'Latest position',()=>inspectPly(trail.length));return}
 if(error){empty(error,'Retry',()=>{if(game.turn()===side&&game.history().length)recover(game.undo());else lookup(false)});return}
 if(!n){
 if(thinking||loading){empty('Looking up moves…');return}
 if(game.game_over()){empty('This line is complete.','New line',()=>reset());return}
 empty('no more moves in the database',key?'New line':'Sign in with Lichess',key?()=>reset():connection);return
 }
 if(hidden){empty('Move frequencies are hidden.','Show moves',()=>$('eye').click());return}
 const interactive=!thinking&&game.history().length===0&&side==='w'
 rows.innerHTML=moves.map((m,i)=>{
 let pct=100*m.count/n,str=pct<.1?'&lt;0.1':Number(pct.toFixed(1))
 let active=chosen===m.san,tag=interactive?'button':'div'
 return '<'+tag+' class="grid move'+(active?' chosen':'')+(interactive?' playable':'')+'" data-i="'+i+'" title="'+m.count.toLocaleString('en')+' games'+(active?' · Played':'')+'"><span class="san">'+m.san+(active?icon('check'):'')+'</span><span class="freq"><span class="track"><i style="width:'+pct+'%"></i></span><b>'+str+'%</b></span><span>'+fmt.format(m.count)+'</span></'+tag+'>'
 }).join('')
 let active=rows.querySelector('.chosen')
 if(active&&active.offsetTop+active.offsetHeight>rows.clientHeight)rows.scrollTop=active.getBoundingClientRect().top-rows.getBoundingClientRect().top-rows.clientHeight/2
}
board.addEventListener('pointerdown',()=>{if(document.activeElement===$('rating'))$('rating').blur()},{capture:true})
let loading=false
async function lookup(animate=true){
 trail=game.history()
 const id=++round,waiting=game.turn()!==side&&!game.game_over()
 thinking=waiting;loading=true;error='';chosen='';moves=[]
 sourceGame=new Chess()
 for(let m of game.history())sourceGame.move(m)
 const current=sourceGame
 refresh(animate)
 try{
 let result=current.game_over()?[]:key?await explorer(current,rating,key,()=>id===round,liveSpeeds):offline(current,rating)
 if(id!==round)return
 moves=result;loading=false
 if(!waiting||!moves.length){thinking=false;if(waiting)refresh();else table();if(waiting&&!moves.length)notify('no more moves in the database');return}
 table()
 await new Promise(r=>setTimeout(r,640))
 if(id!==round)return
 let pick=sample(moves),played=game.move(pick.san)
 if(!played)throw Error('Unable to play this move.')
 trail=game.history();chosen=pick.san;thinking=false;tone(played.captured);refresh(true)
 }catch(err){
 if(id!==round)return
 error=err.message.startsWith('Lichess')||err.message.startsWith('Sign in')?err.message:'Could not reach the explorer. Check your connection or switch to the local book.'
 if(error.startsWith('Sign in'))clearLogin()
 thinking=false;loading=false;refresh()
 }
}
function reset(newSide=side){
 game=new Chess();if(newSide!==side)bottom=newSide;side=newSide;lookup(false)
}
function play(m,animated=true){
 if(thinking||game.turn()!==side||game.game_over())return
 const moved=game.move(m)
 if(moved){tone(moved.captured);lookup(animated)}
}
function tryMove(from,to,animated){
 const targets=game.moves({square:from,verbose:true}).filter(m=>m.to===to)
 if(!targets.length)return false
 if(targets.length>1){
 modal('Promote pawn','<div class="promote">'+targets.map(m=>'<button data-m="'+m.promotion+'" aria-label="'+types[m.promotion]+'">'+piece({type:m.promotion,color:side})+'</button>').join('')+'</div>')
 $('contents').querySelectorAll('button').forEach(btn=>btn.onclick=()=>{$('modal').close();play({from,to,promotion:btn.dataset.m})})
 }else play({from,to},animated)
 return true
}
$('rows').onclick=e=>{const button=e.target.closest('.playable');if(button)play(moves[+button.dataset.i].san)}
$('reset').onclick=()=>reset()
$('flip').onclick=()=>{bottom=bottom==='w'?'b':'w';paint()}
$('white').onclick=()=>{if(side!=='w')reset('w')}
$('black').onclick=()=>{if(side!=='b')reset('b')}
$('roll').onclick=()=>{game.undo();lookup(false)}
$('undo').onclick=()=>{
 do{game.undo()}while(game.history().length&&game.turn()!==side)
 if(game.turn()===side&&game.history().length){
 const last=game.undo();recover(last)
 }else lookup(false)
}
function recover(m){
 const stored=game.history()
 if(!m)return lookup(false)
 const id=++round
 sourceGame=new Chess();stored.forEach(s=>sourceGame.move(s))
 game.move(m.san);trail=game.history();chosen=m.san;thinking=false;error='';moves=[];loading=true;refresh()
 const finish=list=>{if(id===round){moves=list;loading=false;table()}}
 if(key)explorer(sourceGame,rating,key,()=>id===round,liveSpeeds).then(finish).catch(err=>{if(id===round){loading=false;error='Unable to load earlier replies.';if(err.message.startsWith('Sign in')){clearLogin();settings();error=err.message}table()}})
 else finish(offline(sourceGame,rating))
}
function inspectPly(ply,reload=false){
 const at=game.history().length
 ply=Math.min(trail.length,Math.max(0,ply))
 if(at===ply&&!reload)return
 const next=new Chess()
 for(let i=0;i<ply;i++)next.move(trail[i])
 game=next
 if(ply===trail.length){
   if(game.turn()===side&&ply)recover(game.undo())
   else lookup(false)
   return
 }
 const id=++round
 thinking=false;loading=true;error='';moves=[]
 sourceGame=new Chess()
 let shown=ply
 if(ply&&game.turn()===side)shown--
 for(let i=0;i<shown;i++)sourceGame.move(trail[i])
 chosen=shown<ply?trail[shown]:''
 refresh(Math.abs(at-ply)===1)
 const finish=list=>{if(id===round){moves=list;loading=false;table()}}
 if(!key)finish(offline(sourceGame,rating))
 else explorer(sourceGame,rating,key,()=>id===round,liveSpeeds).then(finish).catch(err=>{
   if(id!==round)return
   loading=false;error='Unable to load earlier replies.'
   if(err.message.startsWith('Sign in')){error=err.message;clearLogin();settings()}
   table()
 })
}
$('firstPly').onclick=()=>inspectPly(0)
$('prevPly').onclick=()=>inspectPly(game.history().length-1)
$('nextPly').onclick=()=>inspectPly(game.history().length+1)
$('lastPly').onclick=()=>inspectPly(trail.length)
$('scoreRows').onclick=e=>{
 const n=e.target.dataset.ply
 if(n!==undefined)inspectPly(Number(n))
}
function handleArrows(event){
 if(event.metaKey||event.ctrlKey||event.altKey||event.shiftKey||event.isComposing||$('modal').open||
    event.target?.isContentEditable||['INPUT','TEXTAREA','SELECT'].includes(event.target?.tagName))return
 const at=game.history().length
 const dest={ArrowUp:0,ArrowDown:trail.length,ArrowLeft:at-1,ArrowRight:at+1}
 if(!Object.hasOwn(dest,event.key))return
 event.preventDefault()
 inspectPly(dest[event.key])
}
document.addEventListener('keydown',handleArrows)
function setRating(n){
 let old=band(rating,!!key)
 if(Number.isFinite(n))rating=Math.max(0,Math.min(4000,Math.round(n)))
 save('rating',rating);settings()
 if(old!==band(rating,!!key)){
 if(game.turn()===side&&game.history().length){game.undo()}
 lookup(false)
 }
}
$('rating').onchange=e=>setRating(e.target.valueAsNumber)
$('rating').onkeydown=e=>{if(e.key==='Enter')e.target.blur()}
$('minus').onclick=()=>setRating(rating-100)
$('plus').onclick=()=>setRating(rating+100)
$('sound').onclick=()=>{sound=!sound;save('sound',sound);settings();tone(false)}
$('eye').onclick=()=>{hidden=!hidden;save('hidden',hidden);settings();table()}
