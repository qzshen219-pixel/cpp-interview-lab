'use strict';
const $=id=>document.getElementById(id), all=q=>Array.from(document.querySelectorAll(q));
const svg=(id,name,label)=>{let b=$(id);b.querySelector('use').setAttribute('href','#i-'+name);if(label)b.title=b.ariaLabel=label};
function press(b,val){b.setAttribute('aria-pressed',String(val))}
let toastTime;
function toast(message){$('toast').textContent=message;clearTimeout(toastTime);toastTime=setTimeout(()=>$('toast').textContent='',3200)}
let canSave=true;
function read(key){try{const v=JSON.parse(localStorage.getItem('jzg26.'+key)||'[]');return Array.isArray(v)?v:[]}catch{canSave=false;return []}}
function save(key,data){try{localStorage.setItem('jzg26.'+key,JSON.stringify(data));return true}catch{canSave=false;$('storageHint').textContent='当前浏览器无法保存，请在离开前导出留言。';return false}}
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const groups={
 light:[72,...range(83,101)],
 ice:[...range(75,82),122,123,125,...range(129,135),151,152],
 lake:[...range(102,117),...range(136,149),153,154,...range(157,160)],
 life:[73,...range(118,121),124,126,127,128,150,155,156]
};
const best=[105,88,132,127,72,149,155,153,83,140,125,114,84,77,136,128,111,118,151,158];
const photos=[...new Set([...best,...Object.values(groups).flat().sort((a,b)=>a-b)])];
const names={all:'全部',light:'湖光',ice:'冰瀑',lake:'山影',life:'山林',fav:'收藏'};
const captions=[[72,'林间的一束光'],[73,'水声从草丛下传来'],[82,'冰柱与冬阳'],[83,'一眼见底'],[92,'雪岸旁的蓝'],[98,'树影落进海子'],[101,'一同看水的人'],[102,'湖底的树干'],[105,'两山之间，日光照在湖心'],[110,'山影相接'],[113,'远山与碎银'],[115,'树下的涟漪'],[117,'山谷里的云'],[119,'雪融成溪'],[121,'雪地与细枝'],[123,'白色的水帘'],[124,'倒在溪上的树'],[125,'冰瀑前的光束'],[128,'雪地里的小松鼠'],[133,'半是冰，半是水'],[135,'急流过浅滩'],[137,'水下的森林'],[145,'倒影中的雪山'],[146,'山谷向阳处'],[149,'树枝框住一湖青绿'],[150,'岸边的细枝'],[152,'林中小瀑'],[154,'薄冰留在湖边'],[156,'树影下的野鸭'],[159,'浅滩与远山'],[160,'抬头见山']];
const describe=n=>captions.find(([max])=>n<=max)[1], path=n=>'media/'+n+'.webp';
let favorites=new Set(read('fav').filter(n=>photos.includes(n)));
let active='all',expanded=false;
function list(key){return key==='all'?photos:key==='fav'?photos.filter(n=>favorites.has(n)):groups[key]}
function tile(n,set,thumb=false){
 const b=document.createElement('button'),img=new Image();
 img.loading='lazy';img.decoding='async';img.alt=describe(n);if(!thumb)img.src=path(n);
 if(thumb){b.className='tile';img.src=(window.travelThumbs?.[n]||path(n))}
 b.append(img);b.onclick=()=>openViewer(set,n);return b;
}
function render(){
 let items=list(active);
 $('filters').replaceChildren(...Object.keys(names).map(key=>{
  const b=document.createElement('button');b.textContent=names[key];const s=document.createElement('small');s.textContent=list(key).length;b.append(s);press(b,key===active);
  b.onclick=()=>{active=key;expanded=false;render()};return b
 }));
 $('grid').replaceChildren(...items.slice(0,expanded?items.length:12).map(n=>tile(n,items,true)));
 $('more').hidden=items.length<=12;$('more').textContent=expanded?'收起照片':'展开全部 '+items.length+' 张照片';
 $('empty').hidden=!!items.length;$('albumPlay').hidden=!items.length;
}
$('more').onclick=()=>{expanded=!expanded;render();if(!expanded)$('album').scrollIntoView()};
$('albumPlay').onclick=()=>openViewer(list(active),null,true);
$('cinema').onclick=()=>openViewer(best,null,true);
all('[data-photo]').forEach(f=>{let n=+f.dataset.photo;f.append(tile(n,groups[Object.keys(groups).find(k=>groups[k].includes(n))]))});
all('[data-open]').forEach(b=>b.onclick=()=>openViewer(list(b.dataset.open)));
render();
const view=$('viewer'),large=$('large'),frame=$('viewFrame');
let sequence=[],idx=0,timer=0,zoomed=false,x=0,y=0,start=null;
function playing(on){
 clearTimeout(timer);timer=0;
 $('clock').classList.remove('run');void $('clock').offsetWidth;
 if(on&&sequence.length>1){
  timer=setTimeout(()=>{if(idx===sequence.length-1)playing(false);else move(1)},4800);$('clock').classList.add('run')
 }
 updateScore();
 svg('play',timer?'pause':'play',timer?'暂停放映':'自动放映');
}
function pan(dx,dy){
 const factor=Math.min(frame.clientWidth/large.naturalWidth,frame.clientHeight/large.naturalHeight);
 const bound=(v,d)=>Math.min(Math.max(v,-Math.max(0,d)),Math.max(0,d));
 x=bound(dx,(large.naturalWidth*factor*2.35-frame.clientWidth)/2);
 y=bound(dy,(large.naturalHeight*factor*2.35-frame.clientHeight)/2);
 large.style.transform='translate('+x+'px,'+y+'px) scale(2.35)'
}
function zoom(on){zoomed=on;frame.classList.toggle('zoomed',on);
 if(on){playing(false);pan(0,0)}else{large.style.transform='';x=y=0}
 svg('zoom',on?'minus':'plus',on?'还原':'放大')
}
function favState(){
 let yes=favorites.has(sequence[idx]);press($('fav'),yes);
 $('fav').title=$('fav').ariaLabel=yes?'取消收藏':'收藏';
}
function move(step){
 idx=(idx+step+sequence.length)%sequence.length;
 const n=sequence[idx];zoom(false);large.src=path(n);large.alt=describe(n);$('description').textContent=describe(n);
 $('count').textContent=String(idx+1).padStart(2,'0')+' / '+sequence.length;
 favState();playing(!!timer);
 const preload=new Image();preload.src=path(sequence[(idx+1)%sequence.length])
}
function openViewer(items,n,auto=false){
 if(!items.length)return;stopPreview();sequence=items.slice();idx=Math.max(0,sequence.indexOf(n));
 ['play','next','prev'].forEach(id=>$(id).hidden=sequence.length<2);view.showModal();move(0);playing(auto);$('close').focus()
}
$('play').onclick=()=>{zoom(false);if(!timer&&idx===sequence.length-1){idx=0;move(0)}playing(!timer)};
$('fav').onclick=()=>{const n=sequence[idx];favorites.has(n)?favorites.delete(n):favorites.add(n);save('fav',[...favorites]);favState()};
$('next').onclick=()=>move(1);$('prev').onclick=()=>move(-1);$('zoom').onclick=()=>zoom(!zoomed);
$('close').onclick=()=>view.close();view.onclose=()=>{playing(false);zoom(false);render()};
view.onkeydown=e=>{if(e.key==='ArrowLeft')move(-1);else if(e.key==='ArrowRight')move(1);else if(e.code==='Space'){e.preventDefault();$('play').click()}};
frame.onpointerdown=e=>{if(!e.isPrimary)return;frame.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY,x,y]};
frame.onpointermove=e=>{if(start&&zoomed&&e.isPrimary)pan(start[2]+e.clientX-start[0],start[3]+e.clientY-start[1])};
frame.onpointerup=e=>{if(!start||!e.isPrimary)return;let dx=e.clientX-start[0],dy=e.clientY-start[1];start=null;
 if(!zoomed&&Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy))move(dx<0?1:-1);else if(Math.hypot(dx,dy)<8&&large.naturalWidth)zoom(!zoomed)
};frame.onpointercancel=()=>start=null;
const stops=[
 [106,226,'湖光',88,'岸边的雪还没化，浅水里的石头却清清楚楚。'],
 [277,115,'冰瀑',125,'从林间望过去，一束阳光刚好落在瀑布前。'],
 [361,224,'山影',140,'低头看湖，雪山从水里又长了一遍。'],
 [555,154,'林间',126,'雪堆里钻出一个小脑袋，接着就往树下跑去。']
];
function showStop(i){
 const [,,title,n,caption]=stops[i];$('stopTitle').textContent=title;$('stopCaption').textContent=caption;
 $('stopPic').replaceChildren(tile(n,stops.map(a=>a[3])));
 all('#stops button').forEach((b,j)=>press(b,i===j))
}
stops.forEach(([x,y,title],i)=>{let b=document.createElement('button');b.textContent=title;b.style.left=x/6.6+'%';b.style.top=y/4.1+'%';b.onclick=()=>showStop(i);$('stops').append(b)});showStop(0);
const covers=[105,88,132,149];
function changeCover(i){
 let img=$('scene').children[i];const select=()=>{if($('scene').dataset.chosen!=i)return;
 all('.layer').forEach((el,j)=>el.classList.toggle('selected',j===i));
 all('#scenes button').forEach((el,j)=>press(el,j===i))};
 $('scene').dataset.chosen=i;
 if(img.complete&&img.naturalWidth)select();else{img.onload=select;img.src=path(covers[i])}
}
covers.forEach((n,i)=>{let b=document.createElement('button'),im=new Image();im.src=(window.travelThumbs?.[n]||path(n));im.alt=describe(n);b.append(im);b.title='切换封面 · '+describe(n);b.onclick=()=>changeCover(i);press(b,i===0);$('scenes').append(b);
 if(i){let layer=new Image();layer.className='layer';layer.alt='';$('scene').append(layer)}
});
const menu=open=>{$('bar').classList.toggle('open',open);$('menu').setAttribute('aria-expanded',String(open));svg('menu',open?'close':'menu',open?'关闭导航':'展开菜单')};
const mix=open=>{$('sound').setAttribute('aria-expanded',String(open));$('mix').hidden=!open};
$('menu').onclick=()=>{mix(false);menu(!$('bar').classList.contains('open'))};
$('sound').onclick=()=>{menu(false);mix($('mix').hidden)};
document.addEventListener('click',e=>{if(!e.target.closest('#mix,#sound'))mix(false);if(!e.target.closest('#menu'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){mix(false);menu(false)}});
if(!document.fullscreenEnabled)$('full').hidden=true;
$('full').onclick=async()=>{try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch{toast('当前浏览器不支持全屏')}};
document.onfullscreenchange=()=>{let yes=!!document.fullscreenElement;svg('full',yes?'shrink':'full',yes?'退出全屏':'进入全屏')};
const nav=all('#nav a'),sections=nav.map(a=>$(a.hash.slice(1)));
function scrollPage(){
 const y=window.scrollY;$('bar').classList.toggle('solid',y>50);
 $('progress').style.width=100*y/Math.max(1,document.documentElement.scrollHeight-innerHeight)+'%';
 let i=0;sections.forEach((s,j)=>{if(s.getBoundingClientRect().top<innerHeight*.32)i=j});
 nav.forEach((a,j)=>a.classList.toggle('current',i===j));
 if(!reduce&&y<innerHeight)$('scene').style.transform='translateY('+y*.16+'px)'
}
addEventListener('scroll',scrollPage,{passive:true});scrollPage();
if('IntersectionObserver'in window){
 const show=new IntersectionObserver(events=>events.forEach(e=>{if(e.isIntersecting){e.target.classList.add('revealed');show.unobserve(e.target)}}),{rootMargin:'130px'});
 all('.reveal').forEach(el=>show.observe(el));document.body.classList.add('js')
}
const canvas=$('snow'),ctx=canvas.getContext('2d');let flakes=[],raf=0,last=0,visible=true;
function resize(){
 const ratio=Math.min(2,window.devicePixelRatio||1),w=canvas.clientWidth,h=canvas.clientHeight;
 canvas.width=w*ratio;canvas.height=h*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);
 flakes=Array.from({length:Math.round(w*h/9500)+15},()=>({x:Math.random()*w,y:Math.random()*h,r:.45+Math.random()**3*1.8,a:.22+Math.random()*.58,t:Math.random()*6.28}));
}
function draw(time){
 if(!visible||document.hidden||!$('snowSwitch').checked){raf=0;return}
 raf=requestAnimationFrame(draw);
 if(time-last<30)return;
 const dt=Math.min(.08,(time-last)/1000);last=time;
 const w=canvas.clientWidth,h=canvas.clientHeight;
 ctx.clearRect(0,0,w,h);ctx.fillStyle='#fff';
 flakes.forEach(f=>{
  f.y+=dt*(10+f.r*11);f.x+=dt*(6+Math.sin(f.t+time*.0008)*10);
  if(f.x>w+3)f.x=-3;if(f.y>h+3){f.y=-3;f.x=Math.random()*w}
  ctx.globalAlpha=f.a;ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fill()
 });
}
function startSnow(){if(!raf)raf=requestAnimationFrame(draw);canvas.style.opacity=$('snowSwitch').checked?1:0}
$('snowSwitch').checked=!reduce;$('snowSwitch').onchange=startSnow;resize();startSnow();
addEventListener('resize',()=>{resize();if(zoomed)pan(x,y)});
document.addEventListener('visibilitychange',startSnow);
if('IntersectionObserver'in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;startSnow()}).observe($('home'));
const music=new Audio();
music.loop=true;
const orchestra=createWinterScore();
let enabled=true,preview=0,previewIndex=0,localTrack=false;
function volume(){const level=Number($('volume').value)/100;music.volume=level*.8;orchestra.setVolume(level*1.05)}
$('volume').oninput=volume;volume();
function audioUI(){
 
 $('musicSwitch').checked=enabled;$('sound').classList.toggle('on',!!preview||!!timer&&enabled||!music.paused); svg('filmSound',enabled?'volume':'mute',enabled?'关闭配乐':'开启配乐');press($('filmSound'),enabled);

}
async function toggleAudio(item,yes){
 if(yes){try{await item.play()}catch{toast('无法播放这段声音，请检查音频格式。')}}
 else item.pause();
 audioUI()
}
function haltScore(){
 orchestra.stop();if(!music.paused)music.pause();
}
function scoreFrame(photo,step){
 if(!enabled)return;
 if(localTrack){
  if(music.paused)toggleAudio(music,true)
 }else{
  try{orchestra.play(photo,step)}catch{
   enabled=false;audioUI();toast('当前浏览器未能启用互动配乐。')
  }
 }
}
function stopPreview(){
 if(preview)clearInterval(preview);preview=0;$('previewScore').textContent='试听配乐';haltScore();audioUI()
}
function updateScore(){
 if(timer&&enabled)scoreFrame(sequence[idx],idx);
 else haltScore();
 audioUI()
}
function setMusic(on){
 enabled=on;
 if(!enabled)stopPreview();
 if(enabled&&Number($('volume').value)===0){$('volume').value='50';volume()}
 updateScore()
}
$('filmSound').onclick=()=>setMusic(!enabled);
$('musicSwitch').onchange=()=>setMusic($('musicSwitch').checked);
$('previewScore').onclick=()=>{
 if(preview){stopPreview();return}
 setMusic(true);previewIndex=0;
 const sample=()=>{scoreFrame(best[previewIndex],previewIndex);previewIndex=(previewIndex+1)%best.length};
 preview=setInterval(sample,4800);sample();$('previewScore').textContent='暂停试听';audioUI()
};
$('selectMusic').onclick=()=>$('musicFile').click();
$('musicFile').onchange=()=>{
 const f=$('musicFile').files[0];if(!f)return;stopPreview();if(localTrack)URL.revokeObjectURL(music.src);
 localTrack=true;music.src=URL.createObjectURL(f);$('musicName').textContent=f.name;$('musicFile').value='';$('restoreScore').hidden=false;
 $('previewScore').click()
};
$('restoreScore').onclick=()=>{
 stopPreview();if(localTrack)URL.revokeObjectURL(music.src);localTrack=false;music.removeAttribute('src');
 $('musicName').textContent='《湖光慢调》 · 随画面实时演奏';$('restoreScore').hidden=true;setMusic(true)
};
music.onpause=music.onplaying=audioUI;
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){if(timer)playing(false);if(preview)stopPreview();}
});
audioUI();

