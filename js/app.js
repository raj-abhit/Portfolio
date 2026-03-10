/* Main Portfolio App — Boot, Animations, Interactions */
(function () {
  'use strict';

  // ═══════════════════════════════════════════════════
  // BOOT SEQUENCE
  // ═══════════════════════════════════════════════════
  const BOOT_LINES = [
    { t: '// MATRIX_OS v2.0.26 INITIALIZING...',                  cls: 'dim',  ms: 0    },
    { t: '',                                                        cls: '',     ms: 180  },
    { t: '> Decrypting identity matrix...',                        cls: 'dim',  ms: 360  },
    { t: '[ OK ] Python 3.12 runtime loaded',                      cls: 'ok',   ms: 600  },
    { t: '[ OK ] LangChain framework online',                      cls: 'ok',   ms: 820  },
    { t: '[ OK ] FAISS vector store mounted',                      cls: 'ok',   ms: 1000 },
    { t: '[ OK ] RAG pipeline activated',                          cls: 'ok',   ms: 1180 },
    { t: '[ OK ] CrewAI agents spawned (5x)',                      cls: 'ok',   ms: 1360 },
    { t: '[ OK ] FastAPI endpoints exposed',                       cls: 'ok',   ms: 1540 },
    { t: '[ OK ] Docker containers running',                       cls: 'ok',   ms: 1720 },
    { t: '[ OK ] PyTorch + Transformers online',                   cls: 'ok',   ms: 1900 },
    { t: '[ WARN ] Sleep protocol — DISABLED',                     cls: 'warn', ms: 2080 },
    { t: '',                                                        cls: '',     ms: 2260 },
    { t: '> Loading identity profile: ABHIT_RAJ',                  cls: 'dim',  ms: 2440 },
    { t: '[ OK ] Identity confirmed. No active bounty.',           cls: 'ok',   ms: 2680 },
    { t: '[ OK ] Clearance level: ARCHITECT-TIER unlocked',        cls: 'ok',   ms: 2900 },
    { t: '[ OK ] Portfolio matrix compiled',                       cls: 'ok',   ms: 3100 },
    { t: '',                                                        cls: '',     ms: 3280 },
    { t: '> WELCOME, OPERATOR. THE MATRIX HAS YOU.',               cls: 'ok',   ms: 3460 },
  ];

  const bootScreen   = document.getElementById('boot-screen');
  const portfolio    = document.getElementById('portfolio');
  const bootLog      = document.getElementById('boot-log');
  const bootBar      = document.getElementById('boot-bar');
  const bootPct      = document.getElementById('boot-pct');
  const bootClock    = document.getElementById('boot-clock');

  let bootDone = false;

  function launchPortfolio() {
    if (bootDone) return;
    bootDone = true;
    bootBar.style.width  = '100%';
    bootPct.textContent  = '100%';
    setTimeout(() => {
      bootScreen.style.opacity = '0';
      bootScreen.style.pointerEvents = 'none';
      setTimeout(() => {
        bootScreen.style.display = 'none';
        portfolio.style.display  = 'block';
        initAll();
      }, 750);
    }, 250);
  }

  document.addEventListener('keydown', launchPortfolio);
  bootScreen.addEventListener('click', launchPortfolio);

  // Tick boot-screen clock
  function tickClock() {
    const n = new Date();
    const pad = v => String(v).padStart(2, '0');
    bootClock.textContent =
      `${n.getFullYear()}.${pad(n.getMonth()+1)}.${pad(n.getDate())} // ` +
      `${pad(n.getHours())}:${pad(n.getMinutes())}:${pad(n.getSeconds())}`;
  }
  tickClock();
  const clockInt = setInterval(tickClock, 1000);

  // Animate boot lines
  BOOT_LINES.forEach((line, idx) => {
    setTimeout(() => {
      if (bootDone) return;
      const div = document.createElement('div');
      div.className = `bl ${line.cls}`;
      div.textContent = line.t;
      bootLog.appendChild(div);

      const pct = Math.min(Math.round(((idx + 1) / BOOT_LINES.length) * 92), 92);
      bootBar.style.width = pct + '%';
      bootPct.textContent = pct + '%';
    }, line.ms);
  });

  // Auto-launch after sequence completes
  setTimeout(() => { if (!bootDone) launchPortfolio(); }, 4200);

  // ═══════════════════════════════════════════════════
  // INIT ALL
  // ═══════════════════════════════════════════════════
  function initAll() {
    clearInterval(clockInt);
    initTyping();
    initTicker();
    initReveal();
    initNavHighlight();
    initCounters();
    initContactForm();
    initHamburger();
  }

  // ═══════════════════════════════════════════════════
  // TYPING EFFECT — hero role
  // ═══════════════════════════════════════════════════
  function initTyping() {
    const ROLES = [
      'AI / ML ENGINEER',
      'RAG ARCHITECT',
      'AGENT BUILDER',
      'LLM ENGINEER',
      'PYTHON DEVELOPER',
    ];
    const el = document.getElementById('typing-text');
    let ri = 0, ci = 0, deleting = false;

    function tick() {
      const cur = ROLES[ri];
      if (deleting) {
        el.textContent = cur.slice(0, --ci);
      } else {
        el.textContent = cur.slice(0, ++ci);
      }

      let delay = deleting ? 55 : 95;
      if (!deleting && ci === cur.length) { delay = 2200; deleting = true; }
      else if (deleting && ci === 0)     { deleting = false; ri = (ri + 1) % ROLES.length; delay = 320; }
      setTimeout(tick, delay);
    }
    tick();
  }

  // ═══════════════════════════════════════════════════
  // TICKER — skills tape
  // ═══════════════════════════════════════════════════
  function initTicker() {
    const SKILLS = [
      'Python','LangChain','LangGraph','CrewAI','RAG','FAISS',
      'PyTorch','TensorFlow','Transformers','BERT','Scikit-Learn',
      'FastAPI','Docker','Groq API','Gemini API','HuggingFace',
      'Pandas','NumPy','SQL','Streamlit','Prompt Engineering','LLM',
    ];
    const ticker = document.getElementById('ticker');
    // Duplicate for seamless infinite loop
    [...SKILLS, ...SKILLS].forEach(s => {
      const sp = document.createElement('span');
      sp.className = 'titem';
      sp.textContent = s;
      ticker.appendChild(sp);
    });
  }

  // ═══════════════════════════════════════════════════
  // SCROLL REVEAL
  // ═══════════════════════════════════════════════════
  function initReveal() {
    const tracked = new Set();
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          // Track page section view
          const sec = e.target.closest('.sec') || e.target.closest('#hero');
          if (sec && sec.id && !tracked.has(sec.id)) {
            tracked.add(sec.id);
            const vid = sessionStorage.getItem('visitor_id');
            if (vid && typeof CONFIG !== 'undefined') {
              navigator.sendBeacon(
                CONFIG.VISITOR_ENDPOINT + '/track',
                new Blob([JSON.stringify({ visitor_id: vid, page: '#' + sec.id })],
                  { type: 'application/json' })
              );
            }
          }
        }
      });
    }, { threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
  }

  // ═══════════════════════════════════════════════════
  // NAV ACTIVE HIGHLIGHT
  // ═══════════════════════════════════════════════════
  function initNavHighlight() {
    const sections = document.querySelectorAll('#hero, .sec');
    const links    = document.querySelectorAll('.nav-link');
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          links.forEach(l => l.classList.remove('active'));
          const a = document.querySelector(`.nav-link[href="#${e.target.id}"]`);
          if (a) a.classList.add('active');
        }
      });
    }, { threshold: 0.35 });
    sections.forEach(s => obs.observe(s));
  }

  // ═══════════════════════════════════════════════════
  // COUNTERS — stat numbers count up on scroll
  // ═══════════════════════════════════════════════════
  function initCounters() {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el     = e.target;
        const target = parseInt(el.dataset.target, 10);
        const dur    = target > 100 ? 1800 : 900;
        const step   = target / (dur / 16);
        let cur = 0;
        const run = () => {
          cur = Math.min(cur + step, target);
          el.textContent = Math.floor(cur);
          if (cur < target) requestAnimationFrame(run);
          else el.textContent = target;
        };
        requestAnimationFrame(run);
        obs.unobserve(el);
      });
    }, { threshold: 0.5 });
    document.querySelectorAll('.hstat-n').forEach(el => obs.observe(el));
  }

  // ═══════════════════════════════════════════════════
  // HAMBURGER MENU — mobile nav toggle
  // ═══════════════════════════════════════════════════
  function initHamburger() {
    const hamburger = document.getElementById('hamburger');
    const mobileNav = document.getElementById('mobile-nav');
    if (!hamburger || !mobileNav) return;

    hamburger.addEventListener('click', () => {
      const isOpen = mobileNav.classList.toggle('open');
      hamburger.classList.toggle('open', isOpen);
      hamburger.setAttribute('aria-expanded', isOpen);
    });

    // Close when a nav link is clicked
    mobileNav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        mobileNav.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', false);
      });
    });
  }

  // ═══════════════════════════════════════════════════
  // CONTACT FORM — visual feedback
  // ═══════════════════════════════════════════════════
  function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;
    const btn = form.querySelector('button[type="submit"]');
    form.addEventListener('submit', e => {
      e.preventDefault();
      btn.textContent = '[ TRANSMISSION SENT ✓ ]';
      btn.style.background    = 'var(--g)';
      btn.style.color         = '#000';
      btn.style.borderColor   = 'var(--g)';
      setTimeout(() => {
        btn.textContent = '[ TRANSMIT MESSAGE ]';
        btn.style.background  = '';
        btn.style.color       = '';
        btn.style.borderColor = '';
        form.reset();
      }, 3000);
    });
  }

})();
