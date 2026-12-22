/* Short spoken intro for project pages (browser speech, no audio files). */
(function () {
  var TXT = {
    fashion: "Welcome to Fashionworks, a co-working space for independent fashion designers in Bulgur Palas, a historic brick building in Laleli. You can explore the details below.",
    rare: "Welcome to Rare Works, a library and museum for rare books in a historic mansion in Beyazit. You can explore the details below.",
    shoreline: "Welcome to Shoreline, a mixed-use building in Caddebostan with an outdoor store and apartments. You can explore the details below."
  };
  var key = (document.currentScript && document.currentScript.dataset.p) || "";
  var text = TXT[key];
  var S = window.speechSynthesis;
  if (!text || !S || typeof SpeechSynthesisUtterance === "undefined") return;

  var MUTE = "yo_narr_off";
  function isMuted() { try { return sessionStorage.getItem(MUTE) === "1"; } catch (e) { return false; } }
  function setMuted(v) { try { sessionStorage.setItem(MUTE, v ? "1" : "0"); } catch (e) {} }

  var started = false, speaking = false;

  function pickVoice() {
    var vs = S.getVoices() || [];
    var pref = ["Samantha", "Google UK English Female", "Microsoft Sonia", "Microsoft Libby", "Microsoft Aria", "Microsoft Jenny", "Karen", "Serena", "Moira", "Tessa", "Google US English"];
    for (var i = 0; i < pref.length; i++) {
      for (var j = 0; j < vs.length; j++) if (vs[j].name.indexOf(pref[i]) === 0) return vs[j];
    }
    for (var k = 0; k < vs.length; k++) if (/^en[-_](GB|US)/i.test(vs[k].lang) && /female|woman/i.test(vs[k].name)) return vs[k];
    for (var m = 0; m < vs.length; m++) if (/^en[-_]GB/i.test(vs[m].lang)) return vs[m];
    for (var n = 0; n < vs.length; n++) if (/^en/i.test(vs[n].lang)) return vs[n];
    return null;
  }

  var btn = document.createElement("button");
  btn.type = "button";
  btn.setAttribute("aria-label", "Sound");
  btn.style.cssText = "position:fixed;right:16px;bottom:16px;z-index:400;width:42px;height:42px;border-radius:50%;border:1px solid rgba(0,0,0,.12);background:rgba(255,255,255,.94);box-shadow:0 6px 18px -8px rgba(40,20,25,.35);display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;color:#8a5a62;-webkit-tap-highlight-color:transparent";
  var ON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
  var OFF = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
  function paint() { btn.innerHTML = (speaking || (!started && !isMuted())) ? ON : OFF; }

  function speak() {
    if (isMuted()) return;
    try { S.cancel(); } catch (e) {}
    var u = new SpeechSynthesisUtterance(text);
    var v = pickVoice();
    if (v) { u.voice = v; u.lang = v.lang; } else { u.lang = "en-GB"; }
    u.rate = 0.95; u.pitch = 1;
    u.onstart = function () { started = true; speaking = true; finish(); paint(); };
    u.onend = u.onerror = function () { speaking = false; paint(); };
    S.speak(u);
  }

  btn.addEventListener("click", function (e) {
    e.stopPropagation();
    if (speaking) { setMuted(true); S.cancel(); speaking = false; started = true; finish(); }
    else { setMuted(false); started = true; speak(); }
    paint();
  });

  var done = false, lastTry = 0;
  var EV = ["click", "touchend", "pointerup", "keydown"];
  function onTap(e) {
    if (e && e.target && btn.contains(e.target)) return;
    if (done || speaking || isMuted()) return;
    var now = Date.now(); if (now - lastTry < 400) return; lastTry = now;
    started = true;
    try { S.resume(); } catch (x) {}
    speak();
  }
  EV.forEach(function (t) { document.addEventListener(t, onTap, true); });
  function finish() { done = true; EV.forEach(function (t) { document.removeEventListener(t, onTap, true); }); }

  function init() {
    document.body.appendChild(btn);
    paint();
    // Try right away: works where the browser already allows sound (e.g. arriving by a click on this site).
    setTimeout(function () {
      if (started || isMuted()) return;
      var u = new SpeechSynthesisUtterance(text), v = pickVoice();
      if (v) { u.voice = v; u.lang = v.lang; } else { u.lang = "en-GB"; }
      u.rate = 0.95;
      u.onstart = function () { started = true; speaking = true; finish(); paint(); };
      u.onend = function () { speaking = false; paint(); };
      u.onerror = function () { /* not allowed yet: wait for the first tap */ };
      try { S.speak(u); } catch (e) {}
    }, 700);
  }
  if (S.onvoiceschanged !== undefined) S.onvoiceschanged = function () {};
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  window.addEventListener("pagehide", function () { try { S.cancel(); } catch (e) {} });
})();
