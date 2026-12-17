const projects = [
  {name:"Fild'or", id:'fildor', category:'E-commerce', description:'Handmade crochet flowers and keepsakes', url:'https://fildor.art'},
  {name:'Cool Brat', id:'coolbrat', category:'E-commerce', description:'Die-cut vinyl stickers', url:'https://coolbrat.store'},
  {name:'Élavie Parfums', id:'elavie', category:'E-commerce', description:'Single-product perfume store', url:'demos/elavie.html'},
  {name:'Sachdeva Institute', id:'sachdeva', category:'Institute', description:'One-on-one online tutoring', url:'https://sachdevainstitute.site'}
]
const $ = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const nav = $('nav'), active = $('[aria-current]')

function indicate(link = active) {
  const marker = nav.firstElementChild
  marker.style.width = link.offsetWidth+'px'
  marker.style.transform = 'translate('+link.offsetLeft+'px,'+link.offsetTop+'px)'
}
for(const a of all('nav a')){
  a.onmouseenter = a.onfocus = ()=>indicate(a)
  a.onblur = ()=>indicate()
}
nav.onmouseleave = ()=>indicate()
new ResizeObserver(()=>indicate()).observe(nav)
const header=$('header')
let compact=false
function scrollHeader(){
  const next=scrollY>35
  if(next===compact) return
  compact=next
  header.classList.toggle('compact',compact)
}
addEventListener('scroll',scrollHeader,{passive:true})
scrollHeader()

