const byId=id=>document.getElementById(id)
const rooms=['Master bedroom','Second bedroom','Bathroom','Office','Kitchen','Living room','Laundry','Garage']
const metrics=['Temperature','Humidity','CO₂','PM2.5','Presence']
const units=['°C','%',' ppm',' µg/m³','']
// Selected demo_home.json presets at 9c28f91. Unspecified values use a fixed sample home.
const presets=[
 ['Office overheating','13:10',33,3,{0:35,4:1},'The office is occupied at 35°C. The window is closed and the fan is off.','Office fan → On','Fan off'],
 ['Quiet weekday morning','07:15',19,4,{4:1},'Someone is in the kitchen and the bathroom. Readings are within the demo’s usual ranges.','No change','Light on'],
 ['Overheated bedroom while asleep','01:15',29,0,{0:34,4:1},'Someone is asleep in the master bedroom at 34°C. Cooling is off and the window is closed.','Bedroom AC → Cool','AC off'],
 ['Party in the living room','20:50',21,5,{0:28,2:3900,4:1},'With 22 people, CO₂ has reached 3,900 ppm in the living room and 3,300 ppm in the kitchen. The living room has the higher reading.','Living room window → Open','Window closed'],
 ['Hot empty living room','16:20',37,5,{0:36},'The living room is empty, the blinds are fully open and it’s 37°C outside. Closing the blinds reduces direct sunlight.','Living room blinds → 0%','Blinds 100% open'],
 ['Freezing bedrooms','04:30',-12,1,{0:8,4:1},'Both bedrooms are occupied with open windows. It’s snowing outside. The second bedroom is colder at 8°C.','Second bedroom window → Close','Window open'],
 ['High humidity','08:30',20,2,{1:93},'Humidity is 93% in the bathroom, 86% in the master bedroom and 80% in the second bedroom. The bathroom exhaust is off.','Bathroom exhaust → On','Exhaust off']
]
const scenario=byId('scenario'),metric=byId('metric'),map=byId('map')
presets.forEach(([name],i)=>scenario.add(new Option(name,i)))
metrics.forEach((name,i)=>metric.add(new Option(name,i)))
let data,selected
function loadPreset(){
 const i=+scenario.value,p=presets[i]
 selected=p[3]
 data=rooms.map((name,k)=>[ [22,21,23,22,24,23,21,20][k], [44,42,52,40,46,43,49,39][k], [620,540,660,720,810,690,520,490][k], [4,3,5,6,11,7,4,8][k],0,false ])
 Object.assign(data[selected],p[4])
 if(i===1)data[2][4]=1
 if(i===3)Object.assign(data[4],{2:3300,4:1})
 if(i===5){Object.assign(data[0],{0:9,4:1,5:true});data[1][5]=true}
 if(i===6){data[0][1]=86;data[1][1]=80;data[4][4]=1}
 metric.value=i===3?2:i===6?1:0
 byId('weather').textContent=p[1]+' · Outside '+p[2]+'°C'
 const peak=k=>Math.max(...data.map(row=>row[k]))
 byId('stats').innerHTML=[['Occupied rooms',data.filter(r=>r[4]).length+' / 8'],['Peak CO₂',peak(2)+' ppm'],['Peak PM2.5',peak(3)+' µg/m³'],['Open windows',data.filter(r=>r[5]).length]].map(([key,val])=>'<div>'+key+'<strong>'+val+'</strong></div>').join('')
 byId('agent').innerHTML='<div><small>HOME AI / EXAMPLE</small><p>'+p[5]+'</p></div><div><small>REQUEST</small><p><strong>'+p[6]+'</strong></p></div>'
 renderMap()
}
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
function renderMap(){
 const k=+metric.value
 const bounds=[[18,22,26],[35,45,60],[550,750,1000],[4,7,10],[1,1,2]][k]
 map.innerHTML=rooms.map((name,i)=>{
 const row=data[i],color=['#a6d7ff','#c4e6cc','#ffe5a9','#ff9874'][bounds.filter(b=>row[k]>=b).length]
 return '<button style="background:'+color+'" onclick="inspectRoom('+i+')">'+name+furniture(i)+'<strong>'+value(row,k)+'</strong></button>'
 }).join('')
 document.querySelector('.legend').innerHTML=k===4?'Blue · Empty &nbsp; / &nbsp; Yellow · Occupied':(k?'Lower':'Cooler')+'<span></span>'+(k?'Higher':'Warmer')
 inspectRoom(selected)
}
function inspectRoom(i){
 selected=i
 Array.from(map.children).forEach((button,j)=>button.setAttribute('aria-pressed',i===j))
 const row=data[i],p=presets[scenario.value]
 const readings=metrics.slice(0,4).map((name,k)=>[name,value(row,k)])
 readings.push(['Window',i>5?'No sensor':row[5]?'Open':'Closed'],['VOC index',90+i*7],['PM1.0',(row[3]*.65).toFixed(1)+' µg/m³'],['PM10',(row[3]*1.4).toFixed(1)+' µg/m³'])
 byId('readout').innerHTML='<small>OBSERVED / '+value(row,4).toUpperCase()+'</small><h3>'+rooms[i]+'</h3><dl>'+readings.map(([key,v])=>'<div><dt>'+key+'</dt><dd>'+v+'</dd></div>').join('')+'</dl><p>'+(i===p[3]?'Observed · '+p[7]+'<br>Request · '+p[6]:'No change requested here.')+'</p>'
}
function visit(i){
 scenario.value=[2,5,6,0,1,3,1,1][i]
 loadPreset()
 inspectRoom(i)
 document.querySelector('.layout').scrollIntoView({block:'center'})
}
scenario.onchange=loadPreset
metric.onchange=renderMap
byId('roll').onclick=()=>{
 scenario.selectedIndex=(scenario.selectedIndex+1+Math.floor(Math.random()*(presets.length-1)))%presets.length
 loadPreset()
}
loadPreset()
byId('steps').innerHTML=[
 ['01　Sense the room','Each of the three custom circuit boards carries an ESP32-C6. The SHT41 measures temperature and humidity. An LD2410C radar detects presence without recording audio or video. Together they tell the system that the bedroom is warm and occupied.','Hardware and schematics','tree/main/hardware'],
 ['02　Send the readings','The microcontroller runs bare-metal Rust with Embassy. It reads the SHT41 over I²C and checks a digital pin for presence. It publishes readings over Wi-Fi using MQTT. Mosquitto routes those messages to Home Assistant.','Rust firmware','tree/main/software/firmware'],
 ['03　Decide what to do','Every five minutes the Python agent checks the home through Home Assistant’s Model Context Protocol server. It sends the readings to a language model via Purdue GenAI Studio or OpenRouter. At 82°F in an occupied bedroom, the model might suggest running the fan. The agent checks the request against a list of permitted actions.','Agent pipeline','blob/main/ai/agent/pipeline.py'],
 ['04　Show the result','Home Assistant handles device control. The agent publishes a home summary and short messages for the room displays. A five-inch DWIN screen can tell the occupant why the fan came on. The dashboard combines readings and messages with a Zircon floor plan.','Dashboard code','blob/main/ai/deployment/dashboard/intellithings-live.js'],
 ['05　Recreate it at the booth','A physical buzzer connected to an ESP32-C3 generates a different household scenario for each press. This lets visitors try the system without changing the air in the booth. Home Assistant records requests separately so the simulated readings stay intact. This page adapts seven scenarios from that library.','Scenario library','blob/main/demo/demo-master/demo/demo_home.json']
].map(([title,copy,label,path],i)=>'<details '+(i===0?'open':'')+'><summary>'+title+'</summary><p>'+copy+'</p><a href="'+repo+'/'+path+'">'+label+' ↗</a></details>').join('')
