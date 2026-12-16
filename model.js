// Orthographic camera. World axes are x, depth and height.
function camera(canvas,yaw,span,tilt=.64,offset=0){
 const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio,2)
 canvas.width=w*dpr;canvas.height=h*dpr
 const g=canvas.getContext('2d')
 g.scale(dpr,dpr)
 const c=Math.cos(yaw),s=Math.sin(yaw),scale=Math.min(w/span,(h-60)/(span*tilt+1))
 const depth=(x,y)=>x*s+y*c
 const project=([x,y,z])=>[w/2+scale*(x*c-y*s),h/2-10+scale*(offset+depth(x,y)*tilt-z*Math.sqrt(1-tilt*tilt))]
 function poly(points,color,stroke){
  g.beginPath()
  points.forEach(point=>g.lineTo(...project(point)))
  g.closePath();g.fillStyle=color;g.fill()
  if(stroke){g.strokeStyle=stroke;g.lineWidth=2;g.stroke()}
 }
 function box(x,y,z,a,b,h,color){
  const xx=x+a/2,yy=y+b/2
  x-=a/2;y-=b/2
  const X=s>0?xx:x,Y=c>0?yy:y,t=z+h
  function side(points,tint){poly(points,color);poly(points,tint)}
  side([[x,Y,z],[xx,Y,z],[xx,Y,t],[x,Y,t]],'#19243a38')
  side([[X,y,z],[X,yy,z],[X,yy,t],[X,y,t]],'#14203966')
  poly([[x,y,t],[xx,y,t],[xx,yy,t],[x,yy,t]],color)
 }
 return {project,box,depth,poly,c,s}
}
function orbit(canvas,initial,draw){
 let angle=initial,start,base
 const paint=()=>draw(angle)
 canvas.onpointerdown=e=>{start=e.clientX;base=angle;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(start!=null){angle=base+(e.clientX-start)/135;paint()}}
 canvas.onpointercancel=canvas.onpointerup=()=>start=null
 new ResizeObserver(()=>{if(canvas.clientWidth)paint()}).observe(canvas)
 return {paint,turn:n=>{angle+=n*Math.PI/4;paint()}}
}
function drawHouse(angle){
 const canvas=byId('model')
 if(!canvas.clientWidth||!data)return
 const {box,depth,project,c,s,poly}=camera(canvas,angle,19.4,.69)
 const wood='#c88658',ink='#394056',cream='#fff7df',blue='#489abb',red='#fa7854',green='#6aaf79'
 const cells=rooms.map((name,i)=>({i,x:(i%4-1.5)*4,y:i<4?-2:2})).sort((a,b)=>depth(a.x,a.y)-depth(b.x,b.y))
 box(0,0,-.78,16.65,8.65,.5,'#6a9951')
 box(0,0,-.28,16.32,8.32,.28,ink)
 for(const {i,x,y} of cells){
  box(x,y,0,3.95,3.95,.1,roomColor(i))
  for(let j=-1.5;j<=1.5;j+=.5)box(x,y+j,.1,3.9,.014,.001,'#ffffff77')
  if(i===selected)poly([[x-1.9,y-1.9,.11],[x+1.9,y-1.9,.11],[x+1.9,y+1.9,.11],[x-1.9,y+1.9,.11]],'#ffffff18',ink)
 }
 for(const {i,x,y} of cells){
  const b=(a,d,z,w,l,h,color)=>box(x+a,y+d,z+.11,w,l,h,color)
  const back=c>0?-1:1,side=s>0?-1:1
  const high=y*back>0,outer=x*side===6
  b(0,1.96*back,0,4,.13,high?1.45:.36,cream)
  b(1.96*side,0,0,.13,4,outer?1.45:.36,cream)
  if(high){
   b(0,1.94*back,.54,2,.17,.87,blue)
   for(let j of [-1,0,1])b(j,1.94*back,.54,.08,.2,.9,cream)
   b(0,1.94*back,.49,2.2,.24,.1,wood)
  }
  const row=(a,d,z,w,l,h,color)=>b(a,d*back,z,w,l,h,color)
  if(i<2){
   row(0,1.42,0,2.5,.2,1.1,wood)
   b(0,0,0,2.4,2.9,.45,wood);b(0,0,.45,2.38,2.8,.32,cream)
   for(let j of [-.56,.56])row(j,.92,.77,.92,.6,.18,'#ffffff')
   row(0,-.46,.77,2.42,1.88,.12,i?red:blue)
  }else if(i===2){
   b(0,0,0,2.9,1.7,.85,cream);b(0,0,.85,2.55,1.32,.04,blue)
   row(.95,.73,.88,.13,.13,.4,ink)
  }else if(i===3){
   row(0,.85,0,2.9,1.2,.85,wood)
   row(0,1,.85,1.45,.18,1,ink);row(0,.88,1,1.22,.08,.71,blue)
   row(0,.43,.85,1,.31,.05,cream)
   row(0,-.45,0,.94,.9,.6,ink);row(0,-.9,.6,.94,.15,.72,ink)
  }else if(i===4){
   row(0,1.28,0,3.45,1,1,wood);row(0,1.28,1,3.5,1.12,.14,cream)
   for(let j of [-1,-.35])row(j,1.28,1.14,.5,.58,.05,ink)
   row(0,-.65,0,2.55,1,.78,wood);row(0,-.65,.78,2.65,1.1,.16,cream)
   row(.65,-.65,.94,.4,.4,.32,red)
  }else if(i===5){
   row(0,1.2,0,3,.45,1.22,green);row(0,.58,0,3,1,.65,green)
   for(let j of [-1.34,1.34])row(j,.6,.65,.35,1,.29,green)
   row(0,-.92,0,1.88,.9,.42,wood)
  }else if(i===6){
   for(let j of [-.78,.78]){
    row(j,.7,0,1.41,1.48,1.42,cream);row(j,-.06,.27,.85,.1,.86,ink)
    row(j,-.12,.4,.61,.05,.6,blue)
   }
  }else{
   for(let a of [-.91,.91])for(let d of [-.96,.96])b(a,d,0,.33,.56,.62,ink)
   b(0,0,.29,2,3.32,.64,red);b(0,0,.93,1.8,1.96,.55,ink);b(0,0,1.48,1.86,1.55,.09,red)
  }
  if(data[i][4])row(-1.48*side,-1.26,0,.32,.32,1,'#ffe04d')
  const [u,v]=project([x,y-back*1.29,.36])
  const label=byId('labels').children[i]
  label.style.left=u+'px';label.style.top=v+'px'
 }
}

