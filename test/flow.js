const assert=require('node:assert/strict'),fs=require('node:fs')
class Element{
 constructor(name){this.tagName=name.toUpperCase();this.nodeName=this.tagName;this.style={};this.children=[];this.childNodes=this.children;this.classList={toggle(){},add(){},remove(){},contains(){return false}};this.attributes={};this.dataset={}}
 showModal(){this.open=true}
 close(){this.open=false;this.onclose?.()}
 getBoundingClientRect(){return {top:0,left:0,width:560,height:560}}
 appendChild(e){this.children.push(e);e.parentNode=this;return e}
 append(...list){list.forEach(e=>this.appendChild(e))}
 removeChild(e){this.children.splice(this.children.indexOf(e),1)}
 remove(){this.parentNode?.removeChild(this)}
 insertBefore(e,b){this.children.unshift(e);e.parentNode=this}
 get firstChild(){return this.children[0]}
 get nextSibling(){return this.parentNode.children[this.parentNode.children.indexOf(this)+1]}
 set innerHTML(v){
   this.html=v;this.children.length=0
   if(this.id==='scoreRows')for(const [,ply,san] of v.matchAll(/<button data-ply="(\d+)"[^>]*>([^<]+)<\/button>/g)){
     const button=this.appendChild(new Element('button'))
     button.dataset.ply=ply;button.textContent=san
   }
 }
 get innerHTML(){return this.html||''}
 get lastChild(){return this.children.at(-1)}
 get firstElementChild(){return this.firstChild}
 getAttribute(k){return this.attributes[k]}
 setAttribute(k,v){this.attributes[k]=v}
 addEventListener(){} removeEventListener(){}insertAdjacentHTML(){}contains(){return false}
 querySelector(s){
   if(this.id==='scoreRows')return this.children.find(b=>s==='[aria-current="true"]'?
     b.getAttribute('aria-current')==='true':s==='[data-ply="'+b.dataset.ply+'"]')||null
   return s==='.chosen'?null:new Element('span')
 }
 querySelectorAll(s){return []}
}
let els={}
global.document=Object.assign(new Element('document'),{getElementById:id=>els[id]??=Object.assign(new Element('div'),{id}),createElement:k=>new Element(k),createElementNS:(ns,k)=>new Element(k),body:new Element('body'),documentElement:new Element('html')})
global.window=global; if(process.argv[2]==='mac')global.webkit={messageHandlers:{openingLab:{}}}
global.location={protocol:'https:',search:'',pathname:'/opening-lab/',origin:'https://example.github.io'}
global.matchMedia=()=>({matches:true})
global.addEventListener=global.removeEventListener=()=>{}
global.requestAnimationFrame=cb=>setImmediate(cb)
global.ResizeObserver=class{observe(){}disconnect(){}}
global.devicePixelRatio=1
let code=fs.readFileSync('docs/index.html','utf8').split('<script>').slice(1).map(s=>s.split('</script>')[0]).join('\n')
new Function('assert',code+'\n;return ('+run.toString()+')()')(assert).catch(e=>{console.error(e);process.exitCode=1})
async function run(){
 const delay=ms=>new Promise(r=>setTimeout(r,ms))
 function arrow(direction,target={tagName:'DIV'}){let prevented=false;handleArrows({key:'Arrow'+direction,preventDefault(){prevented=true},target});return prevented}
 assert.equal($('history').dataset.empty,'true')
 assert.ok($('firstPly').disabled&&$('lastPly').disabled)
 const rows=$('scoreRows')
 const activePly=()=>rows.children.filter(b=>b.getAttribute('aria-current')==='true').map(b=>Number(b.dataset.ply))
 const select=ply=>rows.onclick({target:rows.children[ply-1]})
 assert.match(notationRows(['O-O','Qxd4+','e8=Q#']),/>O-O<.*>Qxd4\+<.*>e8=Q#<\/button><\/td><td><\/td>/)
 let line=['e4','e5','Nf3','Nc6','Bb5','a6']
 for(let m of line)game.move(m)
 recover(game.undo())
 assert.deepEqual(trail,line)
 let fen=game.fen()
 assert.equal($('history').dataset.empty,'false')
 assert.equal(rows.innerHTML.match(/<tr>/g).length,3)
 assert.deepEqual(rows.children.map(b=>b.textContent),line)
 assert.deepEqual(activePly(),[6])
 select(3)
 assert.deepEqual(activePly(),[3]);assert.deepEqual(game.history(),line.slice(0,3))
 select(2)
 assert.deepEqual(activePly(),[2]);assert.deepEqual(game.history(),line.slice(0,2))
 assert.equal(rows.children.length,6)
 $('prevPly').onclick();assert.deepEqual(activePly(),[1])
 $('nextPly').onclick();assert.deepEqual(activePly(),[2])
 $('firstPly').onclick();assert.deepEqual(activePly(),[])
 assert.equal(game.history().length,0)
 assert.ok($('prevPly').disabled&&!$('nextPly').disabled)
 $('lastPly').onclick();assert.deepEqual(activePly(),[6])
 assert.ok(!$('prevPly').disabled&&$('nextPly').disabled)
 assert.equal(game.fen(),fen)
 console.log('Move pairs, notation, review buttons, highlighting and click navigation passed')
 for(let n=5;n>=0;n--){assert.ok(arrow('Left'));assert.equal(game.history().length,n);assert.deepEqual(trail,line)}
 arrow('Left');assert.equal(game.history().length,0)
 for(let n=1;n<=6;n++){arrow('Right');assert.deepEqual(game.history(),line.slice(0,n))}
 assert.equal(game.fen(),fen)
 arrow('Up');assert.equal(game.history().length,0)
 arrow('Down');assert.equal(game.fen(),fen)
 assert.ok(!arrow('Left',{tagName:'INPUT'}))
 assert.ok(!arrow('Down',{tagName:'TEXTAREA'}))
 arrow('Left');arrow('Left');play('Bc4')
 await delay(700)
 assert.equal(trail[4],'Bc4')
 assert.equal(rows.children[4].textContent,'Bc4');assert.deepEqual(activePly(),[6])
 assert.equal(game.history().length,6)
 const fork=trail.slice()
 arrow('Up');arrow('Down')
 assert.deepEqual(trail,fork)
 console.log("All four keys, boundaries, retained replies, rating focus and branching passed")
 reset('b');await delay(700)
 let first=trail[0]
 assert.equal(rows.children.length,1)
 assert.ok(rows.innerHTML.endsWith('<td></td></tr>'))
 assert.deepEqual(activePly(),[1])
 arrow('Up');assert.equal(game.history().length,0);await delay(680)
 assert.equal(game.history().length,0);arrow('Down');assert.equal(game.history()[0],first)
 console.log('Black review passed')
 reset('w')
 assert.equal(rows.innerHTML,'')
 assert.equal($('history').dataset.empty,'true')
 if(nativeBridge){
 let count=0
 nativeBridge.postMessage=async body=>{
   if(body.command==='login')return ++count>1
   if(body.command==='logout')return true
   if(body.command==='explorer')return {status:200,body:JSON.stringify({moves:[{san:'Nf3',white:60,draws:4,black:36}]})}
 }
 await connection();assert.equal(key,'')
 await connection();await delay(5);assert.equal(key,'native');assert.equal(moves[0].san,'Nf3')
 assert.equal($('speedSummary').textContent,'Bullet, Blitz, Rapid, Classical')
 nativeBridge.postMessage=async()=>({status:401})
 play('e4');await delay(5);assert.equal(key,'');assert.ok(error.startsWith('Sign in'))
 console.log("Native sign-in, cancellation, live data and expiry passed with mock bridge")
 }else{
 globalThis.location={protocol:'https:',origin:'https://example.github.io',pathname:'/opening-lab/',search:'',assign(link){this.sent=link}}
 globalThis.sessionStorage={data:new Map(),setItem(k,v){this.data.set(k,v)},getItem(k){return this.data.get(k)},removeItem(k){this.data.delete(k)}}
 globalThis.history={replaceState(){}}
 const requests=[]
 globalThis.localStorage={data:new Map(),setItem(k,v){this.data.set(k,v)},getItem(k){return this.data.get(k)}}
 // The mock DOM does not parse the modal markup.
 for(const s of Object.keys(speedNames))$('speed-'+s).value=s
 function choose(list){
   $('timeControls').onclick()
   for(const s of Object.keys(speedNames))$('speed-'+s).checked=list.includes(s)
   $('speed-blitz').onchange()
 }
 assert.equal($('speedSummary').textContent,'Blitz, Rapid, Classical')
 assert.deepEqual(liveSpeeds,['bullet','blitz','rapid','classical'])
 $('source').onclick()
 assert.equal($('mt').textContent,'Lichess database')
 assert.ok($('contents').innerHTML.includes('Sign in with Lichess'))
 assert.equal($('mode').onclick,connection)
 assert.equal($('credits').onclick,credits)
 $('modal').close()
 choose([])
 assert.ok($('applySpeeds').disabled)
 $('allSpeeds').onclick()
 assert.ok($('speed-ultraBullet').checked&&$('speed-correspondence').checked)
 $('resetSpeeds').onclick()
 assert.deepEqual(Object.keys(speedNames).filter(s=>$('speed-'+s).checked),['bullet','blitz','rapid','classical'])
 choose(['bullet'])
 await $('applySpeeds').onclick()
 assert.deepEqual(read('speeds',[]),['bullet'])
 assert.equal($('speedSummary').textContent,'Blitz, Rapid, Classical')
 liveSpeeds=defaultSpeeds.slice()
 const target=new URL(location.sent)
 assert.equal(target.origin,'https://lichess.org')
 let state=target.searchParams.get('state')
 assert.ok(state);assert.ok(!target.searchParams.has("scope"));assert.equal(target.searchParams.get("redirect_uri"),"https://example.github.io/opening-lab/")
 location.search='?code=test&state='+state
 globalThis.fetch=async(url,params)=>{
 if(url==='https://lichess.org/api/token'){
 const challenge=base64(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(params.body.get('code_verifier'))))
 assert.equal(target.searchParams.get('code_challenge'),challenge)
 return {ok:true,json:async()=>({access_token:'mock'})}
 }
 const paramsIn=new URL(url).searchParams
 const speeds=paramsIn.get('speeds')
 requests.push(speeds)
 const black=paramsIn.get('fen').split(' ')[1]==='b'
 const san=black?(speeds==='bullet'?'e5':'c5'):'e4'
 return {ok:true,status:200,json:async()=>({moves:[{san,white:8,draws:1,black:7}]})}
 }
 await start();assert.equal(key,'mock')
 await delay(10)
 assert.deepEqual(requests,['bullet'])
 assert.equal($('speedSummary').textContent,'Bullet')
 console.log('Hosted PKCE round trip passed with mock exchange')
 play('e4');await delay(700)
 assert.deepEqual(trail,['e4','e5'])
 choose(['rapid','blitz'])
 await $('applySpeeds').onclick()
 assert.deepEqual(trail,['e4','c5'])
 assert.equal(requests.at(-1),'blitz,rapid')
 arrow('Left')
 choose(['correspondence','ultraBullet'])
 await $('applySpeeds').onclick();await delay(10)
 assert.equal(requests.at(-1),'ultraBullet,correspondence')
 assert.deepEqual(game.history(),['e4'])
 assert.deepEqual(trail,['e4','c5'])
 arrow('Down');await delay(10)
 assert.equal(chosen,'c5')
 const previous=requests.length
 choose(['bullet']);await $('applySpeeds').onclick()
 assert.equal(requests.length,previous)
 assert.deepEqual(trail,['e4','e5'])
 $('source').onclick()
 assert.ok($('contents').innerHTML.includes('Manage connection'))
 await $('mode').onclick();await $('off').onclick()
 assert.equal(key,'')
 assert.equal($('speedSummary').textContent,'Blitz, Rapid, Classical')
 assert.deepEqual(read('speeds',[]),['bullet'])
 console.log('Time controls, filtered cache, review and offline fallback passed')
 }
}
