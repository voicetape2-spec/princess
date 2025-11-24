/* ========= CONFIG ======== */
/* Image names must be inside /images/ and named imgg1.jpeg ... imgg14.jpeg */
const SLIDES = Array.from({length:14}, (_,i)=>`images/imgg${i+1}.jpeg`);
/* pop messages */
const POP_MESSAGES = [
  "I love you ❤️",
  "I miss you 😔",
  "Please forgive me 💗",
  "You mean everything to me 💞",
  "I'm really sorry 😣",
  "You make my world better 🌍",
  "I promise to do better 💛",
  "You're my happiness 💫",
  "Don't be mad please 🥺",
  "Give me one more chance 💖"
];
/* wheel messages (customize if you want) */
const WHEEL_SEGMENTS = [
  "I'm really sorry 💗",
  "Please forgive me 😔",
  "I didn’t mean it 💞",
  "I love you so much ❤️",
  "You mean everything to me 💕",
  "Let's fix this together 🥺"
];
/* ========================== */

/* DOM refs */
const startBtn = document.getElementById('startBtn');
const playPauseSongBtn = document.getElementById('playPauseSong');
const song = document.getElementById('song');

const openSlideshowBtn = document.getElementById('openSlideshow');
const slidesContainer = document.getElementById('slides');
const slideshowWrap = document.getElementById('slideshow');
const prevSlideBtn = document.getElementById('prevSlide');
const nextSlideBtn = document.getElementById('nextSlide');

const spawnBalloonsBtn = document.getElementById('spawnBalloonsBtn');
const balloonsHolder = document.getElementById('balloonsHolder');

const typeArea = document.getElementById('typeArea');
const typewriterEl = document.getElementById('typewriter');

const wheelSection = document.getElementById('wheelSection');
const openWheelBtn = document.getElementById('openWheelBtn');
const spinBtn = document.getElementById('spinBtn');
const wheelCanvas = document.getElementById('wheelCanvas');
const wheelResultEl = document.getElementById('wheelResult');

const finalRevealBtn = document.getElementById('finalRevealBtn');
const finalLetterPreview = document.getElementById('finalLetterPreview');

let slideIndex = 0;
let slideInterval = null;

/* ======= BACKGROUND BLUR LAYER CREATION (no HTML changes) ======= */
/* Create a background DIV and overlay via JS so we can blur the slide background
   without changing your HTML file. If the elements already exist, we won't recreate them. */
if (!document.getElementById('bgBlur')) {
  const bg = document.createElement('div');
  bg.id = 'bgBlur';
  document.body.insertBefore(bg, document.body.firstChild);
}
if (!document.getElementById('bgOverlay')) {
  const overlay = document.createElement('div');
  overlay.id = 'bgOverlay';
  document.body.insertBefore(overlay, document.body.firstChild.nextSibling);
}
const bgBlurEl = document.getElementById('bgBlur');

/* ----  SLIDESHOW / BACKGROUND ---- */
function renderSlide() {
  slidesContainer.innerHTML = '';
  const img = document.createElement('img');
  img.src = SLIDES[slideIndex];
  img.alt = `memory-${slideIndex+1}`;
  slidesContainer.appendChild(img);

  // update blurred background layer (smooth change)
  if (bgBlurEl) {
    bgBlurEl.style.backgroundImage = `url("${SLIDES[slideIndex]}")`;
    bgBlurEl.style.backgroundPosition = 'center';
    bgBlurEl.style.backgroundSize = 'cover';
  }

  // small extra safety fallback (keeps body color)
  document.body.style.backgroundColor = 'var(--bg)';
}

function nextSlide() {
  slideIndex = (slideIndex + 1) % SLIDES.length;
  renderSlide();
}
function prevSlide() {
  slideIndex = (slideIndex - 1 + SLIDES.length) % SLIDES.length;
  renderSlide();
}

function startAutoSlide() {
  if (slideInterval) clearInterval(slideInterval);
  slideInterval = setInterval(nextSlide, 4200);
}

/* ---- SONG PLAY / PAUSE (reliable) ---- */
playPauseSongBtn.addEventListener('click', () => {
  if (song.paused) {
    song.play().catch(()=>{}); // some browsers require interaction
    playPauseSongBtn.textContent = 'Pause Song';
  } else {
    song.pause();
    playPauseSongBtn.textContent = 'Play Song';
  }
});

/* ensure pause works if song ended */
song.addEventListener('ended', () => {
  playPauseSongBtn.textContent = 'Play Song';
});

/* ---- BALLOONS (only pop when clicked) ---- */
function rnd(min,max){return Math.random()*(max-min)+min;}

