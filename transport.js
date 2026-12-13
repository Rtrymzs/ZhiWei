function transportLab(initial=0){
window.stopTransport?.()
const names=['自由扩散','协助扩散','主动运输','渗透与质壁分离']
const modeInfo=['小分子直接穿过磷脂双分子层','载体介导的被动运输','ATP 驱动的单向泵','成熟植物细胞 · 理想模型']
let mode=initial,running=!matchMedia('(prefers-reduced-motion: reduce)').matches,speed=1,time=0,prev=0,frame=0
let outside=80,inside=20,carriers=4,power=true,bath=1.6,volume=1,history=[],nextSample=0,phase=[0,0],dirty=true
let scene,plot,observer,closed=false
const root=$('content'), at=k=>document.getElementById('tr-'+k)
const fmt=n=>Number(n.toFixed(2)).toString()
const range=(key,title,min,max,step,val)=>`<label><span class="row between">${title}<output id="tr-${key}Out"></output></span><input aria-label="${title}" id="tr-${key}" type="range" min="${min}" max="${max}" step="${step}" value="${val}"></label>`
function setup(m){
mode=m;if(m>=2)closed=false;part=m===2?1:0;sidebar()
const water=m===3
root.className='transport'
root.innerHTML=`<div class="modes" role="group" aria-label="选择实验">${names.map((s,i)=>`<button class="${m===i?'chosen':''}" aria-pressed="${m===i}" data-mode="${i}">${s}</button>`).join('')}</div>
<div class="grid"><section class="tank">
<div class="bath"><div class="hud"><b>${water?'紫色洋葱表皮细胞':'细胞膜横截面'}</b><span id="tr-clock"></span></div><canvas id="tr-scene" aria-label="${modeInfo[m]}"></canvas></div>
<div class="meters">${(water?['外液浓度','细胞液浓度','原生质体体积']:['向内运输速率','向外运输速率','净内流速率']).map((t,i)=>`<div><small>${t}</small><b id="tr-val${i}"></b></div>`).join('')}</div>
<div class="actions"><div class="row"><button id="tr-run" class="play"></button><button id="tr-reset" title="恢复初始条件">${icon('reset',16)}复位</button></div><div class="row">${[.5,1,2].map(v=>`<button data-speed="${v}" class="${speed===v?'chosen':''}">${v}×</button>`).join('')}</div></div></section>
<section class="card"><h2 class="row">${icon('lab')}实验条件</h2>
<div class="presets">${(water?['高浓度外液','换入清水','等初始浓度']:['外高内低','两侧相等','外低内高']).map((s,i)=>`<button data-preset="${i}">${s}</button>`).join('')}</div>
${water?range('bath','外液相对浓度',0,2,.05,bath):range('outside','细胞外浓度',0,100,1,outside)+range('inside','细胞内浓度',0,100,1,inside)+(m?range('carriers',m===1?'载体数量':'泵的数量',0,8,1,carriers):'')+(m===2?'<button id="tr-atp"></button>':'')}
${m<2?'<button class="atp" id="tr-closed"></button>':''}
<div class="hint" id="tr-hint">${water?'先让细胞失水，再换入清水。换液时会保留细胞的当前状态。':'两侧浓度由外界维持。浓度和速率均用相对单位表示，粒子为示意。'}</div>
<div class="tip" aria-live="polite" id="tr-read"></div></section></div>
<section class="card plot"><div><h2>${water?'体积随时间的变化':'细胞外浓度与净内流速率'}</h2><canvas id="tr-plot" aria-label="${water?'原生质体相对体积曲线':'三种运输方式的速率比较'}"></canvas></div><div><h3>${['浓度差加倍会怎样？','为什么曲线逐渐变平？','能量供应中断会怎样？','细胞壁也会缩小吗？'][m]}</h3>
<p>${['固定细胞内浓度，改变外侧浓度。观察直线经过零点时，两个方向的运输速率是否也等于零。','固定载体数量，逐渐提高外侧浓度。载体每次转运需要时间，接近饱和后，增加浓度的效果变小。试试把载体数量翻倍。','选择“外低内高”，再切断 ATP 供应。比较泵停止前后的净内流速率，以及同一条件下两种被动运输的方向。','细胞壁形状基本保持不变。失水时液泡缩小，原生质层逐渐与细胞壁分离。换入清水，观察体积曲线能否回到起点。'][m]}</p><b id="tr-formula" class="formula"></b>
</div></section>
<details><summary>模型假设与计算方法</summary>${water?'<p>外液中的溶质不能透过原生质层，水可以双向通过。以初始体积为 1，忽略细胞质和液泡间的浓度差。溶质总量固定，细胞液相对浓度等于 1 ÷ 当前相对体积。</p><p>每秒相对体积变化量近似为 0.16 ×（细胞液浓度 − 外液浓度）。体积上限设为 1，代表细胞壁约束和膨压的作用。曲线保留最近 30 个模拟秒。模拟假设细胞仍有活性，忽略不可逆损伤。</p>':'<p>设外、内浓度分别为 C外、C内，转运蛋白数量为 N。净内流速率等于向内速率减去向外速率。忽略电势差。固定浓度时，两侧由外界维持。自然平衡时，两侧等体积，每秒细胞内浓度变化量为净内流速率的 2 倍，外侧反向改变；浓度差小于 0.02 且通路开放时，视为达到平衡。</p><p>自由扩散的净速率为 0.1 × (C外 − C内)。协助扩散采用对称载体模型，净速率为 3N × (C外 − C内) ÷ (25 + C外 + C内)。载体数为零时，该通路停止。</p><p>主动运输只模拟一种 ATP 直接驱动的向内泵。供能时速率为 3N × C外 ÷ (25 + C外)，断能时为零。忽略泄漏与泵的逆转。比较曲线共用蛋白数量设置，比较不同的假想通路，不表示同一溶质同时经过三种通路。</p>'}<p>数值为教学模型的相对量，动画时间不代表真实生理时间。参考人教版高中生物学必修 1 第 4 章。</p></details>`
scene=at('scene');plot=at('plot')
observer?.disconnect();observer=new ResizeObserver(()=>{dirty=true;draw()});observer.observe(scene);observer.observe(plot)
root.querySelectorAll('[data-mode]').forEach(el=>el.onclick=()=>{let i=+el.dataset.mode;if(i===mode)return;setup(i)})
root.querySelectorAll('[data-speed]').forEach(el=>el.onclick=()=>{speed=+el.dataset.speed;root.querySelectorAll('[data-speed]').forEach(e=>e.classList.toggle('chosen',+e.dataset.speed===speed))})
root.querySelectorAll('[data-preset]').forEach(el=>el.onclick=()=>{let i=+el.dataset.preset;if(water){bath=[1.6,0,1][i];running=true}else{outside=[80,50,20][i];inside=100-outside}sync()})
root.querySelectorAll('input').forEach(el=>el.oninput=()=>{if(water)bath=+el.value;else{outside=+at('outside').value;inside=+at('inside').value;if(m)carriers=+at('carriers').value}sync()})
if(m<2)at('closed').onclick=()=>{closed=!closed;if(closed)running=true;sync()}
if(m===2)at('atp').onclick=()=>{power=!power;sync()}
at('run').onclick=()=>{running=!running;sync()}
at('reset').onclick=()=>{outside=m===2?20:80;inside=100-outside;carriers=4;power=true;speed=1;closed=false;setup(m)}
time=0;phase=[0,.5];volume=1;history=[[0,1]];nextSample=.1;sync()
}
function rates(kind=mode,x=outside){
if(kind===0)return [x*.1,inside*.1]
if(kind===1)return [x,inside].map(n=>3*carriers*n/(25+x+inside))
if(kind===2)return [power?3*carriers*x/(25+x):0,0]
return [2/volume,2*bath]
}
function sync(){
for(const [k,v] of Object.entries({outside,inside,carriers,bath})){if(at(k)){at(k).value=v;at(k+'Out').textContent=k==='bath'?v.toFixed(2):fmt(v)}}
at('run').textContent=running?'Ⅱ　暂停':'▶　播放'
if(mode<2){
at('closed').textContent=closed?'自然平衡中 · 改为固定浓度':'固定浓度中 · 让两侧自然平衡'
at('closed').setAttribute('aria-pressed',closed)
at('closed').classList.toggle('active',closed)
at('hint').textContent=closed?'两侧体积相等，溶质总量保持不变。拖动滑块可重新设定浓度。':'两侧浓度由外界维持。浓度和速率均用相对单位表示，粒子为示意。'
}
if(mode===2){at('atp').className='atp'+(power?' active':'');at('atp').textContent=power?'ATP 供能中 · 点击切断':'ATP 已切断 · 恢复供能';at('atp').setAttribute('aria-pressed',power)}
dirty=true;readout();draw()
}
function put(el,txt){if(el.textContent!==txt)el.textContent=txt}
function readout(){
let [a,b]=rates(),net=a-b,water=mode===3
let vals=water?[bath.toFixed(2),(1/volume).toFixed(2),(volume*100).toFixed(1)+'%']:[fmt(a),fmt(b),(net>0?'+':'')+fmt(net)]
vals.forEach((v,i)=>put(at('val'+i),v))
let title,desc
if(water){
let d=1/volume-bath
title=volume>=1&&d>0?'膨压限制继续吸水':Math.abs(d)<.005?'渗透平衡':d>0?'吸水 · 质壁分离复原':'失水 · 质壁分离'
desc=volume>=1&&d>0?'细胞壁限制体积增大，水仍有双向交换。':Math.abs(d)<.005?'水分子仍在双向运动，进出速率近似相等。':d>0?'水净流入细胞，液泡逐渐增大。':'水净流出细胞，细胞液浓度随之升高。'
put(at('formula'),'预计稳定体积约为初始值的 '+(100/Math.max(1,bath)).toFixed(1)+'%')
}else{
title=net>0?'净流入细胞':net<0?'净流出细胞':a?'动态平衡':'无跨膜运输'
desc=mode===2&&!power?'泵失去能量供应，即使有浓度差也无法工作。':mode&&!carriers?'没有可用的转运蛋白。调高数量，观察通路恢复。':mode===2?(outside===0?'外侧没有可供转运的溶质。':outside<inside?'泵消耗 ATP，将溶质从低浓度一侧运向高浓度一侧。':'此泵由 ATP 驱动，方向固定向内。'):net?'分子从高浓度一侧向低浓度一侧净移动。'+(mode?'只有通过载体才能跨膜。':'无需转运蛋白。'):a?'进出速率相等。仔细看，两侧仍有分子穿膜。':'两侧都没有可扩散的溶质。'
put(at('formula'),'净内流速率 '+fmt(a)+' − '+fmt(b)+(Math.abs(Number(fmt(a))-Number(fmt(b))-Number(fmt(net)))>.001?' ≈ ':' = ')+fmt(net))
}
let html='<b>'+title+'</b><p>'+desc+'</p>'
if(at('read').dataset.status!==html){at('read').innerHTML=html;at('read').dataset.status=html}
}
function tick(now){
let dt=Math.min(.05,(now-prev)/1000)*speed;prev=now
if(running){
time+=dt
if(mode===3){
volume=Math.min(1,volume+.16*(1/volume-bath)*dt)
if(time>=nextSample){history.push([time,volume]);nextSample=time+.1;while(history[0][0]<time-30)history.shift();readout();dirty=true}
}
if(closed && outside!==inside){
const [a,b]=rates(),mean=(outside+inside)/2
if(Math.abs(inside-outside)<.02 && a!==b){inside=outside=mean}
else{outside-=(a-b)*dt*2;inside=2*mean-outside}
if(time>=nextSample || inside===outside){nextSample=time+.08;sync()}
}
let f=rates();if(mode===3&&volume===1&&bath<1)f=[2,2]
phase=phase.map((p,i)=>p+dt*f[i]);draw()
}
frame=requestAnimationFrame(tick)
}
function context(el){
let w=el.clientWidth,h=el.clientHeight,d=Math.min(2,devicePixelRatio||1)
if(el.width!==Math.round(w*d)||el.height!==Math.round(h*d)){el.width=Math.round(w*d);el.height=Math.round(h*d)}
let c=el.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);return [c,w,h]
}
function draw(){
if(!scene?.clientWidth)return
let [c,w,h]=context(scene)
put(at('clock'),time.toFixed(1)+' s')
let bg=c.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#0b2139');bg.addColorStop(.5,'#11516a');bg.addColorStop(1,'#09283c');c.fillStyle=bg;c.fillRect(0,0,w,h)
if(mode===3)plant(c,w,h);else membrane(c,w,h)
if(dirty){chart();dirty=false}
}
function dot(c,x,y,r,color){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()}
function label(c,str,x,y,color='#e2f6ff',align='left',size=14){c.font='500 '+size+'px "Microsoft YaHei", sans-serif';c.textAlign=align;c.fillStyle=color;c.fillText(str,x,y)}
function line(c,x,y,a,b,color,width=1){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
function box(c,x,y,w,h,r,fill,stroke,lw=1){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke()}}
const rand=i=>{let n=Math.sin(i*717.432+45)*45432;return n-Math.floor(n)}
function particle(c,x,y,r=4,color='#75ebff'){
dot(c,x,y,r*1.8,color+'21');dot(c,x,y,r,color);dot(c,x-r*.3,y-r*.36,r*.32,'#ffffffce')
}
function membrane(c,w,h){
let mid=h*.53,step=Math.min(17,w/22),r=step*.38,band=step*1.6
let ports=Array.from({length:mode?carriers:0},(_,i)=>w*(i+.5)/carriers)
let yAt=x=>mid+Math.sin(time*.85+x*.018)*3.5
for(let side of [0,1]){
let count=Math.round((side?inside:outside)*w/620)
for(let j=0;j<count;j++){
let seed=j+side*150,x=10+rand(seed)*(w-20)+7*Math.sin(seed+time*.81),y=(side?mid+band+25:48)+rand(seed+500)*(side?h-mid-band-39:mid-band-71)+6*Math.cos(seed+time*.93)
particle(c,x,y,2.3+rand(seed+88)*2.1)
}}
for(let x=0;x<w+step;x+=step){
let y=yAt(x)
for(let sign of [-1,1]){
for(let dx of [-1,1]){
let px=x+r*.45*dx;c.beginPath();c.moveTo(px,y+sign*band);c.quadraticCurveTo(px+Math.sin(time*2+x)*3,y+sign*band*.45,px+dx*1.4,y+sign*1.5);c.strokeStyle='#85c8bc';c.lineWidth=step*.17;c.lineCap='round';c.stroke()
}
particle(c,x,y+sign*band,r,'#45bea7')
}}
ports.forEach((x,j)=>{
let y=yAt(x),pw=Math.min(16,w/(carriers*2.5)),ph=band+14
for(let s of [-1,1]){
let l=x+(s<0?-pw:1),grad=c.createLinearGradient(l,0,l+pw,0)
grad.addColorStop(0,'#765fc2');grad.addColorStop(.52,'#baaaff');grad.addColorStop(1,'#7868c6')
box(c,l,y-ph,pw-1,ph*2,pw/2,grad,'#c7c2ff',1)
}
if(mode===2){let v=power?'#ffbb54':'#758393';dot(c,x,y+ph,5,v);if(power)dot(c,x,y+ph,7+Math.sin(time*4+j)*2,'#ffbd512c')}
})
let flux=rates()
flux.forEach((f,k)=>{
if(!f)return
let duration=1.28
for(let n=Math.floor(phase[k]);n>phase[k]-f*duration;n--){
let t=(phase[k]-n)/(f*duration),sign=k?-1:1
let x=mode?ports[((n+k*2)%carriers+carriers)%carriers]:12+rand(n+1000*k)*(w-24)
let y=yAt(x)+sign*(t-.5)*(2*band+112)
c.globalAlpha=Math.min(1,t*6,(1-t)*6)
line(c,x,y,x,y-sign*15,'#8be7ff76',2.5);particle(c,x,y,4.6);c.globalAlpha=1
}})
for(let s of [0,1]){
let y=s?h-34:65
box(c,13,y-16,116,29,9,'#071f35dc')
label(c,(s?'细胞内  ':'细胞外  ') +fmt(s?inside:outside),23,y+4)
}
let legend=mode===0?'磷脂双分子层':mode===1?'载体蛋白':power?'ATP 供能':'供能中断'
box(c,w-132,h-48,120,29,8,'#071f35dc')
dot(c,w-119,h-34,4,mode===0?'#45bea7':mode===1?'#baaaff':power?'#ffbb54':'#758393')
label(c,legend,w-107,h-29,'white','left',13)
}
function plant(c,w,h){
let cw=Math.min(w*.68,(h-92)*1.7),ch=Math.min(h-131,cw*.68),cx=w/2,cy=h*.55
let x=cx-cw/2,y=cy-ch/2,k=Math.cbrt(volume)
for(let i=0;i<bath*w*.11;i++){
let px=rand(i)*w,py=45+rand(i+91)*(h-80)
if(px<x-6||px>x+cw+6||py<y-7||py>y+ch+6)dot(c,px+3*Math.sin(i+time),py,2.7,'#ffc26aa0')
}
box(c,x,y,cw,ch,24,'#bdebd727','#90d8a2',7)
let a=(cw-9)*k,d=(ch-9)*k
for(let i=0;i<bath*cw*.16;i++){let px=x+rand(i+930)*cw,py=y+rand(i+813)*ch;if(Math.abs(px-cx)>a/2+2||Math.abs(py-cy)>d/2+2)dot(c,px,py,2,"#ffce80b0")}
box(c,cx-a/2,cy-d/2,a,d,20+(1-k)*70,'#b1ead8','#41bd9d',2)
let g=c.createRadialGradient(cx-25,cy-15,8,cx,cy,a*.55)
g.addColorStop(0,'#d382c8');g.addColorStop(1,'#682581')
box(c,cx-a/2+10,cy-d/2+10,a-20,d-20,Math.min(33,d*.27),g,'#f9c0ee',1.5)
for(let i=0;i<60;i++){
let px=cx+(rand(i+934)-.5)*(a-44),py=cy+(rand(i+224)-.5)*(d-44)
dot(c,px+Math.cos(time*.51+i)*2,py,rand(i)*1.8+1,'#ffd6f552')
}
label(c,'液泡',cx,cy+4,'white','center',16)
label(c,'细胞壁',x,y-12,'#c3ffca')
label(c,'外液',x+cw,y-12,'#ffe0a6','right')
let outward=bath>1/volume+.004,inward=bath<1/volume-.004&&volume<1
for(let i=0;i<16;i++){
let side=i%2?1:-1,dir=outward?(i%4===0?-1:1):inward?(i%4===0?1:-1):(i%4<2?1:-1)
let f=(time*.58+rand(i))%1,px=cx+side*(a/2-30+(dir===1?f:1-f)*((cw-a)/2+57)),py=cy+(rand(i+100)-.5)*d*.72
c.globalAlpha=Math.min(1,f*6,(1-f)*6);line(c,px,py,px-dir*side*9,py,'#aff6ff',2);particle(c,px,py,3.4);c.globalAlpha=1
}
label(c,'水分子',cx-45,h-17,'#8cf3ff','center');label(c,'外液溶质',cx+45,h-17,'#ffcc80','center')
}
function chart(){
let [c,w,h]=context(plot);if(w<80)return
let water=mode===3,l=38,r=w-14,t=45,b=h-30,max=water?1:Math.max(10,Math.ceil(carriers*2.4)),min=water?.5:-max
let X=n=>l+n*(r-l)/(water?30:100),Y=n=>t+(max-n)/(max-min)*(b-t)
let colors=['#008c86','#8361cf','#c77a14']
if(!water)colors.forEach((color,i)=>{let x=5+i*w/3;dot(c,x+4,18,4,color);label(c,names[i],x+13,23,color,'left',13)})
else label(c,'相对体积（%）',2,21,'#507073')
for(let i=0;i<=4;i++){
let n=min+(max-min)*i/4,y=Y(n);line(c,l,y,r,y,n===0?'#8da6a6':'#dae5e4')
label(c,water?fmt(n*100):fmt(n),l-5,y+4,'#556e75','right',12)
}
let start=water?Math.max(0,time-30):0
for(let i=0;i<=4;i++){let n=i*(water?7.5:25);label(c,water?fmt(Math.round((start+n)*10)/10)+'s':String(n),X(n),h-9,'#546e73','center',12)}
function curve(points,col,width){c.beginPath();points.forEach(([x,y],j)=>j?c.lineTo(X(x),Y(y)):c.moveTo(X(x),Y(y)));c.strokeStyle=col;c.lineWidth=width;c.stroke()}
if(water){curve(history.map(([x,y])=>[x-start,y]),colors[0],2.6);dot(c,X(time-start),Y(volume),4,colors[0]);return}
let net=(m,x)=>{let [a,b]=rates(m,x);return a-b}
for(let m of [0,1,2]){c.globalAlpha=mode===m?1:.45;curve(Array.from({length:101},(_,i)=>[i,net(m,i)]),colors[m],m===mode?3:1.6)}
c.globalAlpha=1;c.setLineDash([4,4]);line(c,X(outside),t,X(outside),b,'#688888');c.setLineDash([])
dot(c,X(outside),Y(net(mode,outside)),6,'white');dot(c,X(outside),Y(net(mode,outside)),4.5,colors[mode])
}
window.stopTransport=()=>{cancelAnimationFrame(frame);observer?.disconnect();window.stopTransport=null}
setup(mode);frame=requestAnimationFrame(tick)
}

