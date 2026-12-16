(()=>{
let mode='assembly'
function drawHand(){
  const panel=document.getElementById('study-image')
  const parts=mode==='parts'
  panel.innerHTML=mode==='scene'?assemblyScene():handDrawing(false,parts)
  const zh=document.documentElement.lang==='zh-CN'
  panel.setAttribute('aria-label',zh?(parts?'装配分解，两个指槽与对置拇指转盘，每个模组两个紧固点':'BH-03i 三指手整手示意'):(parts?'Exploded assembly with two finger sockets, a thumb turntable and two fasteners per module':'Assembled BH-03i three-finger hand'))
  if(mode==='scene')panel.setAttribute('aria-label',zh?'目标示意，双臂机器人在工装上装好第三只三指灵巧手':'Goal illustration of a robot with two hands completing a third on a fixture')
  document.querySelectorAll('[data-hand]').forEach(b=>b.setAttribute('aria-pressed',mode===b.dataset.hand))
}
document.querySelectorAll('[data-hand]').forEach(b=>b.onclick=()=>{mode=b.dataset.hand;drawHand()})

const tabs=[...document.querySelectorAll('[role=tab]')]
const panels=tabs.map(t=>document.getElementById(t.getAttribute('aria-controls')))
function show(){
 const id=location.hash.slice(1)
 const active=Number(['manufactory','case','bootstrap','research','design','nail','process','films'].includes(id))
 tabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',i===active);tab.tabIndex=i===active?0:-1;panels[i].hidden=i!==active})
 if(!active)document.querySelectorAll('video').forEach(v=>v.pause())
 const section=document.getElementById(id)
 if(section&&section!==panels[active])section.scrollIntoView({behavior:'instant'})
 else scrollTo({top:0,behavior:'instant'})
}
tabs.forEach((tab,i)=>{
 tab.onclick=()=>{location.hash=i?'manufactory':'overview';show()}
 tab.onkeydown=e=>{if(['ArrowRight','ArrowLeft','Home','End'].includes(e.key)){e.preventDefault();const next=tabs[e.key==='Home'?0:e.key==='End'?1:1-i];next.click();next.focus()}}
})
document.querySelectorAll('video').forEach(v=>v.onplay=()=>document.querySelectorAll('video').forEach(other=>{if(other!==v)other.pause()}))
new MutationObserver(drawHand).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
drawHand();show();addEventListener('hashchange',show)
})()
