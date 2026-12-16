(()=>{
const panel=document.querySelector('#gear')
const pair=(z,e)=>'<span lang="zh-CN">'+z+'</span><span lang="en">'+e+'</span>'
const models='https://github.com/google-deepmind/mujoco_menagerie/tree/main/'
const groups=[
['机器人','Robots','arm',[
 ['Franka Research 3','CAD / URDF','https://franka.de/models-and-simulation'],
 ['Universal Robots UR5e','STEP','https://www.universal-robots.com/download/mechanical-e-series/ur5eur7e/robot-step-file-ur5eur7e-e-series/'],
 ['Unitree G1','MJCF',models+'unitree_g1'],
 ['OpenMANIPULATOR-X','CAD','https://github.com/ROBOTIS-GIT/emanual/blob/master/docs/en/platform/openmanipulator_x/assembly.md']]],
['灵巧手','Dexterous hands','hand',[
 ['BH-03i',pair('装配设计','Assembly'),'#design'],
 ['LEAP Hand v2','CAD','https://v2.leaphand.com/'],
 ['Allegro Hand','MJCF',models+'wonik_allegro'],
 ['Shadow Hand','MJCF',models+'shadow_hand']]],
['3D 打印机','3D printers','bambu_x1c',[
 ['Bambu Lab X1 Carbon',pair('快速指南','Guide'),'https://cdn1.bambulab.com/documentation/quick-start-e254168f69145/X1C/English%20version-Quick%20Start%20Guide%20for%20X1-Carbon.pdf'],
 ['Bambu Lab A1 mini',pair('快速指南','Guide'),'https://cdn1.bambulab.com/documentation/quick-start-f507128172bdf/Quick%20start%20guide%20-%20A1%20mini-EN.pdf'],
 ['Voron 2.4','CAD','https://github.com/VoronDesign/Voron-2/releases']]],
['电压表与万用表','Voltage meters','Multimeter',[
 ['Adafruit 575',pair('面板电压表','Panel meter'),'https://www.adafruit.com/product/575'],
 ['Fluke 87V',pair('手持式','Handheld'),'https://www.fluke.com/en-us/product/electrical-testing/digital-multimeters/fluke-87v'],
 ['Keysight 34461A','STEP','https://www.keysight.com/zz/en/support/34461A/digital-multimeter-6-5-digit-truevolt-dmm.html'],
 ['Keysight 3458A','PDF','https://www.keysight.com/content/dam/keysight/en/doc/ungate/product-fact-sheets/3458A-Digital-Multimeter-8.5-Digit.pdf']]],
['示波器','Oscilloscopes','oscilloscope_4ch',[
 ['Tektronix 2 Series MSO',pair('机架 CAD','Rack CAD'),'https://www.tek.com/en/support/cad'],
 ['RIGOL DHO804',pair('台式','Bench'),'https://www.rigolna.com/products/digital-oscilloscopes/dho800/'],
 ['PicoScope 2204A','USB','https://www.picotech.com/oscilloscope/2000/picoscope-2204a']]],
['工位工具','Workshop tools','desktop_cnc',[
 ['Desktop CNC','CAD','desktop_cnc.svg'],['Soldering station','CAD','soldering_station.svg'],['Torque driver','CAD','electric_torque_driver.svg']]]]
const arm=`<svg viewBox="0 0 360 255" fill="#e4f4ff" stroke="#14578c" stroke-width="1.5" stroke-linejoin="round">
<defs><g id="joint"><ellipse rx="23" ry="26"/><ellipse cx="5" rx="21" ry="26" fill="#9bcdf6"/><ellipse cx="5" rx="16" ry="20" fill="#f4fbff"/><ellipse cx="5" rx="9" ry="12" fill="#65aeec"/>${Array.from({length:8},(_,j)=>'<circle cx="'+(5+13*Math.cos(j*Math.PI/4))+'" cy="'+(17*Math.sin(j*Math.PI/4))+'" r="1"/>').join('')}</g></defs>
<path d="M49 217v-10h114v10Q111 249 49 217Z" fill="#80b9ee"/><ellipse cx="106" cy="206" rx="57" ry="17"/>
<path d="M66 203L76 158H136L146 203Q105 222 66 203Z"/><ellipse cx="106" cy="159" rx="30" ry="10" fill="#83b8e8"/>
<path d="M75 191q27 12 63 1m-61-9q26 13 58 1M78 158v-26q29-45 57 0v26Q105 172 78 158Z"/>
<path d="M82 128L147 36l37 24-63 93Z"/><path d="M100 125l52-76 15 11-51 76Z" fill="#b0dbff"/>
<use href="#joint" x="103" y="138"/><path d="M172 27L264 89l-17 27-96-44Z"/><path d="M174 48l73 47-8 9-70-35Z" fill="#b0dbff"/><use href="#joint" x="160" y="52"/>
<path d="M240 99h30v52q-15 7-30 0Z"/><use href="#joint" transform="translate(251 101) scale(.83)"/>
<ellipse cx="255" cy="148" rx="16" ry="6"/><path d="M234 153h42v18h-42Z M235 171v18l10 9v-9l-4-5v-13Z M274 171v18l-10 9v-9l4-5v-13Z" fill="#83c3f3"/>
<path d="M74 127Q109 -11 175 22L267 83" stroke-width="5" fill="none"/><path d="M74 127Q109 -11 175 22L267 83" stroke="#c6e7fd" stroke-width="2" fill="none"/></svg>`
const art=(key)=>key==='arm'?arm:key==='hand'?handDrawing(false,false):'<img loading="lazy" src="'+key+'.svg" alt="">'
const list=new Set()
panel.innerHTML='<div class="gearGrid">'+groups.map(([z,e,k,rows],i)=>`<article><div class="plate" aria-hidden="true"><small>0${i+1} / ${i<2?'ISO':'STEP'}</small>${art(k)}</div><h3>${pair(z,e)}</h3>${rows.map(([name,type,url],j)=>`<div class="gearRow"><label><input type="checkbox" value="${name}"><span>${i===5?pair(['桌面数控机床','焊台','扭力电批'][j],name):name}</span></label><a href="${url}" target="${url.startsWith('#')?'_self':'_blank'}" rel="noopener noreferrer">${i===5?pair('线稿','Drawing'):type} ↗</a></div>`).join('')}</article>`).join('')+'</div><div class="selection"><output aria-live="polite"></output><button type="button" disabled>'+pair('导出选配清单','Export list')+' ↓</button></div><p class="gearNote">'+pair('勾选后可导出设备清单。蓝图为类别示意，外部型号需另行核对安装接口和使用许可，未逐款完成仿真验证。','Export your selections as a list. Drawings illustrate categories. Verify mounting interfaces and permissions before use. Individual models have not been validated in simulation.')+'</p>'
const exportBtn=panel.querySelector('button')
function update(){
 panel.querySelector('output').innerHTML=pair('已选 '+list.size+' 项',list.size+' selected')
 exportBtn.disabled=!list.size
}
panel.onchange=e=>{const c=e.target;if(c.type!=='checkbox')return;c.checked?list.add(c.value):list.delete(c.value);update()}
exportBtn.onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({project:'Real2Sim-Manufactory',equipment:[...list],validated:false},null,2)],{type:'application/json'}))
 a.download='manufactory-equipment.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
update()
})()
