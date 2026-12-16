/* Original 2D axonometric study of the BH-03i. Simplified drawing proportions, no meshes. */
function handDrawing(wire, exploded=false, language=document.documentElement.lang, detail=false){
  const en=language==='en', s=exploded?2.38:3.05, tilt=exploded?.34:.49
  let out='', origin=[0,0,0]
  const ink=wire?'#115d9d':'#164f83'
  const palette=[['#fcfeff','#d5e9f8','#a2cdeb'],['#94cdfb','#549cda','#296eae'],['#428acc','#205f99','#154776'],['#e9f6ff','#8bc6f5','#5692c3']]
  const project=([u,v,h])=>{
    const x=u+origin[0], y=v+origin[1], z=h+origin[2]
    const a=(x*.658+y*.753)*s,b=((x*.753-y*.658)*.61-z*.792)*s
    return [(exploded?382:371)+a*Math.cos(tilt)-b*Math.sin(tilt),(exploded?446:404)+a*Math.sin(tilt)+b*Math.cos(tilt)]
  }
  const pt=p=>project(p).map(x=>x.toFixed(1)).join(',')
  const color=(c,d)=>wire?['#f9fcff','#eef7ff','#e3f1fc'][d]:palette[c][d]
  function path(points,fill='none',attrs=''){
    out+='<path d="M'+points.map(pt).join('L')+(fill==='none'?'':'Z')+'" fill="'+fill+'" '+attrs+'/>'
  }
  const axis=(a,b)=>path([a,b],'none','stroke="#1c76bc" stroke-width="1.2" stroke-dasharray="12 4 2 4"')
  const ring=(x,y,r,n=48)=>Array.from({length:n},(_,i)=>[x+Math.cos(i*2*Math.PI/n)*r,y+Math.sin(i*2*Math.PI/n)*r])
  const rect=(x,y,w,h,r)=>{
    const a=[]
    for(let k=0;k<4;k++)for(let j=0;j<7;j++){
      const t=(k+j/6)*Math.PI/2
      a.push([x+(k===0||k===3?1:-1)*(w/2-r)+r*Math.cos(t),y+(k<2?1:-1)*(h/2-r)+r*Math.sin(t)])
    }
    return a
  }
  function extrude(bottom,top,c){
    const dir=top.map(project),d=project(bottom[0])
    const dx=d[0]-dir[0][0],dy=d[1]-dir[0][1]
    const v=dir.map(([x,y])=>x*dy-y*dx)
    const lo=v.indexOf(Math.min(...v)),hi=v.indexOf(Math.max(...v))
    const segment=(i,j)=>{const ids=[i];while(i!==j){i=(i+1)%top.length;ids.push(i)}return ids}
    let list=segment(lo,hi)
    const avg=l=>l.reduce((sum,i)=>sum+dir[i][0]*dx+dir[i][1]*dy,0)/l.length
    if(avg(list)<avg(segment(hi,lo)))list=segment(hi,lo)
    let cut=0,max=0
    list.forEach((i,j)=>{const a=dir[i],b=dir[list[0]],e=dir[list.at(-1)],k=Math.abs((a[0]-b[0])*(e[1]-b[1])-(a[1]-b[1])*(e[0]-b[0]));if(k>max){max=k;cut=j}})
    function side(ids,t){path([...ids.map(i=>top[i]),...ids.reverse().map(i=>bottom[i])],color(c,t))}
    side(list.slice(0,cut+1),1);side(list.slice(cut),2)
    path(top,color(c,0))
    if(wire)path([...bottom,bottom[0]],'none','stroke-dasharray="3 4" opacity=".32"')
  }
  const slab=(a,z,h,c)=>extrude(a.map(p=>[...p,z]),a.map(p=>[...p,z+h]),c)
  const disc=(x,y,z,r,h,c)=>slab(ring(x,y,r),z,h,c)
  const plate=(x,y,z,w,d,h,r,c)=>slab(rect(x,y,w,d,r),z,h,c)
  const axle=(z,r,x1,x2,c)=>extrude(...[x1,x2].map(x=>ring(0,z,r).map(p=>[x,...p])),c)
  const guide=(p,x,y,zh,eng)=>{
    const [a,b]=project(p),right=a<x
    out+='<g stroke="#165c98" stroke-width="1.4"><path d="M'+a+','+b+' L'+(x+(right?-32:32))+','+y+' H'+x+'"/><circle cx="'+a+'" cy="'+b+'" r="4" fill="white"/><text x="'+x+'" y="'+(y-9)+'" text-anchor="'+(right?'end':'start')+'" font-size="17" fill="#164d78" stroke="none">'+(en?eng:zh)+'</text></g>'
  }
  // Stepped wrist coupling, deck, palm camera, opposing turntable.
  for(const [z,r,h,c] of [[-51,31,10,2],[-41,35,3,1],[-38,36,6,3]])disc(0,0,z,r,h,c)
  plate(0,0,-32,110,140,12,18,2)
  plate(0,0,-20,110,140,2,18,1)
  plate(0,0,-18,114,144,18,19,0)
  path(rect(0,0,110,140,17).map(p=>[...p,.2]),'none','opacity=".6"')
  disc(0,-36,0,31,1,1);disc(0,-36,1,29.5,.2,2)
  plate(0,-63,1,3,4,1,.6,0)
  plate(0,5,0,78,14,3,2,2)
  for(const x of [-12,12])plate(x,5,3,2,10,.6,.5,0)
  disc(0,5,3,5,2,3);disc(0,5,5,4,.3,2);disc(-1,5,5.3,1,.1,0)
  const modules=[[-28,36,1],[28,36,1],[0,-36,-1]]
  const offset=exploded?58:0
  if(exploded){
    for(const [x,y,d] of modules){
      plate(x,y,1.3,36,34,.1,3,3);plate(x,y,1.5,31,29,.1,2,2)
      for(let i=-2;i<3;i++)disc(x+4*i,y,1.7,1.3,.3,0)
      for(const k of [-1,1]){
        const u=x+19.5*k,v=y+14*k
        disc(u,v,1.3,1.8,.3,2)
        axis([u,v,1.6],[u,v,offset+7])
      }
    }
  }
  function finger([x,y,d]){
    origin=[x,y,offset+(d<0?1:0)]
    if(exploded)plate(0,0,-5,30,28,5,2,3)
    plate(0,0,0,48,40,5,5,1)
    for(const k of [-1,1]){
      const u=19.5*k,v=14*k,z=exploded?26:5
      if(exploded){disc(u,v,5,2,.3,2);axis([u,v,5],[u,v,10]);disc(u,v,10,1.5,16,3)}
      disc(u,v,z,2.8,3,0);slab(ring(u,v,1.5,6),z+3,.2,2)
    }
    plate(0,0,5,26,34,32,3,2)
    plate(0,-17.7,11,22,1.5,18,.65,3)
    // Single flexion joint. The upper link has a fixed bend, no second axle.
    const side=[[-9,48],[-9,82],[-20,115],[-20,118],[-18,119],[-6,123],[-3,122],[9,85],[9,48]]
    const panel=x=>side.map(([a,h])=>[x,d*a,h])
    extrude(panel(-12.5),panel(12.5),0)
    for(let i=2;i<7;i++){
      const v=(j,x)=>[x,d*side[j][0],side[j][1]]
      if(i<6)path([v(i,-12.5),v(i,12.5),v(i+1,12.5),v(i+1,-12.5)],color(0,0))
    }
    if(d>0){
      const point=(x,h,y)=>[x,-h*.31-y*.95,83+h*.95-y*.31]
      const tip=(w,y,h,l)=>[point(-w,h,y),point(w,h,y),point(w,l,y),point(-w,l,y)]
      extrude(tip(11,9,6,35),tip(11,13,6,35),2)
      for(let i=0;i<7;i++)path(tip(8,13.6,10+i*3.4,11.5+i*3.4),color(3,1))
    }else{
      path([[12,-d*9,82],[12,-d*13,85],[12,-d*22,112],[12,-d*20,116]],color(2,2))
      path([[-12.5,-9,84],[12.5,-9,84]],'none','opacity=".7"')
    }
    axle(43,10,-14,14,2);axle(43,8,14,15.6,1);axle(43,6,15.6,16.7,0);axle(43,2.4,16.7,17.4,2)
    if(wire||exploded)axis([-24,0,43],[29,0,43])
    origin=[0,0,0]
  }
  for(const m of modules)finger(m)
  if(wire||exploded){
    axis([0,-36,-21],[0,-36,offset+30])
    const arc=Array.from({length:42},(_,i)=>[38*Math.cos(2.7+i*.058),-36+38*Math.sin(2.7+i*.058),4])
    path(arc,'none','stroke-dasharray="5 4"')
  }
  if(detail)return '<g stroke="#154d7d" stroke-width="2.35" stroke-linejoin="round">'+out+'</g>'
  guide([28,36,offset+97],753,exploded?124:155,'双指','Fingers')
  guide([0,-36,offset+56],49,exploded?186:209,'对置拇指','Thumb')
  guide([0,-65,2],48,exploded?487:455,'转盘','Turntable')
  guide([55,18,-7],745,exploded?503:468,'掌体','Palm')
  if(exploded)guide([47,50,offset+25],746,304,'紧固点','Fastener')
  return '<svg class="drawing" viewBox="0 0 800 625" aria-hidden="true" style="stroke:'+ink+';stroke-width:'+(wire?1.12:1)+';stroke-linejoin:round;fill:none">'+out+'</svg>'
}