function drawNode(angle){
 const canvas=byId('node')
 if(!canvas.clientWidth)return
 const {box:b}=camera(canvas,angle,Math.max(11,canvas.clientWidth*12/(canvas.clientHeight-56)),.49,-.94)
 const cream='#fff9df',ink='#273345',board='#168570',gold='#ffcf63',metal='#c8d2d7'
 const gap=byId('explode').getAttribute('aria-pressed')==='true'?1.75:0
 const pcb=-1.52-gap,top=pcb+.26+gap,display=top+1.18+gap
 b(0,0,pcb-.55-gap,8,5.4,.52,cream)
 for(const x of [-3.4,3.4])for(const y of [-2,2])b(x,y,pcb-.03-gap,.36,.36,.36,metal)
 b(0,0,pcb,7.65,5,.26,board)
 for(let i=-3;i<=3;i++)b(i,0,pcb+.26,.05,4.4,.012,gold)
 b(-1.5,0,top,2.4,4,.23,ink)
 b(-1.5,-.65,top+.23,1.6,1.91,.28,metal)
 b(-1.5,1.82,top+.23,.95,.68,.3,metal)
 for(let i=0;i<12;i++)for(const x of [-2.56,-.44])b(x,-1.78+i*.31,top+.23,.16,.15,.09,gold)
 b(1.85,-.96,top,2.88,2,.88,'#386799')
 for(let i=0;i<6;i++)b(1.85,-1.64+i*.26,top+.88,1.9,.12,.03,ink)
 for(let i=0;i<3;i++){
  b(.84+i*1.12,1.18,top,.96,1.24,.21,ink)
  b(.84+i*1.12,1.18,top+.21,.61,.58,.22,i===1?gold:metal)
 }
 b(0,0,display,8,5.4,.44,cream)
 b(0,0,display+.44,7.58,5,.11,ink)
 b(0,0,display+.55,6.65,4.12,.05,'#214b63')
 for(let i=0;i<3;i++){
  b(-2.51+i*.71,-.61,display+.6,.51,1,.03,'#9affdc')
  b(1.5,.96-i*.66,display+.6,2.46,.22,.03,i?'#91c5f6':gold)
 }
 b(-1.5,.89,display+.6,2.71,.24,.03,cream)
 for(let i=0;i<12;i++)b(-3.3+i*.6,2.66,display+.25,.39,.15,.15,i<6?'#65efb5':gold)
}
