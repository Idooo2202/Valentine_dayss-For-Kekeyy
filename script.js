/* ── CURSOR ── */
const CUR = document.getElementById('cursor'), RING = document.getElementById('cursor-ring');
let mx = 0, my = 0, rx = 0, ry = 0;
document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; CUR.style.left = mx + 'px'; CUR.style.top = my + 'px'; });
(function tick() { rx += (mx - rx) * .12; ry += (my - ry) * .12; RING.style.left = rx + 'px'; RING.style.top = ry + 'px'; requestAnimationFrame(tick); })();
document.addEventListener('mousedown', () => { CUR.style.width = '20px'; CUR.style.height = '20px'; });
document.addEventListener('mouseup', () => { CUR.style.width = '12px'; CUR.style.height = '12px'; });

/* ── CURSOR TRAIL ── */
const EMOJIS = ['💗', '💕', '❤️', '💖', '🌸', '✨'];
let lastT = 0;
document.addEventListener('mousemove', e => {
    const now = Date.now(); if (now - lastT < 90) return; lastT = now;
    if (Math.random() > .55) return;
    const el = document.createElement('div'); el.className = 'trail-h';
    el.textContent = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
    el.style.left = e.clientX + 'px'; el.style.top = e.clientY + 'px';
    document.body.appendChild(el); setTimeout(() => el.remove(), 920);
});

/* ── BG FLOATERS ── */
const BG_EMOJIS = ['💗', '💕', '❤️', '🌸', '✨', '💖', '🌷'];
for (let i = 0; i < 20; i++) {
    const el = document.createElement('div'); el.className = 'bg-float';
    el.textContent = BG_EMOJIS[Math.floor(Math.random() * BG_EMOJIS.length)];
    el.style.left = Math.random() * 100 + 'vw';
    el.style.animationDelay = Math.random() * 15 + 's';
    el.style.animationDuration = (Math.random() * 12 + 10) + 's';
    el.style.fontSize = (Math.random() * .8 + .7) + 'rem';
    document.body.appendChild(el);
}

/* ── NO BUTTON LOGIC ── */
let noCount = 0;
const btnNo = document.getElementById('btn-no');
const btnYes = document.getElementById('btn-yes');
let yesFontSize = 1.2; // rem

function handleNo() {
    noCount++;
    const blurVal = Math.min(noCount * 1.5, 12);
    const moveX = (Math.random() * 120 - 60);
    const moveY = (Math.random() * 80 - 40);
    btnNo.style.filter = `blur(${blurVal}px)`;
    btnNo.style.opacity = Math.max(1 - noCount * 0.08, 0.15);
    btnNo.style.transform = `translate(${moveX}px, ${moveY}px)`;

    // grow yes
    yesFontSize = Math.min(yesFontSize + 0.18, 2.8);
    btnYes.style.fontSize = yesFontSize + 'rem';
    btnYes.style.padding = (.85 + noCount * 0.07) + 'rem ' + (2.4 + noCount * 0.12) + 'rem';

    // shake no button label
    if (noCount >= 5) btnNo.textContent = 'gabisaaa 🙈';
    if (noCount >= 8) btnNo.textContent = 'udaa dehhh 🙉';
    if (noCount >= 12) { btnNo.textContent = 'nyerah ajaa 🙊'; }
}

/* ── YES BUTTON ── */
const LOVE_EMOJIS = ['💗', '💕', '❤️', '💖', '🌹', '✨', '💝', '🌸', '💓', '💞'];
let rainInterval;

function startLoveRain() {
    const canvas = document.getElementById('love-rain');
    canvas.classList.add('active');
    for (let i = 0; i < 80; i++) {
        setTimeout(() => {
            const el = document.createElement('div'); el.className = 'love-drop';
            el.textContent = LOVE_EMOJIS[Math.floor(Math.random() * LOVE_EMOJIS.length)];
            el.style.left = (Math.random() * 100) + 'vw';
            el.style.top = '0px';
            const dur = (Math.random() * 2 + 2) + 's';
            const sz = (Math.random() * 1.5 + 1) + 'rem';
            el.style.fontSize = sz;
            el.style.animationDuration = dur;
            document.body.appendChild(el);
            const d = parseFloat(dur) * 1000;
            setTimeout(() => el.remove(), d + 200);
        }, Math.random() * 1800);
    }
}

function handleYes() {
    startLoveRain();
    // show success overlay briefly then redirect
    const ov = document.getElementById('success-overlay');
    ov.classList.add('show');
    // keep raining for 3s then go to main page
    setTimeout(() => {
        window.location.href = 'main.html';
    }, 3200);
}