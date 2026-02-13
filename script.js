// Initialize Lucide Icons
lucide.createIcons();

// --- SOUND MANAGER ---
const AudioEngine = {
    ctx: null, isMuted: true,
    init() {
        if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        if (this.ctx.state === 'suspended') this.ctx.resume();
    },
    playFreq(f, t, d, v) {
        if (this.isMuted) return; this.init(); if (!this.ctx) return;
        const o = this.ctx.createOscillator(); const g = this.ctx.createGain();
        o.type = t; o.frequency.setValueAtTime(f, this.ctx.currentTime);
        g.gain.setValueAtTime(v, this.ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + d);
        o.connect(g); g.connect(this.ctx.destination); o.start(); o.stop(this.ctx.currentTime + d);
    },
    playAction() { this.playFreq(880, 'sine', 0.1, 0.1); },
    playSuccess() { [523, 659, 783].forEach((f, i) => setTimeout(() => this.playFreq(f, 'square', 0.3, 0.05), i * 150)); },
    playHappy() {
        const m = [261, 261, 293, 261, 349, 329, 261, 261, 293, 261, 392, 349];
        m.forEach((f, i) => setTimeout(() => this.playFreq(f, 'triangle', 0.4, 0.05), i * 400));
    }
};

function toggleMusic() {
    AudioEngine.init(); AudioEngine.isMuted = !AudioEngine.isMuted;
    const ic = document.querySelectorAll('#musicIcon'); ic.forEach(i => { i.setAttribute('data-lucide', AudioEngine.isMuted ? 'volume-x' : 'volume-2'); });
    lucide.createIcons();
    if (!AudioEngine.isMuted) AudioEngine.playHappy();
}

// --- FLOATING IMAGES BACKGROUND ---
const bgImages = [
    'WhatsApp Image 2026-02-13 at 10.22.09.jpeg',
    'WhatsApp Image 2026-02-13 at 10.27.08 (1).jpeg',
    'WhatsApp Image 2026-02-13 at 10.27.08 (2).jpeg',
    'WhatsApp Image 2026-02-13 at 10.27.08.jpeg'
];

function createFloatingImage() {
    const c = document.getElementById('floatingBubbles'); if (!c || c.childElementCount > 5) return;
    const img = document.createElement('img');
    img.src = bgImages[Math.floor(Math.random() * bgImages.length)];
    img.className = 'floating-img';
    img.style.left = Math.random() * 90 + '%';
    img.style.setProperty('--duration', Math.random() * 8 + 12 + 's');
    c.appendChild(img);
    setTimeout(() => img.remove(), 20000);
}
setInterval(createFloatingImage, 5000);

// --- ZERO-LAG CURSOR ---
const cursor = document.getElementById('magicCursor');
const trailContainer = document.getElementById('cursorTrail');
const trailDots = [];
const trailLength = 5;

if (trailContainer) {
    for (let i = 0; i < trailLength; i++) {
        const d = document.createElement('div'); d.className = 'trail-dot';
        trailContainer.appendChild(d); trailDots.push({ el: d, x: 0, y: 0 });
    }
}

let mx = 0, my = 0;
window.addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; });

function updateCursor() {
    if (cursor) gsap.set(cursor, { x: mx, y: my, xPercent: -50, yPercent: -50, force3D: true });
    trailDots.forEach((dot, i) => {
        const next = trailDots[i + 1] || { x: mx, y: my };
        dot.x += (next.x - dot.x) * 0.45;
        dot.y += (next.y - dot.y) * 0.45;
        gsap.set(dot.el, { x: dot.x, y: dot.y, xPercent: -50, yPercent: -50, scale: 1 - i / (trailLength + 2), force3D: true });
    });
    requestAnimationFrame(updateCursor);
}
requestAnimationFrame(updateCursor);

window.addEventListener('mousedown', () => gsap.to(cursor, { scale: 1.5, duration: 0.2 }));
window.addEventListener('mouseup', () => gsap.to(cursor, { scale: 1, duration: 0.2 }));

// --- CORE FLOW ---
let recipientName = "Anisha Fathima";
window.addEventListener('load', () => {
    document.querySelectorAll('.recipient-name-display').forEach(el => el.innerText = recipientName);
    document.querySelectorAll('.recipient-name-text').forEach(el => el.innerText = recipientName);
});

function scrollToSection(id) {
    const el = document.getElementById(id);
    if (el) { el.style.display = 'flex'; el.scrollIntoView({ behavior: 'smooth' }); }
}
function showDisclaimer() { document.getElementById('disclaimerModal').classList.add('active'); }
function startHunt() {
    AudioEngine.init(); document.getElementById('disclaimerModal').classList.remove('active');
    scrollToSection('hunt'); showStage(1);
}

// --- QUEST LOGIC ---
function showStage(stage) {
    document.querySelectorAll('.hunt-stage').forEach(s => { s.classList.add('hidden-stage'); s.style.display = 'none'; });
    const sEl = document.getElementById(`huntStage${stage}`);
    if (sEl) {
        sEl.classList.remove('hidden-stage'); sEl.style.display = 'flex';
        if (stage === 1) initRunaway();
        else if (stage === 2) initCatcher();
        else if (stage === 4) initQuiz();
        else if (stage === 5) initMemory();
    }
}