function image(project,lazy=false){
  const img = new Image()
  img.decoding="async"
  if(lazy) img.loading="lazy"
  img.alt = project.name+' homepage'
  img.src = 'assets/'+project.id+'.jpg'
  return img
}
function carousel(){
  const slides=$('.slides'), images=projects.map((p,i)=>image(p,i>0))
  slides.append(...images)
  const track=document.createElement('div')
  track.className='position'
  track.setAttribute('aria-hidden','true')
  track.style.setProperty('--count',projects.length)
  slides.after(track)
  const [prev,pause,next]=all('.controls button')
  let position=0, playing=!motion.matches, timer, start
  let visible=false
  function schedule(){
    clearTimeout(timer)
    if(visible && playing && !document.hidden) timer=setTimeout(()=>render(1),3000)
  }
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting
    schedule()
  }).observe(slides)
  function render(delta=0){
    position=(position+delta+projects.length)%projects.length
    images.forEach((img,i)=>{
      img.classList.toggle('visible',i===position)
      img.setAttribute('aria-hidden',i!==position)
    })
    track.style.setProperty('--slide',position)
    slides.closest('figure').setAttribute('aria-label','Project '+(position+1)+' of '+projects.length)
    const project=projects[position]
    $('.bar span').textContent=project.url.startsWith('https')?new URL(project.url).hostname:project.name
    $('#caption').innerHTML='<strong>'+project.name+'</strong><small>'+project.category+'</small>'
    pause.classList.toggle('paused',!playing)
    pause.setAttribute('aria-label',playing?'Pause slideshow':'Play slideshow')
    schedule()
  }
  prev.onclick=()=>render(-1)
  next.onclick=()=>render(1)
  pause.onclick=()=>{playing=!playing;render()}
  motion.onchange=()=>{playing=!motion.matches;render()}
  document.addEventListener('visibilitychange',schedule)
  slides.ontouchstart=e=>start=e.touches[0].clientX
  slides.ontouchend=e=>{
    const dx=start-e.changedTouches[0].clientX
    if(Math.abs(dx)>48) render(Math.sign(dx))
  }
  render()
}
function portfolio(){
  const dialog=$('dialog'), stage=$('.stage'), message=$('dialog small')
  const modes=all('.modes button')
  let phone=false, timer
  function resize(){
    const frame=stage.firstChild
    if(!frame || !dialog.open) return
    const available=stage.clientWidth
    const height=stage.clientHeight
    if(!available || !height) return
    // Scale the entire device viewport uniformly, including its scroll area.
    const width=phone ? 390 : 1366
    const phoneHeight={elavie:1060,sachdeva:1000}
    const viewportHeight=phone ? (phoneHeight[frame.dataset.project] || 844) : 960
    const scale=Math.min(available/width,height/viewportHeight,phone ? 1 : Infinity)
    frame.style.width=width+'px'
    frame.style.height=viewportHeight+'px'
    frame.style.transform='translate(-50%, -50%) scale('+scale+')'
    modes.forEach((btn,i)=>btn.setAttribute('aria-pressed',Boolean(i)===phone))
  }
  modes.forEach((btn,i)=>btn.onclick=()=>{phone=Boolean(i);resize()})
  new ResizeObserver(resize).observe(stage)
  $('.close').onclick=()=>dialog.close()
  dialog.onclose=()=>{
    clearTimeout(timer)
    stage.replaceChildren()
  }
  function preview(project,live){
    $('#title').textContent=project.name
    const frame=document.createElement('iframe')
    frame.dataset.project=project.id
    frame.title=project.name+' preview'
    const fallback=live?'Blank preview? Some websites block embedding.':'Could not load this preview. Close it and try again.'
    message.textContent='Loading preview…'
    timer=setTimeout(()=>message.textContent=fallback,12000)
    frame.onerror=()=>{clearTimeout(timer);message.textContent=fallback}
    frame.onload=()=>{
      clearTimeout(timer)
      message.textContent=live?fallback:''
      if(!live && frame.contentDocument){
        const doc=frame.contentDocument
        if(!doc.querySelector('h1')) message.textContent=fallback
        const style=doc.createElement('style')
        style.textContent=`
          .hero{min-height:calc(100svh - 110px)}
          .hero-splash,.bottle-wrap,.silk-waves,.silk-field::after{animation:none!important}
          .stage{overflow:clip}
          .hero-copy,.stage,header{backdrop-filter:none!important}
          @media(max-width:700px){.hero{gap:12px}.hero-copy{padding-block:18px}}
        `
        doc.head.append(style)
      }
    }
    frame.src=project.url
    stage.replaceChildren(frame)
    phone=false
    dialog.showModal()
    resize()
  }
  projects.forEach((p,i)=>{
    const live=p.url.startsWith('https')
    const card=document.createElement('article')
    card.dataset.category=p.category
    card.innerHTML=`
      <div class="row"><small>${p.category}</small></div>
      <h2>${p.name}</h2><p>${p.description}</p>
      <div class="actions"><button class="action" aria-label="Preview ${p.name}">Preview ↗</button></div>`
    card.prepend(image(p,i>1))
    card.querySelector('button').onclick=()=>preview(p,live)
    $('.gallery').append(card)
  })
  for(const filter of all('.filters button')) filter.onclick=()=>{
    all('.filters button').forEach(btn=>btn.setAttribute('aria-pressed',btn===filter))
    all('.gallery article').forEach(card=>card.hidden=filter.textContent!=='All' && filter.textContent!==card.dataset.category)
  }
}
if($('.slides')) carousel()
if($('.gallery')) portfolio()
if($('form')){
  const form=$('form'), brief=form.elements.brief
  brief.oninput=()=>brief.setCustomValidity('')
  form.onsubmit=e=>{
    e.preventDefault()
    if(!brief.value.trim()){
      brief.setCustomValidity('Please describe your website project.')
      return brief.reportValidity()
    }
    const url=new URL($('.inquiry a').href)
    const fields=[url.searchParams.get('text'),form.elements.person.value,form.elements.business.value,brief.value]
    url.searchParams.set('text',fields.map(s=>s.trim()).filter(Boolean).join('\n'))
    location.assign(url)
  }
}

// Start from readable HTML. Only animate elements as they enter, then release them.
if ('IntersectionObserver' in window && !motion.matches) {
  const reveal = new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting) continue
      reveal.unobserve(entry.target)
      entry.target.classList.add('entered')
    }
  },{rootMargin:'0px 0px 32px'})
  all('main > h1,.split > *, .process h2,.columns article,.gallery article,.inquiry > *, .closing > *, .filters').forEach(el=>reveal.observe(el))
}
function syncMotion(){
  document.documentElement.classList.toggle('inactive',document.hidden)
}
document.addEventListener('visibilitychange',syncMotion)
syncMotion()

