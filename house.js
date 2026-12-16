const byId=id=>document.getElementById(id)
const rooms=['Master bedroom','Second bedroom','Bathroom','Office','Kitchen','Living room','Laundry','Garage']
const metrics=['Temperature','Humidity','CO₂','PM2.5','Presence']
const units=['°C','%',' ppm',' µg/m³','']
const keys=rooms.map(x=>x.toLowerCase().replaceAll(' ','_'))
const fields=['temperature_c','humidity_pct','co2_ppm','pm2_5_ugm3','presence','window_open','voc_index']
const scenario=byId('scenario'),metric=byId('metric'),map=byId('map')
presets.forEach(({name},i)=>scenario.add(new Option(name,i)))
metrics.forEach((name,i)=>metric.add(new Option(name,i)))
scenario.value=42
const actions={
 37:'Second bedroom window → Close',38:'Bedroom AC → Cool',39:'Living room blinds → 0%',
 42:'Office fan → On',44:'Living room window → Open',49:'Bathroom exhaust → On',
 64:'Kitchen oven → Off',65:'Laundry dryer → Off',69:'Kitchen oven → Off',
 70:'Living room AC → Off',71:'Kitchen oven → Off',74:'Bedroom AC → Off'
}
const explanations={
 37:'Both bedrooms have open windows. The second bedroom is colder at 8°C.',
 38:'The bedroom is occupied at 34°C and cooling is off.',
 39:'The blinds are fully open in an empty room at 36°C. Closing them reduces direct sunlight.',
 42:'The office reached 35°C while someone was working there.',
 44:'The living room has the highest CO₂ reading at 3,900 ppm, ahead of the kitchen at 3,300 ppm.',
 49:'Humidity is elevated in three rooms. The bathroom peaks at 93% with the exhaust off.',
 64:'The oven is on while the house is empty.',
 65:'The dryer is running while the house is empty.',
 69:'Several devices are on in an empty house. This cycle prioritizes the oven.',
 70:'The living room is cooling with the window open while it is 34°C outside.',
 71:'The kitchen is empty with the oven running. Someone is still working in the office.',
 74:'The bedroom heater and cooling system are running at the same time.'
}
let data,selected,focusRoom
function baseline(){
 return rooms.map((name,k)=>[[22,21,23,22,24,23,21,20][k],[44,42,52,40,46,43,49,39][k],[620,540,660,720,810,690,520,490][k],[4,3,5,6,11,7,4,8][k],false,false,90+k*7])
}
function facts(prefix=''){
 return Object.entries(presets[scenario.value].set).filter(([key])=>key.startsWith(prefix)).map(([key,v])=>key.slice(prefix.length).replace('.',' · ').replaceAll('_',' ')+' — '+(typeof v==='boolean'?(v?'yes':'no'):v)).join('<br>')
}
// Derive every frame from the playhead so seeking and replay are reversible.
const endTime=30
const effects={
 37:[0,14],38:[0,24],39:[0,31],42:[0,26],44:[2,1050],49:[1,56]
}
let elapsed=0,playing=false,lastTick,animation,base,target,phase,device
const play=byId('play'),seek=byId('seek'),speed=byId('speed')
function sample(j,k,t){
 const goal=target[j][k],start=base[j][k],id=+scenario.value
 if(typeof goal==='boolean'){
  if(k===5&&j===focusRoom&&t>=15&&(id===37||id===44))return id===44
  return goal
 }
 let v=start+(goal-start)*Math.min(t/10,1)
 if(j===focusRoom&&effects[id]?.[0]===k&&t>=15){
  const progress=Math.min(1,(t-15)/14)
  v=goal+(effects[id][1]-goal)*progress*progress*(3-2*progress)
 }else if(t>10&&t<29){
  // Small illustrative fluctuations around the preset reading.
  v+=Math.sin((t-10)*.85+j)*Math.sin(Math.PI*(t-10)/19)*[.25,.6,12,.35,0,0,3][k]
 }
 if(t===10||t===0)return v
 return k===0||k===3?+v.toFixed(1):Math.round(v)
}
function trend(i){
 const k=+metric.value
 const points=Array.from({length:121},(_,n)=>+sample(i,k,n/4))
 const lo=Math.min(...points),hi=Math.max(...points)
 const y=v=>hi===lo?36:62-52*(v-lo)/(hi-lo)
 const x=elapsed*10
 const line=points.slice(0,Math.floor(elapsed*4)+1).map((v,n)=>n*2.5+','+y(v)).join(' ')+' '+x+','+y(+data[i][k])
 return '<div class="trend"><b>'+metrics[k]+' · '+value(data[i],k)+'</b><svg viewBox="-4 0 308 74" aria-hidden="true"><path d="M0 10H300M0 36H300M0 62H300" stroke="#d5e3e3"/><path d="M120 3V70M150 3V70" stroke="#829aa6" stroke-dasharray="3 3"/><polygon points="0,72 '+line+' '+x+',72" fill="#bfeadc"/><polyline fill="none" stroke="#126858" stroke-width="3" points="'+line+'"/><circle cx="'+x+'" cy="'+y(+data[i][k])+'" r="4" fill="#14334a"/></svg><small>0s <span>12s · 15s</span> 30s</small></div>'
}
function loadPreset(animate=false){
 stop()
 const i=+scenario.value,{set,group}=presets[i]
 const firstRoom=Object.keys(set).map(k=>keys.indexOf(k.split('.')[0])).find(n=>n>=0)
 focusRoom=({37:1,38:0,39:5,42:3,44:5,49:2,64:4,65:6,69:4,70:5,71:4,74:0})[i]??firstRoom??0
 selected=focusRoom
 metric.value=group==='fire'?3:i===49?1:set[keys[selected]+'.co2_ppm']?2:group==='security'?4:0
 base=baseline()
 base[3][0]=24
 target=base.map((r,j)=>r.map((v,k)=>set[keys[j]+'.'+fields[k]]??v))
 byId('weather').textContent=[set['home.time'],set['outside.weather_condition'],set['outside.temperature_c']!=null?'Outside '+set['outside.temperature_c']+'°C':''].filter(Boolean).join(' · ')
 byId('inputs').innerHTML=facts()
 frame(0)
 if(animate)start()
}
function frame(t){
 elapsed=Math.min(endTime,Math.max(0,t))
 const i=+scenario.value,action=actions[i],{group,name}=presets[i]
 phase=elapsed<10?0:elapsed<12?1:elapsed<15?2:elapsed<30?3:4
 device=action&&phase>=3?action.replace(' → ',' · '):''
 data=target.map((r,j)=>r.map((_,k)=>sample(j,k,elapsed)))
 const peak=k=>Math.max(...data.map(row=>row[k]))
 byId('stats').innerHTML=[['Occupied rooms',data.filter(r=>r[4]).length+' / 8'],['Peak CO₂',peak(2)+' ppm'],['Peak PM2.5',peak(3)+' µg/m³'],['Open windows',data.filter(r=>r[5]).length]].map(([key,val])=>'<div>'+key+'<strong>'+val+'</strong></div>').join('')
 seek.value=elapsed
 byId('clock').textContent=elapsed.toFixed(1)+' / 30s'
 const decision=action|| (group==='normal'?'No change':'Review event · No device request')
 const stage=['Sampling rooms','Evaluating conditions',action?'Request sent':'Assessment ready',action?'Device updated':'Monitoring','Complete'][phase]
 byId('status').textContent=stage+(phase>=2&&action?' · '+action:' · '+rooms[focusRoom]+' '+value(data[focusRoom],+metric.value))
 const summary=phase===0?'Building a snapshot of the house.':phase===1?'Comparing sensor readings and occupancy.':
  explanations[i]|| (group==='normal'?'Conditions are consistent with this household routine.':'This event is flagged for review. The simulation continues monitoring without intervening.')
 const note=phase>=3&&i===42?' The fan circulates air. Separate cooling brings the temperature down.':''
 const content='<div><small>HOME AI / '+stage.toUpperCase()+'</small><p>'+name+'</p>'+summary+note+'</div><div><small>'+(device?'SIMULATED DEVICE':'REQUEST')+'</small><p><strong>'+(device||(phase>=2?decision:'Pending…'))+'</strong></p></div>'
 if(byId('agent').innerHTML!==content)byId('agent').innerHTML=content
 renderMap()
}
function stop(){
 playing=false
 cancelAnimationFrame(animation)
 play.textContent=elapsed===endTime?'↻ Play':'▶ Play'
}
function tick(now){
 if(!playing)return
 if(now-lastTick>=65){
  frame(elapsed+(now-lastTick)*Number(speed.value)/1000)
  lastTick=now
 }
 if(elapsed>=endTime)stop()
 else animation=requestAnimationFrame(tick)
}
function start(){
 if(playing)return
 if(elapsed>=endTime)frame(0)
 playing=true
 play.textContent='Ⅱ Pause'
 lastTick=performance.now()
 animation=requestAnimationFrame(tick)
}
play.onclick=()=>playing?stop():start()
seek.oninput=()=>{frame(+seek.value);stop()}
byId('replay').onclick=()=>{stop();frame(0);start()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
// Pixel furniture in a 32 × 20 tile.
function furniture(i){
 const colors=['#493747','#fff7db','#ae6642','#679bb5','#eb7651','#508658','#ffd064']
 const tiles=[
 [[4,5,24,13,0],[5,6,22,10,3],[4,3,24,6,0],[5,4,22,4,1],[7,5,7,3,6],[18,5,7,3,6],[5,10,22,2,1]],
 [[6,4,20,14,0],[7,5,18,11,4],[7,5,18,5,1],[10,6,12,3,6],[7,11,18,1,1]],
 [[3,7,26,8,0],[5,15,3,2,0],[24,15,3,2,0],[4,8,24,5,1],[6,8,20,3,3],[22,3,2,5,0],[19,3,4,2,0]],
 [[4,11,24,3,0],[5,14,2,4,2],[25,14,2,4,2],[10,2,14,8,0],[11,3,12,5,3],[16,9,2,2,0],[5,7,3,4,5]],
 [[3,5,26,13,0],[4,6,24,10,2],[4,6,24,2,1],[11,7,10,10,0],[12,10,8,5,3],[13,3,6,4,4],[6,3,3,3,5]],
 [[4,5,24,11,0],[5,6,22,8,5],[2,9,28,8,0],[3,10,26,5,5],[7,10,18,3,1],[8,7,5,4,6],[20,7,4,4,4]],
 [[9,2,14,16,0],[10,3,12,14,1],[11,7,10,9,0],[13,8,6,7,3],[11,4,3,2,4],[18,4,3,2,0]],
 [[7,4,18,10,0],[9,5,14,5,3],[3,9,26,7,0],[4,10,24,4,4],[5,15,4,3,0],[23,15,4,3,0],[5,11,4,2,6],[23,11,4,2,6]]
 ]
 return '<svg aria-hidden="true" viewBox="0 0 32 20" shape-rendering="crispEdges">'+tiles[i].map(([x,y,w,h,c])=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+colors[c]+'"/>').join('')+'</svg>'
}
function value(row,k){return k===4?(row[k]?'Occupied':'Empty'):row[k]+units[k]}
function roomColor(i){
 const k=+metric.value
 const bounds=[[18,22,26],[35,45,60],[550,750,1000],[4,7,10],[1,1,2]][k]
 return ['#a6d7ff','#c4e6cc','#ffe5a9','#ff9874'][bounds.filter(b=>data[i][k]>=b).length]
}
const houseView=orbit(byId('model'),.42,drawHouse)
byId('left').onclick=()=>houseView.turn(-1)
byId('right').onclick=()=>houseView.turn(1)
map.hidden=true
byId('mode').onclick=()=>{
 map.hidden=!map.hidden
 byId('stage').hidden=!map.hidden
 byId('mode').textContent=map.hidden?'2D view':'3D view'
 renderMap()
}
byId('labels').innerHTML=rooms.map((name,i)=>'<button onclick="inspectRoom('+i+')"></button>').join('')
function renderMap(){
 const k=+metric.value
 rooms.forEach((name,i)=>{
 const row=data[i]
 byId('labels').children[i].innerHTML=(innerWidth<580?['Main','Bed 2','Bath','Office','Kitchen','Living','Wash','Garage'][i]:name)+'<span>'+value(row,k)+'</span>'
 })
 if(!map.hidden){
  if(!map.children.length)map.innerHTML=rooms.map((name,i)=>'<button onclick="inspectRoom('+i+')">'+name+furniture(i)+'<strong></strong></button>').join('')
  Array.from(map.children).forEach((button,i)=>{button.style.background=roomColor(i);button.querySelector('strong').textContent=value(data[i],k)})
 }
 document.querySelector('.legend').innerHTML=k===4?'Blue · Empty &nbsp; / &nbsp; Yellow · Occupied':(k?'Lower':'Cooler')+'<span></span>'+(k?'Higher':'Warmer')
 inspectRoom(selected)
}
function inspectRoom(i){
 selected=i
 Array.from(byId('labels').children).forEach((button,j)=>button.setAttribute('aria-pressed',i===j))
 houseView.paint()
 Array.from(map.children).forEach((button,j)=>button.setAttribute('aria-pressed',i===j))
 const row=data[i]
 const readings=metrics.slice(0,4).map((name,k)=>[name,value(row,k)])
 readings.push(['Window',i>5?'No sensor':row[5]?'Open':'Closed'],['VOC index',row[6]],['PM1.0',(row[3]*.65).toFixed(1)+' µg/m³'],['PM10',(row[3]*1.4).toFixed(1)+' µg/m³'])
 byId('readout').innerHTML='<small>OBSERVED / '+value(row,4).toUpperCase()+'</small><h3>'+rooms[i]+'</h3><dl>'+readings.map(([key,v])=>'<div><dt>'+key+'</dt><dd>'+v+'</dd></div>').join('')+'</dl><p>'+(i===focusRoom&&device?'Simulated · '+device:phase<2?'Sampling room conditions…':'Monitoring room conditions')+'</p>'+trend(i)
}
function visit(i){
 scenario.value=[38,37,49,42,0,44,7,36][i]
 loadPreset(true)
 inspectRoom(i)
 byId('player').scrollIntoView({block:'start'})
}
scenario.onchange=()=>loadPreset(true)
metric.onchange=renderMap
byId('roll').onclick=()=>{
 scenario.selectedIndex=(scenario.selectedIndex+1+Math.floor(Math.random()*(presets.length-1)))%presets.length
 loadPreset(true)
}
loadPreset()
const entrance=new IntersectionObserver(entries=>{
 if(entries.some(e=>e.isIntersecting)){
  entrance.disconnect()
  if(!playing&&elapsed===0&&!matchMedia('(prefers-reduced-motion: reduce)').matches)start()
 }
})
entrance.observe(byId('player'))
byId('steps').innerHTML=[
 ['01　Sense the room','Each of the three custom circuit boards carries an ESP32-C6. The SHT41 measures temperature and humidity. An LD2410C radar detects presence without recording audio or video. Together they tell the system that the bedroom is warm and occupied.','Hardware and schematics','tree/main/hardware'],
 ['02　Send the readings','The microcontroller runs bare-metal Rust with Embassy. It reads the SHT41 over I²C and checks a digital pin for presence. It publishes readings over Wi-Fi using MQTT. Mosquitto routes those messages to Home Assistant.','Rust firmware','tree/main/software/firmware'],
 ['03　Decide what to do','Every five minutes the Python agent checks the home through Home Assistant’s Model Context Protocol server. It sends the readings to a language model via Purdue GenAI Studio or OpenRouter. At 82°F in an occupied bedroom, the model might suggest running the fan. The agent checks the request against a list of permitted actions.','Agent pipeline','blob/main/ai/agent/pipeline.py'],
 ['04　Show the result','Home Assistant handles device control. The agent publishes a home summary and short messages for the room displays. A five-inch DWIN screen can tell the occupant why the fan came on. The dashboard combines readings and messages with a Zircon floor plan.','Dashboard code','blob/main/ai/deployment/dashboard/intellithings-live.js'],
 ['05　Recreate it at the booth','A physical buzzer connected to an ESP32-C3 generates a different household scenario for each press. This lets visitors try the system without changing the air in the booth. Home Assistant records requests separately so the simulated readings stay intact. This page adapts all 75 scenarios from that library.','Scenario library','blob/main/demo/demo-master/demo/demo_home.json']
].map(([title,copy,label,path],i)=>'<details '+(i===0?'open':'')+'><summary>'+title+'</summary><p>'+copy+'</p><a href="'+repo+'/'+path+'">'+label+' ↗</a></details>').join('')

const nodeView=orbit(byId('node'),.43,drawNode)
byId('explode').onclick=e=>{
 const button=e.currentTarget
 const open=button.getAttribute('aria-pressed')!=='true'
 button.setAttribute('aria-pressed',open)
 button.textContent=open?'Assemble node':'Separate layers'
 nodeView.paint()
}
byId('spin').onclick=()=>nodeView.turn(1)
