const languageButton = document.querySelector('.language-toggle');
const cvDialog = document.querySelector('.cv-dialog');
const cvFrame = cvDialog.querySelector('iframe');
const cvTitle = document.querySelector('#cv-dialog-title');
const cvOpenFull = document.querySelector('#cv-open-full');

function setLanguage(language) {
  const isEnglish = language === 'en';
  document.documentElement.lang = language;
  document.documentElement.dir = isEnglish ? 'ltr' : 'rtl';
  languageButton.textContent = isEnglish ? 'عربي' : 'EN';
  languageButton.setAttribute('aria-label', isEnglish ? 'Switch to Arabic' : 'التبديل إلى الإنجليزية');
  document.querySelectorAll('[data-ar][data-en]').forEach((element) => {
    const value = element.getAttribute(isEnglish ? 'data-en' : 'data-ar');
    if (value.includes('<')) element.innerHTML = value;
    else element.textContent = value;
  });
  document.title = isEnglish ? 'Maryam Adel - Passionate web developer. Explore my projects and experience.' : document.querySelector('meta[property="og:title"]').content;
  document.querySelector('meta[name="description"]').content = document.title;
  try { localStorage.setItem('maryam-portfolio-language', language); } catch (_) {}
}

languageButton.addEventListener('click', () => {
  setLanguage(document.documentElement.lang === 'ar' ? 'en' : 'ar');
});

document.querySelectorAll('[data-cv-view]').forEach((button) => {
  button.addEventListener('click', () => {
    const title = document.documentElement.lang === 'en' ? button.dataset.titleEn : button.dataset.titleAr;
    cvTitle.textContent = title;
    cvOpenFull.href = button.dataset.cvView;
    cvFrame.src = `${button.dataset.cvView}#toolbar=0&navpanes=0&scrollbar=1`;
    cvDialog.showModal();
  });
});

function closeCvDialog() {
  cvDialog.close();
  cvFrame.src = 'about:blank';
}

document.querySelector('.dialog-close').addEventListener('click', closeCvDialog);
cvDialog.addEventListener('click', (event) => {
  if (event.target === cvDialog) closeCvDialog();
});
cvDialog.addEventListener('close', () => { cvFrame.src = 'about:blank'; });

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.14 });
document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));

const progress = document.querySelector('.scroll-progress');
function updateScrollProgress() {
  const available = document.documentElement.scrollHeight - window.innerHeight;
  const percent = available > 0 ? (window.scrollY / available) * 100 : 0;
  progress.style.width = `${Math.min(100, Math.max(0, percent))}%`;
}
window.addEventListener('scroll', updateScrollProgress, { passive: true });
updateScrollProgress();

try {
  const savedLanguage = localStorage.getItem('maryam-portfolio-language');
  if (savedLanguage === 'en') setLanguage('en');
} catch (_) {}

const portrait = document.querySelector('.formation');
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
function animatePortrait() {
  const root = document.documentElement;
  if (!root.classList.contains('intro-active')) return;
  function placeAtCenter() {
    const bounds = portrait.closest('.portrait-slot').getBoundingClientRect();
    const x = innerWidth / 2 - bounds.left - bounds.width / 2;
    const y = innerHeight / 2 - bounds.top - bounds.height / 2;
    const scale = Math.min(innerHeight * .66 / bounds.height, innerWidth * .95 / bounds.width, 1.3);
    portrait.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')';
  }
  function finish() {
    window.removeEventListener('resize', placeAtCenter);
    portrait.classList.remove('forming');
    root.classList.remove('intro-active');
    portrait.style.transform = '';
  }
  const canvas = portrait.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) { finish(); return; }
  placeAtCenter();
  window.addEventListener('resize', placeAtCenter);
  portrait.classList.add('forming');
  const ease = t => t*t*(3-2*t);
  const phase = (ms, start, length) => ease(Math.max(0, Math.min(1,(ms-start)/length)));
  const started = performance.now();
  function draw(now) {
    const ms = now - started - 320;
    if (ms < 0) { requestAnimationFrame(draw); return; }
    if (ms > 2600 || motionPreference.matches) {
      portrait.classList.remove('forming');
      if (motionPreference.matches) { finish(); return; }
      setTimeout(finish, 560);
      return;
    }
    ctx.clearRect(0,0,384,768);
    const split = phase(ms,260,640);
    const settle = phase(ms,900,1000);
    const fade = phase(ms,1840,650);
    canvas.style.opacity = 1-fade;
    portrait.style.setProperty('--portrait-opacity',fade);
    portraitPoints.forEach(([x,y,color],i) => {
      const angle = (i%9)*Math.PI*2/9;
      const radius = 115*split;
      const cx = 192 + Math.cos(angle)*radius;
      const cy = 384 + Math.sin(angle)*radius;
      ctx.beginPath();
      ctx.fillStyle = settle < .12 ? '#ffd760' : '#'+color;
      ctx.arc(cx+(x*12+6-cx)*settle,cy+(y*12+6-cy)*settle,16-9*settle,0,Math.PI*2);
      ctx.fill();
    });
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}
animatePortrait();

