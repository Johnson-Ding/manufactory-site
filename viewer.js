(()=>{
  const el=id=>document.getElementById(id)
  const t=(zh,en)=>document.documentElement.lang==='en'?en:zh
  const safe=value=>String(value).replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]))
  const img=(src,alt)=>'<img draggable="false" alt="'+safe(alt)+'" src="'+safe(src)+'">'
  const pad=n=>String(n).padStart(2,'0')
  const diagrams=[workcell(false),workcell(true)]
  const cases=window.galleryData
  let selected=0, camera=0, ratio=54, layer='photo'
  function compare(target,left,right,a,b,schematic=false){
    target.innerHTML=`<div class="split ${schematic?'schematic':''}" tabindex="0" role="slider"
      aria-label="${safe(a+' / '+b)}" aria-valuemin="0" aria-valuemax="100">
      <div class="back">${right}</div><div class="front">${left}</div>
      <span class="chip">${safe(a)}</span><span class="chip right">${safe(b)}</span>
      <div class="rail"></div><div class="handle"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/></svg></div></div>`
    const slider=target.firstElementChild
    let value=target.id==='bench-screen'?ratio:50
    const apply=n=>{
      value=Math.max(0,Math.min(100,Math.round(n)))
      if(target.id==='bench-screen')ratio=value
      slider.style.setProperty('--cut',value+'%')
      slider.setAttribute('aria-valuenow',value)
      slider.setAttribute('aria-valuetext',a+' '+value+'%, '+b+' '+(100-value)+'%')
      slider.querySelector('.chip').hidden=value<24
      slider.querySelector('.right').hidden=value>76
    }
    const move=e=>{
      const rect=slider.getBoundingClientRect()
      apply((e.clientX-rect.left)/rect.width*100)
    }
    slider.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return
      slider.setPointerCapture(e.pointerId)
      move(e)
    }
    slider.onpointermove=e=>{if(slider.hasPointerCapture(e.pointerId))move(e)}
    slider.onkeydown=e=>{
      const v={ArrowLeft:value-2,ArrowDown:value-2,ArrowRight:value+2,ArrowUp:value+2,Home:0,End:100,PageUp:value+10,PageDown:value-10}[e.key]
      if(typeof v==='number'){e.preventDefault();apply(v)}
    }
    apply(value)
  }
  function bench(){
    const target=el('bench-screen')
    compare(target,...diagrams,t('外观示意','Illustration'),t('结构线框','Wireframe'),true)
    el('caption').textContent=t('搬运工位 · 路径仅为示意','Handling cell · Illustrative path')
    el('hint').textContent=t('↔ 拖动或按方向键','↔ Drag or use arrows')
  }
  function choose(i){
    selected=i;camera=0;layer='photo';angle=0
    el('catalog').querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
    detail()
  }
  function catalog(){
    el('catalog').innerHTML=cases.map((c,i)=>`<button class="slot" data-id="${safe(c.case_id)}" aria-pressed="${i===selected}" aria-controls="focus-case">
      <span class="frame">${c.source?img(c.source.photos[0].path,c.source[t('name_zh','name_en')]||t('实拍','Photo')):`<svg aria-hidden="true" viewBox="0 0 320 180"><path d="M136 90h48M160 66v48M24 50V36h14M282 36h14v14M24 130v14h14M282 144h14v-14" opacity=".7"/><circle cx="160" cy="90" r="12" stroke-dasharray="2 4"/></svg>
      <small>SCN / ${pad(i+1)}</small><span>${c.photos==='missing'?t('待补实拍','Photo needed'):t('待选片','Selection pending')}</span>`}</span>
      <b>${safe(t(...c.name))}</b></button>`).join('')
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
  let angle=0
  const link=(url,text)=>`<a href="${safe(url)}" target="_blank" rel="noopener">${safe(text)}</a>`
  function detail(){
    const panel=el('focus-case'), lang=t('zh','en')
    const c=cases[selected]
    const s=c.source, p=s?.photos[camera]
    const photos=(s?.photos||[]).map(x=>x.path)
    const groups={photo:photos,blender:c.blenderViews||(c.blender?[c.blender]:[]),mujoco:c.physicsViews||(c.video?[c.video]:[])}
    const view=groups[layer],pos=layer==='photo'?camera:angle
    const still=p?.frame!==undefined
    const labels={photo:t('实拍','Photo'),blender:'Blender',mujoco:'MuJoCo'}
    const status={not_run:t('待实跑，未验收','Not run · Not evaluated'),unknown:t('记录待核对','Records unavailable'),withheld:t('未提供可公开的验收记录','No public audit record'),incomplete:t('运行证据不完整','Incomplete run evidence'),mismatch:t('版本不符，未关联','Version mismatch'),pending:t('待验收','Awaiting audit'),pass:t('通过','Passed'),fail:t('失败','Failed')}
    panel.querySelector('video')?.pause()
    panel.replaceChildren()
    const text=`<div class="meta">SCN / ${pad(selected+1)} · ${c.approval==='pending'?t('场景待确认 · ','Scene pending review · '):''}${c.public?t('仿真可公开','Simulation cleared'):t('仿真未获公开许可','Simulation not cleared for release')}</div>
        <h3>${safe(t(...c.name))}</h3><p>${t('计划任务 · ','Proposed task · ')}${safe(t(...c.task))}</p>
        <p class="verdict">${t('独立验收','Independent evaluation')} · ${status[c.stage]}</p>
        ${s?`<p class="scope">${safe(s['scope_'+lang])}</p><p class="scope">${safe(s['assumption_'+lang])}</p>`:''}
        ${c.unlinked?'<p class="scope">'+t('场景资料尚未匹配，未关联仿真。','No matching simulation linked.')+'</p>':''}
        ${p?`<div id="source-info"><details><summary>${t('出处、许可与版本','Credits, license and revision')}<span>＋</span></summary>
          <p class="scope">${safe(s['registration_'+lang])}</p>
          <p class="scope credit">${still?t('俄罗斯邮政实拍视频，第 '+p.frame+' 帧，'+p.pts_s.toFixed(3)+' 秒。整帧转为 JPEG，移除音频和元数据。','Russian Post video, frame '+p.frame+', '+p.pts_s.toFixed(3)+' s. '):''}${link(p.source,p.title)} · ${safe(p.author)} · ${link(p.license_url,p.license)} · ${safe(p.changes)}</p>
          <div class="meta">${t('照片版本','Photo revision')} · ${safe(s.photo_revision)}${c.revision?'<br>'+t('场景版本','Scene revision')+' · '+safe(c.revision):''}${c.run_id?'<br>Run · '+safe(c.run_id):''}</div>
          ${c.probe?`<p class="scope">${t('来源 · 场景审阅包，Blender 机器人双视角及 MuJoCo 初始静置记录。','Source · Scene review bundle, Blender robot views and MuJoCo initial rest check.')}</p>`:''}
          </details></div>`:''}
          ${c.trace?link(c.trace,t('轨迹 CSV','Trace CSV')):''} ${c.audit?link(c.audit,t('独立验收 JSON','Audit JSON')):''}`
    let note=''
    if(layer==='photo')note=(still?t('实拍视频截帧 · 第 122 帧','Video still · Frame 122'):t('现场实拍','Site photo'))+t(' · 仅作布局参考',' · Layout reference only')
    else if(layer==='blender')note=t('机器人场景渲染 · 待确认，机位与实拍未标定','Robot scene render · Pending review. Camera not calibrated to photo.')
    else if(c.probe)note=t('MuJoCo 静置检查 '+c.probe.probe_s+' 秒 · 最大漂移 '+c.probe.peak_mm+' mm，穿透 '+c.probe.depth_mm+' mm · 未执行任务','MuJoCo rest check '+c.probe.probe_s+' s · Peak drift '+c.probe.peak_mm+' mm, penetration '+c.probe.depth_mm+' mm · No task run')
    else note=t('MuJoCo 运行录像','MuJoCo recording')
    const available=!!view[pos]
    const missing=t('暂无可展示的','No available ')+labels[layer]+t('资料',' view')
    const visual=available?img(view[pos],note):`<div class="vacant">${missing}</div>`
    panel.innerHTML=`<div class="demoBlock" id="media"><article class="summary-grid">${text}</article>
    <figure class="sampleScene" id="case-view">
      <div id="photo-screen"><div class="screen">${visual}</div></div>
      <figcaption><div class="switches">${Object.keys(labels).map(k=>`<button data-layer="${k}" aria-controls="photo-screen" aria-pressed="${layer===k}">${labels[k]}</button>`).join('')}</div>
      <div class="camera-bar">${view.length<2?'':view.map((_,i)=>`<button data-camera="${i}" aria-pressed="${pos===i}">${layer==='photo'&&c.case_id==='electronics'?t('设备','Machine'):t('视角','View')} ${pad(i+1)}</button>`).join('')}</div></figcaption>
      <div class="view-note"><p class="fine">${available?note:missing}${c.revision&&layer!=='photo'?' · '+safe(c.revision):''}</p>${available?link(view[pos],t('看全图 ↗','Full view ↗')):''}</div>
    </figure></div>`
    const frame=el('photo-screen')
    if(available&&layer==='mujoco'&&c.video&&!c.physicsViews)frame.innerHTML=`<video controls playsinline preload="metadata" src="${safe(c.video)}"></video>`
    else if(available&&layer==='blender'&&p&&c.blender_camera===p.id&&c.case_id!=='electronics')compare(frame,img(p.path,labels.photo),img(view[pos],labels.blender),labels.photo,labels.blender)
    else if(available&&view.length>1){
      let x
      frame.onpointerdown=e=>{x=e.clientX;frame.setPointerCapture(e.pointerId)}
      frame.onpointerup=e=>{if(Math.abs(e.clientX-x)>40)changeAngle((pos+Math.sign(x-e.clientX)+view.length)%view.length)}
    }
    function changeAngle(n){
      if(layer==='photo')camera=n
      else angle=n
      detail()
    }
    el('case-view').querySelectorAll('button').forEach(b=>b.onclick=()=>{
      const key=b.dataset.layer?'layer':'camera'
      if(b.dataset.layer){layer=b.dataset.layer;angle=0;detail()}
      else changeAngle(Number(b.dataset.camera))
      el('case-view').querySelector('[data-'+key+'="'+b.dataset[key]+'"]').focus({preventScroll:true})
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
