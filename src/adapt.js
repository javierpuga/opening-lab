const {stripTypeScriptTypes}=require("module"),cg=require('./cg.json')
module.exports=({page,ui,lib,credits,extra,art})=>{
 let mods=[]
 for(let [path,src] of Object.entries(cg)){
   if(!path.endsWith('.ts'))continue
   let exports=[]
   let code=stripTypeScriptTypes(src,{mode:'transform'}).replace(/import \* as (\w+) from '(.+?)';/g,(_,name,id)=>'const '+name+'=require("'+id+'");').replace(/import \{([^}]+)\} from '(.+?)';/g,(_,names,id)=>'const {'+names.replace(/ as /g,':')+'}=require("'+id+'");').replace(/export (function|const|let) (\w+)/g,(_,kind,name)=>{exports.push(name);return kind+' '+name}).replace(/import '(.+?)';/g,'').replace(/export \{(.*?)\};/g,(_,names)=>{if(names.trim())exports.push(names);return ''})
   mods.push(JSON.stringify('./'+path.slice(4,-3)+'.js')+':function(exports,require){\n'+code+'\nObject.assign(exports,{'+exports.join(',')+'})\n}')
 }
 lib+='\n/* Lichess Chessground, GPL-3.0-or-later. TypeScript transpiled and bundled 2026-12-17. */\nconst Chessground=(()=>{const modules={'+mods.join(',\n')+'};const cache={};function require(id){if(!cache[id]){cache[id]={};modules[id](cache[id],require)}return cache[id]}return require("./chessground.js").Chessground})();'
 let css=cg['assets/chessground.base.css']+cg['assets/chessground.brown.css'].replace(/cg-board \{[\s\S]*?\}/,'cg-board{background:conic-gradient(#7898cb 25%,#e2ebfa 0 50%,#7898cb 0 75%,#e2ebfa 0) 0 0 / 25% 25%}')
 css+=`#board{display:block;width:100%}#board cg-container{width:100%!important;height:100%!important}#board .cg-shapes,#board .cg-custom-svgs,#board .cg-shapes-below,#board .cg-custom-below{width:100%;height:100%}#board coords{opacity:1;font:600 clamp(10px,calc(var(--board) * .02),14px) -apple-system,BlinkMacSystemFont,sans-serif;line-height:1;z-index:1}
 #board coords.ranks{top:4px;left:4px}#board coords.ranks coord{transform:none}
 #board coords.files{bottom:3px;left:-4px;height:auto;text-align:right;text-transform:lowercase}
 #board coords coord{flex:1 1 0}#board coords .coord-light{color:white}#board coords .coord-dark{color:#5373a4}
 #board piece{background-position:center;background-size:89%;background-repeat:no-repeat;filter:drop-shadow(0 1px 0.6px #10203526)}
 #board square.last-move{background-color:#fae6548a}
 #board square.move-dest{background:radial-gradient(#102a5b44 19%,transparent 20%)}
 #board square.move-dest.oc{background:radial-gradient(transparent 55%,#102a5b44 56%)}`
 const piece=new Function(art+';return piece')()
 for(let color of ['black','white'])for(let [type,role] of Object.entries({p:'pawn',r:'rook',b:'bishop',n:'knight',k:'king',q:'queen'})){
   let svg=piece({color:color[0],type}).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ')
   css+='#board piece.'+role+'.'+color+'{background-image:url("data:image/svg+xml,'+encodeURIComponent(svg)+'")}\n'
 }
 page=page.replace('</style>',()=>css+'</style>')
 credits='Opening Lab and Lichess Chessground, GPL-3.0-or-later.\nhttps://github.com/lichess-org/chessground\nModified December 17, 2026 (bundle, theme, integration).\n\n'+credits+'\n'+cg.LICENSE
 extra='const cgSource='+JSON.stringify(cg)+';'
 return {page,ui,lib,credits,extra}
}
