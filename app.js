// Insert the ten photo names, titles and notes here.
const memories = [
 ["1.jpg","A quiet moment","Those glasses, those long sleeves, and the softest little corner of my sky.",24],
 ["2.jpg","The smile you hide","You can tuck that smile into your sleeve. I’d still spot it from the moon.",22],
 ["20.jpeg","A pocket of sunshine","Yellow suits you. So does that tiny flower tucked into your hair.",23],
 ["18.jpeg","My favourite plot twist","You look so serious here. Now I really want to be the one who makes you laugh.",23],
 ["16.jpeg","That wink","One wink and I’ve completely forgotten what I was going to say. Again.",24],
 ["6.jpg","One earbud each?","I’d love to hear whatever you’re listening to. Save the other earbud for me.",6],
 ["12.png","A little wish","Whatever made you smile like that, I hope you get a little more of it tomorrow.",14],
 ["1.jpg","Peekaboo","You only showed up in half the frame and somehow took over the whole picture.",26],
 ["9.jpg","That little glow","You’re holding a tiny flame, and all I can think about is how bright your eyes are.",12],
 ["11.png","A heart for a heart","You made one with your hands. I made one out of photographs for you.",7]
];
const asset=p=>p;
const $=id=>document.getElementById(id), cam=$('camera'), card=$('card'), viewer=$('viewer'), gallery=$('collection'), pic=card.querySelector('img'), lens=cam.querySelector('img'), sound=$('audio');
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
let index=0,total=0,state,sequence=0,angle=8,drag=null,manualUntil=0,audioCtx;
const pad=n=>String(n).padStart(2,'0')

const load=p=>{let img=new Image;img.src=asset(p);return img}
const frames=Array.from({length:13},(_,i)=>load('art/'+pad(i)+'.webp')),photos=memories.map(m=>load('photos/'+m[0]))


