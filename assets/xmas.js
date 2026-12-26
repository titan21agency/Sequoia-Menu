/* Christmas: the poster after the scan (X or "Open the menu" closes it) and the festive cover.
 * On only between the dates in assets/config.js (CHRISTMAS). To test on any day: ?xmas=1 (on) or ?xmas=0 (off). */
(function () {
  'use strict';
  var C = (window.SEQUOIA_CONFIG || {}).CHRISTMAS, force = /[?&]xmas=([01])(&|$)/.exec(location.search);
  var d = new Date();
  d.setHours(d.getHours() - ((C && C.DAY_ENDS) || 0));   // after midnight still counts as the evening before
  var today = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  if (force ? force[1] === '0' : !(C && today >= C.FROM && today <= C.TO)) return;

  document.documentElement.classList.add('xmas');
  var tc = document.querySelector('meta[name="theme-color"]');
  if (tc) tc.content = '#1B0304';

  // garland: a wire with bulbs in the poster's colours
  function garland() {
    var cols = ['#E6BC73', '#F4EEE2', '#D8453A', '#5C86D6'], w = '', b = '';
    for (var s = 0; s < 3; s++) {
      var x = s * 130; w += 'M' + x + ' 4Q' + (x + 65) + ' 44 ' + (x + 130) + ' 4';
      for (var k = 1; k < 5; k++) {
        var t = k / 5, y = 4 + 80 * t * (1 - t);
        b += '<circle cx="' + (x + 130 * t).toFixed(1) + '" cy="' + (y + 6).toFixed(1) + '" r="4.2" fill="' + cols[(s * 4 + k) % 4] + '"/>';
      }
    }
    return '<svg class="xgar" viewBox="0 0 390 46" preserveAspectRatio="none" aria-hidden="true"><path d="' + w + '" fill="none" stroke="#C9A36A" stroke-width="1.4"/>' + b + '</svg>';
  }
  function snow() {
    var h = '';
    for (var i = 0; i < 16; i++) {
      var z = 2 + (i * 7 % 4), t = 9 + (i * 5 % 8);
      h += '<i style="left:' + (i * 37 % 100) + '%;width:' + z + 'px;height:' + z + 'px;opacity:' + (0.3 + (i % 4) * 0.12).toFixed(2) + ';animation-duration:' + t + 's;animation-delay:-' + (i * 3 % 13) + 's"></i>';
    }
    return '<div class="xsnow" aria-hidden="true">' + h + '</div>';
  }
  window.SequoiaXmas = {
    decor: garland() + snow(),
    mascot: 'assets/xmas/walkman.webp',
    txt: {
      en: { est: 'Christmas at Sequoia', tagline: 'Warm cups,<br>merry moments.', mixtape: 'Christmas Mixtape' },
      ar: { est: 'الكريسمس في سيكويا', tagline: 'كوباية دافية<br>وكريسمس أحلى', mixtape: 'شريط الكريسمس' }
    }
  };

  // ---- the poster: once per scan (a refresh in the same tab does not bring it back), only on the way in ----
  var KEY = 'sq-xmas-seen', seen = false;
  try { seen = !!sessionStorage.getItem(KEY); } catch (_) {}
  if (seen || location.hash || /[?&]preview=1(&|$)/.test(location.search)) return;
  var ar = false;
  try { ar = localStorage.getItem('sq-lang') === 'ar'; } catch (_) {}
  var app = document.getElementById('app'), el = document.createElement('div');
  el.className = 'xs'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', 'Fresh from Santa’s sleeve. New at Sequoia this Christmas');
  el.innerHTML = '<div class="xs-art" aria-hidden="true"><div class="t"></div><div class="a"></div><div class="m"></div><div class="b"></div><div class="f"></div></div>' +
    '<button type="button" class="press xs-x" aria-label="' + (ar ? 'قفل' : 'Close') + '"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>' +
    '<button type="button" class="press xs-go" lang="' + (ar ? 'ar' : 'en') + '">' + (ar ? 'افتح المنيو' : 'OPEN THE MENU') + '</button>';
  var closed = false;
  function close() {
    if (closed) return;
    closed = true;
    try { sessionStorage.setItem(KEY, '1'); } catch (_) {}
    document.removeEventListener('keydown', onKey);
    app.inert = false;
    el.classList.add('bye');
    setTimeout(function () { el.remove(); }, 260);
  }
  function onKey(e) { if (e.key === 'Escape') close(); }
  el.querySelector('.xs-x').addEventListener('click', close);
  el.querySelector('.xs-go').addEventListener('click', function () { location.hash = '#tracks'; close(); });
  document.addEventListener('keydown', onKey);
  var img = new Image();
  img.onerror = close;   // no poster (offline, blocked): straight to the menu
  img.src = 'assets/xmas/poster.webp';
  app.inert = true;
  document.body.appendChild(el);
  el.querySelector('.xs-x').focus({ preventScroll: true, focusVisible: false });
})();
