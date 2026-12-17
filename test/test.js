const fs=require("fs"),assert=require('node:assert/strict')
const book=require('../src/book.json'),names=require('../src/names.json')
const {Chess,offline,parseLive,query,positionKey,sample,range,total,startKey}=new Function('book','window',fs.readFileSync("src/chess.js","utf8")+fs.readFileSync("src/core.js","utf8")+";return {Chess,offline,parseLive,query,positionKey,sample,range,total,startKey}")(book,{})
book[startKey]=require('../src/root.json')
let g=new Chess()
for(let n of [500,1500,1800,2200])assert.equal(offline(g,n).length,20)
g.move('e4')
console.log(names[positionKey(g)],offline(g,1500))
assert.equal(new URL(query(g,1307)).searchParams.get("ratings"),"1200")
const controls=['ultraBullet','bullet','blitz','rapid','classical','correspondence']
for(let mask=1;mask<64;mask++){
 const speeds=controls.filter((_,i)=>mask&(1<<i))
 const params=new URL(query(g,1307,speeds)).searchParams
 assert.equal(params.get('speeds'),speeds.join(','))
 assert.equal(params.get('ratings'),'1200')
}
for(const invalid of [undefined,null,[],['bad'],'bullet'])assert.equal(new URL(query(g,1307,invalid)).searchParams.get('speeds'),'bullet,blitz,rapid,classical')
let live=parseLive(g,{moves:[{san:'e5',white:20,draws:2,black:30},{san:'c5',white:4,draws:2,black:6},{san:'e6',white:20,draws:6,black:10},{san:'O-O',white:99,draws:3,black:100}]})
assert.equal(total(live),100)
let counts={}
for(let i=0;i<100000;i++){const s=sample(live,()=>(i+.5)/100000).san;counts[s]=(counts[s]||0)+1}
assert.deepEqual(counts,{e5:52000,c5:12000,e6:36000})
console.log('100,000 weighted draws',counts)
let bad=[],count=0
for(let [fen,b] of Object.entries(book)){
 let pos=new Chess(fen+' 0 1')
 let legal=pos.moves()
 for(let san of new Set(b.flat().filter(v=>typeof v==='string'))){count++;if(!legal.includes(san))bad.push([fen,san])}
}
console.log(Object.keys(book).length,'positions',count,'moves',bad.length,'invalid',bad.slice(0,5))

assert.equal(bad.length,0)
