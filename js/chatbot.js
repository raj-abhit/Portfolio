/* Oracle Chatbot — powered by FastAPI + Groq (server-side) */
(function () {
  const oracleBtn      = document.getElementById('oracle-btn');
  const oracleWin      = document.getElementById('oracle-win');
  const oracleCloseBtn = document.getElementById('oracle-close-btn');
  const oracleClearBtn = document.getElementById('oracle-clear-btn');
  const oracleInp      = document.getElementById('oracle-inp');
  const oracleSendBtn  = document.getElementById('oracle-send-btn');
  const oracleMsgs     = document.getElementById('oracle-msgs');
  const oracleNavBtn   = document.getElementById('oracle-nav-btn');

  let history   = [];
  let sessionId = '';
  let isBusy    = false;

  // ── Visitor registration ──────────────────────────────
  (async function registerVisitor() {
    let vid = sessionStorage.getItem('visitor_id');
    try {
      const res = await fetch(CONFIG.VISITOR_ENDPOINT + '/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visitor_id: vid, referrer: document.referrer }),
      });
      if (res.ok) {
        const data = await res.json();
        sessionStorage.setItem('visitor_id', data.visitor_id);
      }
    } catch (e) { /* visitor tracking is optional */ }
  })();

  // ── Toggle ──────────────────────────────────────────
  function toggleOracle() {
    const isHidden = oracleWin.classList.contains('hidden');
    oracleWin.classList.toggle('hidden', !isHidden);
    if (isHidden) setTimeout(() => oracleInp.focus(), 50);
  }

  oracleBtn.addEventListener('click', toggleOracle);
  oracleCloseBtn.addEventListener('click', () => oracleWin.classList.add('hidden'));

  if (oracleNavBtn) {
    oracleNavBtn.addEventListener('click', (e) => {
      e.preventDefault();
      toggleOracle();
    });
  }

  // ── Clear history ───────────────────────────────────
  oracleClearBtn.addEventListener('click', () => {
    history = [];
    sessionId = '';
    oracleMsgs.innerHTML = '';
    appendMsg('bot', 'Memory cleared. Ask me anything fresh!');
  });

  // ── Send on Enter ───────────────────────────────────
  oracleInp.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  });
  oracleSendBtn.addEventListener('click', send);

  // ── Core send function ──────────────────────────────
  async function send() {
    const text = oracleInp.value.trim();
    if (!text || isBusy) return;

    oracleInp.value = '';
    appendMsg('user', text);
    history.push({ role: 'user', content: text });

    isBusy = true;
    const typingId = appendTyping();

    try {
      const res = await fetch(CONFIG.CHAT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message:    text,
          visitor_id: sessionStorage.getItem('visitor_id') || '',
          session_id: sessionId,
          history:    history.slice(0, -1),  // send previous turns (current msg sent as 'message')
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || `HTTP ${res.status}`);
      }

      const data = await res.json();
      sessionId  = data.session_id;
      history.push({ role: 'assistant', content: data.reply });

      removeTyping(typingId);
      typewriterMsg(data.reply);

    } catch (err) {
      removeTyping(typingId);
      appendMsg('bot', `> TRANSMISSION_ERROR: ${err.message}`);
    } finally {
      isBusy = false;
    }
  }

  // ── Helpers ─────────────────────────────────────────
  function appendMsg(role, text) {
    const div = document.createElement('div');
    div.className = `omsg ${role}`;
    div.innerHTML =
      `<div class="opfx">&gt; ${role === 'bot' ? 'ABHIT' : 'YOU'}:</div>` +
      `<div class="otext">${escHtml(text)}</div>`;
    oracleMsgs.appendChild(div);
    oracleMsgs.scrollTop = oracleMsgs.scrollHeight;
    return div;
  }

  function appendTyping() {
    const id = 'typing-' + Date.now();
    const div = document.createElement('div');
    div.id = id;
    div.className = 'omsg bot';
    div.innerHTML = `<div class="opfx">&gt; ABHIT:</div><div class="otext oracle-typing">...</div>`;
    oracleMsgs.appendChild(div);
    oracleMsgs.scrollTop = oracleMsgs.scrollHeight;
    return id;
  }

  function removeTyping(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
  }

  function typewriterMsg(text) {
    const avatar3d = document.querySelector('.avatar-3d');
    const div = document.createElement('div');
    div.className = 'omsg bot';
    const pfx  = document.createElement('div');
    pfx.className = 'opfx';
    pfx.textContent = '> ABHIT:';
    const body = document.createElement('div');
    body.className = 'otext';
    div.appendChild(pfx);
    div.appendChild(body);
    oracleMsgs.appendChild(div);

    if (avatar3d) avatar3d.classList.add('talking');

    let i = 0;
    const tick = setInterval(() => {
      if (i < text.length) {
        body.textContent += text[i++];
        oracleMsgs.scrollTop = oracleMsgs.scrollHeight;
      } else {
        clearInterval(tick);
        if (avatar3d) avatar3d.classList.remove('talking');
      }
    }, 12);
  }

  function escHtml(str) {
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
  }
})();
