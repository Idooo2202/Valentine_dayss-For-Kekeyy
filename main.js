/* ═══════════════════════════════════════
   LOVE RAIN (triggered on load if came from index)
═══════════════════════════════════════ */
const LOVE_EMOJIS = ['💗', '💕', '❤️', '💖', '🌹', '✨', '💝', '🌸', '💓', '💞', '🌷'];
function startLoveRain(count, durationMs) {
    for (let i = 0; i < count; i++) {
        setTimeout(() => {
            const el = document.createElement('div');
            el.className = 'love-rain-drop';
            el.textContent = LOVE_EMOJIS[Math.floor(Math.random() * LOVE_EMOJIS.length)];
            el.style.left = (Math.random() * 100) + 'vw';
            el.style.top = '-60px';
            el.style.fontSize = (Math.random() * 1.5 + 1) + 'rem';
            const dur = (Math.random() * 2.5 + 2.5) + 's';
            el.style.animationDuration = dur;
            document.body.appendChild(el);
            setTimeout(() => el.remove(), parseFloat(dur) * 1000 + 300);
        }, Math.random() * durationMs);
    }
}
// Auto-trigger if redirected from index
if (document.referrer.includes('index') || sessionStorage.getItem('valentine_yes')) {
    sessionStorage.removeItem('valentine_yes');
    setTimeout(() => { startLoveRain(120, 3000); }, 400);
}

/* ═══════════════════════════════════════
   CURSOR
═══════════════════════════════════════ */
const CUR = document.getElementById('cursor'), RING = document.getElementById('cursor-ring');
let mx = 0, my = 0, rx = 0, ry = 0;
document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; CUR.style.left = mx + 'px'; CUR.style.top = my + 'px'; });
(function tick() { rx += (mx - rx) * .12; ry += (my - ry) * .12; RING.style.left = rx + 'px'; RING.style.top = ry + 'px'; requestAnimationFrame(tick); })();
document.addEventListener('mousedown', () => { CUR.style.width = '20px'; CUR.style.height = '20px'; });
document.addEventListener('mouseup', () => { CUR.style.width = '12px'; CUR.style.height = '12px'; });

/* ═══════════════════════════════════════
   CURSOR TRAIL
═══════════════════════════════════════ */
const EMOJIS = ['💗', '💕', '❤️', '💖', '🌸'];
let lastT = 0;
document.addEventListener('mousemove', e => {
    const now = Date.now(); if (now - lastT < 90) return; lastT = now;
    if (Math.random() > .55) return;
    const el = document.createElement('div'); el.className = 'trail-h';
    el.textContent = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
    el.style.left = e.clientX + 'px'; el.style.top = e.clientY + 'px';
    document.body.appendChild(el); setTimeout(() => el.remove(), 920);
});

/* ═══════════════════════════════════════
   CANVAS PETALS
═══════════════════════════════════════ */
const C = document.getElementById('bgc'), cx = C.getContext('2d');
function rsz() { C.width = innerWidth; C.height = innerHeight; }
rsz(); addEventListener('resize', rsz);
const PCOLS = ['#f9a8d4', '#fbcfe8', '#f472b6', '#fce7f3', '#ec4899'];
class Petal {
    constructor() { this.init(true); }
    init(rand) {
        this.x = Math.random() * C.width;
        this.y = rand ? Math.random() * C.height : C.height + 20;
        this.r = Math.random() * 5 + 3; this.sp = Math.random() * .6 + .15;
        this.op = Math.random() * .3 + .06; this.sw = Math.random() * .8 - .4;
        this.t = Math.random() * Math.PI * 2; this.ts = Math.random() * .018 + .006;
        this.col = PCOLS[Math.floor(Math.random() * PCOLS.length)];
    }
    step() { this.y -= this.sp; this.t += this.ts; this.x += Math.sin(this.t) * this.sw; if (this.y < -12) this.init(false); }
    draw() { cx.save(); cx.globalAlpha = this.op; cx.fillStyle = this.col; cx.beginPath(); cx.ellipse(this.x, this.y, this.r, this.r * .6, this.t, 0, Math.PI * 2); cx.fill(); cx.restore(); }
}
const PETALS = Array.from({ length: 45 }, () => new Petal());
function loop() { cx.clearRect(0, 0, C.width, C.height); PETALS.forEach(p => { p.step(); p.draw(); }); requestAnimationFrame(loop); }
loop();

/* ═══════════════════════════════════════
   PAGE SYSTEM — with inner-scroll awareness
   FIXED: much higher scroll threshold to prevent accidental page change
═══════════════════════════════════════ */
const PAGES = Array.from(document.querySelectorAll('.page'));
const DOTS = Array.from(document.querySelectorAll('.dot'));
const HINT = document.getElementById('scroll-hint');
let current = 0, locked = false;

function goPage(idx) {
    if (idx < 0 || idx >= PAGES.length || idx === current) return;
    PAGES[current].classList.remove('active');
    current = idx;
    PAGES[current].classList.add('active');
    DOTS.forEach((d, i) => d.classList.toggle('on', i === current));
    HINT.classList.toggle('show', current < PAGES.length - 1);
    setTimeout(() => {
        PAGES[current].querySelectorAll('.up').forEach(el => el.classList.add('show'));
    }, 200);
    // reset inner scrolls
    PAGES[current].querySelectorAll('.p2-inner,.p4-inner,.p5-inner').forEach(el => { el.scrollTop = 0; });
}

