const get = id => document.getElementById(id)
const screenButton = get('full')
screenButton.hidden = !document.fullscreenEnabled
screenButton.onclick = () => {
  if (document.fullscreenElement) document.exitFullscreen()
  else document.documentElement.requestFullscreen().catch(()=>{screenButton.hidden=true})
}
document.onfullscreenchange=()=>{screenButton.textContent=document.fullscreenElement?'Exit full screen':'Full screen ⛶'}

const statusLine=get('status')
function advance(percent) {
  get('progress').value=percent
  statusLine.textContent=percent>=92?'Entering the reef…':'Loading Study Mode · '+Math.floor(percent)+'%'
}
function fail(error) {
  console.error(error)
  get('load').hidden=false
  get('progress').hidden=true
  statusLine.textContent='The reef couldn’t load. Check your connection and try a recent browser with WebGL 2 enabled.'
  get('retry').hidden=false
}
async function play(){
  const canvas=get('reef')
  if(!window.WebGL2RenderingContext || typeof createUnityInstance!=='function') throw new Error('Unity or WebGL unavailable')
  const files=["reef-0.bin","reef-1.bin","reef-2.bin","reef-3.bin","reef-4.bin","reef-5.bin","reef-6.bin","reef-7.bin"]
  let count=0
  const data=await Promise.all(files.map(async file=>{
    const res=await fetch(file+"?v=96-1")
    if (!res.ok) throw new Error(file+' '+res.status)
    const bytes=await res.blob()
    advance(++count*48/files.length)
    return bytes
  }))
  const url=URL.createObjectURL(new Blob(data,{type:'application/octet-stream'}))
  try {
    await createUnityInstance(canvas,{
      dataUrl:url,frameworkUrl:'Player.framework.js.unityweb?v=96-1',codeUrl:'Player.wasm.unityweb?v=96-1',
      companyName:'Gabriel Yanagihara',productName:'One Breath Freediver Study',productVersion:'1.1',
      devicePixelRatio:Math.min(window.devicePixelRatio || 1,1.5),
      showBanner:(message,type)=>type==='error'?fail(message):console.warn(message)
    },n=>advance(48+52*n))
    get('load').hidden=true
    canvas.focus()
  } finally { URL.revokeObjectURL(url) }
}
play().catch(fail)
