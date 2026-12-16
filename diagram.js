/* Original axonometric diagram. All coordinates are illustrative drawing units. */
function workcell(wire) {
  const id=wire?'w':'s'
  const project=([x,y,z])=>[400+x*.88-y*.72,320+x*.35+y*.46-z]
  const pos=p=>project(p).map(x=>x.toFixed(1)).join(',')
  const edge=wire?'#307cbe':'#2f6b9c'
  const fills=[
    ['#f7fcff','#c2def4','#91bee5'], ['#93ceff','#498eda','#2166ad'],
    ['#e1f2ff','#9bbdd8','#698bac'], ['#387ec0','#184f84','#0f3969'],
    ['#ffdf91','#fcad40','#c7842b']
  ]
  let drawing=''
  function face(points,palette=0,f=0,width=1){
    drawing+='<polygon points="'+points.map(pos).join(' ')+'" stroke-width="'+width+'" fill="'+(wire?'#e1e7eb':fills[palette][f])+'" fill-opacity="'+(wire?'.42':1)+'"/>'
  }
  function line(a,b,color=edge,width=1){
    drawing+='<path d="M'+pos(a)+' L'+pos(b)+'" stroke="'+color+'" stroke-width="'+width+'"/>'
  }
  function box(x,y,z,w,d,h,p=0){
    const top=[[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]]
    face([top[3],top[2],[x+w,y+d,z],[x,y+d,z]],p,1)
    face([top[1],top[2],[x+w,y+d,z],[x+w,y,z]],p,2)
    face(top,p)
  }
  function disc(x,y,z,r,h,p,axis='z'){
    const ring=(q)=>Array.from({length:36},(_,i)=>{
      const a=i*Math.PI/18,dx=r*Math.cos(a),dy=r*Math.sin(a)
      return axis==='z'?[x+dx,y+dy,z+q]:[x+dx,y+q,z+dy]
    })
    const a=ring(0),b=ring(h)
    face(a,p,2)
    const start=axis==='z'?-5:13
    const arc=(r)=>Array.from({length:19},(_,i)=>r[(i+36+start)%36])
    face(arc(a).concat(arc(b).reverse()),p,2)
    if(wire) for(let i=0;i<36;i+=3)line(a[i],b[i],edge,.55)
    face(b,p,axis==='z'?0:1)
  }
  function link(x,z,X,Z,y,r,d,p){
    const a=Math.atan2(Z-z,X-x),u=-Math.sin(a)*r,v=Math.cos(a)*r
    const path=[[x+u,y,z+v],[X+u*.78,y,Z+v*.78],[X-u*.78,y,Z-v*.78],[x-u,y,z-v]]
    const front=path.map(([x,y,z])=>[x,y+d,z])
    face(path,p,2)
    for(let i of [0,2])face([path[i],path[i+1],front[i+1],front[i]],p,i===0?0:2)
    face(front,p,0,1.5)
    line([x,y+d,z],[X,y+d,Z],wire?edge:'#91b6d9',1.5)
  }
  function joint(x,z,r,y=-60){
    disc(x,y,z,r,58,1,'y')
    disc(x,y+58,z,r*.77,6,0,'y')
    disc(x,y+64,z,r*.46,3,3,'y')
    disc(x,y+67,z,r*.27,1,0,'y')
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3
      disc(x+Math.cos(a)*r*.62,y+64,z+Math.sin(a)*r*.62,1.55,1,3,'y')
    }
  }
  // Extruded frame, adjustable feet and reference grid.
  drawing+='<g opacity=".5">'
  for(let i=-320;i<=320;i+=40){
    line([-360,i,-92],[360,i,-92],'#8b9eac',.52)
    line([i,-360,-92],[i,360,-92],'#8b9eac',.52)
  }
  drawing+='</g>'
  for(let x of [-230,195])for(let y of [-119,92]){
    disc(x+13,y+13,-96,21,8,3);box(x,y,-88,26,26,85,2)
    line([x+13,y+26,-85],[x+13,y+26,-8])
  }
  box(-247,-135,-15,483,265,23,2)
  box(-247,-135,8,483,265,8)
  for(let i=-225;i<=225;i+=25)line([i,-131,16],[i,127,16],'#8cb9de',.72)
  for(let x=-225;x<225;x+=25)for(let y=-115;y<125;y+=25)disc(x,y,16,1.65,.4,2)
  // Conveyor with end shafts, drive and two cartons.
  box(66,-222,19,124,360,30,3)
  for(let y=-216;y<130;y+=16)box(70,y,49,116,14,5,2)
  for(let x of [60,188])box(x,-222,34,9,365,26,0)
  box(76,-184,54,78,70,46,0);box(106,-184,100,12,70,1,1)
  box(84,43,54,74,68,40,1);box(115,43,94,12,68,1,0)
  box(101,111,63,32,1,14,0)
  // Six-axis arm, tool collar and parallel jaws.
  box(-183,-87,16,121,120,10,3)
  disc(-123,-30,26,59,15,2);disc(-123,-30,41,51,44,0)
  disc(-123,-30,85,53,11,1)
  link(-123,95,-123,130,-57,39,53,0)
  link(-123,126,-194,254,-56,29,52,0)
  joint(-123,126,39)
  link(-194,254,18,296,-54,28,50,0)
  joint(-194,254,34)
  link(18,296,114,253,-50,18,40,0)
  joint(18,296,29)
  joint(114,253,21,-57)
  disc(114,-27,211,19,26,0);disc(114,-27,199,21,12,1)
  box(79,-46,186,70,39,13,3)
  for(let x of [81,139]){
    box(x,-39,152,8,24,34,0);box(x,-39,146,8,24,7,3)
  }
  box(91,-48,125,46,44,39,4)
  // Annotations and path are design marks, never measured trajectories.
  const notes=[[-194,-27,254,-80,20,'J2'],[114,-27,200,92,-62,'TCP'],[190,132,40,128,-32,'Y']]
  for(let [x,y,z,dx,dy,label] of notes){
    const [a,b]=project([x,y,z])
    drawing+='<g transform="translate('+a+' '+b+')" stroke="#0872c5"><circle r="5" fill="white"/><path d="M0 0 l'+dx+' '+dy+' h'+Math.sign(dx)*55+'"/><text x="'+(dx+(dx>0?12:-43))+'" y="'+(dy-8)+'" fill="#145689" stroke="none" font-size="20">'+label+'</text></g>'
  }
  return '<svg aria-hidden="true" viewBox="80 0 640 500" style="stroke:'+edge+';font-family:monospace" class="drawing"><g transform="translate(89 89) scale(.76 .70)">'+drawing+'<path stroke="#0074df" stroke-width="2" stroke-dasharray="6 6" d="M519 199 Q587 59 639 132 L639 163"/><circle cx="639" cy="163" r="5" fill="#0074df"/></g></svg>'
}