// Conceptual end state of a two-handed assembly. The three hands share one drawing.
function assemblyScene(){
  const hand=handDrawing(false,false,document.documentElement.lang,true)
  const studs=Array.from({length:7},(_,i)=>Array.from({length:12},(_,j)=>{
    const y=419+i*26,x=400+(j-5.5)*(44+i*2.7)
    return '<ellipse cx="'+x+'" cy="'+y+'" rx="3.2" ry="1.55" fill="#93b9d6" stroke-width=".7"/>'
  }).join('')).join('')
  const bearing=(x,y,r)=>'<g transform="translate('+x+' '+y+') scale('+r/40+')"><circle r="40" fill="#539bcd"/><circle r="36" fill="#cce7f9"/><circle r="26" fill="#f5fbff"/><circle r="15" fill="#487fb0"/><circle r="9" fill="#173f6e"/>'+Array.from({length:8},(_,i)=>'<circle transform="rotate('+45*i+')" cy="31" r="2" fill="#1a548b"/>').join('')+'</g>'
  const arm=`<g>
    <path d="M333 152L249 129Q222 126 196 135L68 205Q21 236 50 281L94 328L146 293L122 254L257 204L331 216Z" fill="#367af0"/>
    <path d="M316 134L247 120Q221 116 193 131L62 207Q32 231 53 256L94 280L258 195L321 200Z" fill="#eaf6ff"/>
    <path d="M61 217L198 141Q217 132 239 134L291 144" fill="none" stroke="#87b6de" stroke-width="4"/>
    <path d="M122 189L152 158L208 129L225 148L161 183Z" fill="#83b6de"/>
    <path d="M86 258L218 193L229 205L110 271Z" fill="#1e578e"/>
    <path d="M191 136Q217 165 222 214M181 142Q207 171 210 220" stroke="#1d5d96" fill="none"/>
    ${bearing(237,167,49)}
    <path d="M43 234Q49 202 84 210L170 261Q196 277 166 316Q145 340 115 326L57 288Q31 269 43 234Z" fill="#a1c9e9"/>
    <path d="M43 235Q55 197 94 214L169 259L133 306L53 262Z" fill="#f9fdff"/>
    ${bearing(75,255,39)}
    <path d="M123 233L151 250Q119 262 111 309L90 295Q96 252 123 233Z" fill="#2b679f"/>
    <path d="M147 250L180 271L142 334L109 313Q111 276 147 250Z" fill="#e3f2ff"/>
    <ellipse cx="159" cy="302" rx="24" ry="38" transform="rotate(32 159 302)" fill="#2377b7"/>
    <path d="M267 121Q291 146 275 195" fill="none" stroke-width="5" stroke="#4387c1"/>
  </g>`
  return `<svg class="drawing" viewBox="0 0 800 625" aria-hidden="true" style="stroke:#164d7c;stroke-width:1.55;stroke-linejoin:round;fill:none">
   <g stroke="#75a4c7" stroke-width=".85" opacity=".55"><path d="M402 14V602M25 168H776M34 413H773" stroke-dasharray="12 5 2 5"/><circle cx="400" cy="311" r="265" stroke-dasharray="3 9"/></g>
   <path d="M286 140L362 103H438L514 140L471 408H329Z" fill="#2c699b"/>
   <path d="M278 151L334 117H466L522 151L479 275L451 302H349L321 275Z" fill="#edf7ff"/>
   <path d="M344 303H456L472 414H328Z" fill="#b9d8f0"/>
   <path d="M351 163L372 140H428L449 163L437 181H363Z" fill="#95c1e4"/>
   <path d="M338 205H462L440 259H360Z" fill="#c1ddf4"/>
   <path d="M369 218H431M373 228H427M377 238H423" stroke-width="4" stroke="#4884b7"/>
   <path d="M357 121V79H443V121Q398 143 357 121Z" fill="#326a9d"/>
   <rect x="319" y="34" width="162" height="74" rx="28" fill="#b0d5f6"/>
   <rect x="315" y="28" width="170" height="70" rx="25" fill="#f8fcff"/>
   <rect x="325" y="49" width="150" height="43" rx="20" fill="#123759"/>
   ${[353,447].map(x=>'<g transform="translate('+x+' 70)"><circle r="16" stroke="#73a7d4"/><circle r="11" stroke="#8acafb" fill="#1e578d"/><circle r="6" fill="#102f51"/><circle cx="-4" cy="-5" r="3.5" fill="white"/></g>').join('')}
   <path d="M383 71H417" stroke-width="4" stroke="#87cafa"/>
   ${arm}<g transform="translate(800 0) scale(-1 1)">${arm}</g>
   <path d="M113 390H687L790 581V603H10V581Z" fill="#629dc9"/>
   <path d="M113 390H687L790 581H10Z" fill="#e4f1fb"/>${studs}
   <path d="M262 464H538L572 544V562H228V544Z" fill="#31679e"/>
   <path d="M262 464H538L572 544H228Z" fill="#b8dbf6"/>
   <ellipse cx="400" cy="505" rx="104" ry="36" fill="#447fab"/>
   <ellipse cx="400" cy="492" rx="104" ry="36" fill="#d7edfc"/>
   <g data-role="left-hand" transform="translate(160 303) rotate(95) scale(.382) translate(-316 -506)">${hand}</g>
   <g data-role="right-hand" transform="translate(640 303) scale(-1 1) rotate(95) scale(.382) translate(-316 -506)">${hand}</g>
   <g data-role="assembled-hand" transform="translate(400 448) rotate(-19) scale(.465) translate(-371 -404)">${hand}</g>
   <g fill="#609fd1"><path d="M261 488L295 501V531L261 522Z"/><path d="M539 488L505 501V531L539 522Z"/></g>
   <g stroke="#216194" stroke-width="1.6"><path d="M407 474L483 538H706"/><circle cx="407" cy="474" r="4.5" fill="white"/></g>
   <text x="705" y="529" stroke="none" fill="#143f67" font-size="18" font-weight="600" text-anchor="end">${document.documentElement.lang==='en'?'Third hand':'第三只手'}</text>
  </svg>`
}
