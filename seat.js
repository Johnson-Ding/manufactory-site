(()=>{
  const root=document.getElementById('seat')
  const get=q=>root.querySelector(q)
  const canvas=get('canvas'), ctx=canvas.getContext('2d')
  const time=get('.time'),slice=get('.slice'),play=get('.play')
  const stages=[...root.querySelectorAll('[data-at]')]
  const cams=[...root.querySelectorAll('[data-cam]')]
  const video=document.createElement('video')
  video.muted=true
  video.playsInline=true
  const zh=()=>document.documentElement.lang==='zh-CN'
  let start=false, running=false, picked='hand', switching=false, entered=false, autoResume=false
  function paint(){
    const w=960*Number(slice.value)/100
    get('.viewport').style.setProperty('--cut',slice.value+'%')
    if(video.readyState<2)return
    ctx.drawImage(video,0,0,960,540,0,0,960,540)
    if(w)ctx.drawImage(video,0,540,w,540,0,0,w,540)
  }
  function label(){
    const t=+time.value
    get('output').textContent=(23.4+t).toFixed(2)+' s'
    const active=stages.filter(b=>+b.dataset.at<=t+.0001).at(-1)
    stages.forEach(b=>b.setAttribute('aria-pressed',b===active))
    play.textContent=running?(zh()?'暂停':'Pause'):(zh()?'播放':'Play')
    slice.setAttribute('aria-label',zh()?'线稿与 Blender 对照':'Line art / Blender')
    time.setAttribute('aria-label',zh()?'仿真回放时间':'Replay time')
  }
  function stop(){autoResume=false;running=false;video.pause();label()}
  function tick(){
    if(!running||switching)return
    if(!video.seeking){time.value=video.currentTime;paint();label()}
    if(!video.paused)requestAnimationFrame(tick)
  }
  function resume(){
    running=true;label()
    if(!start){load();return}
    if(switching)return
    video.play().catch(e=>{if(e.name!=='AbortError')stop()})
  }
  function load(){
    start=true;switching=true
    video.src='films/seat-'+picked+'.mp4'
    video.load()
  }
  function seek(t){
    stop();time.value=t;label()
    if(!start)load()
    if(!switching)video.currentTime=+time.value
  }
  video.onloadedmetadata=()=>{switching=false;video.currentTime=+time.value;if(running)resume()}
  video.onseeked=paint
  video.onloadeddata=paint
  video.onplaying=tick
  video.onended=()=>{time.value=time.max;paint();stop()}
  video.onerror=()=>{stop();start=false;play.textContent=zh()?'重试':'Retry'}
  slice.oninput=paint
  time.oninput=()=>seek(time.value)
  play.onclick=()=>{
    if(running)return stop()
    if(+time.value>=7.37)seek(0)
    resume()
  }
  stages.forEach(b=>b.onclick=()=>seek(b.dataset.at))
  cams.forEach(b=>b.onclick=()=>{
    if(b.dataset.cam===picked)return
    picked=b.dataset.cam
    cams.forEach(k=>k.setAttribute('aria-pressed',k===b))
    load()
  })
  new MutationObserver(label).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
  new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting && entry.intersectionRatio>=.3){
      if(!start)load()
      if(!entered&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&+time.value===1.172){
        seek(0);resume()
      }
      else if(autoResume){autoResume=false;resume()}
      entered=true
    }else if(running){stop();autoResume=true}
  },{threshold:.3}).observe(canvas)
  label()
})()
