/* HILLAXX AI: public website assistant widget. Self-contained (injects its own CSS).
   Talks only to this site's /api/chat, /api/enquiry and /api/close. Holds NO keys or secrets. */
(function () {
  'use strict';
  if (window.__hxAiLoaded) return;
  window.__hxAiLoaded = true;

  var WA_NUMBER = '254746064990', WA_DISPLAY = '+254 746 064 990', MAIL = 'hillaryk171@gmail.com';
  var IDLE_MS = 10 * 60 * 1000;
  var SUGGESTIONS = ['What services do you offer?', 'How much is a business website?', 'How does payment work?', 'I want to send a project enquiry'];
  var WELCOME = 'Hello, I\'m HILLAXX AI, the virtual assistant for Hillaxx Digital Solutions. Ask me about our websites, online stores, booking systems, business systems, Android apps, maintenance or pricing, and I can help you send a project enquiry to the team.';

  var store = { get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }, del: function (k) { try { sessionStorage.removeItem(k); } catch (e) {} } };
  function uuid() { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); var b = new Uint8Array(16); crypto.getRandomValues(b); b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128; var h = Array.prototype.map.call(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20); }
  function track(n, d) { try { if (window.track) window.track(n, d || {}); } catch (e) {} }

  var sessionId = store.get('hxai_sid') || uuid(); store.set('hxai_sid', sessionId);
  var msgs = []; try { msgs = JSON.parse(store.get('hxai_msgs') || '[]'); } catch (e) { msgs = []; }
  var busy = false, idleTimer = null, closedSent = false;

  /* ---------- styles ---------- */
  var css = '' +
    '.hxai-l{position:fixed;right:18px;bottom:18px;z-index:9500;display:flex;align-items:center;gap:.55rem;background:#07182f;color:#fff;border:2px solid #d8ad51;border-radius:999px;padding:.7rem 1.05rem .7rem .8rem;font:700 14px/1 system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;cursor:pointer;box-shadow:0 10px 30px rgba(7,24,47,.35)}' +
    '.hxai-l:hover{background:#0c2444}.hxai-l:focus-visible,.hxai-p button:focus-visible,.hxai-p textarea:focus-visible,.hxai-p a:focus-visible{outline:3px solid #d8ad51;outline-offset:2px}' +
    '.hxai-l .hxai-dot{width:30px;height:30px;border-radius:50%;background:#d8ad51;color:#07182f;display:grid;place-items:center;font-weight:900;font-size:15px}' +
    '.hxai-p{position:fixed;right:18px;bottom:18px;z-index:9600;width:392px;max-width:calc(100vw - 24px);height:min(640px,calc(100dvh - 36px));background:#f5f7fb;border-radius:18px;box-shadow:0 24px 70px rgba(4,16,31,.45);display:none;flex-direction:column;overflow:hidden;font:15px/1.45 system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#10233b}' +
    '.hxai-p.on{display:flex}' +
    '.hxai-h{background:#07182f;color:#fff;padding:.8rem .9rem;display:flex;align-items:center;gap:.65rem;border-bottom:2px solid #d8ad51}' +
    '.hxai-av{width:38px;height:38px;border-radius:50%;background:#d8ad51;color:#07182f;display:grid;place-items:center;font-weight:900;flex:none}' +
    '.hxai-t{flex:1;min-width:0}.hxai-t b{display:block;font-size:15px}.hxai-t small{display:block;color:#cfd8e4;font-size:12px}' +
    '.hxai-ib{background:transparent;border:0;color:#fff;width:36px;height:36px;border-radius:8px;cursor:pointer;font-size:18px;display:grid;place-items:center}.hxai-ib:hover{background:#ffffff1f}' +
    '.hxai-m{flex:1;overflow-y:auto;padding:.9rem;display:flex;flex-direction:column;gap:.6rem;scroll-behavior:smooth}' +
    '.hxai-b{max-width:88%;padding:.6rem .8rem;border-radius:14px;word-wrap:break-word;overflow-wrap:anywhere}' +
    '.hxai-b.a{align-self:flex-start;background:#fff;border:1px solid #dbe3ee;border-bottom-left-radius:4px}' +
    '.hxai-b.u{align-self:flex-end;background:#d8ad51;color:#07182f;border-bottom-right-radius:4px;font-weight:600}' +
    '.hxai-b.e{align-self:flex-start;background:#fff1f0;border:1px solid #f1b8b3;color:#7a1c14}' +
    '.hxai-b ul{margin:.3rem 0 .1rem 1.1rem;padding:0}.hxai-b a{color:#0b4f9c;text-decoration:underline}' +
    '.hxai-chips{display:flex;flex-wrap:wrap;gap:.4rem}.hxai-chips button{background:#fff;border:1px solid #d8ad51;color:#07182f;border-radius:999px;padding:.42rem .75rem;font:600 13px/1.2 system-ui,-apple-system,Segoe UI,Arial,sans-serif;cursor:pointer}.hxai-chips button:hover{background:#fff8e8}' +
    '.hxai-typing{align-self:flex-start;background:#fff;border:1px solid #dbe3ee;border-radius:14px;padding:.65rem .8rem;display:flex;gap:4px}.hxai-typing i{width:7px;height:7px;border-radius:50%;background:#8a96a5;animation:hxaib 1.1s infinite ease-in-out}.hxai-typing i:nth-child(2){animation-delay:.15s}.hxai-typing i:nth-child(3){animation-delay:.3s}' +
    '@keyframes hxaib{0%,80%,100%{opacity:.3;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}' +
    '@media(prefers-reduced-motion:reduce){.hxai-typing i{animation:none;opacity:.7}.hxai-m{scroll-behavior:auto}}' +
    '.hxai-card{align-self:stretch;background:#fff;border:2px solid #d8ad51;border-radius:14px;padding:.8rem}.hxai-card h4{margin:0 0 .45rem;font-size:14px;color:#07182f}' +
    '.hxai-card dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:.2rem .6rem;font-size:13px}.hxai-card dt{font-weight:700;color:#44546a}.hxai-card dd{margin:0;overflow-wrap:anywhere}' +
    '.hxai-card label{display:flex;gap:.5rem;align-items:flex-start;margin:.65rem 0 .5rem;font-size:13px}.hxai-card input[type=checkbox]{margin-top:3px;width:18px;height:18px;flex:none}' +
    '.hxai-card .row{display:flex;gap:.5rem;flex-wrap:wrap}.hxai-btn{border:0;border-radius:10px;padding:.62rem .9rem;font:700 14px/1 system-ui,-apple-system,Segoe UI,Arial,sans-serif;cursor:pointer;min-height:44px}.hxai-btn.p{background:#07182f;color:#fff}.hxai-btn.s{background:#eef2f8;color:#07182f}.hxai-btn[disabled]{opacity:.6;cursor:not-allowed}' +
    '.hxai-msg{font-size:13px;margin-top:.45rem}.hxai-msg.err{color:#a1261b}.hxai-msg.ok{color:#146c2e}' +
    '.hxai-f{background:#fff;border-top:1px solid #dbe3ee;padding:.55rem .65rem .4rem}.hxai-fr{display:flex;gap:.45rem;align-items:flex-end}' +
    '.hxai-f textarea{flex:1;resize:none;border:1px solid #c5d0de;border-radius:12px;padding:.6rem .7rem;font:16px/1.35 system-ui,-apple-system,Segoe UI,Arial,sans-serif;max-height:110px;min-height:44px;height:44px;box-sizing:border-box;color:#10233b;background:#fff}' +
    '.hxai-send{width:46px;height:44px;border:0;border-radius:12px;background:#d8ad51;color:#07182f;font-size:18px;font-weight:900;cursor:pointer;flex:none}.hxai-send[disabled]{opacity:.55;cursor:not-allowed}' +
    '.hxai-note{font-size:11px;color:#6a7788;margin:.35rem .1rem 0;line-height:1.35}.hxai-note a{color:#44546a}' +
    '.hxai-info{display:none;background:#fff8e8;border-bottom:1px solid #ecd9a8;padding:.7rem .9rem;font-size:13px}.hxai-info.on{display:block}.hxai-info p{margin:.2rem 0}' +
    '@media(max-width:760px){.hxai-l{bottom:76px;right:12px}.hxai-l span.t{display:none}.hxai-l{padding:.55rem}}' +
    '@media(max-width:600px){.hxai-p{right:0;bottom:0;left:0;width:100%;max-width:100%;height:100dvh;border-radius:0}.hxai-f{padding-bottom:calc(.4rem + env(safe-area-inset-bottom,0px))}}';
  var st = document.createElement('style'); st.setAttribute('data-hxai', ''); st.textContent = css; document.head.appendChild(st);

  /* ---------- DOM ---------- */
  function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmt(text) { // safe mini-markdown: escape first, then **bold**, "- " bullets, links
    var lines = esc(text).split('\n'), out = '', inList = false;
    lines.forEach(function (ln) {
      var m = ln.match(/^\s*[-•]\s+(.*)$/);
      if (m) { if (!inList) { out += '<ul>'; inList = true; } out += '<li>' + inl(m[1]) + '</li>'; }
      else { if (inList) { out += '</ul>'; inList = false; } out += (out && !/<\/ul>$/.test(out) ? '<br>' : '') + inl(ln); }
    });
    if (inList) out += '</ul>';
    return out;
  }
  function inl(s) {
    return s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/(https:\/\/[A-Za-z0-9\-._~:\/?#\[\]@!$&'()*+,;=%]+[A-Za-z0-9\/])/g, function (u) { return '<a href="' + u + '" target="_blank" rel="noopener noreferrer">' + u + '</a>'; });
  }

  var launcher = h('button', 'hxai-l', '<span class="hxai-dot" aria-hidden="true">H</span><span class="t">Ask HILLAXX AI</span>');
  launcher.type = 'button'; launcher.setAttribute('aria-label', 'Open HILLAXX AI chat assistant'); launcher.setAttribute('aria-expanded', 'false'); launcher.setAttribute('aria-controls', 'hxai-panel');

  var panel = h('section', 'hxai-p'); panel.id = 'hxai-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'HILLAXX AI chat assistant');
  panel.innerHTML =
    '<div class="hxai-h"><div class="hxai-av" aria-hidden="true">H</div><div class="hxai-t"><b>HILLAXX AI</b><small>Virtual assistant · Hillaxx Digital Solutions</small></div>' +
    '<button class="hxai-ib" type="button" data-a="info" aria-label="About this assistant and privacy" title="About &amp; privacy">i</button>' +
    '<button class="hxai-ib" type="button" data-a="clear" aria-label="Clear conversation" title="Clear conversation">&#8635;</button>' +
    '<button class="hxai-ib" type="button" data-a="close" aria-label="Close chat">&#10005;</button></div>' +
    '<div class="hxai-info" id="hxai-info"><p><b>About this assistant.</b> HILLAXX AI is an automated assistant. It answers from Hillaxx\'s published information and can make mistakes. Prices are starting guides, not a binding quote.</p>' +
    '<p><b>Your privacy.</b> This chat is recorded and an AI-generated summary is sent to the Hillaxx team so they can follow up. Please do not share passwords or payment details. Nothing is sent to the team as an enquiry unless you review it and press Send. See the <a href="/privacy-premium">privacy notice</a>.</p>' +
    '<p>Prefer a person? WhatsApp <a href="https://wa.me/' + WA_NUMBER + '" target="_blank" rel="noopener">' + WA_DISPLAY + '</a> or <a href="mailto:' + MAIL + '">' + MAIL + '</a>.</p></div>' +
    '<div class="hxai-m" id="hxai-log" role="log" aria-live="polite" aria-label="Conversation"></div>' +
    '<div class="hxai-f"><div class="hxai-fr"><textarea id="hxai-in" rows="1" maxlength="1000" placeholder="Type your question…" aria-label="Your message"></textarea><button class="hxai-send" type="button" aria-label="Send message">&#10148;</button></div>' +
    '<div class="hxai-note">AI assistant: may make mistakes. Chats are recorded and summarised for the Hillaxx team. <a href="https://wa.me/' + WA_NUMBER + '" target="_blank" rel="noopener">Talk to a person</a></div></div>';

  document.body.appendChild(launcher); document.body.appendChild(panel);
  var log = panel.querySelector('#hxai-log'), input = panel.querySelector('#hxai-in'), sendBtn = panel.querySelector('.hxai-send'), info = panel.querySelector('#hxai-info');

  /* ---------- rendering ---------- */
  function scroll() { log.scrollTop = log.scrollHeight; }
  function bubble(role, text, persist) {
    var b = h('div', 'hxai-b ' + (role === 'user' ? 'u' : role === 'error' ? 'e' : 'a')); b.innerHTML = fmt(text); log.appendChild(b); scroll();
    if (persist) { msgs.push({ r: role, t: text }); msgs = msgs.slice(-60); store.set('hxai_msgs', JSON.stringify(msgs)); }
    return b;
  }
  function chips() {
    var c = h('div', 'hxai-chips'); c.setAttribute('role', 'group'); c.setAttribute('aria-label', 'Suggested questions');
    SUGGESTIONS.forEach(function (s) { var b = h('button', '', esc(s)); b.type = 'button'; b.onclick = function () { c.remove(); send(s); }; c.appendChild(b); });
    log.appendChild(c); scroll();
  }
  function waFallback(text) { return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text || 'Hello Hillaxx Digital, I would like to discuss a project.'); }
  function fallbackBubble(lead) {
    var b = h('div', 'hxai-b e'); b.innerHTML = esc(lead) + '<br><a href="' + waFallback() + '" target="_blank" rel="noopener">Message us on WhatsApp</a> · <a href="mailto:' + MAIL + '">Email us</a>'; log.appendChild(b); scroll();
  }
  function typing(on) {
    var t = log.querySelector('.hxai-typing'); if (!on) { if (t) t.remove(); return; }
    if (t) return; t = h('div', 'hxai-typing', '<i></i><i></i><i></i>'); t.setAttribute('aria-label', 'HILLAXX AI is typing'); log.appendChild(t); scroll();
  }
  function setBusy(v) { busy = v; sendBtn.disabled = v; }

  function renderHistory() {
    log.innerHTML = '';
    bubble('assistant', WELCOME, false);
    if (!msgs.length) { chips(); return; }
    msgs.forEach(function (m) { bubble(m.r, m.t, false); });
  }

  /* ---------- API ---------- */
  function post(url, body, timeout) {
    var ctl = new AbortController(), to = setTimeout(function () { ctl.abort(); }, timeout || 32000);
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctl.signal, keepalive: JSON.stringify(body).length < 60000 })
      .then(function (r) { clearTimeout(to); return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, ok: r.ok, data: j }; }); })
      .catch(function (e) { clearTimeout(to); return { status: 0, ok: false, data: {}, err: e }; });
  }

  function send(text) {
    text = (text || '').trim(); if (!text || busy) return;
    input.value = ''; autosize(); var c = log.querySelector('.hxai-chips'); if (c) c.remove();
    bubble('user', text, true); setBusy(true); typing(true); closedSent = false; clearTimeout(idleTimer);
    track('ai_message_sent');
    post('/api/chat', { session_id: sessionId, message: text, page: location.pathname }).then(function (res) {
      typing(false); setBusy(false);
      if (res.ok && res.data && res.data.reply) {
        bubble('assistant', res.data.reply, true);
        if (res.data.enquiry_draft) enquiryCard(res.data.enquiry_draft);
      } else if (res.status === 429) {
        bubble('error', res.data && res.data.error === 'conversation_limit' ? 'This conversation has reached its length limit. Please clear it to start a new one, or contact the team directly.' : 'You are sending messages very quickly. Please wait a moment and try again.', false);
      } else {
        fallbackBubble('Sorry, the assistant is not available right now. Your message was not answered.');
      }
      input.focus(); armIdle();
    });
  }

  function enquiryCard(d) {
    var card = h('div', 'hxai-card'); card.setAttribute('role', 'group'); card.setAttribute('aria-label', 'Review your enquiry');
    var rows = [['Name', d.name], ['Phone / WhatsApp', d.phone], ['Email', d.email], ['Organisation', d.organisation], ['Country', d.country], ['Service', d.service], ['Project', d.project_summary], ['Budget', d.budget], ['Timeline', d.timeline], ['Preferred contact', d.preferred_contact]]
      .filter(function (r) { return r[1]; }).map(function (r) { return '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('');
    card.innerHTML = '<h4>Review your enquiry</h4><dl>' + rows + '</dl>' +
      '<label><input type="checkbox" class="cb"> <span>I agree that Hillaxx Digital Solutions may use these details to contact me about this enquiry. <a href="/privacy-premium" target="_blank" rel="noopener">Privacy notice</a></span></label>' +
      '<div class="row"><button type="button" class="hxai-btn p go">Send enquiry</button><button type="button" class="hxai-btn s no">Change something</button></div><div class="hxai-msg" role="status"></div>';
    log.appendChild(card); scroll();
    var cb = card.querySelector('.cb'), go = card.querySelector('.go'), no = card.querySelector('.no'), msg = card.querySelector('.hxai-msg');
    no.onclick = function () { card.remove(); bubble('assistant', 'No problem. Tell me what you would like to change and I will prepare the summary again.', true); input.focus(); };
    go.onclick = function () {
      if (!cb.checked) { msg.className = 'hxai-msg err'; msg.textContent = 'Please tick the consent box so the team can contact you.'; cb.focus(); return; }
      go.disabled = true; no.disabled = true; go.textContent = 'Sending…'; msg.className = 'hxai-msg'; msg.textContent = '';
      post('/api/enquiry', { session_id: sessionId, consent: true, enquiry: d }, 25000).then(function (res) {
        if (res.ok && res.data && res.data.ok) {
          track('ai_enquiry_submitted');
          card.innerHTML = '<h4>Enquiry received</h4><p style="margin:.2rem 0">Thank you, ' + esc(d.name) + '. The Hillaxx team has your enquiry and will contact you. Your reference is <strong>' + esc(res.data.ref) + '</strong>. This is not a confirmed quotation or contract.</p>';
          bubble('assistant', 'Your enquiry was received. Reference: ' + res.data.ref + '. The Hillaxx team will contact you. Is there anything else I can help with?', true);
        } else {
          go.disabled = false; no.disabled = false; go.textContent = 'Try again';
          msg.className = 'hxai-msg err';
          var fields = res.data && res.data.fields;
          msg.innerHTML = fields ? esc('Please check: ' + fields.join(', ') + '.') :
            'We could not send your enquiry, so it has NOT been received. Please try again, or <a href="' + waFallback('Hello Hillaxx Digital, I would like to discuss: ' + d.service + '. Name: ' + d.name) + '" target="_blank" rel="noopener">send it on WhatsApp</a>.';
        }
      });
    };
    card.querySelector('.cb').focus();
  }

  /* ---------- idle summary trigger ---------- */
  function armIdle() { clearTimeout(idleTimer); if (!msgs.length) return; idleTimer = setTimeout(function () { if (closedSent) return; closedSent = true; post('/api/close', { session_id: sessionId }, 10000); }, IDLE_MS); }

  /* ---------- UI events ---------- */
  function autosize() { input.style.height = '44px'; if (input.scrollHeight > 46) input.style.height = Math.min(input.scrollHeight, 110) + 'px'; }
  function open() { panel.classList.add('on'); launcher.style.display = 'none'; launcher.setAttribute('aria-expanded', 'true'); store.set('hxai_open', '1'); track('ai_chat_opened'); setTimeout(function () { input.focus(); }, 50); }
  function close() { panel.classList.remove('on'); launcher.style.display = ''; launcher.setAttribute('aria-expanded', 'false'); store.set('hxai_open', '0'); launcher.focus(); }
  function clearChat() {
    if (msgs.length && !window.confirm('Clear this conversation and start a new one?')) return;
    if (msgs.length && !closedSent) post('/api/close', { session_id: sessionId }, 10000); // let the team get the summary of the old chat
    msgs = []; store.del('hxai_msgs'); sessionId = uuid(); store.set('hxai_sid', sessionId); closedSent = false; clearTimeout(idleTimer); renderHistory();
  }
  launcher.onclick = open;
  panel.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-a]'); if (!a) return;
    var k = a.getAttribute('data-a'); if (k === 'close') close(); else if (k === 'clear') clearChat(); else if (k === 'info') info.classList.toggle('on');
  });
  sendBtn.onclick = function () { send(input.value); };
  input.addEventListener('input', autosize);
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(input.value); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel.classList.contains('on')) close(); });

  renderHistory();
  if (store.get('hxai_open') === '1') open();
  armIdle();
  window.hxOpenAI = open;
})();
