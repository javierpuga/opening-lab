function modal(title,html){
 $('mt').textContent=title
 $('contents').innerHTML=html
 if(!$('modal').open)$('modal').showModal()
}
$('close').onclick=()=>$('modal').close()
$('modal').onclose=()=>paint()

$('help').onclick=()=>{
 modal('How to practice','<p>Set your Lichess rating and pick a side. Click or drag a piece to move. As Black, wait for White to open.</p><p><b>Each reply is a fresh draw.</b> If a move accounts for 30% of the games in the list, it has a 30% chance of being played. Wins, draws and losses all count equally.</p><p>Use <b>Reroll</b> to draw again, or <b>Undo</b> to change your move. Use Left and Right to step through the line. Up shows the starting position and Down returns to the latest position. Playing a new move from an earlier position replaces the rest of the line. Changing your rating pool resamples the last reply.</p><p>The eye hides the move list. In live mode, game results for the selected reply appear below the moves. To draw an arrow, right-click and drag on the board.</p><button class="btn" id="details">About the database</button>')
 $('details').onclick=about
}
function about(){
 modal('Lichess database','<p><b>Live explorer</b> uses the Lichess database from the <a href="https://lichess.org/analysis#explorer" target="_blank" rel="noopener">Analysis board</a>. It requests all available moves for your rating group across rated blitz, rapid and classical games.</p><p><b>Local book</b> uses a <a target="_blank" rel="noopener" href="https://github.com/Freddiekinns/chess-opening-explorer/tree/main/api/data/position-stats">July–September 2026 snapshot</a> of those game types with up to 12 replies per position. First moves come from the counts after each of the 20 legal moves.</p><p>Both use average game ratings. The local groups are under 1400, 1400–1799, 1800–2199 and 2200+. Live groups are narrower. Percentages use the sum of the listed counts.</p><p class="meta">Names from Lichess chess-openings. Board by Lichess Chessground. Rules by chess.js. <button id="credits">Source and licenses</button></p><button id="mode" class="btn primary">'+(key?'Manage connection':'Sign in with Lichess')+'</button>')
 $('mode').onclick=connection
 $('credits').onclick=credits
}
$('source').onclick=about
const client='opening-lab-jp-47',redirect=location.origin+location.pathname
const base64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
async function login(){
 try{
 let verifier=base64(crypto.getRandomValues(new Uint8Array(48))),state=base64(crypto.getRandomValues(new Uint8Array(24)))
 let challenge=base64(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier)))
 sessionStorage.setItem('olab.login',JSON.stringify({state,verifier,side,bottom,line:trail}))
 location.assign('https://lichess.org/oauth?'+new URLSearchParams({response_type:'code',client_id:client,redirect_uri:redirect,code_challenge_method:'S256',code_challenge:challenge,state}))
 }catch{notify('Sign-in requires a secure browser with session storage enabled.')}
}
let authorizing=false
async function connection(){
 if(authorizing)return
 if(key){
   modal('Lichess connected','<p>Replies use games from the live Lichess database. Sign out of Opening Lab to return to the local book.</p><button class="btn primary" id="off">Sign out</button>')
   $('off').onclick=async()=>{
      if(nativeBridge)await nativeBridge.postMessage({command:'logout'})
      clearLogin();$('modal').close();changeSource()
   }
   return
 }
 if($('modal').open)$('modal').close()
 if(!nativeBridge){
   if(location.protocol==='https:'||['localhost','127.0.0.1'].includes(location.hostname))return login()
   modal('Sign in with Lichess','<p>Open <b>Opening-Lab.app</b> on your Mac and select <b>Sign in with Lichess</b>. A standalone HTML file can only use the local book.</p>')
   return
 }
 authorizing=true
 $('connect').disabled=true
 $('connect').textContent='Signing in…'
 try{
   const granted=await nativeBridge.postMessage({command:'login'})
   if(!granted){notify('Sign-in canceled. You can keep practicing offline.');return}
   key='native'
   cache.clear()
   changeSource()
 }catch{
   modal('Sign-in did not finish','<p>Check your connection and try signing in again. The local book is still available.</p><button id="tryLogin" class="btn primary">Try again</button>')
   $('tryLogin').onclick=connection
 }finally{
   authorizing=false
   $('connect').disabled=false
   settings()
 }
}
function clearLogin(){
 key=''
 cache.clear()
 try{sessionStorage.removeItem('olab.key')}catch{}
}
function changeSource(){
 if(game.history().length<trail.length){inspectPly(trail.length);return}
 if(game.turn()===side&&game.history().length)recover(game.undo())
 else lookup(false)
}
$('connect').onclick=connection
async function start(){
 const q=new URLSearchParams(location.search)
 try{
 if(nativeBridge){changeSource();return}
 key=sessionStorage.getItem('olab.key')||''
 if(q.has('code')||q.has('error')){
 history.replaceState(null,'',location.pathname)
 const pending=JSON.parse(sessionStorage.getItem('olab.login'));sessionStorage.removeItem('olab.login')
 if(!pending||!pending.state||pending.state!==q.get('state'))throw Error()
 side=pending.side;bottom=pending.bottom;pending.line.forEach(m=>game.move(m))
 if(q.has('error'))throw Error()
 $('status').textContent='Connecting…'
 const r=await fetch('https://lichess.org/api/token',{method:'POST',redirect:'error',body:new URLSearchParams({grant_type:'authorization_code',client_id:client,redirect_uri:redirect,code:q.get('code'),code_verifier:pending.verifier}),signal:AbortSignal.timeout(15000)})
 if(!r.ok)throw Error()
 const access=(await r.json()).access_token
 if(!access)throw Error()
 sessionStorage.setItem('olab.key',access);key=access
 }
 }catch{if(q.has('code')||q.has('error'))notify('Sign-in did not finish. Using the local book.')}
 changeSource()
}
start()
