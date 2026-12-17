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
    if(!target.querySelector('input')){
      target.innerHTML='<div class="compareHero"><img class="renderView" alt="" draggable="false" src="assembly-render.png"><img class="lineView" alt="" draggable="false" src="assembly-lines.png"><span aria-hidden="true"></span><input type="range" min="0" max="100" value="52"></div>'
      const slider=target.querySelector('input')
      slider.oninput=()=>slider.parentElement.style.setProperty('--cut',slider.value+'%')
      slider.oninput()
    }
    target.querySelector('input').setAttribute('aria-label',t('向左拖看 Blender，向右拖看蓝色线稿','Drag left for Blender, right for the blueprint'))
    target.setAttribute('role','group')
    target.setAttribute('aria-label',t('双臂机器人在工装上装配第三只手的目标示意','Illustration of a robot assembling a third hand on a fixture'))
    el('caption').textContent=t('拖动对照线稿与 Blender · 装配示意','Drag to compare · Assembly concept')
    el('hint').innerHTML='<a href="#manufactory">Manufactory →</a>'
  }
  function choose(i){
    selected=i
    shot=0
    el('catalog').querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
    detail()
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
    el('catalog').innerHTML=cases.map((c,i)=>`<button class="slot" data-id="${safe(c.case_id)}" aria-pressed="${i===selected}" aria-controls="focus-case"><span class="frame">${img(c.source.photos[0].path,t(...c.name))}</span><b>${safe(t(...c.name))}</b></button>`).join('')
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
  let kind=0,shot=0
  function detail(){
    const panel=el('focus-case'),c=cases[selected],src=c.source
    const sets=[src.photos.map(x=>x.path),c.blenderViews,c.physicsViews]
    const names=[t('实拍','Photos'),'Blender',t('MuJoCo 初态','MuJoCo initial state')]
    if(shot>=sets[kind].length)shot=0
    const photo=src.photos[shot]
    panel.innerHTML=`<div class="mediaGrid"><article><div class="eyebrow">SCN / ${pad(selected+1)}</div>
      <h3>${safe(t(...c.name))}</h3><p>${safe(t(...c.task))}</p><p>${t('验收方法','Verification')} · ${t(...checks[selected])}</p>
      <small>${safe(t(src.scope_zh,src.scope_en))}</small>
      </article><figure><div class="switchMedia">${names.map((n,i)=>`<button aria-pressed="${kind===i}">${n}</button>`).join('')}</div>
      ${img(sets[kind][shot],t(...c.name)+' · '+names[kind])}
      <div class="switchShot">${sets[kind].map((v,i)=>`<button aria-pressed="${shot===i}">${pad(i+1)}</button>`).join('')}</div>
      <small>${kind===0?`<a href="${safe(photo.source)}" target="_blank" rel="noopener">${safe(photo.author)}</a> · <a href="${safe(photo.license_url)}">${safe(photo.license)}</a>`:kind===1?t('展示渲染 · 机位与补景为估计','Presentation render · estimated camera and set dressing'):t('仿真初态 · 不代表任务完成','Initial simulation state · no task result')}</small></figure></div>`
    for(const group of ['switchMedia','switchShot'])panel.querySelectorAll('.'+group+' button').forEach((b,i)=>b.onclick=()=>{
      if(group==='switchMedia'){kind=i;shot=0}else shot=i
      detail();panel.querySelectorAll('.'+group+' button')[i].focus({preventScroll:true})
    })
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