function createBalloon(options = {}) {
  const el = document.createElement('div');
  el.className = 'balloon';
  const w = options.size || Math.floor(rnd(58,92));
  el.style.width = w + 'px';
  el.style.height = Math.floor(w * 1.25) + 'px';
  el.style.left = (options.left || rnd(6,76)) + '%';

  // add string
  const s = document.createElement('div');
  s.className = 'string';
  el.appendChild(s);

  // enable pointer events only on balloons (prevent whole area from catching clicks)
  el.style.pointerEvents = 'auto';

  // floating animation via Web Animations
  const dur = Math.floor(rnd(6000,14000));
  el.animate([
    { transform: `translateY(${rnd(0,40)}px) rotate(${rnd(-8,8)}deg)` },
    { transform: `translateY(-${Math.floor(rnd(180,420))}px) rotate(${rnd(-10,10)}deg)` }
  ], { duration: dur, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });

  // click to pop — stopPropagation to prevent other handlers
  el.addEventListener('click', e => {
    e.stopPropagation();
    popBalloon(el);
  });

  return el;
}

function spawnBalloons(count = 10) {
  // clear existing but keep background etc.
  balloonsHolder.innerHTML = '';
  for (let i=0;i<count;i++) {
    const b = createBalloon({ left: rnd(6,86), size: rnd(58,98) });
    balloonsHolder.appendChild(b);
  }
}

function popBalloon(el) {
  if (!el) return;
  el.classList.add('popped');
  createConfettiAtElement(el);

  // SHOW A RANDOM POP MESSAGE (new feature)
  createPopMessage();

  setTimeout(()=> el.remove(), 550);
}

/* ---- Confetti (small, on-demand) ---- */
function createConfettiAtElement(el) {
  const rect = el.getBoundingClientRect();
  createConfetti(rect.left + rect.width/2, rect.top + rect.height/2);
}
function createConfetti(x,y) {
  const canvas = document.createElement('canvas');
  canvas.style.position = 'fixed'; canvas.style.left = 0; canvas.style.top = 0; canvas.style.pointerEvents = 'none';
  canvas.width = window.innerWidth; canvas.height = window.innerHeight;
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const pieces = [];
  for (let i=0;i<45;i++){
    pieces.push({
      x,y,
      dx: (Math.random()-0.5)*8,
      dy: (Math.random()-2.5)*8,
      w: 6 + Math.random()*8,
      h: 6 + Math.random()*6,
      c: ['#ff6b81','#ffd36b','#7ce7c4','#a093ff'][Math.floor(Math.random()*4)],
      rot: Math.random()*360
    });
  }
  let t = 0;
  const id = setInterval(()=>{
    t++; ctx.clearRect(0,0,canvas.width,canvas.height);
    pieces.forEach(p=>{
      p.x += p.dx; p.y += p.dy; p.dy += 0.25; p.rot += 7;
      ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot*Math.PI/180);
      ctx.fillStyle = p.c; ctx.fillRect(-p.w/2,-p.h/2,p.w,p.h); ctx.restore();
    });
    if (t>90){ clearInterval(id); canvas.remove(); }
  },16);
}

/* ---- WHEEL (Canvas) ---- */
const wheelCanvasEl = wheelCanvas;
const ctx = wheelCanvasEl.getContext('2d');
let startAngle = 0;
const wheelRadius = wheelCanvasEl.width/2;
const segCount = WHEEL_SEGMENTS.length;
const arc = (2 * Math.PI) / segCount;

function drawWheel() {
  for (let i=0;i<segCount;i++){
    const angle = startAngle + i*arc;
    ctx.beginPath();
    ctx.fillStyle = i%2===0 ? '#ff8fab' : '#ffc2d1';
    ctx.moveTo(wheelRadius,wheelRadius);
    ctx.arc(wheelRadius,wheelRadius,wheelRadius, angle, angle+arc);
    ctx.fill();
    ctx.save();
    ctx.translate(wheelRadius,wheelRadius);
    ctx.rotate(angle + arc/2);
    ctx.fillStyle = '#111';
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(WHEEL_SEGMENTS[i], wheelRadius - 10, 6);
    ctx.restore();
  }
}
// initial draw
drawWheel();

