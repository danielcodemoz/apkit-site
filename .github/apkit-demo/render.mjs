// Render the test-device walkthrough offline. Coordinates are in native application pixels.
import {readFileSync,writeFileSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import graphics from './studio/node_modules/@napi-rs/canvas/index.js'
const {createCanvas,loadImage}=graphics
const lang=process.argv[2],pt=lang==='pt',name='apkit-'+lang
const [frames,taps]=JSON.parse(readFileSync('shots/timeline.json'))
for(const shot of frames)shot[1]=await loadImage('shots/'+shot[1])
const captions=[
  [0,'Consulte o estado do telemóvel','Check the phone status'],
  [3.35,'Instale o APK','Install the APK'],
  [7.34,'Abra a aplicação','Launch the app'],
  [9.9,'Filtre os registos por palavra','Filter logs by keyword'],
  [14.05,'Exporte o resultado em TXT','Export the results as TXT'],
  [16.3,'Explore as pastas do telemóvel','Browse the phone folders'],
  [20.45,'Escolha entre oito temas','Choose from eight themes']
]
const camera=[
  [0,1,0,0],[.52,1,0,0],[1.52,1.6,473,35],[2.52,1.6,473,35],[3.2,1,0,0],
  [3.75,1,0,0],[4.98,1.92,610,0],[8.55,1.92,610,0],[9.66,1,0,0],
  [10.15,1,0,0],[11.29,2,0,32],[13.17,2,0,32],[14.39,1.79,565,50],[15.6,1.79,565,50],
  [16.23,1,0,0],[16.81,1,0,0],[17.95,1.85,0,170],[19.18,1.85,0,170],[20.34,1,0,0],
  [21,1,0,0],[22,1.41,64,110],[23.45,1.41,64,110],[24.4,1,0,0],[26,1,0,0]
]
const points=[[0,573,346],[1.65,931,216],[2.43,931,216]]
for(const [t,x,y] of taps)points.push([t,x,y],[t+.32,x,y])
points.push([25.87,573,346])
function at(track,t){
  let i=0
  while(track[i+1]?.[0]<=t)i++
  const a=track[i],b=track[i+1]||a
  const u=a===b?0:(1-Math.cos(Math.PI*(t-a[0])/(b[0]-a[0])))/2
  return a.slice(1).map((x,j)=>x+(b[j+1]-x)*u)
}
const canvas=createCanvas(1280,800),c=canvas.getContext('2d')
const strip=createCanvas(1296,1080),grid=strip.getContext('2d')
const ff=spawn('./studio/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',[
  '-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1280x800','-r','30','-i','pipe:0',
  '-an','-c:v','libx264','-preset','fast','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart',name+'.mp4'
],{stdio:['pipe','inherit','inherit']})
const done=once(ff,'close')
let current=0,k=0
for(let f=0;f<780;f++){
  const t=f/30,[z,left,top]=at(camera,t),[x,y]=at(points,t)
  while(frames[current+1]?.[0]<=t) current++
  c.save()
  c.scale(z,z); c.translate(-left,-top)
  c.drawImage(frames[current][1],0,0)
  for(const [time,m,n] of taps){
    const d=(t-time)/.51
    if(d<0||d>=1) continue
    c.beginPath();c.arc(m,n,(12+d*29)/z,0,Math.PI*2)
    c.strokeStyle='rgba(239,159,5,'+(1-d)+')';c.lineWidth=4/z;c.stroke()
  }
  c.translate(x,y);c.scale(1/z,1/z)
  c.beginPath();c.arc(0,0,20,0,Math.PI*2);c.fillStyle='#ffca386e';c.fill()
  c.beginPath();c.moveTo(-6,-10);c.lineTo(12,3);c.lineTo(4,4);c.lineTo(-1,12);c.closePath()
  c.lineWidth=3;c.strokeStyle='white';c.stroke();c.fillStyle='#07524e';c.fill()
  c.restore()
  if(t>25.47){c.globalAlpha=(1-Math.cos(Math.PI*Math.min(1,(t-25.47)/.48)))/2;c.drawImage(frames[0][1],0,0);c.globalAlpha=1}
  const cap=captions.findLastIndex(a=>a[0]<=t)
  const label=captions[cap][pt?1:2]
  const a=Math.min(1,(t-captions[cap][0])*5,((captions[cap+1]?.[0]??24.6)-t)*5)
  if(a>0){
    c.save()
    c.font='bold 33px "Segoe UI"'
    const w=Math.ceil(c.measureText(label).width)+90
    c.translate((1280-w)/2,664+14*(1-a));c.globalAlpha=a
    c.fillStyle='#073e39';c.beginPath();c.roundRect(0,0,w,78,39);c.fill()
    c.lineWidth=2;c.strokeStyle='#8bc6b5';c.stroke()
    c.fillStyle='#ffce51';c.beginPath();c.arc(36,39,10,0,Math.PI*2);c.fill()
    c.fillStyle='#fffdf6';c.textBaseline='middle';c.fillText(label,59,37);c.restore()
  }
  if(f===21)writeFileSync(name+'.webp',canvas.toBuffer('image/webp',88))
  if([21,58,112,162,239,355,393,447,554,628,695,750].includes(f)){
    grid.drawImage(canvas,k%3*432,Math.floor(k/3)*270,432,270);k++
  }
  if(!ff.stdin.write(canvas.data()))await once(ff.stdin,'drain')
}
ff.stdin.end()
assert.equal((await done)[0],0)
writeFileSync('tour-review.jpg',strip.toBuffer('image/jpeg',87))
console.log('Recorded 26 s',readFileSync(name+'.mp4').length,'bytes')
