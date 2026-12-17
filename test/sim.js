const assert=require('node:assert/strict'),fs=require('node:fs')
class Element{
 constructor(name){this.tagName=name.toUpperCase();this.nodeName=this.tagName;this.style={};this.children=[];this.childNodes=this.children;this.classList={toggle(){},add(){},remove(){},contains(){return false}};this.attributes={};this.dataset={}}
 getBoundingClientRect(){return {top:0,left:0,width:560,height:560}}
 appendChild(e){this.children.push(e);e.parentNode=this;return e}
 append(...list){list.forEach(e=>this.appendChild(e))}
 removeChild(e){this.children.splice(this.children.indexOf(e),1)}
 remove(){this.parentNode?.removeChild(this)}
 insertBefore(e,b){this.children.unshift(e);e.parentNode=this}
 get firstChild(){return this.children[0]}
 get nextSibling(){return this.parentNode.children[this.parentNode.children.indexOf(this)+1]}
 set innerHTML(v){this.html=v;this.children.length=0}
 get innerHTML(){return this.html||''}
 get lastChild(){return this.children.at(-1)}
 get firstElementChild(){return this.firstChild}
 getAttribute(k){return this.attributes[k]}
 setAttribute(k,v){this.attributes[k]=v}
 addEventListener(){} removeEventListener(){}insertAdjacentHTML(){}contains(){return false}
 querySelector(s){return s==='.chosen'?null:new Element('span')}
 querySelectorAll(s){return []}
}
let els={}
global.document=Object.assign(new Element('document'),{getElementById:id=>els[id]??=new Element('div'),createElement:k=>new Element(k),createElementNS:(ns,k)=>new Element(k),body:new Element('body'),documentElement:new Element('html')})
global.window=global
global.location={protocol:'file:',search:'',pathname:'',origin:''}
global.matchMedia=()=>({matches:true})
global.addEventListener=global.removeEventListener=()=>{}
global.requestAnimationFrame=cb=>setImmediate(cb)
global.ResizeObserver=class{observe(){}disconnect(){}}
global.devicePixelRatio=1
let code=fs.readFileSync('docs/index.html','utf8').split('<script>').slice(1).map(s=>s.split('</script>')[0]).join('\n')
new Function('assert',code+'\n;return ('+run.toString()+')()')(assert).catch(e=>{console.error(e);process.exitCode=1})
async function run(){
 const delay=ms=>new Promise(r=>setTimeout(r,ms))
 assert.equal(moves.length,20)
 console.log('starting',moves.slice(0,3))
 if(typeof ground!=='undefined'){
 assert.equal(ground.state.pieces.size,32)
 ground.selectSquare('e2');ground.selectSquare('e4')
 }else play('e4')
 await delay(700)
 console.log('first moves',game.history(),error)
 assert.equal(game.history().length,2)
 $('roll').onclick();await delay(700);assert.equal(game.history().length,2)
 $('undo').onclick();assert.equal(game.history().length,0)
 $('black').onclick();await delay(700);assert.equal(game.history().length,1)
 $('white').onclick();assert.equal(game.history().length,0)
 let testG=new Chess();testG.move('a4');let replies=offline(testG,1500);let target=replies.findIndex(m=>m.san==='a5');assert.ok(target>=0);Math.random=()=>(total(replies.slice(0,target))+0.5)/total(replies);play('a4');await delay(700);play('Ra3');await delay(700)
 console.log('edge',game.history(),$('toast').textContent,error)
 assert.equal($('toast').textContent,'no more moves in the database')
 $('undo').onclick();assert.equal(game.history().length,2)
 $('reset').onclick();play('d4');$('reset').onclick();await delay(700);assert.equal(game.history().length,0)
 globalThis.fetch=async url=>({ok:true,json:async()=>({moves:[{san:'e5',white:40,draws:5,black:55}]})})
 key='test';play('e4');await delay(705);assert.equal(game.history().join(' '),'e4 e5')
 assert.equal($('result').hidden,false)
 console.log('mock live', $('result').textContent)
 globalThis.fetch=async()=>({ok:true,json:async()=>({moves:[]})})
 play('Nf3');await delay(10);assert.equal(game.history().length,3);assert.equal(error,'');assert.equal(moves.length,0)
 globalThis.fetch=async()=>({ok:false,status:429})
 cache.clear();await lookup(false);assert.match(error,/Lichess/)
 console.log('ok')
}
