(function(){
 const doc=document.documentElement,$=s=>document.querySelector(s);
 function read(k){try{return localStorage.getItem(k)}catch{return null}}function save(k,v){try{localStorage.setItem(k,v)}catch{}}
 let lang=read('apkit-lang')==='en'?'en':'pt',theme=read('apkit-theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
 function applyLang(){doc.lang=lang==='pt'?'pt-MZ':'en';document.querySelectorAll('[data-pt][data-en]').forEach(el=>el.textContent=el.dataset[lang]);$('#lang').innerHTML=lang==='pt'?'<b>PT</b> <span>/</span> EN':'PT <span>/</span> <b>EN</b>';$('#lang').setAttribute('aria-label',lang==='pt'?'Switch to English':'Mudar para português');$('#theme').setAttribute('aria-label',lang==='pt'?'Alternar tema':'Toggle theme');document.title=lang==='pt'?'APKit • Teste aplicações Android no seu telemóvel real':'APKit • Test Android apps on a real phone';save('apkit-lang',lang)}
 function applyTheme(){doc.dataset.theme=theme;$('#theme').textContent=theme==='dark'?'☀':'☾';save('apkit-theme',theme)}
 $('#lang').addEventListener('click',()=>{lang=lang==='pt'?'en':'pt';applyLang()});$('#theme').addEventListener('click',()=>{theme=theme==='dark'?'light':'dark';applyTheme()});applyLang();applyTheme();
 $('#navtoggle').addEventListener('click',()=>{const open=$('#navlinks').classList.toggle('open');$('#navtoggle').setAttribute('aria-expanded',open)});$('#navlinks').addEventListener('click',()=>{$('#navlinks').classList.remove('open');$('#navtoggle').setAttribute('aria-expanded','false')});
 document.querySelectorAll('.theme-choice').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.theme-choice').forEach(n=>{n.classList.toggle('selected',n===b);n.setAttribute('aria-pressed',n===b)});$('#theme-preview').src=b.dataset.src;$('#theme-preview-btn').dataset.image=b.dataset.src}));
 const dialog=$('#lightbox');document.querySelectorAll('.image-button').forEach(b=>b.addEventListener('click',()=>{$('#lightbox-image').src=b.dataset.image;dialog.showModal()}));$('#close-lightbox').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){doc.classList.add('js');const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.08});document.querySelectorAll('.reveal').forEach(x=>io.observe(x));let queued=false;function render(){const y=Math.max(0,Math.min(window.scrollY,650));$('#stage').style.setProperty('--float',(-y*.04)+'px');$('#stage').style.setProperty('--phone-float',(-y*.11)+'px');$('#stage').style.setProperty('--tilt',Math.min(y*.007,4)+'deg');queued=false}window.addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(render)}},{passive:true});render()}
 fetch('downloads.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('not available');return r.json()}).then(d=>{if(d.status!=='available'||!d.url||!/^https:\/\//.test(d.url)||!/^([a-f0-9]{64})$/i.test(d.sha256))return;const btn=$('#download-link');btn.href=d.url;const release=$('#release-version');if(release)release.textContent='v'+d.version;btn.removeAttribute('aria-disabled');const text=btn.querySelector('span');text.dataset.pt='Descarregar ZIP';text.dataset.en='Download ZIP';const detail=$('#download-details');detail.dataset.pt='v'+d.version+' · ZIP '+d.size+' · SHA-256: '+d.sha256;detail.dataset.en=detail.dataset.pt;applyLang()}).catch(()=>{});
})();

// Never replace the working ZIP with an unavailable installer.
(async () => {
  const link = document.getElementById('setup-link');
  if (!link) return;
  try {
    const response = await fetch(link.href, {method:'HEAD', cache:'no-store', redirect:'error'});
    if (response.ok && !/text\/html/i.test(response.headers.get('content-type') || '') && Number(response.headers.get('content-length')) > 4096) {
      link.hidden = false;
      document.getElementById('setup-note').hidden = false;
    }
  } catch { /* Portable release is always available. */ }
})();