function initRunaway() {
    const b = document.getElementById('runawayBtn'); const a = document.getElementById('runawayArea');
    if (!b || !a) return; b.attempts = 0;
    b.onmouseover = () => {
        AudioEngine.init(); const x = Math.random() * (a.offsetWidth - b.offsetWidth);
        const y = Math.random() * (a.offsetHeight - b.offsetHeight);
        gsap.to(b, { left: x, top: y, duration: 0.2 }); b.attempts++;
        if (b.attempts > 4) { b.innerText = "Catch Me! ❤️"; b.onmouseover = null; }
    };
    b.onclick = () => { if (b.attempts > 4) { AudioEngine.playSuccess(); showStage(2); } };
}

let cInt = null;
function initCatcher() {
    if (cInt) clearInterval(cInt); let ct = 0; const a = document.getElementById('heartCatcher'); a.innerHTML = '<div class="heart-counter">Hearts: <span id="heartCount">0</span>/5</div>';
    cInt = setInterval(() => {
        if (ct >= 5) { clearInterval(cInt); showStage(3); return; }
        const h = document.createElement('div'); h.className = 'target-heart'; h.innerHTML = '❤️';
        h.style.left = Math.random() * 80 + 10 + '%'; h.style.top = Math.random() * 80 + 10 + '%';
        h.onclick = () => { ct++; document.getElementById('heartCount').innerText = ct; h.remove(); AudioEngine.playAction(); };
        a.appendChild(h); setTimeout(() => { if (h.parentNode) h.remove(); }, 1200);
    }, 1000);
}

function confirmAwesomeness() { AudioEngine.playSuccess(); showStage(4); }

function initQuiz() {
    const q = document.getElementById('quizOptions'); if (!q) return; q.innerHTML = '';
    document.getElementById('quizQuestion').innerText = "Who is the MVP?";
    [recipientName, "Definitely you!"].forEach(o => {
        const btn = document.createElement('button'); btn.className = 'btn btn-secondary'; btn.innerText = o;
        btn.onclick = () => { AudioEngine.playAction(); showStage(5); }; q.appendChild(btn);
    });
}

function initMemory() {
    const g = document.getElementById('memoryGrid'); if (!g) return; g.innerHTML = '';
    const icons = ['🎁', '🎂', '🎊', '🌹', '🎁', '🎂', '🎊', '🌹'].sort(() => 0.5 - Math.random());
    let fl = [];
    icons.forEach(ic => {
        const c = document.createElement('div'); c.className = 'memory-card';
        c.innerHTML = `<div class="face back">?</div><div class="face front">${ic}</div>`;
        c.onclick = () => {
            if (fl.length < 2 && !c.classList.contains('flipped')) {
                c.classList.add('flipped'); fl.push(c); AudioEngine.playAction();
                if (fl.length === 2) {
                    if (fl[0].innerText === fl[1].innerText) {
                        AudioEngine.playSuccess(); fl = [];
                        if (document.querySelectorAll('.memory-card.flipped').length === 8) {
                            setTimeout(() => { scrollToSection('secretLetter'); initLetter(); }, 600);
                        }
                    } else setTimeout(() => { fl.forEach(f => f.classList.remove('flipped')); fl = []; }, 800);
                }
            }
        };
        g.appendChild(c);
    });
}

function initLetter() {
    document.getElementById('secretLetter').style.display = 'flex';
    const s = document.getElementById('waxSeal'); if (!s) return;
    s.onclick = () => {
        AudioEngine.init(); s.classList.add('broken'); AudioEngine.playSuccess();
        setTimeout(() => { document.getElementById('envelope').classList.add('open'); typeWrite(); }, 800);
    };
}

function typeWrite() {
    const m = `Happy Birthday, Anisha Fathima! ❤️`;
    const b = document.getElementById('handwrittenMessage'); if (!b) return;
    let idx = 0; b.innerHTML = '';
    const it = setInterval(() => {
        if (idx < m.length) b.innerHTML += m[idx++];
        else { clearInterval(it); document.getElementById('finalCta').classList.remove('hidden'); }
    }, 50);
}

function showFinalGift() {
    document.getElementById('giftModal').classList.add('active');
    const box = document.getElementById('giftBox');
    if (box) box.classList.remove('open');
    document.getElementById('proclamationContainer').classList.add('hidden');
    document.getElementById('giftMessage').classList.add('hidden');
    if (box) box.onclick = grandFinale;
}

function grandFinale() {
    const box = document.getElementById('giftBox'); if (!box) return;
    AudioEngine.init(); AudioEngine.playSuccess();

    // 1. OPEN THE BOX
    box.classList.add('open');

    // 2. SHOW CONTENT WITH HIGH-END REVEAL
    setTimeout(() => {
        const proc = document.getElementById('proclamationContainer');
        if (proc) {
            proc.classList.remove('hidden');
            // GSAP handles the secondary animation from the absolute center
            gsap.fromTo(proc,
                { scale: 1, opacity: 0, y: 150, rotateX: 45, xPercent: -50, yPercent: -50 },
                { opacity: 1, y: 0, rotateX: 0, duration: 1.5, ease: "back.out(1.2)" }
            );
        }

        confetti({ particleCount: 150, spread: 80, origin: { y: 0.7 } });

        const msg = document.getElementById('giftMessage');
        if (msg) {
            msg.classList.remove('hidden');
            gsap.from(msg, { opacity: 0, y: 20, delay: 1, duration: 1 });
        }
    }, 1000);
}

function closeGift() { document.getElementById('giftModal').classList.remove('active'); }
