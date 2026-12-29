// Load only the recording for the active language, on first use.
function mountApkitTour() {
  const hero = document.querySelector('.hero')
  if (!hero || !('IntersectionObserver' in window)) return
  const chapters = [
    [0, 'Ver o dispositivo', 'Inspect the device'],
    [3.35, 'Instalar e abrir o APK', 'Install and launch the APK'],
    [9.9, 'Filtrar e exportar erros', 'Filter and export logs'],
    [16.3, 'Explorar ficheiros', 'Browse files'],
    [20.45, 'Mudar de tema', 'Switch themes']
  ]
  const svg = path => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + path + '"/></svg>'
  const section = document.createElement('section')
  section.id = 'demonstracao'
  section.setAttribute('aria-labelledby', 'tour-title')
  section.innerHTML = `
    <div class="tour-layout wrap">
      <div class="tour-copy">
        <p class="eyebrow tour-note"></p>
        <h2 id="tour-title"></h2>
        <p class="tour-info"></p>
        <div class="tour-chapters" role="group">
          ${chapters.map(([at], i) => '<button type="button" data-at="'+at+'"><b>0'+(i+1)+'</b><span></span><small>0:'+String(Math.round(at)).padStart(2,'0')+'</small></button>').join('')}
        </div>
      </div>
      <div class="tour-player">
        <video id="apkit-film" width="1280" height="800" autoplay muted playsinline loop preload="none"></video>
        <div class="tour-controls">
          <button type="button" class="tour-play">${svg('M6 4v16l13-8Z')}</button>
          <span class="tour-time">0:00</span>
          <input type="range" min="0" max="1000" value="0">
          <span>0:26</span>
          <button type="button" class="tour-full">${svg('M4 9V4h5M15 4h5v5M4 15v5h5m6 0h5v-5')}</button>
        </div>
      </div>
    </div>`
  const get = selector => section.querySelector(selector)
  const film = get('video')
  if (!film.canPlayType('video/mp4')) return
  const player = get('.tour-player'), toggle = get('.tour-play'), seek = get('input'), full = get('.tour-full')
  const steps = [...section.querySelectorAll('[data-at]')]
  const link = document.createElement('a')
  link.className = 'oss-chip tour-jump'
  link.href = '#demonstracao'
  link.innerHTML = svg('M6 4v16l13-8Z') + '<span></span>'
  hero.querySelector('.oss-chip').before(link)
  document.querySelector('.process-strip').after(section)
  const reduced = matchMedia('(prefers-reduced-motion:reduce)')
  const clock = t => '0:' + String(Math.floor(t)).padStart(2,'0')
  const label = (button, name) => { button.title = name; button.setAttribute('aria-label', name) }
  let visible = false, paused = reduced.matches, blocked = false, lang, target = null
  const tr = (pt,en) => lang === 'pt' ? pt : en

  function timeline() {
    const t = target ?? film.currentTime
    const active = steps.filter(step => Number(step.dataset.at) <= t).pop()
    for (const step of steps) {
      if (active === step) step.setAttribute('aria-current','true')
      else step.removeAttribute('aria-current')
    }
    get('.tour-time').textContent = clock(t)
    seek.value = Math.round(1000 * t / (film.duration || 26))
    seek.setAttribute('aria-valuetext', clock(t) + ' / 0:26')
    seek.style.setProperty('--pos', Number(seek.value) / 10 + '%')
  }
  function buttons() {
    label(toggle, film.paused ? tr('Reproduzir vídeo','Play video') : tr('Pausar vídeo','Pause video'))
    toggle.querySelector('path').setAttribute('d',film.paused ? 'M6 4v16l13-8Z' : 'M5 4h5v16H5zM14 4h5v16h-5z')
    label(full,document.fullscreenElement ? tr('Sair do ecrã inteiro','Exit full screen') : tr('Ecrã inteiro','Full screen'))
  }
  function sync() {
    const shown = (visible || document.fullscreenElement === player || film.webkitDisplayingFullscreen) &&
      !document.hidden && !document.querySelector('dialog[open]') && !section.hidden
    const run = !!shown && !paused && !blocked
    film.autoplay = run
    if (!run) film.pause()
    if (shown && (run || target !== null) && !film.hasAttribute('src')) {
      film.preload = 'metadata'
      film.src = 'https://github.com/danielcodemoz/apkit-site/releases/download/site-demo-029/apkit-' + lang + '.mp4'
    }
    if (run && film.paused) film.play().catch(e => {
      if (e.name === 'NotAllowedError') blocked = true
      buttons()
    })
    buttons()
  }
  function jump(time) {
    target = time
    if (film.readyState >= 1) {
      film.currentTime = Math.min(time, film.duration)
      target = null
    }
    timeline()
  }
  function translate() {
    const next = document.documentElement.lang.startsWith('en') ? 'en' : 'pt'
    if (lang === next) return
    lang = next
    link.querySelector('span').textContent = tr('Ver demonstração','Watch demo')
    get('.tour-note').textContent = tr('Demonstração · 26 s','Walkthrough · 26 s')
    get('.tour-info').textContent = tr('APKit 0.2.9 com um telemóvel simulado.', 'APKit 0.2.9 with a simulated phone.')
    get('h2').textContent = tr('APKit em acção','APKit in action')
    get('.tour-chapters').setAttribute('aria-label',tr('Capítulos do vídeo','Video chapters'))
    steps.forEach((b,i) => { b.querySelector('span').textContent = tr(chapters[i][1],chapters[i][2]) })
    seek.setAttribute('aria-label',tr('Posição no vídeo','Video position'))
    film.setAttribute('aria-label',tr('Demonstração do APKit num dispositivo simulado','APKit walkthrough with a simulated device'))
    film.poster = 'assets/tour-' + lang + '.webp'
    if (film.hasAttribute('src')) {
      target = target ?? film.currentTime
      film.pause()
      film.removeAttribute('src')
      film.load()
    }
    blocked = false
    sync()
  }
  film.muted = true
  film.onloadedmetadata = () => { if (target !== null) jump(target); timeline() }
  film.onplay = film.onpause = buttons
  film.ontimeupdate = timeline
  film.onerror = () => { section.hidden = true; link.hidden = true }
  toggle.onclick = film.onclick = () => { paused = !film.paused; blocked = false; sync() }
  seek.oninput = () => { jump(Number(seek.value) * (film.duration || 26) / 1000); sync() }
  for (const step of steps) step.onclick = () => {
    jump(Number(step.dataset.at))
    paused = blocked = false
    if (!visible) player.scrollIntoView({block:'center',behavior:'instant'})
    sync()
  }
  full.hidden = !player.requestFullscreen && !film.webkitEnterFullscreen
  full.onclick = async () => {
    if (document.fullscreenElement) await document.exitFullscreen()
    else if (player.requestFullscreen) await player.requestFullscreen()
    else film.webkitEnterFullscreen()
  }
  reduced.addEventListener('change', () => { paused = reduced.matches; sync() })
  document.addEventListener('visibilitychange', sync)
  document.addEventListener('fullscreenchange', sync)
  new MutationObserver(translate).observe(document.documentElement, {attributes:true,attributeFilter:['lang']})
  new MutationObserver(sync).observe(document.body, {attributes:true,attributeFilter:['open'],subtree:true})
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio >= .15
    sync()
  }, {threshold:[0,.15]}).observe(player)
  translate()
  timeline()
  if (location.hash === link.hash) section.scrollIntoView({behavior:'instant'})
}
document.addEventListener('DOMContentLoaded',mountApkitTour,{once:true})