function validNote(n){return n&&typeof n.author==='string'&&n.author.length<=20&&typeof n.body==='string'&&n.body.trim()&&n.body.length<=500&&typeof n.date==='string'&&/^\d{4}-\d\d-\d\d$/.test(n.date)}
let notes=read('notes').filter(validNote);
if(!canSave)$('storageHint').textContent='当前浏览器无法保存，请在离开前导出留言。';
function showNotes(){
 $('export').hidden=notes.length===0;
 $('entries').replaceChildren(...notes.map((n,i)=>{
 const el=document.createElement('article'),a=document.createElement('strong'),d=document.createElement('small'),p=document.createElement('p'),b=document.createElement('button');
 a.textContent=n.author||'旅人';d.textContent='　'+n.date;p.textContent=n.body;b.textContent='删除';
 b.onclick=()=>{if(confirm('删除这条本地留言？')){notes.splice(i,1);save('notes',notes);showNotes()}};
 el.append(b,a,d,p);return el
 }))
}
$('form').onsubmit=e=>{
 e.preventDefault();const body=$('body').value.trim();if(!body){$('body').focus();return}
 const d=new Date();notes.unshift({author:$('author').value.trim(),body,date:new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)});
 if(save('notes',notes))toast('已保存在这个浏览器里');else toast('请导出留言保存');
 showNotes();$('form').reset()
};
$('export').onclick=()=>{
 const a=document.createElement('a');a.download='冬日九寨-同行留言.json';
 a.href=URL.createObjectURL(new Blob([JSON.stringify(notes,null,2)],{type:'application/json'}));
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
};
$('import').onclick=()=>$('noteFile').click();
$('noteFile').onchange=async()=>{
 const f=$('noteFile').files[0];if(!f)return;$('noteFile').value='';
 try{
  if(f.size>2e6)throw Error();const input=JSON.parse(await f.text());if(!Array.isArray(input)||!input.every(validNote)||input.length>2000)throw Error();
  let count=0;for(let {author,body,date} of input){if(!notes.some(n=>n.author===author&&n.body===body&&n.date===date)){notes.push({author,body,date});count++}}
  notes.sort((a,b)=>b.date.localeCompare(a.date));save('notes',notes);showNotes();toast('新增 '+count+' 条留言')
 }catch{toast('请选择从本留言簿导出的 JSON 文件。')}
};
showNotes();

