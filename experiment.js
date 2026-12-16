(()=>{
 const root=document.getElementById('contactLab')
 const slider=root.querySelector('input')
 const choices=[...root.querySelectorAll('button')]
 let key='carry'
 function draw(){
 const t=+slider.value
 const data=window.contactData[key]
 const [x,z,h,k,y]=data.samples[Math.round(t/10)]
 const zh=document.documentElement.lang==='zh-CN'
 root.querySelector('output').textContent=t+' ms'
 const stage=data.events.filter(e=>e[0]<=t).at(-1)
 root.querySelector('.stage').textContent=stage?stage[zh?1:2]:(zh?'接近':'Approach')
 root.querySelector('#part').setAttribute('transform','translate('+(100+5*x)+' '+(365-5*z)+')')
 root.querySelector('#jaw').setAttribute('transform','translate('+(100+5*h)+' '+(365-5*k)+')')
 root.querySelector('#apart').textContent=(zh?'指令间距 ':'Target gap ')+(2*y-10).toFixed(1)+' mm'
 root.querySelector('#trail').setAttribute('points',data.samples.slice(0,1+t/10).map(([u,v])=>[100+5*u,365-5*v].join(',')).join(' '))
 }
 choices.forEach((b,i)=>b.onclick=()=>{key=i?'early':'carry';choices.forEach(x=>x.setAttribute('aria-pressed',x===b));draw()})
 slider.oninput=draw
 new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
 draw()
})()
