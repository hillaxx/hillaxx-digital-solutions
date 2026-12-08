/* HILLAXX AI: public website assistant widget (v2).
   Self-contained, isolated in a Shadow DOM so site styles can never break it.
   Talks only to this site's /api/chat, /api/enquiry and /api/close. Holds NO keys or secrets. */
(function () {
  'use strict';
  if (window.__hxAiLoaded) return;
  window.__hxAiLoaded = true;

  var WA_NUMBER = '254746064990', WA_DISPLAY = '+254 746 064 990', MAIL = 'hillaryk171@gmail.com';
  var IDLE_MS = 10 * 60 * 1000;
  var QUESTIONS = [
    'I need a website', 'I want to sell online', 'I need a business system',
    'I want more customers', 'Plan my project', 'Nisaidie kwa Kiswahili'
  ];
  var VISIBLE_Q = 6;
  var SERVICES = ['Website design & development', 'E-commerce / online store', 'Booking & appointment system', 'Custom business system', 'Android app', 'Maintenance & support', 'Not sure yet: please advise'];
  var WELCOME = 'Hi! 👋 I’m HILLAXX AI. I help businesses attract customers, sell online and work smarter with digital solutions. What would you like to improve in your business?';

  var store = { get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }, del: function (k) { try { sessionStorage.removeItem(k); } catch (e) {} } };
  function uuid() { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); var b = new Uint8Array(16); crypto.getRandomValues(b); b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128; var h = Array.prototype.map.call(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20); }
  function track(n, d) { try { if (window.track) window.track(n, d || {}); } catch (e) {} }

  var sessionId = store.get('hxai_sid') || uuid(); store.set('hxai_sid', sessionId);
  var msgs = []; try { msgs = JSON.parse(store.get('hxai_msgs') || '[]'); } catch (e) { msgs = []; }
  var busy = false, idleTimer = null, closedSent = false, lastUserText = '';

  /* ---------- styles (live inside the shadow root) ---------- */
  var FONT = 'system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif';
  var css = '' +
    ':host{all:initial}*{box-sizing:border-box}' +
    '.l{position:fixed;right:18px;bottom:18px;z-index:2147483000;display:flex;align-items:center;gap:.55rem;background:#07182f;color:#fff;border:2px solid #d8ad51;border-radius:999px;padding:.55rem 1.05rem .55rem .6rem;font:700 14px/1 ' + FONT + ';cursor:pointer;box-shadow:0 10px 30px rgba(7,24,47,.38);-webkit-tap-highlight-color:transparent;animation:launcherGlow 3.8s ease-in-out infinite}' +
    '@keyframes launcherGlow{0%,100%{box-shadow:0 10px 30px rgba(7,24,47,.38),0 0 0 0 rgba(216,173,81,0)}50%{box-shadow:0 10px 30px rgba(7,24,47,.38),0 0 0 5px rgba(216,173,81,.16)}}' +
    '.l:hover{background:#0c2444}.l:active{transform:scale(.98)}.l:focus-visible,.p button:focus-visible,.p textarea:focus-visible,.p input:focus-visible,.p select:focus-visible,.p a:focus-visible{outline:3px solid #d8ad51;outline-offset:2px}' +
    '.l .dot{width:34px;height:34px;border-radius:50%;background:#d8ad51;color:#07182f;display:grid;place-items:center}.l svg{width:19px;height:19px}' +
    '.p{position:fixed;right:18px;bottom:18px;z-index:2147483001;width:392px;max-width:calc(100vw - 24px);height:min(640px,calc(100vh - 36px));background:#f5f7fb;border-radius:18px;box-shadow:0 24px 70px rgba(4,16,31,.5);display:none;flex-direction:column;overflow:hidden;font:15px/1.5 ' + FONT + ';color:#10233b}' +
    '.p.on{display:flex}' +
    '.h{background:#07182f;color:#fff;padding:.75rem .8rem;display:flex;align-items:center;gap:.65rem;border-bottom:2px solid #d8ad51;flex:none}' +
    '.av{width:40px;height:40px;border-radius:50%;background:#d8ad51;color:#07182f;display:grid;place-items:center;font-weight:900;font-size:18px;flex:none}' +
    '.t{flex:1;min-width:0}.t b{display:block;font-size:16px;line-height:1.2}.t small{display:block;color:#cfd8e4;font-size:12px;line-height:1.3;margin-top:2px}' +
    '.chips{display:flex;flex-wrap:wrap;gap:7px;align-self:flex-start;max-width:96%}.chips button{background:#fff;border:1px solid #d6b35f;color:#10233b;border-radius:999px;padding:.48rem .72rem;font:600 12px/1.3 ' + FONT + ';cursor:pointer}.chips button:hover{background:#fff7e5}.chips button:disabled{opacity:.55;cursor:default}' +
    '.ib{background:transparent;border:0;color:#fff;width:38px;height:38px;border-radius:10px;cursor:pointer;font:400 18px/1 ' + FONT + ';display:grid;place-items:center;flex:none;-webkit-tap-highlight-color:transparent}.ib:hover{background:#ffffff24}' +
    '.m{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:.85rem;display:flex;flex-direction:column;gap:.6rem;scroll-behavior:smooth}' +
    '.b{max-width:90%;padding:.6rem .8rem;border-radius:16px;word-wrap:break-word;overflow-wrap:anywhere;font-size:15px;line-height:1.5}' +
    '.b.a{align-self:flex-start;background:#fff;border:1px solid #dbe3ee;border-bottom-left-radius:5px}' +
    '.b.u{align-self:flex-end;background:#d8ad51;color:#07182f;border-bottom-right-radius:5px;font-weight:600}' +
    '.b.e{align-self:flex-start;background:#fff1f0;border:1px solid #f1b8b3;color:#7a1c14}' +
    '.b ul{margin:.3rem 0 .1rem 1.15rem;padding:0}.b li{margin:.1rem 0}.b a{color:#0b4f9c;text-decoration:underline}.b strong{font-weight:700}' +
    '.chips{display:flex;flex-wrap:wrap;gap:.4rem}.chips button,.act{background:#fff;border:1px solid #d8ad51;color:#07182f;border-radius:999px;padding:.45rem .8rem;font:600 13.5px/1.25 ' + FONT + ';cursor:pointer;text-align:left;-webkit-tap-highlight-color:transparent}.chips button:hover,.act:hover{background:#fff8e8}' +
    '.chips .more{border-style:dashed;color:#44546a}.act{align-self:flex-start;background:#07182f;color:#fff;border-color:#07182f}.act:hover{background:#0c2444}' +
    '.typing{align-self:flex-start;background:#fff;border:1px solid #dbe3ee;border-radius:16px;padding:.7rem .85rem;display:flex;gap:4px}.typing i{width:7px;height:7px;border-radius:50%;background:#8a96a5;animation:bn 1.1s infinite ease-in-out}.typing i:nth-child(2){animation-delay:.15s}.typing i:nth-child(3){animation-delay:.3s}' +
    '@keyframes bn{0%,80%,100%{opacity:.3;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}' +
    '.tip{position:fixed;right:16px;bottom:82px;z-index:2147482999;width:min(270px,calc(100vw - 28px));background:#fff;color:#10233b;border:1px solid #d8ad51;border-radius:14px;padding:.72rem .8rem;box-shadow:0 12px 32px rgba(7,24,47,.2);font:600 13px/1.4 ' + FONT + ';display:none;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent}.tip.on{display:block;animation:tipIn .22s ease-out}.tip small{display:block;color:#58677a;font-size:11.5px;font-weight:500;margin-top:3px}.tip:after{content:"";position:absolute;right:24px;bottom:-7px;width:12px;height:12px;background:#fff;border-right:1px solid #d8ad51;border-bottom:1px solid #d8ad51;transform:rotate(45deg)}@keyframes tipIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}' +
    '@media(prefers-reduced-motion:reduce){.typing i{animation:none;opacity:.7}.m{scroll-behavior:auto}.l{animation:none}.tip.on{animation:none}}' +
    '.card{align-self:stretch;background:#fff;border:2px solid #d8ad51;border-radius:14px;padding:.8rem}.card h4{margin:0 0 .5rem;font-size:15px;color:#07182f}' +
    '.card dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:.25rem .65rem;font-size:13.5px}.card dt{font-weight:700;color:#44546a}.card dd{margin:0;overflow-wrap:anywhere}' +
    '.card label.c{display:flex;gap:.55rem;align-items:flex-start;margin:.7rem 0 .55rem;font-size:13px;line-height:1.4}.card input[type=checkbox]{margin:2px 0 0;width:20px;height:20px;flex:none;accent-color:#07182f}' +
    '.fld{display:block;margin:0 0 .55rem}.fld span{display:block;font-size:12.5px;font-weight:700;color:#44546a;margin-bottom:.2rem}' +
    '.fld input,.fld select,.fld textarea{width:100%;border:1px solid #c5d0de;border-radius:10px;padding:.55rem .65rem;font:16px/1.3 ' + FONT + ';color:#10233b;background:#fff;min-height:44px}.fld textarea{min-height:84px;resize:vertical}' +
    '.hp{position:absolute!important;left:-9999px!important;width:1px;height:1px;opacity:0}' +
    '.row{display:flex;gap:.5rem;flex-wrap:wrap}.btn{border:0;border-radius:11px;padding:.65rem .95rem;font:700 14.5px/1 ' + FONT + ';cursor:pointer;min-height:44px}.btn.pr{background:#07182f;color:#fff}.btn.s{background:#eef2f8;color:#07182f}.btn[disabled]{opacity:.6;cursor:not-allowed}' +
    '.msg{font-size:13px;margin-top:.5rem;line-height:1.4}.msg.err{color:#a1261b}.msg.ok{color:#146c2e}.msg a{color:#0b4f9c}' +
    '.f{background:#fff;border-top:1px solid #dbe3ee;padding:.55rem .65rem .45rem;flex:none}.fr{display:flex;gap:.45rem;align-items:flex-end}' +
    '.f textarea{flex:1;resize:none;border:1px solid #c5d0de;border-radius:14px;padding:.62rem .75rem;font:16px/1.35 ' + FONT + ';max-height:110px;min-height:46px;height:46px;color:#10233b;background:#fff}' +
    '.send{width:48px;height:46px;border:0;border-radius:14px;background:#d8ad51;color:#07182f;cursor:pointer;flex:none;display:grid;place-items:center;-webkit-tap-highlight-color:transparent}.send svg{width:21px;height:21px}.send[disabled]{opacity:.55;cursor:not-allowed}' +
    '.note{font-size:11.5px;color:#5d6b7c;margin:.4rem .1rem 0;line-height:1.4;display:flex;flex-wrap:wrap;gap:.2rem .7rem;align-items:center}.note button,.note a{background:none;border:0;padding:0;color:#0b4f9c;font:600 11.5px/1.4 ' + FONT + ';cursor:pointer;text-decoration:underline}' +
    '.info{display:none;background:#fff8e8;border-bottom:1px solid #ecd9a8;padding:.7rem .9rem;font-size:13px;line-height:1.45;flex:none;max-height:45%;overflow:auto}.info.on{display:block}.info p{margin:.25rem 0}.info a{color:#0b4f9c}' +
    '@media(max-width:760px){.l{bottom:calc(14px + env(safe-area-inset-bottom,0px));right:12px;left:auto;max-width:calc(100vw - 24px);padding:.48rem .95rem .48rem .55rem;font-size:13px;gap:.48rem}.l .dot{width:32px;height:32px;flex:none}.l .full{display:inline;white-space:nowrap}.l .short{display:none}.tip{right:12px;bottom:calc(78px + env(safe-area-inset-bottom,0px))}}' +
    '@media(min-width:761px){.l .short{display:none}}' +
    '@media(max-width:600px){.p{right:10px;bottom:calc(78px + env(safe-area-inset-bottom,0px));width:min(calc(100vw - 20px),400px);height:min(calc(100vh - 150px),620px);border-radius:20px}' +
    '@supports(height:1svh){.p{height:min(calc(100svh - 150px),620px)}}' +
    '.p.kb{left:0;right:0;bottom:auto;width:100%;max-width:100%;border-radius:0}.f{padding-bottom:calc(.45rem + env(safe-area-inset-bottom,0px))}.p.kb .f{padding-bottom:.45rem}.b{font-size:15.5px}}';

  var host = document.createElement('div'); host.id = 'hxai-root'; host.style.cssText = 'all:initial';
  var root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
  var st = document.createElement('style'); st.textContent = css; root.appendChild(st);

  /* ---------- helpers ---------- */
  function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmt(text) {
    var lines = esc(text).split('\n'), out = '', inList = false;
    lines.forEach(function (ln) {
      var m = ln.match(/^\s*[-•]\s+(.*)$/);
      if (m) { if (!inList) { out += '<ul>'; inList = true; } out += '<li>' + inl(m[1]) + '</li>'; }
      else { if (inList) { out += '</ul>'; inList = false; } if (ln.trim() === '' ) { out += out && !/<\/ul>$|<br>$/.test(out) ? '<br>' : ''; } else out += (out && !/<\/ul>$|<br>$/.test(out) ? '<br>' : '') + inl(ln); }
    });
    if (inList) out += '</ul>';
    return out;
  }
  function inl(s) {
    return s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/(https:\/\/[A-Za-z0-9\-._~:\/?#\[\]@!$&'()*+,;=%]+[A-Za-z0-9\/])/g, function (u) { return '<a href="' + u + '" target="_blank" rel="noopener noreferrer">' + u + '</a>'; });
  }
  function waLink(text) { return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text || 'Hello Hillaxx Digital, I would like to discuss a project.'); }

  /* ---------- DOM ---------- */
  var launcher = h('button', 'l', '<span class="dot" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="#07182f" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg></span><span class="full">Talk to HILLAXX AI</span><span class="short">Talk to AI</span>');
  launcher.type = 'button'; launcher.setAttribute('aria-label', 'Open HILLAXX AI chat assistant'); launcher.setAttribute('aria-expanded', 'false');

  var tip = h('button', 'tip', '<span>Need a website or business system?</span><small>Tell me what you want to achieve — I’ll help you choose.</small>'); tip.type = 'button'; tip.setAttribute('aria-label', 'Start a conversation with HILLAXX AI');
  var panel = h('section', 'p'); panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'HILLAXX AI chat assistant');
  panel.innerHTML =
    '<div class="h"><div class="av" aria-hidden="true">H</div><div class="t"><b>HILLAXX AI</b><small>AI assistant · Hillaxx Digital Solutions</small></div>' +
    '<button class="ib" type="button" data-a="info" aria-label="About this assistant and privacy" title="About &amp; privacy">&#9432;</button>' +
    '<button class="ib" type="button" data-a="clear" aria-label="Clear conversation" title="New conversation">&#8635;</button>' +
    '<button class="ib" type="button" data-a="close" aria-label="Close chat" title="Close">&#10005;</button></div>' +
    '<div class="info"><p><b>About this assistant.</b> HILLAXX AI is an automated assistant. It answers from Hillaxx\'s published information and general knowledge, and can make mistakes. Prices are starting guides, not a binding quote.</p>' +
    '<p><b>Your privacy.</b> This chat is recorded and an AI-generated summary is sent to the Hillaxx team so they can follow up. Please do not share passwords or payment details. Nothing is sent to the team as an enquiry unless you review it and press Send. See the <a href="/privacy-premium">privacy notice</a>.</p>' +
    '<p>Prefer a person? WhatsApp <a href="https://wa.me/' + WA_NUMBER + '" target="_blank" rel="noopener">' + WA_DISPLAY + '</a> or <a href="mailto:' + MAIL + '">' + MAIL + '</a>.</p></div>' +
    '<div class="m" role="log" aria-live="polite" aria-label="Conversation"></div>' +
    '<div class="f"><div class="fr"><textarea rows="1" maxlength="1000" placeholder="Type your question…" aria-label="Your message"></textarea>' +
    '<button class="send" type="button" aria-label="Send message"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7z"/></svg></button></div>' +
    '<div class="note"><span>AI assistant, may make mistakes.</span><button type="button" data-a="form">Send an enquiry</button><a href="https://wa.me/' + WA_NUMBER + '" target="_blank" rel="noopener">WhatsApp us</a></div></div>';

  root.appendChild(launcher); root.appendChild(tip); root.appendChild(panel);
  var log = panel.querySelector('.m'), input = panel.querySelector('textarea'), sendBtn = panel.querySelector('.send'), info = panel.querySelector('.info');

  /* ---------- rendering ---------- */
  function scroll() { log.scrollTop = log.scrollHeight; }
  function bubble(role, text, persist) {
    var b = h('div', 'b ' + (role === 'user' ? 'u' : role === 'error' ? 'e' : 'a')); b.innerHTML = fmt(text); log.appendChild(b); scroll();
    if (persist) { msgs.push({ r: role, t: text }); msgs = msgs.slice(-60); store.set('hxai_msgs', JSON.stringify(msgs)); }
    return b;
  }
  function chips() {
    var c = h('div', 'chips'); c.setAttribute('role', 'group'); c.setAttribute('aria-label', 'Suggested questions');
    function add(q) { var b = h('button', '', esc(q)); b.type = 'button'; b.onclick = function () { c.remove(); send(q); }; return b; }
    QUESTIONS.slice(0, VISIBLE_Q).forEach(function (q) { c.appendChild(add(q)); });
    log.appendChild(c); scroll();
  }
  function contextualChips(userText, reply) {
    var t = String(userText || '').toLowerCase(), r = String(reply || '').toLowerCase();
    var options;
    if (/price|cost|budget|cheap|afford|ksh|\u20a6/.test(t)) options = ['Compare the packages', 'What is included?', 'Help me choose'];
    else if (/website|web site|online store|ecommerce|e-commerce|sell online|shop/.test(t)) options = ['Show me the best package', 'Can customers pay with M-Pesa?', 'How do I get started?'];
    else if (/app|android|system|booking|appointment|manage|automation/.test(t)) options = ['What features can it have?', 'How much does it start from?', 'Discuss my project'];
    else if (/customer|sales|market|business|grow|more clients/.test(t)) options = ['I need a website', 'I want to sell online', 'Help me choose'];
    else if (/quote|quotation|start|contact|project/.test(t) || /quote|enquiry|project/.test(r)) options = ['Prepare a project enquiry', 'What details do you need?', 'Talk to the team'];
    else options = ['Show me suitable services', 'How much does it cost?', 'Help me get started'];
    var c = h('div', 'chips'); c.setAttribute('role', 'group'); c.setAttribute('aria-label', 'Suggested next steps');
    options.forEach(function (q) { var b = h('button', '', esc(q)); b.type = 'button'; b.onclick = function () { c.remove(); send(q); }; c.appendChild(b); });
    log.appendChild(c); scroll();
  }
  function actionButton(label, fn) { var b = h('button', 'act', esc(label)); b.type = 'button'; b.onclick = function () { b.remove(); fn(); }; log.appendChild(b); scroll(); }
  function connectionProblem() {
    var b = h('div', 'b e'); b.innerHTML = 'I\'m having trouble connecting right now. You can still send your details with the enquiry form, or message the team directly:<br><a href="' + waLink() + '" target="_blank" rel="noopener">WhatsApp</a> · <a href="mailto:' + MAIL + '">Email</a>';
    log.appendChild(b); scroll();
    actionButton('Open enquiry form', openForm);
    if (lastUserText) actionButton('Try that question again', function () { send(lastUserText, true); });
  }
  function typing(on) {
    var t = log.querySelector('.typing'); if (!on) { if (t) t.remove(); return; }
    if (t) return; t = h('div', 'typing', '<i></i><i></i><i></i>'); t.setAttribute('aria-label', 'HILLAXX AI is typing'); log.appendChild(t); scroll();
  }
  function setBusy(v) { busy = v; sendBtn.disabled = v; }
  function renderHistory() {
    log.innerHTML = ''; bubble('assistant', WELCOME, false);
    if (!msgs.length) { chips(); return; }
    msgs.forEach(function (m) { bubble(m.r, m.t, false); });
  }

  /* ---------- API ---------- */
  function post(url, body, timeout) {
    var ctl = new AbortController(), to = setTimeout(function () { ctl.abort(); }, timeout || 40000), payload = JSON.stringify(body);
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload, signal: ctl.signal, keepalive: payload.length < 60000 })
      .then(function (r) { clearTimeout(to); return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, ok: r.ok, data: j }; }); })
      .catch(function (e) { clearTimeout(to); return { status: 0, ok: false, data: {}, err: e }; });
  }

  function send(text, isRetry) {
    text = (text || '').trim(); if (!text || busy) return;
    input.value = ''; autosize(); var c = log.querySelector('.chips'); if (c) c.remove();
    lastUserText = text;
    if (!isRetry) bubble('user', text, true);
    setBusy(true); typing(true); closedSent = false; clearTimeout(idleTimer); track('ai_message_sent');
    post('/api/chat', { session_id: sessionId, message: text, page: location.pathname }).then(function (res) {
      typing(false); setBusy(false);
      if (res.ok && res.data && res.data.reply) {
        bubble('assistant', res.data.reply, true);
        if (res.data.enquiry_draft) enquiryCard(res.data.enquiry_draft);
        else {
          if (res.data.open_form) actionButton('Open enquiry form', openForm);
          contextualChips(text, res.data.reply);
        }
      } else if (res.status === 429) {
        bubble('error', res.data && res.data.error === 'conversation_limit' ? 'This conversation has reached its length limit. Tap the refresh icon above to start a new one, or contact the team directly.' : 'You are sending messages very quickly. Please wait a moment and try again.', false);
      } else {
        connectionProblem();
      }
      if (!isTouchLayout()) input.focus(); armIdle();
    });
  }

  /* ---------- enquiry: AI-prepared review card ---------- */
  function submitEnquiry(d, card, go, no, msg, cb) {
    if (cb && !cb.checked) { msg.className = 'msg err'; msg.textContent = 'Please tick the consent box so the team can contact you.'; cb.focus(); return; }
    go.disabled = true; if (no) no.disabled = true; var label = go.textContent; go.textContent = 'Sending…'; msg.className = 'msg'; msg.textContent = '';
    var hp = card.querySelector('.hp'); 
    post('/api/enquiry', { session_id: sessionId, consent: true, hp: hp ? hp.value : '', enquiry: d }, 25000).then(function (res) {
      if (res.ok && res.data && res.data.ok) {
        track('ai_enquiry_submitted');
        card.innerHTML = '<h4>Enquiry received</h4><p style="margin:.2rem 0">Thank you, ' + esc(d.name) + '. The Hillaxx team has your enquiry and will contact you. Your reference is <strong>' + esc(res.data.ref) + '</strong>. This is not a confirmed quotation or contract.</p>';
        bubble('assistant', 'Your enquiry was received. Reference: ' + res.data.ref + '. The Hillaxx team will contact you. Is there anything else I can help with?', true);
      } else {
        go.disabled = false; if (no) no.disabled = false; go.textContent = 'Try again';
        msg.className = 'msg err';
        var fields = res.data && res.data.fields;
        msg.innerHTML = fields ? esc('Please check: ' + fields.join(', ') + '.') :
          'We could not send your enquiry, so it has NOT been received. Please try again, or <a href="' + waLink('Hello Hillaxx Digital, I would like to discuss: ' + d.service + '. Name: ' + d.name + '. ' + (d.project_summary || '').slice(0, 300)) + '" target="_blank" rel="noopener">send it on WhatsApp</a>.';
      }
    });
  }

  function enquiryCard(d) {
    var card = h('div', 'card'); card.setAttribute('role', 'group'); card.setAttribute('aria-label', 'Review your enquiry');
    var rows = [['Name', d.name], ['Phone / WhatsApp', d.phone], ['Email', d.email], ['Organisation', d.organisation], ['Country', d.country], ['Service', d.service], ['Project', d.project_summary], ['Budget', d.budget], ['Timeline', d.timeline], ['Preferred contact', d.preferred_contact]]
      .filter(function (r) { return r[1]; }).map(function (r) { return '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('');
    card.innerHTML = '<h4>Review your enquiry</h4><dl>' + rows + '</dl>' +
      '<label class="c"><input type="checkbox" class="cb"> <span>I agree that Hillaxx Digital Solutions may use these details to contact me about this enquiry. <a href="/privacy-premium" target="_blank" rel="noopener">Privacy notice</a></span></label>' +
      '<div class="row"><button type="button" class="btn pr go">Send enquiry</button><button type="button" class="btn s no">Change something</button></div><div class="msg" role="status"></div>';
    log.appendChild(card); scroll();
    var cb = card.querySelector('.cb'), go = card.querySelector('.go'), no = card.querySelector('.no'), msg = card.querySelector('.msg');
    no.onclick = function () { card.remove(); bubble('assistant', 'No problem. Tell me what you would like to change and I will prepare the summary again.', true); input.focus(); };
    go.onclick = function () { submitEnquiry(d, card, go, no, msg, cb); };
  }

  /* ---------- enquiry: direct form (works even if the AI is down) ---------- */
  function openForm() {
    if (log.querySelector('.card.form')) { log.querySelector('.card.form input').focus(); return; }
    track('ai_form_opened');
    var card = h('div', 'card form'); card.setAttribute('role', 'group'); card.setAttribute('aria-label', 'Send an enquiry');
    card.innerHTML = '<h4>Send an enquiry</h4>' +
      '<label class="fld"><span>Your name *</span><input type="text" class="n" autocomplete="name" maxlength="80"></label>' +
      '<label class="fld"><span>Phone / WhatsApp *</span><input type="tel" class="p1" autocomplete="tel" placeholder="+254 7xx xxx xxx" maxlength="25"></label>' +
      '<label class="fld"><span>Email (optional)</span><input type="email" class="e" autocomplete="email" maxlength="120"></label>' +
      '<label class="fld"><span>What do you need? *</span><select class="svc">' + SERVICES.map(function (s) { return '<option>' + esc(s) + '</option>'; }).join('') + '</select></label>' +
      '<label class="fld"><span>Tell us about your project *</span><textarea class="d" maxlength="1000" placeholder="What is your business, and what should the website, app or system do?"></textarea></label>' +
      '<input type="text" class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<label class="c"><input type="checkbox" class="cb"> <span>I agree that Hillaxx Digital Solutions may use these details to contact me about this enquiry. <a href="/privacy-premium" target="_blank" rel="noopener">Privacy notice</a></span></label>' +
      '<div class="row"><button type="button" class="btn pr go">Send enquiry</button><button type="button" class="btn s no">Cancel</button></div><div class="msg" role="alert"></div>';
    log.appendChild(card); scroll();
    var q = function (c) { return card.querySelector(c); }, msg = q('.msg'), go = q('.go');
    q('.no').onclick = function () { card.remove(); };
    go.onclick = function () {
      var d = { name: q('.n').value.trim(), phone: q('.p1').value.trim(), email: q('.e').value.trim(), service: q('.svc').value, project_summary: q('.d').value.trim(), country: '', organisation: '', budget: '', timeline: '', preferred_contact: '' };
      var bad = [];
      if (d.name.length < 2) bad.push('your name');
      if (!/^[+()\d\s-]{6,25}$/.test(d.phone) || d.phone.replace(/\D/g, '').length < 7) bad.push('a valid phone or WhatsApp number');
      if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) bad.push('a valid email address');
      if (d.project_summary.length < 10) bad.push('a short project description (at least 10 characters)');
      if (bad.length) { msg.className = 'msg err'; msg.textContent = 'Please add ' + bad.join(', ') + '.'; return; }
      submitEnquiry(d, card, go, q('.no'), msg, q('.cb'));
    };
    q('.n').focus();
  }

  /* ---------- idle summary trigger ---------- */
  function armIdle() { clearTimeout(idleTimer); if (!msgs.length) return; idleTimer = setTimeout(function () { if (closedSent) return; closedSent = true; post('/api/close', { session_id: sessionId }, 10000); }, IDLE_MS); }

  /* ---------- layout: keep the input visible above the Android keyboard ---------- */
  var vv = window.visualViewport, narrow = window.matchMedia ? window.matchMedia('(max-width:600px)') : { matches: false };
  function isTouchLayout() { return narrow.matches; }
  function layout() {
    if (!panel.classList.contains('on')) return;
    if (narrow.matches && vv && (window.innerHeight - vv.height) > 120) {
      panel.classList.add('kb'); panel.style.top = Math.max(0, vv.offsetTop) + 'px'; panel.style.height = vv.height + 'px';
    } else { panel.classList.remove('kb'); panel.style.top = ''; panel.style.height = ''; }
    scroll();
  }
  if (vv) { vv.addEventListener('resize', layout); vv.addEventListener('scroll', layout); }
  window.addEventListener('orientationchange', function () { setTimeout(layout, 300); });

  /* ---------- UI events ---------- */
  function autosize() { input.style.height = '46px'; if (input.scrollHeight > 48) input.style.height = Math.min(input.scrollHeight, 110) + 'px'; }
  function open() { document.body.appendChild(host); tip.classList.remove('on'); panel.classList.add('on'); launcher.style.display = 'none'; launcher.setAttribute('aria-expanded', 'true'); store.set('hxai_open', '1'); track('ai_chat_opened'); setTimeout(function () { layout(); if (!isTouchLayout()) input.focus(); }, 50); }
  function close() { if (msgs.length && !closedSent) { closedSent = true; post('/api/close', { session_id: sessionId }, 10000); } panel.classList.remove('on', 'kb'); panel.style.top = ''; panel.style.height = ''; launcher.style.display = ''; launcher.setAttribute('aria-expanded', 'false'); store.set('hxai_open', '0'); launcher.focus(); }
  function clearChat() {
    if (msgs.length && !window.confirm('Clear this conversation and start a new one?')) return;
    if (msgs.length && !closedSent) post('/api/close', { session_id: sessionId }, 10000);
    msgs = []; store.del('hxai_msgs'); sessionId = uuid(); store.set('hxai_sid', sessionId); closedSent = false; clearTimeout(idleTimer); renderHistory();
  }
  launcher.onclick = open; tip.onclick = open;
  panel.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-a]'); if (!a) return;
    var k = a.getAttribute('data-a'); if (k === 'close') close(); else if (k === 'clear') clearChat(); else if (k === 'info') info.classList.toggle('on'); else if (k === 'form') openForm();
  });
  sendBtn.onclick = function () { send(input.value); };
  input.addEventListener('input', autosize);
  input.addEventListener('focus', function () { setTimeout(layout, 350); });
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(input.value); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel.classList.contains('on')) close(); });

  document.body.appendChild(host);
  renderHistory();
  if (!store.get('hxai_tip_seen') && store.get('hxai_open') !== '1') { setTimeout(function () { if (!panel.classList.contains('on') && document.visibilityState !== 'hidden') { tip.classList.add('on'); store.set('hxai_tip_seen', '1'); } }, 4500); }
  if (store.get('hxai_open') === '1') open();
  armIdle();
  window.hxOpenAI = open;
})();
