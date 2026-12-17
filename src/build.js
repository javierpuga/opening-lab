const fs=require('fs')
const read=x=>fs.readFileSync('src/'+x,'utf8')
let page=read("page.html"),ui=read('ui.js'),connect=read("connect.js"),art=read("art.js"),core=read("core.js")
const book=require('./book.json')
book['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -']=require('./root.json')
let lib=read('chess.js'),credits='Opening Lab\n\nRules: chess.js 0.13.4 (modified exports)\n'+lib.split('*/')[0]+'*/\n\nOpening names: Lichess chess-openings (CC0)\nRated game data: Lichess (CC0), snapshot from Freddiekinns/chess-opening-explorer\n'+read('license')
let extra=''
{
 const adapt=require('./adapt.js')
 ;({page,ui,lib,credits,extra}=adapt({page,ui,lib,credits,extra,art}))
}
let data='const book='+JSON.stringify(book)+',names='+read('names.json')+',licenseText='+JSON.stringify(credits)+';'
let app=[art,core,extra,ui,connect,`function credits(){modal('Source and licenses','<p>The full app is included as readable JavaScript in this HTML file. Use View Page Source to inspect it.</p><pre style="font-size:13px;white-space:pre-wrap;overflow-wrap:anywhere"></pre>');$('contents').querySelector('pre').textContent=licenseText}`].join('\n')
for(let [k,v] of Object.entries({LIB:lib,DATA:data,APP:app})){
 new Function(v)
 page=page.replace('/*'+k+'*/',()=>v.replace(/<\/script/gi,'<\\/script'))
}
fs.writeFileSync('docs/index.html',page)
