const $=id=>document.getElementById(id)
const paths={
book:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',
cube:'M12 2L22 7.5V17L12 22L2 17V7.5ZM2 7.5L12 13L22 7.5M12 13V22M7 5L17 10',
save:'M6 3H18V21L12 17L6 21Z',search:'M17 17L22 22M19 10.5A8.5 8.5 0 1 1 2 10.5A8.5 8.5 0 1 1 19 10.5',
next:'M9 6L15 12L9 18',prev:'M15 6L9 12L15 18',down:'M6 9L12 15L18 9',check:'M5 12L10 17L20 6',
list:'M8 5H21M8 12H21M8 19H21M3 5H3.5M3 12H3.5M3 19H3.5',quiz:'M9 5H5V22H19V5H15M9 3H15V7H9ZM8 14L11 17L16 11',
full:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',plus:'M5 12H19M12 5V19',minus:'M5 12H19',reset:'M4 10A8.3 8.3 0 1 1 5 17M4 4V10H10',
lamp:'M9 17C9 14 5 14 5 9A7 7 0 1 1 19 9C19 14 15 14 15 17ZM10 21H14',layer:'M2 7L12 2L22 7L12 12ZM2 12L12 17L22 12M2 17L12 22L22 17',x:'M6 6L18 18M18 6L6 18',bolt:'M14 2L4 14H11L10 22L20 9H13Z',lab:'M8 3H16M10 3V10L3 20Q3 21 5 21H19Q21 21 21 20L14 10V3M7 15H17'}
function icon(k,w=19){return `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`}
const btn=(k,label,action,cls='')=>`<button title="${label}" aria-label="${label}" class="${cls}" onclick="${action}">${icon(k)}</button>`
const labs={2:'动物细胞结构',3:'跨膜运输与渗透实验室',6:'遗传棋盘',17:'种群增长曲线',19:'能量金字塔'}
let state={saved:[],done:[],id:2}
try{Object.assign(state,JSON.parse(localStorage.zhiwei||'{}'))}catch{}
function persist(){try{localStorage.zhiwei=JSON.stringify(state)}catch{}}
let id=state.id,b,tab,part=0,showTags=true,zoom=1,dx=0,dy=0,full=false,answer=-1
const bookOf=n=>starts.findLastIndex(v=>v<=n),num=n=>n-starts[bookOf(n)]+1
const names=['课程学习','互动模型','我的收藏','搜索知识点','学习进度']
$('nav').innerHTML=names.slice(0,3).map((n,i)=>`<button title="${n}" onclick="${i?'popup('+i+')':'go(state.id)'}">${icon(['book','cube','save'][i])}<span>${n}</span></button>`).join('')
$('search').innerHTML=icon('search')+'<span>搜索知识点</span><kbd>/</kbd>'
function drawer(){document.body.classList.toggle('open')}
function go(n,t,p=0){id=n;state.id=n;persist();b=bookOf(n);tab=t??(labs[n]?0:1);part=p;answer=-1;zoom=1;dx=dy=0;full=false;showTags=true;$('dialog').close();document.body.classList.remove('open');render();window.scrollTo(0,0)}
function toggle(k){let a=state[k];if(a.includes(id))a.splice(a.indexOf(id),1);else a.push(id);persist();if(id===3&&tab===0){sidebar();let el=document.querySelector('.title .row');let saved=state.saved.includes(id),done=state.done.includes(id);el.children[0].classList.toggle('active',saved);el.children[0].querySelector('span').textContent=saved?'已收藏':'收藏';el.children[1].className=done?'outline green':'primary';el.children[1].title=done?'取消完成':'标记完成';el.children[1].querySelector('span').textContent=done?'已完成':'标记完成';return}render()}
function sidebar(){
let done=state.done.filter(n=>bookOf(n)==b).length,total=starts[b+1]-starts[b]
$('side').innerHTML=`<h2 class="row">${icon('list',21)}课程目录</h2><div class="pick"><select aria-label="选择教材" onchange="go(starts[this.value])">${books.map((v,i)=>'<option value="'+i+'" '+(i==b?'selected':'')+'>'+v+'</option>').join('')}</select>${icon('down',17)}</div><div>${chapters.map(([title],n)=>b==bookOf(n)?`<button class="chapter ${n==id?'current':''}" onclick="go(${n})"><span>第${num(n)}章</span>${title}${icon(state.done.includes(n)?'check':n==id?'down':'next',16)}</button>${n==id?`<div class="sub">${(n==2?['细胞膜的结构和功能','细胞器之间的分工合作','细胞核的结构和功能']:[chapters[n][1],chapters[n][3]]).map((s,j)=>`<button class="${tab!=2&&(n==2?(part==6?0:part==0&&tab==1?2:1):part)==j?'active':''}" onclick="go(state.id,${n==3||n==2&&j==1?0:1},${n==2?[6,1,0][j]:j})">${s}</button>`).join('')}</div>`:''}`:'').join('')}</div><div class="progress"><div class="row between"><b>本册进度</b><span class="green">${done} / ${total} 章</span></div><div class="track"><i style="width:${done/total*100}%"></i></div><small>人教版 · 普通高中生物学</small></div>`
}
function render(){window.stopTransport?.();
sidebar()
const c=chapters[id],saved=state.saved.includes(id),done=state.done.includes(id)
$('main').innerHTML=`<div class="row crumb">高中生物学 ${icon('next')} ${books[b]} ${icon('next')} 第${num(id)}章</div>
<div class="row between title"><h1>${c[0]}</h1><div class="row"><button class="outline ${saved?'active':''}" title="收藏章节" onclick="toggle('saved')">${icon('save')}<span>${saved?'已收藏':'收藏'}</span></button><button class="${done?'outline green':'primary'}" title="${done?'取消完成':'标记完成'}" onclick="toggle('done')">${icon('check')}<span>${done?'已完成':'标记完成'}</span></button></div></div>
<div class="tabs">${['互动模型','知识梳理','随堂练习'].map((x,i)=>!i&&!labs[id]?'':`<button onclick="go(state.id,${i},part)" class="${i==tab?'active':''}">${icon(['cube','book','quiz'][i])}${x}</button>`).join('')}</div><div id="content"></div>
<div class="row between foot"><span>${!tab&&id==2?'AI 辅助示意图 · 结构比例仅供参考':'人教版高中生物学 · 章节学习提要'}</span><button onclick="popup(5)">教材与来源 ${icon('next',15)}</button></div>`
if(tab==0){if(id==2)cell();else if(id==3)transportLab(part===1?2:0);else lab();return}
if(tab==2){quiz();return}
let sections=[[c[1],c[2]],[c[3],c[4]]]
if(id==2)sections.push(['细胞核的结构和功能',parts[0][6]+parts[0][7]+parts[0][8]],...parts.slice(1,6).map(p=>[p[0],p[6]+p[7]]))
let focus=id==2?(part==0?2:part==6?0:1):part
sections.unshift(...sections.splice(focus,1))
$('content').innerHTML=`<article class="card reading"><h2>本章要点</h2>${sections.map(([h,p])=>'<section><h3 class="green">'+h+'</h3><p>'+p+'</p></section>').join('')}<button class="primary" onclick="go(state.id,2)">进入随堂练习</button></article>`
}
function cell(){
$('content').innerHTML=`<div class="grid"><div class="card stage ${full?'full':''}" id="stage"><div class="bar between"><b class="row">${icon('cube',21)} 动物细胞模型</b>${btn(full?'x':'full',full?'退出大图':'放大查看','expand()','square outline')}</div>
<div class="scene" id="scene"><div class="model" id="model"></div></div>
<div class="row between bottom"><button class="switch ${showTags?'y':''}" onclick="showTags=!showTags;cell()"><i></i>显示标注</button><div class="tools">${btn('minus','缩小','scaleBy(-.2)')}<small id="percent"></small>${btn('plus','放大','scaleBy(.2)')}${btn('reset','复位','resetView()')}</div></div></div><article id="info" class="card info"></article></div>`
selectPart(part);transform()
let s=$('scene'),drag
s.onpointerdown=e=>{if(e.target.closest('button'))return;drag=[e.clientX-dx,e.clientY-dy];s.setPointerCapture(e.pointerId)}
s.onpointermove=e=>{if(drag){dx=e.clientX-drag[0];dy=e.clientY-drag[1];transform()}}
s.onlostpointercapture=()=>drag=null
}
function selectPart(i){
part=(i+parts.length)%parts.length;let [name,en,x,y,u,v,str,fun,tip]=parts[part]
$('model').innerHTML='<img src="cell.png" alt="动物细胞剖面示意图">'+parts.map(([n,,a,b,l,t],j)=>{
let x=12+.76*a,y=12+.76*b,on=j==part?'on':''
return (showTags?`<svg class="lines" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M${x} ${y} L${l} ${t}" stroke="${on?'#008873':'#668c8d'}" stroke-width="1.4" vector-effect="non-scaling-stroke"/></svg>`:'')+`<button class="pin ${on}" style="left:${x}%;top:${y}%" aria-label="${n}" onclick="selectPart(${j})"></button>`+(showTags?`<button class="chip ${on}" style="left:${l}%;top:${t}%" onclick="selectPart(${j})">${n}</button>`:'')
}).join('')
$('info').innerHTML=`<div class="row heading"><div class="thumb" style="background-position:${Math.max(0,Math.min(100,(x-16)/.68))}% ${Math.max(0,Math.min(100,(y-23)/.54))}%"></div><div><h2>${name}</h2><small>${en}</small></div></div>
<section><h3 class="row">${icon('layer')}结构特点</h3><p>${str}</p></section><section><h3 class="row">${icon('bolt')}主要功能</h3><p>${fun}</p></section><div class="tip"><b class="row">${icon('lamp')}知识拓展</b><p>${tip}</p></div><div class="row pages between">${btn('prev','上一结构','selectPart(part-1)')}<small><b class="green">${part+1}</b>　/　7</small>${btn('next','下一结构','selectPart(part+1)')}</div>`
}
function transform(){let s=$('scene');dx=Math.max(-s.clientWidth*zoom*.45,Math.min(dx,s.clientWidth*zoom*.45));dy=Math.max(-s.clientHeight*zoom*.45,Math.min(dy,s.clientHeight*zoom*.45));$('model').style.transform='translate('+dx+'px,'+dy+'px) scale('+zoom+')';$('percent').textContent=Math.round(zoom*100)+'%'}
function scaleBy(v){zoom=Math.max(.6,Math.min(2.4,zoom+v));transform()}
function resetView(){zoom=1;dx=dy=0;transform()}
function expand(){full=!full;cell();resetView()}
function quiz(){
let c=chapters[id],correct=(id*7+1)%3
$('content').innerHTML=`<div class="card reading"><small>单项选择题</small><h2 style="margin:15px 0 24px">${c[5]}</h2>${[0,1,2].map(i=>`<button class="outline ${answer<0?'':i==correct?'active':i==answer?'wrong':''}" onclick="answer=${i};quiz()">${'ABC'[i]}.　${c[6+(i-correct+3)%3]}</button>`).join('')}${answer>=0?`<section aria-live="polite"><h3>${answer==correct?'回答正确':'再想一想'} · 正确答案为 ${'ABC'[correct]}</h3><p>${({1:'相邻两个氨基酸之间形成一个肽键，因此有 8 − 1 = 7 个。',4:'光反应中水分解释放氧气，并提供电子和氢离子。',6:'Aa 产生 a 配子的概率为 1/2，aa 只产生 a 配子，相乘得 1/2。',8:'A 与 T 合计 60%，剩余 40% 由 G 和 C 平分。',11:'A 的份数为 2 × 30 + 40，总份数为 2 × 100。',19:'1000 × 15% = 150 kJ。'})[id]||c[2]+c[4]}</p><button class="primary" onclick="go(state.id,1)">复习本章</button><button class="outline" onclick="go((state.id+1)%25)">${id==24?'回到第一章':'下一章'}</button></section>`:''}</div>`
}
function popup(k){
let d=$('dialog');d.innerHTML=`<div class="row between"><h2>${names[k]||'教材与来源'}</h2>${btn('x','关闭',"$('dialog').close()")}</div>`+(k==3?'<input autofocus placeholder="搜索章节、细胞器或知识点" oninput="results(this.value)">':'')+'<div id="results"></div>'
if(k==5)$('results').innerHTML='<p>目录参照人教版普通高中教科书《生物学》必修和选择性必修共五册。本站为独立编写的复习提要和自测题，未收录教材原文或原图。</p><p>动物细胞底图由 AI 生成，标注为教学示意。遗传、种群和能量模型采用简化条件，具体假设见各模型。</p><p><a target="_blank" href="https://www.pep.com.cn/xw/zt/xkzt/swpxhkj/hyzl/202105/W020210526306605422940.pdf">人民教育出版社 · 必修 1 教材简介</a></p><a target="_blank" href="https://v1.ykt.cbern.com.cn/65/document/1e3b7fe7535a4cb4a8ab1f903f802247/pdf.pdf#page=161">基础教育精品课 · 高中传课目录</a>'
else results('',k)
d.showModal()
}
function results(q='',k=3){
let ids=k==1?Object.keys(labs).map(Number):k==2?state.saved:k==4?state.done:chapters.map((_,i)=>i).filter(i=>(books[bookOf(i)]+chapters[i].slice(0,5).join('')+(labs[i]||'')+(i==2?parts.flat().join(''):i==3?'渗透作用 质壁分离 复原 载体饱和 ATP 水分子':'')).toLowerCase().includes(q.trim().toLowerCase()))
$('results').innerHTML=(k==4?'<p>已完成 '+ids.length+' / 25 章 · 记录保存在本浏览器中</p>':'')+(ids.map(i=>`<button class="item" onclick="go(${i}${i==2&&q.trim()?',0,'+Math.max(0,parts.findIndex(p=>p.join('').includes(q.trim()))):''})"><small>${books[bookOf(i)]} · 第${num(i)}章</small>${k==1?labs[i]:chapters[i][0]}</button>`).join('')||'<p>'+({2:'点击章节标题旁的收藏按钮，即可在这里复习。',4:'学完一章后，点击“标记完成”记录进度。'}[k]||'未找到相关章节，试试其他关键词。')+'</p>')
}
document.onkeydown=e=>{if(e.key=='Escape'&&full)expand();if(e.key=='/'&&!$('dialog').open){e.preventDefault();popup(3)}}
function lab(){
let sel=n=>`<select aria-label="亲本${n}" id="parent${n}" onchange="simulate()"><option>Aa</option><option>AA</option><option>aa</option></select>`
$('content').innerHTML=`<div class="grid"><div class="card lab"><h2>${labs[id]}</h2>${id==6?'<label>'+sel(1)+' × '+sel(2)+'</label>':`<label>${id==17?'环境容纳量 K':'能量传递效率'}　<b id="value"></b><br><input aria-label="调节参数" type="range" id="range" oninput="simulate()" ${id==17?'min="200" max="1000" step="50" value="800"':'min="10" max="20" value="15"'}></label>`}<div id="out"></div></div><article class="card info"><h2>观察与思考</h2><p>${id==6?'假设 A 对 a 完全显性，配子随机结合，各基因型存活率一致。改变双亲基因型，比较子代显性与隐性表型的概率。':id==17?'初始数量为 10，内禀增长率为每单位时间 0.4。改变 K，观察曲线的拐点和最终趋近的数量。': '生产者同化量为 10 000 kJ。假设每一级传递效率相同，调高效率，观察最高营养级能获得多少能量。'}</p><div class="tip">${chapters[id][id==6?2:4]}</div></article></div>`
simulate()
}
function simulate(){
let out=$('out')
if(id==6){let a=[...$('parent1').value],b=[...$('parent2').value],count=0;out.innerHTML='<table><tr><th>配子</th>'+a.map(x=>'<th>'+x+'</th>').join('')+'</tr>'+b.map(y=>'<tr><th>'+y+'</th>'+a.map(x=>{let g=[x,y].sort().join('');if(g=='aa')count++;return '<td style="background:'+(g=='aa'?'#e5dbfb':'#cff2e5')+'">'+g+'</td>'}).join('')+'</tr>').join('')+'</table>显性 '+(4-count)*25+'%　隐性 '+count*25+'%';return}
let v=+$('range').value;$('value').textContent=v+(id==17?'':'%')
if(id==19){out.innerHTML=[3,2,1,0].map(i=>'<div class="energy" style="width:'+(96-i*20)+'%">第'+(i+1)+'营养级<br><b>'+(10000*(v/100)**i).toFixed(2)+' kJ</b></div>').join('');return}
let y=n=>265-n*.23
out.innerHTML=`<svg viewBox="0 0 500 310" role="img" aria-label="种群数量随时间变化的曲线"><path d="M50 15V265H480" fill="none" stroke="#657979"/><path d="M50 ${y(v)}H480" stroke="#279e8c" stroke-dasharray="5 5"/><path d="M${Array.from({length:201},(_,i)=>[50+2.1*i,y(v/(1+(v/10-1)*Math.exp(-.05*i)))].join(',')).join(' L')}" stroke="#008873" stroke-width="4" fill="none"/><circle cx="${50+42*Math.log(v/10-1)}" cy="${y(v/2)}" r="6" fill="#e19046"/><g fill="#455b60" font-size="15"><text x="5" y="${y(v)+5}">${v}</text><text x="32" y="280">0</text><text x="415" y="289">25 时间</text><text x="72" y="20">种群数量</text></g></svg><p>橙色拐点处增长最快，种群数量为 ${v/2}。</p>`
}
go(location.hash==="#transport"?3:Number.isInteger(state.id)?state.id:3)