function spinWheel() {
  spinBtn.disabled = true;
  wheelResultEl.textContent = '';
  const spins = Math.floor(Math.random()*4)+4; // full rotations
  const extra = Math.random() * 2 * Math.PI; // final offset
  const target = spins * 2 * Math.PI + extra;
  const duration = 3500;
  const start = performance.now();
  const initialAngle = startAngle;

  function animate(now) {
    const elapsed = now - start;
    const t = Math.min(1, elapsed / duration);
    // easeOutCubic
    const ease = 1 - Math.pow(1 - t, 3);
    startAngle = initialAngle + target * ease;
    ctx.clearRect(0,0,wheelCanvasEl.width,wheelCanvasEl.height);
    drawWheel();

    drawPointer();
    if (t < 1) requestAnimationFrame(animate);
    else {
      spinBtn.disabled = false;
      // compute result index
      const normalized = (startAngle % (2*Math.PI) + 2*Math.PI) % (2*Math.PI);
      let index = Math.floor(segCount - (normalized / arc)) % segCount;
      if (index < 0) index += segCount;
      wheelResultEl.textContent = WHEEL_SEGMENTS[index];
      createConfetti(wheelCanvasEl.getBoundingClientRect().left + wheelRadius, wheelCanvasEl.getBoundingClientRect().top + wheelRadius);
    }
  }
  requestAnimationFrame(animate);
}

function drawPointer() {
  const px = wheelCanvasEl.width - 8;
  ctx.save();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(px, wheelRadius - 12);
  ctx.lineTo(px, wheelRadius + 12);
  ctx.lineTo(px + 18, wheelRadius);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/* ---- TYPEWRITER / FINAL LETTER ---- */
function typeWriter(text, el, speed=30, cb) {
  el.textContent = '';
  let i=0;
  function step() {
    if (i < text.length) {
      el.textContent += text.charAt(i++);
      setTimeout(step, speed);
    } else cb && cb();
  }
  step();
}

/* ---- POP MESSAGE CREATOR (new) ---- */
function createPopMessage() {
  const msg = POP_MESSAGES[Math.floor(Math.random() * POP_MESSAGES.length)];
  const el = document.createElement('div');
  el.className = 'pop-text';
  el.textContent = msg;
  document.body.appendChild(el);
  // remove after animation
  setTimeout(() => {
    el.style.opacity = '0';
    setTimeout(()=> el.remove(), 600);
  }, 1000);
}

/* ---- EVENT BINDINGS ---- */
startBtn.addEventListener('click', () => {
  // reveal sections and start slideshow
  slideshowWrap.style.display = 'block';
  renderSlide();
  startAutoSlide();
  spawnBalloons(10);
  typeArea.hidden = false;
  typeWriter("Hi... I know I said a word I didn't mean. This was a misunderstanding and I'm truly sorry. Please let me explain and forgive me.if u are still upset with me please call me i can make u let go of your upsetness...if u want baby i can come please hit me till ur anger is out....i love you so much your silence is killing me so please ishu en kitta pesu..ena manichiru darling", typewriterEl, 22);
});

openSlideshowBtn.addEventListener('click', () => {
  const shown = getComputedStyle(slideshowWrap).display !== 'none';
  slideshowWrap.style.display = shown ? 'none' : 'block';
  if (!shown) { renderSlide(); startAutoSlide(); }
});

prevSlideBtn.addEventListener('click', () => { prevSlide(); startAutoSlide(); });
nextSlideBtn.addEventListener('click', () => { nextSlide(); startAutoSlide(); });

spawnBalloonsBtn.addEventListener('click', () => spawnBalloons(12));

openWheelBtn.addEventListener('click', () => {
  wheelSection.hidden = !wheelSection.hidden;
  // redraw wheel in case of size changes
  ctx.clearRect(0,0,wheelCanvasEl.width,wheelCanvasEl.height);
  drawWheel();
  drawPointer();
});

spinBtn.addEventListener('click', spinWheel);

/* final reveal */
finalRevealBtn.addEventListener('click', () => {
  const final = `My dearest —\n\nI messed up. I said a word that came out wrong and I never intended to hurt you. I know words matter, and I want to take full responsibility. I am sorry for the confusion I caused. You mean the world to me.\n\nI promise to listen more, to think before I speak, and to be more careful with what I say.I am working on my stupid habit and i promise i will fix it very soon so please i hope you will speak to me again..your always my sweet wife even if we arnt married so i really cant handle my wife not talking with me so please forgive ur stupid man I hope this small, silly website shows how much I care. Please forgive me — I love you.\n\nAlways,\n[Your Sweet Little Devi;]`;
  typeWriter(final, finalLetterPreview, 20, ()=>createConfetti(window.innerWidth/2, window.innerHeight/2));
});

/* init - don't autoplay audio; just ensure slideshow background is set to first image */
renderSlide();
drawPointer();

/* Accessibility: stop intervals on page hide */
document.addEventListener('visibilitychange', ()=> {
  if (document.hidden && typeof slideInterval === 'number') clearInterval(slideInterval);
});
