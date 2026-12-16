const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
let night=false
function toggleSky(btn){
night=!night
document.body.classList.toggle('night',night)
btn.setAttribute('aria-label',night?'Switch to day':'Switch to night')
btn.firstChild.style.display=night?'none':''
if(night)btn.append('☀')
else btn.lastChild.remove()
draw()
}
function draw(){
let seed=56
const rand=n=>Math.floor((seed=seed*16807%2147483647)/2147483647*n)
const scale=Math.min(canvas.clientHeight/300,canvas.clientWidth/173)
const w=canvas.width=Math.round(canvas.clientWidth/scale),h=canvas.height=Math.round(canvas.clientHeight/scale),m=Math.floor(w/2)
const rect=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),a,b)}
const oval=(x,y,a,b,c)=>{for(let j=-b;j<=b;j++){let r=Math.round(a*Math.sqrt(1-j*j/(b*b)));rect(x-r,y+j,2*r+1,1,c)}}
let sky=ctx.createLinearGradient(0,0,0,h*.8)
sky.addColorStop(0,night?'#132149':'#89c6ff')
sky.addColorStop(1,night?'#756ba1':'#e0f6ff')
rect(0,0,w,h,sky)
if(night)for(let i=0;i<170;i++)rect(rand(w),rand(h),1,1,'white')
ctx.translate(m,h-36)
let edge=h-36
function cloud(x,y,s){
for(let k=0;k<2;k++){
let c=k?'#fffef6':'#dbeefe'
for(let [a,b,r] of [[-32,2,10],[-20,-3,14],[-4,-10,18],[10,-4,14],[23,0,10],[33,3,6],[0,6,48]])
oval(x+a*s,y+(b-k*3)*s,Math.floor(r*s),Math.max(1,Math.floor((r===48?4:r*.84)*s)),c)
}}
ctx.globalAlpha=night?.14:.88
for(let side of [-1,1]){
cloud(side*m*.89,-edge+h*(side<0?.32:.23),.95)
cloud(side*m*.68,-edge+h*(side<0?.54:.47),.52)
for(let x=80;x<m+60;x+=52)cloud(side*x,-46-rand(20),1)
}
ctx.globalAlpha=1
for(let layer=0;layer<3;layer++)for(let x=-m;x<=m;x++){
let y=-44+layer*14+8*Math.sin(x/37+layer*2)+4*Math.cos(x/17)+rand(layer+1)
rect(x,y,1,90,['#86bbc1','#6eac92','#90c760'][layer])
}
rect(-m,-5,w,42,'#99cc49')
for(let i=0;i<w*2;i++)rect(rand(w)-m,rand(40)-5,rand(6)+1,1,['#bddd56','#82bb43','#c4e46b'][rand(3)])
for(let j=0;j<36;j++){
let r=12+Math.floor(j*.9)
rect(-r,j,r*2,1,'#ffdb99')
for(let i=0;i<3;i++)rect(rand(2*r)-r,j,3,1,'#ecc386')
}
function bush(x,y,r){
for(let [dx,dy,a,c] of [[0,0,1,'#225b4a'],[-1,-2,.93,'#368050'],[-2,-4,.79,'#65aa39'],[-4,-5,.57,'#9ccb39']]){
oval(x+dx,y+dy,Math.floor(r*a),Math.floor(r*a*.82),c)
for(let i=0;i<r;i++)rect(x+dx+rand(r*2*a)-r*a,y+dy+rand(r*a)-r*a*.55,2,2,c)
}}
for(let side of [-1,1]){
for(let x=80;x<m+24;x+=13)bush(side*x,-8,10+rand(9))
let t=side*Math.min(m*.78,143)
rect(t-6,-65,13,67,'#563d40');rect(t-4,-52,4,52,'#985534')
for(let j=0;j<29;j++)rect(t+j*.76,-27-j,5,5,'#563d40')
for(let [a,b,r] of [[0,-45,26],[22,-48,17],[-22,-48,17],[14,-65,21],[-12,-68,23],[0,-83,18]])bush(t+a,b,r)
for(let y of [-13,-6])rect(Math.min(0,side*m),y,m,3,'#ffe9b7')
for(let x=85;x<m;x+=9){rect(side*x,-17,5,19,'#d59e72');rect(side*x,-18,4,18,'#fff4ce');rect(side*x+1,-19,2,1,'#fff4ce')}
}
const ink='#493345',cream='#fff1c8'
oval(0,1,95,6,'#67953a')
rect(-16,0,32,6,'#c79672')
rect(-78,-72,156,73,ink)
rect(-76,-70,152,68,'#f6ce90')
for(let y=-65;y<-3;y+=5)rect(-76,y,152,1,'#e9b77a')
rect(43,-111,16,34,ink);rect(45,-110,12,32,'#b34e39')
rect(41,-114,20,7,ink);rect(42,-113,18,3,'#ed804a')
for(let pass=0;pass<2;pass++)for(let j=0;j<43;j++){
let r=62+Math.floor(j*.58)
if(!pass){rect(-r,-106+j,2*r,5,ink);continue}
rect(2-r,-105+j,2*r-4,2,['#ff9657','#f57042','#e55932','#ba4130','#99392f'][j%5])
for(let x=-56-(j%10<5?4:0);x<r-3;x+=8)rect(x,j-105,1,1,'#b43c31')
}
rect(-85,-60,170,4,'#ae6751')
rect(-77,-56,154,4,'#da935a')
for(let j=59;j>=0;j--){
let r=Math.floor(j*.85)
rect(-r,-121+j,r*2+1,6,ink)
rect(3-r,-117+j,Math.max(0,r*2-5),3,'#ff7240')
if(j>9)rect(7-r,-113+j,r*2-13,4,cream)
}
function windowPane(x,y,a,b){
rect(x-3,y-3,a+6,b+7,ink);rect(x-1,y-1,a+2,b+2,'#fff8d7')
rect(x,y,a,b,'#336383');rect(x,y+4,a,b-4,'#6fa8bb')
for(let j=0;j<b-6;j++)rect(x+(b-j)%a,y+j+5,2,1,'#a9d9da')
rect(x+a/2-1,y,2,b,cream);rect(x,y+b/2, a,2,cream)
rect(x-5,y+b+2,a+10,3,ink);rect(x-4,y+b+2,a+8,1,'#ed9555')
if(night){ctx.save();ctx.fillStyle='#ffcc69';ctx.shadowColor='orange';ctx.shadowBlur=10;ctx.fillRect(x,y,a,b);ctx.restore();rect(x+a/2-1,y,2,b,ink);rect(x,y+b/2,a,2,ink)}
}
windowPane(-11,-84,22,20)
for(let side of [-1,1]){
let x=side*54
windowPane(x-13,-42,26,25)
for(let j=0;j<6;j++)bush(x-14+j*6,-10,5)
for(let j=0;j<18;j++)rect(x-16+rand(32),-13-rand(6),2,2,['#fff','#ff7760'][rand(2)])
rect(x-17,-10,34,7,'#994734');rect(x-18,-11,36,3,'#e27344')
}
rect(-14,-45,28,45,ink);rect(-11,-42,22,41,'#296564')
rect(-8,-39,16,14,'#ffe39a');rect(-1,-40,2,17,ink);rect(-8,-33,16,2,ink)
rect(6,-19,3,3,'#ffd060')
for(let j=0;j<10;j++)rect(-23-j,-56+j,46+j*2,4,ink)
for(let j=0;j<10;j++){rect(-22-j,-55+j,44+j*2,1,j%3?'#da4f31':'#ff9554')}
for(let x of [-26,23]){rect(x,-43,5,44,ink);rect(x+1,-41,3,41,cream)}
for(let j=0;j<3;j++){rect(-19-j*2,-2+j*3,38+j*4,3,ink);rect(-19-j*2,-2+j*3,38+j*4,2,'#fadaae')}
for(let side of [-1,1]){
for(let x=73;x<m+20;x+=12)bush(side*x,0,8+rand(9))
for(let j=0;j<m;j++){
let x=side*(46+rand(m-46)),y=rand(34)+2
rect(x,y,1,4,'#508d39')
if(rand(3)===1){rect(x-1,y,3,1,'white');rect(x,y-1,1,3,'white');rect(x,y,1,1,'#ffad34')}
}
}
if(night){ctx.globalCompositeOperation='multiply';rect(-m,-edge,w,h,'#8e91be');ctx.globalCompositeOperation='source-over'}
document.querySelectorAll('.pin').forEach((el,i)=>{
el.style.left=(m+[-54,0,54][i])/w*100+'%'
el.style.top=(edge+[-30,-74,-30][i])/h*100+'%'
})
}
window.onresize=draw
draw()
