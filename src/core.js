const startKey='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -'
const bands=[0,1400,1800,2200],liveBands=[0,1000,1200,1400,1600,1800,2000,2200,2500]
function band(r,live){const v=live?liveBands:bands;return v.filter(n=>r>=n).length-1}
function range(r,live){
 const v=live?liveBands:bands,i=band(r,live)
 return !i?'Under '+v[1]:i===v.length-1?v[i]+'+':v[i]+'–'+(v[i+1]-1)
}
function positionKey(g){
 let a=g.fen().split(' ').slice(0,4)
 if(a[3]!=='-'&&!g.moves({verbose:true}).some(m=>m.flags.includes('e')))a[3]='-'
 return a.join(' ')
}
const total=moves=>moves.reduce((s,m)=>s+m.count,0)
function sample(moves,random=Math.random){
 let x=random()*total(moves)
 for(let m of moves){if(x<m.count)return m;x-=m.count}
 return moves.at(-1)
}
function offline(g,r){
 let k=positionKey(g),pack=(book[k]||book[k.replace(/ [a-h][36]$/,' -')])?.[band(r,false)]||[]
 let legal=g.moves(),moves=[]
 for(let i=0;i<pack.length;i+=2){
   let san=pack[i],count=pack[i+1]
   if(legal.includes(san)&&count>0)moves.push({san,count})
 }
 return moves.sort((a,b)=>b.count-a.count)
}
function parseLive(g,data){
 const legal=g.moves({verbose:true}),out=[]
 for(let move of data.moves){
   let m=legal.find(m=>m.san===move.san||m.from+m.to+(m.promotion||'')===move.uci)
   let count=move.white+move.draws+move.black
   if(m&&Number.isSafeInteger(count)&&count>0)out.push({san:m.san,count,results:[move.white,move.draws,move.black]})
 }
 return out.sort((a,b)=>b.count-a.count)
}
const speedNames={
 ultraBullet:'UltraBullet',bullet:'Bullet',blitz:'Blitz',rapid:'Rapid',classical:'Classical',correspondence:'Correspondence'
}
const localSpeeds=['blitz','rapid','classical']
const defaultSpeeds=['bullet',...localSpeeds]
function validSpeeds(list){
 const selected=Object.keys(speedNames).filter(speed=>Array.isArray(list)&&list.includes(speed))
 return selected.length?selected:defaultSpeeds.slice()
}
function query(g,r,speeds=defaultSpeeds){
 return 'https://explorer.lichess.org/lichess?'+new URLSearchParams({variant:'standard',speeds:validSpeeds(speeds).join(','),ratings:liveBands[band(r,true)],fen:g.fen(),moves:255,topGames:0,recentGames:0})
}
const nativeBridge=window.webkit?.messageHandlers?.openingLab
async function requestMoves(url,key){
 if(!nativeBridge)return fetch(url,{headers:{Authorization:'Bearer '+key},redirect:'error',signal:AbortSignal.timeout(15000)})
 const {status,body}=await nativeBridge.postMessage({command:'explorer',url})
 return {status,ok:status===200,json:()=>JSON.parse(body)}
}
let queue=Promise.resolve(),blockedUntil=0
const cache=new Map()
function explorer(g,r,key,valid,speeds){
 let url=query(g,r,speeds)
 let job=queue.then(async()=>{
   if(!valid())return []
   if(cache.has(url))return cache.get(url)
   if(Date.now()<blockedUntil)throw Error('Lichess is rate limiting requests. Try again in '+Math.ceil((blockedUntil-Date.now())/1000)+' seconds.')
   const response=await requestMoves(url,key)
   if(response.status===429){blockedUntil=Date.now()+60000;throw Error('Lichess is busy. Please retry in a minute.')}
   if([401,403].includes(response.status))throw Error('Sign in to Lichess again to use live data.')
   if(!response.ok)throw Error('Lichess is unavailable. Retry or switch to the local book.')
   const result=parseLive(g,await response.json())
   if(valid())cache.set(url,result)
   return result
 })
 queue=job.catch(()=>{})
 return job
}