document.querySelectorAll('.inline-exhibit').forEach(gallery => {
  const deck = gallery.querySelector('.deck');
  const frames = [...deck.querySelectorAll('.deck-track button')];
  const thumbnails = [...gallery.querySelectorAll('.thumbnails button')];
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'gallery-toggle';
  gallery.append(toggle);
  let paused = motionPreference.matches;
  let visible = false;
  let timer;
  let explicitlyPlaying = false;
  function schedule() {
    clearInterval(timer);
    const interacting = gallery.matches(':focus-within') || (matchMedia('(hover: hover)').matches && gallery.matches(':hover'));
    if (visible && !paused && !document.hidden && (explicitlyPlaying || !interacting)) {
      timer = setInterval(() => show(current + 1), 6500);
    }
  }
  function updateToggle() {
    toggle.textContent = paused ? (isEnglish() ? 'Play slideshow' : 'تشغيل العرض') : (isEnglish() ? 'Pause slideshow' : 'إيقاف العرض');
  }
  toggle.onclick = () => {
    paused = !paused;
    explicitlyPlaying = !paused;
    updateToggle();
    schedule();
  };
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }, {threshold: 0.35}).observe(gallery);
  function pauseForInput(event) {
    if (event.target !== toggle) explicitlyPlaying = false;
    schedule();
  }
  gallery.addEventListener('pointerdown', pauseForInput);
  gallery.addEventListener('mouseenter', pauseForInput);
  gallery.addEventListener('mouseleave', schedule);
  gallery.addEventListener('focusin', pauseForInput);
  gallery.addEventListener('focusout', () => setTimeout(schedule, 0));
  document.addEventListener('visibilitychange', schedule);
  motionPreference.addEventListener('change', () => {
    paused = motionPreference.matches;
    updateToggle();
    schedule();
  });
  let current = 0;
  const isEnglish = () => document.documentElement.lang === 'en';
  const logicalDirection = direction => isEnglish() ? direction : -direction;
  function show(index) {
    current = (index + frames.length) % frames.length;
    const labelKey = isEnglish() ? 'enLabel' : 'arLabel';
    gallery.querySelector('.slide-caption').textContent = frames[current].dataset[labelKey];
    gallery.querySelector('.slide-count').textContent = (current + 1) + ' / ' + frames.length;
    updateToggle();
    frames.forEach((frame, i) => {
      const offset = (i - current + frames.length) % frames.length;
      const side = [0,1].includes(offset) ? offset : offset === frames.length - 1 ? -1 : 2;
      frame.dataset.side = logicalDirection(side);
      frame.setAttribute('aria-hidden', String(i !== current));
      frame.firstElementChild.alt = frame.dataset[labelKey];
      thumbnails[i].setAttribute('aria-label', frame.dataset[labelKey]);
      thumbnails[i].setAttribute('aria-pressed', String(i === current));
    });
  }
  frames.forEach((frame,i) => {frame.onclick = thumbnails[i].onclick = () => show(i);});
  gallery.onkeydown = event => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    show(current + logicalDirection(event.key === 'ArrowRight' ? 1 : -1));
  };
  let start = null;
  let suppressClick = false;
  deck.onpointerdown = event => {start = event.clientX; suppressClick = false;};
  deck.onpointermove = event => {
    if (start !== null && Math.abs(event.clientX-start) > 12) {
      suppressClick = true;
      deck.setPointerCapture(event.pointerId);
    }
  };
  deck.onpointerup = event => {
    if (start !== null && Math.abs(event.clientX-start) > 35)
      show(current + logicalDirection(event.clientX < start ? 1 : -1));
    start = null;
  };
  deck.onpointercancel = () => {start = null;};
  deck.addEventListener('click',event => {
    if (suppressClick) {event.stopPropagation(); suppressClick = false;}
  },true);
  languageButton.addEventListener('click', () => show(current));
  show(0);
});
