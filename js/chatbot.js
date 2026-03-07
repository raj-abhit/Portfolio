/* Oracle Chatbot — powered by Groq (LLaMA 3.3-70b) */
(function () {
  const oracleBtn      = document.getElementById('oracle-btn');
  const oracleWin      = document.getElementById('oracle-win');
  const oracleCloseBtn = document.getElementById('oracle-close-btn');
  const oracleClearBtn = document.getElementById('oracle-clear-btn');
  const oracleInp      = document.getElementById('oracle-inp');
  const oracleSendBtn  = document.getElementById('oracle-send-btn');
  const oracleMsgs     = document.getElementById('oracle-msgs');
  const oracleNavBtn   = document.getElementById('oracle-nav-btn');

  let history = [];   // conversation history for multi-turn
  let isOpen  = false;
  let isBusy  = false;

  // ── Load API key from server ────────────────────────
  (async function loadApiKey() {
    try {
      const res = await fetch('/api/config');
      if (res.ok) {
        const data = await res.json();
        if (data.GROQ_API_KEY) CONFIG.GROQ_API_KEY = data.GROQ_API_KEY;
      }
    } catch (e) { /* will fall back to CONFIG default */ }
  })();

  // ── Toggle ──────────────────────────────────────────
  function toggleOracle() {
    isOpen = !isOpen;
    oracleWin.classList.toggle('hidden', !isOpen);
    if (isOpen) setTimeout(() => oracleInp.focus(), 50);
  }

  oracleBtn.addEventListener('click', toggleOracle);
  oracleCloseBtn.addEventListener('click', () => { isOpen = false; oracleWin.classList.add('hidden'); });

  if (oracleNavBtn) {
    oracleNavBtn.addEventListener('click', (e) => {
      e.preventDefault();
      isOpen = true;
      oracleWin.classList.remove('hidden');
      setTimeout(() => oracleInp.focus(), 50);
    });
  }

  // ── Clear history ───────────────────────────────────
  oracleClearBtn.addEventListener('click', () => {
    history = [];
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
      if (!CONFIG.GROQ_API_KEY || CONFIG.GROQ_API_KEY === 'YOUR_GROQ_API_KEY_HERE') {
        throw new Error('API key not configured. Add your Groq key to js/config.js to activate the chatbot.');
      }

      const endpoint = 'https://api.groq.com/openai/v1/chat/completions';

      // Build messages array with system prompt first
      const apiMessages = [
        { role: 'system', content: CONFIG.ORACLE_SYSTEM_PROMPT },
        ...history,
      ];

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type':  'application/json',
          'Authorization': `Bearer ${CONFIG.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model:      CONFIG.GROQ_MODEL,
          max_tokens: 400,
          messages:   apiMessages,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error?.message || `HTTP ${res.status}`);
      }

      const data  = await res.json();
      const reply = data.choices[0].message.content;
      history.push({ role: 'assistant', content: reply });

      removeTyping(typingId);
      typewriterMsg(reply);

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

    // Start talking animation
    if (avatar3d) avatar3d.classList.add('talking');

    let i = 0;
    const tick = setInterval(() => {
      if (i < text.length) {
        body.textContent += text[i++];
        oracleMsgs.scrollTop = oracleMsgs.scrollHeight;
      } else {
        clearInterval(tick);
        // Stop talking animation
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