/* 湖光慢调 · Interactive score for four winter landscapes.
   Each photograph selects an instrumental response. The harmony moves once
   per slide. The note bank is rendered on demand, entirely on the device. */
function createWinterScore(){
  const rate=24000, bank=new Map();
  const timbres={
    felt:[[1,.91,2.1],[2.003,.29,1.15],[3.009,.12,.63],[4.017,.053,.33],[5.034,.019,.23]],
    silk:[[1,.81,1.7],[2.001,.24,.98],[3.004,.22,.72],[4.01,.09,.41],[6.013,.052,.19],[7.002,.028,.12]],
    glass:[[1,.81,2.22],[2.003,.15,1.54],[3.004,.056,.83],[4.17,.13,.29],[6.21,.034,.13]],
    bow:[[1,.7,4.7],[1.0035,.29,4.2],[2.001,.15,3.3],[3,.13,3],[4,.066,2.2],[5,.027,1.9]]
  };
  const attack={felt:.009,silk:.004,glass:.014,bow:.52};
  function voice(kind,midi){
    const key=kind+midi;
    if(bank.has(key))return bank.get(key);
    const freq=440*2**((midi-69)/12),sustain=kind==='bow';
    const size=Math.floor(rate*(sustain?5.1:4.2));
    const y=new Float32Array(size);
    for(let [ratio,power,decay] of timbres[kind]){
      const theta=2*Math.PI*freq*ratio/rate;
      if(theta>2.9)continue;
      const fade=Math.exp(-1/(rate*decay)),r=fade*Math.cos(theta),q=fade*Math.sin(theta);
      let a=power,b=0;
      for(let i=0;i<size;i++){
        y[i]+=b;const temp=a*r-b*q;b=a*q+b*r;a=temp;
      }
    }
    const rise=1/(rate*attack[kind]),end=sustain?1.55:.64;
    for(let i=0;i<size;i++){
      const k=Math.min(1,i*rise,(size-i)/(rate*end));y[i]*=k*k*(3-2*k)
    }
    if(bank.size>=58)bank.delete(bank.keys().next().value);
    bank.set(key,y);return y
  }
  // Original 20-phrase arc in D, with suspended voicings and an open fifth.
  const chords=[
   [38,57,64,66,69],[35,54,62,66,69],[31,50,59,62,69],[33,52,59,62,64],
   [42,57,61,64,69],[31,50,57,59,66],[40,55,59,62,66],[33,52,57,61,71],
   [35,54,61,62,69],[30,49,57,61,64],[31,50,59,62,66],[38,57,62,64,69],
   [28,50,55,59,66],[35,54,57,62,66],[31,50,57,62,71],[33,52,59,62,69],
   [42,57,61,64,69],[31,50,59,62,69],[33,52,57,62,64],[38,57,62,66,69]
  ];
  function render(photo,step){
    const s=((step%20)+20)%20, ch=chords[s], len=rate*5.65|0;
    const left=new Float32Array(len),right=new Float32Array(len);
    function tone(kind,n,time,vel,pan){
      const start=Math.round(rate*time),wave=voice(kind,n);
      let l=vel*Math.sqrt(.5-pan*.5),r=vel*Math.sqrt(.5+pan*.5);
      const until=Math.min(wave.length,len-start);
      for(let j=0;j<until;j++){left[start+j]+=wave[j]*l;right[start+j]+=wave[j]*r}
    }
    tone('bow',ch[0],.012,.155,-.12);
    tone('bow',ch[1],.13,.061,.29);
    tone('felt',ch[0]+12,.018,.155,-.25);
    tone('felt',ch[1],.425,.12,-.21);
    tone('felt',ch[2],.808,.155,.1);
    tone('felt',ch[3],1.61,.132,-.15);
    const ice=(photo>=75&&photo<=82)||[122,123,125,129,130,131,132,133,134,135,151,152].includes(photo);
    const grove=[73,118,119,120,121,124,126,127,128,150,155,156].includes(photo);
    const light=photo===72||(photo>=83&&photo<=101);
    if(s===19){
      tone('felt',66,.85,.14,.23);tone('felt',69,1.22,.12,.11);tone('glass',74,1.64,.083,.33)
    }else if(ice){
      tone('glass',ch[3]+12,.18,.088,.47);tone('glass',ch[2]+12,1.23,.078,-.42);
      tone('felt',ch[4],2.45,.14,.19);tone('glass',ch[1]+12,3.24,.08,.4);
    }else if(grove){
      tone('silk',ch[3],.12,.15,.25);tone('silk',ch[4],1.21,.145,.32);
      tone('silk',ch[2]+12,1.82,.095,.16);tone('silk',ch[4],2.43,.12,-.12);
      tone('felt',ch[2],3.23,.12,-.28);
    }else if(light){
      tone('silk',ch[4],.04,.11,.44);tone('felt',ch[2]+12,1.24,.148,.36);
      tone('glass',ch[3]+12,2.01,.062,.21);tone('felt',ch[4],2.8,.116,.11);
      tone('silk',ch[3],3.61,.08,.22)
    }else{
      tone('bow',ch[2],.6,.079,.26);tone('felt',ch[4],.048,.178,.15);
      tone('felt',ch[3],2.414,.158,.25);tone('felt',ch[s%2?2:1]+12,3.22,.12,.1)
    }
    for(let i=0;i<len;i++){
      if(i>7291)left[i]+=.155*right[i-7291]+.09*left[i-3641];
      if(i>9329)right[i]+=.15*left[i-9329]+.103*right[i-5261];
    }
    for(let i=0;i<len;i++){
      const env=Math.min(1,(len-i)/(rate*1.32));
      left[i]=Math.tanh(left[i]*1.42)*env;right[i]=Math.tanh(right[i]*1.42)*env;
    }
    return [left,right]
  }
  let ctx=null,master=null,active=null,level=.32;
  function stop(){
    if(!ctx||!active)return;
    const t=ctx.currentTime;active.fade.gain.cancelScheduledValues(t);
    active.fade.gain.setTargetAtTime(0,t,.09);active.src.stop(t+.54);active=null
  }
  function play(photo,step){
    const Context=window.AudioContext||window.webkitAudioContext;
    if(!Context)throw Error('audio');
    if(!ctx){ctx=new Context();master=ctx.createGain();master.gain.value=level;master.connect(ctx.destination)}
    if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{});
    const channels=render(photo,step),buffer=ctx.createBuffer(2,channels[0].length,rate);
    channels.forEach((v,i)=>buffer.getChannelData(i).set(v));
    const src=ctx.createBufferSource(),fade=ctx.createGain();src.buffer=buffer;
    src.connect(fade);fade.connect(master);src.onended=()=>{src.disconnect();fade.disconnect()};
    if(active&&ctx.currentTime-active.started<4.35)stop();
    const started=ctx.currentTime;active={src,fade,started};src.start(started)
  }
  function setVolume(v){level=v;if(master)master.gain.setTargetAtTime(level,ctx.currentTime,.035)}
  return {play,stop,setVolume,render,rate}
}

