const icons={
sound:'M11 4 5.5 9H2v6h3.5l5.5 5Z M15 8a6 6 0 0 1 0 8 M18 4a11 11 0 0 1 0 16',
mute:'M11 4 5.5 9H2v6h3.5l5.5 5Z M16 10l5 5m0-5-5 5',
help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M9 9a3 3 0 1 1 4.5 2.6Q12 12.4 12 14m0 3v.2',
link:'M9 15l6-6 M10 7l2.3-2.4a5 5 0 1 1 7.1 7.1L17 14 M14 17l-2.3 2.4a5 5 0 1 1-7.1-7.1L7 10',
undo:'M9 5 3 11l6 6 M4 11h10q7 0 7 8',
roll:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2 M7.5 7.5h.2m8.6 0h.2M12 12h.2m-4.7 4.5h.2m8.6 0h.2',
flip:'M4 10V7q0-2 2-2h14l-3-3m3 3-3 3 M20 14v3q0 2-2 2H4l3 3m-3-3 3-3',
reset:'M3 11a9 9 0 1 1 2.8 7.5 M3 4v7h7',
config:'M3 7h4m5 0h9M3 17h10m5 0h3M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0m6 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0',
minus:'M5 12h14',plus:'M5 12h14M12 5v14',freqTitle:'M4 20V10h3v10Zm6.5 0V4h3v16Zm6.5 0V7h3v13z',
eye:'M2 12Q12-4 22 12 12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
hide:'M3 3l18 18M9 5Q16 3 22 12l-3 4 M5 8l-3 4q6 9 14 6',
db:'M20 6a8 3 0 1 1-16 0 8 3 0 0 1 16 0M4 6v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0',
info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v5m0-9v.3',close:'M6 6l12 12m0-12L6 18',check:'M4 12l5 5L20 6'
}
function icon(id){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="'+(id==='check'?2.7:1.85)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[id]+'"/></svg>'}
function piece(p,cls=''){
const dark=p.color==='b',ink='#121927',fill=dark?'#1a2130':'#fffefa',edge=dark?'#e8effb':ink
const path=(d,a=fill,b=ink,w=2.6)=>'<path d="'+d+'" fill="'+a+'" stroke="'+b+'" stroke-width="'+w+'"/>'
const line=d=>path(d,'none',edge,dark?1.65:2.15)
const circle=(x,y,r,a=fill,b=ink,w=2.4)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+a+'" stroke="'+b+'" stroke-width="'+w+'"/>'
const base=path('M15 48Q10 49 9 55v2h46v-2q-1-6-6-7Z')+line('M15 48H49')
let shape=''
switch(p.type){
case 'p':
shape=path('M13 56q0-10 10-15c-7-6-4-15 2.5-18C20 13 26 8 32 8s12 5 6.5 15C45 26 48 35 41 41q10 5 10 15Z')
break
case 'r':
shape=path('M12 7h9v7h6V7h10v7h6V7h9v14l-7 6v15l4 5v3H15v-3l4-5V27l-7-6Z')+line('M13 21h38M19 27h26M19 42h26')+base
break
case 'n':
shape=path('M11 51c0-12 15-15 15-27l-7 5-6 8-6-1-2-7L17 13l1-9 8 5C47 7 54 29 52 51Z')+line('M31 14c13 6 14 21 12 34')+circle(18.5,18.7,2.1,edge,'none')+line('M9 31l1-1M27 21l-1 4')+base
break
case 'b':
shape=circle(32,7,3.6)+path('M19 40C8 30 20 18 32 10 44 18 56 30 45 40l2 4H17Z')+line('M19 39q13-5 26 0M32 21v11m-5-6h10')+path('M18 44c-1 5-8 7-14 7l2 6q15 1 26-5 11 6 26 5l2-6c-6 0-13-2-14-7Z')+line('M18 44h28')
break
case 'q':
shape=path('M14 39 5 15l14 13-2-18 10 16 5-20 5 20 10-16-2 18 14-13-9 24q-5 6-1 10l3 6q-20 6-40 0l3-6q4-4-1-10Z')+line('M14 39q18-9 36 0M16 44q16-7 32 0M15 49q17-7 34 0')
for(let [x,y] of [[5,15],[17,10],[32,6],[47,10],[59,15]])shape+=circle(x,y,3.4)
break
case 'k':
shape=path('M32 3v12m-6-7h12','none',ink,3.6)+path('M32 13c-8 5-10 10-7 19h14c3-9 1-14-7-19Z')+path('M15 43C-6 24 14 10 32 31 50 10 70 24 49 43v12q-17 6-34 0Z')+line('M15 43q17-9 34 0M15 49q17-9 34 0M16 55q16-8 32 0M32 31v7')
if(dark)shape+=line('M13 25q8-4 19 8 11-12 19-8')
}
return '<svg aria-hidden="true" class="'+cls+'" viewBox="0 0 64 64" stroke-linejoin="round" stroke-linecap="round">'+shape+'</svg>'
}
