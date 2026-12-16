(()=>{
  const el=id=>document.getElementById(id)
  const t=(zh,en)=>document.documentElement.lang==='en'?en:zh
  const safe=value=>String(value).replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]))
  const img=(src,alt)=>'<img draggable="false" alt="'+safe(alt)+'" src="'+safe(src)+'">'
  const pad=n=>String(n).padStart(2,'0')

  const cases=window.galleryData
  let selected=0
  function bench(){
    const target=el('bench-screen')
    target.innerHTML=assemblyScene()
    target.setAttribute('role','img')
    target.setAttribute('aria-label',t('双臂机器人在工装上装配第三只手的目标示意','Illustration of a robot assembling a third hand on a fixture'))
    el('caption').textContent=t('双臂机器人装配第三只手 · 目标示意','A robot assembles a third hand · Design goal')
    el('hint').innerHTML='<a href="#manufactory">Manufactory →</a>'
  }
  function choose(i){
    selected=i
    el('catalog').querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
    detail()
  }
  function plan(i){
    const shape=[
      'M28 85H202L252 35H294V70H269L220 120H28ZM220 120L249 144H295V113H259L240 99M55 85V120M76 85V120M97 85V120M150 85V120M172 85V120',
      'M68 53H135L154 72H252V144H68ZM69 144L48 80H223L252 144ZM90 97H151V111H90Z',
      'M45 60Q100 43 160 70Q220 43 275 60V139Q212 120 160 150Q101 120 45 139ZM160 70V150M67 81L130 90M67 98L130 107M190 91L253 81M190 108L253 98',
      'M36 128H284V145H36ZM63 128V77H109V128M211 128V77H257V128M109 128V65H211V128ZM140 25H180V48H165V57H155V48H140Z',
      'M54 44H266V144H54ZM121 70H184V117H121ZM74 61H99V85H74ZM213 82H243V124H213ZM100 75H121M184 94H213M146 117V133H245M173 70V57H245',
      'M24 139H295M57 81H208V117H57ZM80 81V41H153V81M166 81V56H189V81M81 117A11 11 0 1 0 103 117M158 117A11 11 0 1 0 180 117M246 139L264 75L282 139ZM255 111H273',
      'M41 67Q96 177 155 67ZM49 67Q96 47 146 67M170 132H282V144H170ZM178 132L166 55M199 132L187 55M220 132L208 55M241 132L229 55M262 132L250 55'
    ][i]
    return '<svg viewBox="0 0 320 180" aria-hidden="true"><rect width="320" height="180" fill="#eef7ff"/><g stroke="#cce3f6" stroke-width=".8">'+Array.from({length:16},(_,j)=>'<path d="M'+j*20+' 0v180 M0 '+j*20+'h320"/>').join('')+'</g><path d="'+shape+'" fill="#b6ddff" fill-rule="evenodd" stroke="#13588e" stroke-linejoin="round" stroke-width="2.6"/><path d="M20 24h32M20 24V48M300 156h-32M300 156v-24" stroke="#4189c7" fill="none"/></svg>'
  }
  const checks=[
    ['对照包裹编号和出口，记录卡滞。','Compare parcel IDs to exit bins and record jams.'],
    ['检查文件夹是否闭合、边缘是否对齐。','Check closure and edge alignment.'],
    ['核对书本边界是否完全落入收纳区。','Check whether the entire book fits inside the storage zone.'],
    ['测量夹紧前后的方坯位移。','Measure displacement as the jaws close.'],
    ['确认两侧夹具只接触板边。','Verify that both clamps touch only the board edges.'],
    ['检查最小避障距离和货箱滑移。','Measure obstacle clearance and cargo slip.'],
    ['检查餐碟是否入槽并在松手后保持稳定。','Check rack alignment and stability after release.']]
  function catalog(){
    el('catalog').innerHTML=cases.map((c,i)=>`<button class="slot" data-id="${safe(c.case_id)}" aria-pressed="${i===selected}" aria-controls="focus-case"><span class="frame">${plan(i)}</span><b>${safe(t(...c.name))}</b></button>`).join('')
    el('catalog').querySelectorAll('button').forEach((button,i)=>{
      button.onclick=()=>choose(i)
      button.onkeydown=e=>{
        if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return
        e.preventDefault()
        const j=e.key==='Home'?0:e.key==='End'?cases.length-1:(i+(e.key==='ArrowRight'?1:-1)+cases.length)%cases.length
        choose(j)
        el('catalog').children[j].focus()
      }
    })
  }
  function detail(){
    const panel=el('focus-case')
    const c=cases[selected]
    panel.innerHTML=`<div class="scenePlan"><article><div class="eyebrow">SCN / ${pad(selected+1)} · ${t('任务示意','Task schematic')}</div><h3>${safe(t(...c.name))}</h3><p>${safe(t(...c.task))}</p><p>${t('验收方法','Verification')} · ${t(...checks[selected])}</p></article><figure>${plan(selected)}</figure></div>`
  }
  window.refreshPreview=()=>{bench();catalog();detail()}
  function followCase(){
    const id=new URLSearchParams(location.search).get('case')||location.hash.slice(1)
    if(!id||document.getElementById(id))return
    const i=cases.findIndex(c=>c.case_id===id)
    choose(i<0?0:i)
    el('gallery').scrollIntoView({behavior:'instant'})
  }
  window.refreshPreview()
  followCase()
  addEventListener('hashchange',followCase)
})()