// init
setTimeout(() => {
    PAGES[0].querySelectorAll('.up').forEach(el => el.classList.add('show'));
    HINT.classList.add('show');
}, 400);

DOTS.forEach((d, i) => d.addEventListener('click', () => goPage(i)));

/* ─ SCROLL DETECTION: only fire page nav when inner is at boundary ─ */
// accumulate delta and require large threshold before page change
let wheelAccum = 0;
const WHEEL_THRESHOLD = 300; // px of accumulated scroll needed
let wheelTimer = null;

function resetWheelAccum() {
    wheelAccum = 0;
}

window.addEventListener('wheel', e => {
    if (locked) return;

    // check inner scrollable
    const inner = PAGES[current].querySelector('.p2-inner,.p4-inner,.p5-inner');
    if (inner) {
        const atBottom = inner.scrollTop + inner.clientHeight >= inner.scrollHeight - 12;
        const atTop = inner.scrollTop <= 8;
        if (e.deltaY > 0 && !atBottom) { resetWheelAccum(); return; }
        if (e.deltaY < 0 && !atTop) { resetWheelAccum(); return; }
    }

    // accumulate
    wheelAccum += Math.abs(e.deltaY);
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(resetWheelAccum, 600);

    if (wheelAccum >= WHEEL_THRESHOLD) {
        wheelAccum = 0;
        locked = true;
        goPage(current + (e.deltaY > 0 ? 1 : -1));
        setTimeout(() => { locked = false; }, 1400);
    }
}, { passive: true });

// Keyboard
window.addEventListener('keydown', e => {
    if (['ArrowDown', 'PageDown', 'Space'].includes(e.code)) {
        e.preventDefault();
        if (locked) return; locked = true; goPage(current + 1); setTimeout(() => { locked = false; }, 1400);
    }
    if (['ArrowUp', 'PageUp'].includes(e.code)) {
        e.preventDefault();
        if (locked) return; locked = true; goPage(current - 1); setTimeout(() => { locked = false; }, 1400);
    }
});

// Touch swipe
let tY = 0, tYStart = 0;
window.addEventListener('touchstart', e => { tYStart = tY = e.touches[0].clientY; }, { passive: true });
window.addEventListener('touchend', e => {
    if (locked) return;
    const dy = tYStart - e.changedTouches[0].clientY;
    const inner = PAGES[current].querySelector('.p2-inner,.p4-inner,.p5-inner');
    if (inner) {
        if (dy > 0 && inner.scrollTop + inner.clientHeight < inner.scrollHeight - 12) return;
        if (dy < 0 && inner.scrollTop > 8) return;
    }
    if (Math.abs(dy) > 65) { locked = true; goPage(current + (dy > 0 ? 1 : -1)); setTimeout(() => { locked = false; }, 1400); }
}, { passive: true });

/* ═══════════════════════════════════════
   BUTTERFLY — already handled by CSS
═══════════════════════════════════════ */

/* ═══════════════════════════════════════
   CHAT BUBBLES (idle, random positions)
═══════════════════════════════════════ */
const CHAT_MSGS = [
    'kamuu lucuu bangett',
    'akuu sayaangg kamuu',
    'kamu cantik banget siii',
    'akuu kangen kamuu',
    'kamuu imutt bangett',
    'senyumm kamuu lucuuu bangett',
    'makasii udaa selalu adaa buat akuu',
    'kamuu maniss bangett sii',
];
let chatIdx = 0;
function showChatBubble() {
    const msg = CHAT_MSGS[chatIdx % CHAT_MSGS.length];
    chatIdx++;
    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble';
    bubble.innerHTML = '<span class="chat-bubble-avatar">🐻</span>' + msg;
    // random position on screen edges (avoid top/bottom nav)
    const side = Math.random() > .5 ? 'left' : 'right';
    bubble.style[side] = (Math.random() * 18 + 4) + 'vw';
    bubble.style.top = (Math.random() * 40 + 20) + 'vh';
    document.body.appendChild(bubble);
    requestAnimationFrame(() => { requestAnimationFrame(() => { bubble.classList.add('show'); }); });
    setTimeout(() => {
        bubble.classList.remove('show');
        bubble.classList.add('hide');
        setTimeout(() => bubble.remove(), 500);
    }, 3500);
}
// first bubble after 4s, then every 7s
setTimeout(() => {
    showChatBubble();
    setInterval(showChatBubble, 7000);
}, 4000);

/* ═══════════════════════════════════════
   FRAME CLICK — subtle wiggle
═══════════════════════════════════════ */
document.querySelectorAll('.frame').forEach(fr => {
    fr.addEventListener('click', () => {
        fr.style.transition = 'transform .15s ease';
        const cur = fr.style.transform || '';
        fr.style.transform = cur + ' rotate(3deg)';
        setTimeout(() => { fr.style.transform = cur; fr.style.transition = ''; }, 160);
    });
});

/* ═══════════════════════════════════════
   INNER SCROLL REVEAL
═══════════════════════════════════════ */
function innerReveal(page) {
    const inner = page.querySelector('.p2-inner,.p4-inner,.p5-inner');
    if (!inner) return;
    const obs = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('show'); });
    }, { root: inner, threshold: .12 });
    page.querySelectorAll('.up').forEach(el => obs.observe(el));
}
document.querySelectorAll('#p2,#p4,#p5').forEach(innerReveal);