function setPic(el,i){el.src=photos[i].src;el.style.objectPosition='50% '+memories[i][3]+'%';el.alt=memories[i][1]}
setPic(document.querySelector('.left img'),2);setPic(document.querySelector('.right img'),1)
;[[29,27,23],[31,24,11],[69,68,28],[72,65,13],[8,67,20],[91,29,18],[28,83,12],[75,80,17],[23,15,16],[65,32,18]].forEach(([x,y,w],i)=>{
let e=document.createElement('div');e.className='spark';e.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'px;animation-delay:-'+i*.38+'s;'+(i%2?'background:#f68a94':'');$('scraps').append(e)})
function turn(i){angle=Math.min(12,Math.max(0,i));lens.src=frames[angle].src}
turn(8)
setInterval(()=>{if(!reduced&&state==='home'&&!drag&&Date.now()>manualUntil){let target=6+Math.round(4*Math.sin(performance.now()/1800));if(angle!==target)turn(angle+Math.sign(target-angle))}},90)
function gesture(el,move,tap){
 el.onpointerdown=e=>{if(e.button!==0)return;el.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,a:angle,moved:false}}
 el.onpointermove=e=>{if(!drag||!el.hasPointerCapture(e.pointerId))return;let x=e.clientX-drag.x;if(Math.hypot(x,e.clientY-drag.y)>9){drag.moved=true;move(x)}}
 el.onpointercancel=()=>drag=null
 el.onpointerup=()=>{const ok=drag&&!drag.moved;drag=null;if(ok)tap()}
 el.onclick=e=>{if(!e.detail)tap()}
}
gesture(cam,x=>{turn(drag.a+Math.round(x/16));manualUntil=Date.now()+1800},()=>{if(state==='home')shoot()})
gesture(card,()=>{if(state==='develop')reveal()},()=>{if(state==='develop')reveal();else if(['photo','review'].includes(state))flip()})
function clickSound(){
 if(sound.ariaPressed==='false')return
 try{
 let ctx=audioCtx??=new (window.AudioContext||window.webkitAudioContext)();ctx.resume()
 for(let [delay,time,vol,hz] of [[0,.046,.38,2600],[.08,.065,.28,1300],[.19,.54,.1,420]]){
 let b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*time),ctx.sampleRate),d=b.getChannelData(0)
 for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,.7)
 let src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain()
 f.frequency.value=hz;g.gain.value=vol;src.buffer=b;src.connect(f).connect(g).connect(ctx.destination);src.start(ctx.currentTime+delay)
 }
 }catch{}
}
sound.onclick=()=>{let on=sound.ariaPressed!=='true';sound.ariaPressed=String(on);$('waves').setAttribute('d',on?'M16 8q4 4 0 8m3-11q7 7 0 14':'M17 9l6 6m0-6-6 6');if(on)clickSound()}
function screen(s,h='',a='',fn=null,b='',fn2=null){
 state=document.body.dataset.state=s;drag=null;viewer.hidden=!['develop','photo','review','auto'].includes(s);gallery.hidden=s!=='album'
 $('count').textContent=total+' / 10';$('album').disabled=s==='print';$('album').style.visibility=s==='album'?'hidden':'visible'
 $('hint').textContent=h
 function button(id,txt,cb){let el=$(id);el.hidden=!txt;el.innerHTML=txt;el.onclick=cb}
 button('action',a,fn);button('second',b,fn2)
}
const icon='<svg viewBox="0 0 24 24"><use href="#shutter"/></svg>'
function home(){
 sequence++;turn(7);screen('home','',icon+(total===10?'Start again':'Take a photo'),()=>shoot(),'Print all 10   ✦',()=>shoot(true))
}
function anim(el,keys,duration,delay=0){return el.animate(keys,{duration:reduced?1:duration,delay:reduced?0:delay,easing:'cubic-bezier(.2,.75,.3,1)'})}
function setup(i,ready){
 index=i;card.style.transition='none';card.className=ready?'ready':'';setPic(pic,i);$('note').textContent=memories[i][2];$('caption').textContent=ready?memories[i][1]:'Shake me!';$('number').textContent='MEMORY  '+pad(i+1)+' / 10';card.offsetWidth;card.style.transition=''
}
const wait=t=>new Promise(r=>setTimeout(r,t))
async function shoot(auto=false){
 if(state==='print')return
 let run=++sequence;if(total===10||auto)total=0
 turn(6);clickSound();screen('print','Printing…')
 anim($('light'),[{opacity:0},{opacity:.87,offset:.09},{opacity:0}],490)
 await anim($('paper'),[{transform:'translateY(-100%)'},{transform:'translateY(0)'}],850,230).finished
 if(sequence!==run)return
 if(auto){
 for(let i=0;i<10;i++){
 setup(i,true);total=i+1;screen('auto','Memory '+pad(total)+' of 10','',null,'Stop printing',home)
 if(i)clickSound()
 anim(viewer,[{transform:'translateY(65%) rotate(18deg) scale(.3)',opacity:0},{transform:'rotate(-5deg) scale(1.03)',offset:.7,opacity:1},{transform:'none'}],480)
 await wait(1070);if(sequence!==run)return
 await anim(viewer,[{transform:'none'},{transform:'translateX(-80%) rotate(-24deg) scale(.45)',opacity:0}],230).finished
 if(sequence!==run)return
 }
 album();return
 }
 setup(total,false)
 screen('develop','Swipe the print or tap below','Shake to develop',reveal)
 anim(viewer,[{transform:'translateY(23%) scale(.48) rotateX(20deg)'},{transform:'translateY(0) scale(1.04) rotate(-4deg)',offset:.75},{transform:'none'}],640)
}
function reveal(){
 if(state!=='develop')return
 total=index+1;card.classList.add('ready');$('caption').textContent=memories[index][1]
 anim(card,[-3,9,-11,10,-8,7,-3].map(r=>({transform:'rotate('+r+'deg) translateX('+r*1.6+'px)'})),690)
 screen('photo','Tap the photo to read the note',total===10?'See our heart ♡':icon+'Next photo',()=>total===10?album():shoot(),'Read the note',flip)
}
function flip(){
 let back=card.classList.toggle('flip');$('second').textContent=back?'See the photo':'Read the note';$('hint').textContent=back?'Tap to turn it over':'Tap the photo to read the note'
}
function review(i){setup(i,true);screen('review','Tap the photo to read the note','Back to album',album,'Read the note',flip);anim(viewer,[{transform:'scale(.4)'},{transform:'none'}],420)}
const positions=[[25,1,-10],[55,1,9],[5,19,-13],[28,23,5],[51,23,-5],[74,19,13],[16,43,-9],[40,46,2],[63,43,10],[40,69,-5]]
function album(){
 sequence++;gallery.replaceChildren()
 screen('album',total===10?'Ten little moments, one big heart.':total?'Tap a print to open it':'Your first print will go here.',total===10?'Back to camera':'Continue shooting',home,total===10?'Replay all 10':'Print all 10',()=>shoot(true))
 positions.forEach(([x,y,r],i)=>{
 if(i>=total)return
 let el=document.createElement('button');el.className='print';el.style.cssText='left:'+x+'%;top:'+y+'%;rotate:'+r+'deg'
 el.innerHTML='<img draggable="false"><svg viewBox="0 0 24 24"><use href="#heart"/></svg>'
 setPic(el.firstChild,i);el.onclick=()=>review(i);gallery.append(el)
 anim(el,[{opacity:0,transform:'translateY(160px) scale(.15) rotate(45deg)'},{opacity:1,transform:'none'}],530,i*80).fill='backwards'
 })
}
$('album').onclick=album
document.onkeydown=e=>{if(e.key==='Escape'&&state!=='print')state==='review'?album():home()}
home()
