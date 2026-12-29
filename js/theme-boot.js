(function () {
  var html = document.documentElement;
  var stored = localStorage.getItem('theme');
  var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  var theme = stored || (prefersDark ? 'dark' : 'light');
  if (theme === 'light') html.setAttribute('data-theme', 'light');
  var navigationStyle = document.createElement('style');
  navigationStyle.id = 'choulegal-navigation-style';
  navigationStyle.textContent = [
    '.choulegal-platform-nav{display:flex;gap:6px;overflow-x:auto;padding:8px max(16px,calc((100% - 920px)/2));border-bottom:1px solid var(--border,#d8d2c5);background:var(--paper,#fff);scrollbar-width:thin}',
    '.choulegal-platform-nav a{display:inline-flex;min-height:44px;align-items:center;padding:0 12px;border-radius:999px;color:var(--ink,#334155);font-size:13px;font-weight:600;text-decoration:none;white-space:nowrap}',
    '.choulegal-platform-nav a[aria-current=page]{background:var(--ink,#17243a);color:var(--paper,#fff)}',
    '.choulegal-platform-nav a:focus-visible{outline:3px solid var(--gold,#bd8b2b);outline-offset:2px}',
    '[data-theme=dark] .choulegal-platform-nav a:not([aria-current=page]){color:#dbe4f0}',
    '.choulegal-tool-nav{display:flex;justify-content:flex-end;gap:8px;width:100%;padding:8px max(16px,calc((100% - 920px)/2));border-bottom:1px solid var(--border,#d8d2c5);background:#f8fafc}',
    '.choulegal-tool-nav a{display:inline-flex;min-height:44px;align-items:center;justify-content:center;padding:8px 14px;border:1px solid #aab9cc;border-radius:8px;color:#243b5a;background:#fff;font-size:13px;font-weight:700;line-height:1.4;text-decoration:none}',
    '.choulegal-tool-nav a:focus-visible{outline:3px solid #9b6b00;outline-offset:2px}',
    '@media(max-width:560px){.choulegal-tool-nav{justify-content:stretch;padding:8px 16px}.choulegal-tool-nav a{flex:1 1 0;padding-inline:10px;text-align:center}}',
    '@media print{.choulegal-platform-nav,.choulegal-tool-nav{display:none}}'
  ].join('');
  (document.head || document.documentElement).appendChild(navigationStyle);

  function updateIcon(t) {
    var btn = document.getElementById('themeToggle');
    if (!btn) return;
    btn.innerHTML = t === 'light'
      ? '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20.2 15.1A8.6 8.6 0 0 1 8.9 3.8 8.6 8.6 0 1 0 20.2 15.1Z"/></svg>'
      : '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
    btn.setAttribute('title', t === 'light' ? '切換為深色模式' : '切換為淺色模式');
  }

  function ensurePlatformNavigation() {
    if (document.querySelector('[data-choulegal-platform-nav]')) return;
    var links = [
      ['https://inheritance.choulegal.com/', '民事財產'],
      ['https://labor.choulegal.com/', '勞動權益'],
      ['https://consumer.choulegal.com/', '消費爭議'],
      ['https://rental.choulegal.com/', '租屋權益'],
      ['https://people.choulegal.com/public-servant.html', '公職教師'],
      ['https://criminal.choulegal.com/', '刑事權益']
    ];
    var nav = document.createElement('nav');
    nav.className = 'choulegal-platform-nav';
    nav.dataset.choulegalPlatformNav = 'true';
    nav.setAttribute('aria-label', '六大法律權益平台');
    nav.innerHTML = links.map(function (item) {
      var current = new URL(item[0]).hostname === window.location.hostname;
      return '<a href="' + item[0] + '"' + (current ? ' aria-current="page"' : '') + '>' + item[1] + '</a>';
    }).join('');
    var header = document.querySelector('body > header');
    if (header) header.insertAdjacentElement('afterend', nav);
    else document.body.insertAdjacentElement('afterbegin', nav);
  }

  function ensureToolNavigation() {
    if (document.querySelector('[data-choulegal-tool-nav]')) return;
    var nav = document.createElement('nav');
    nav.className = 'choulegal-tool-nav';
    nav.dataset.choulegalToolNav = 'true';
    nav.setAttribute('aria-label', '工具導覽');
    nav.innerHTML = [
      '<a href="index.html">民事財產工具首頁</a>',
      '<a href="https://people.choulegal.com/tools.html">六大平台完整工具目錄</a>'
    ].join('');
    var platformNav = document.querySelector('[data-choulegal-platform-nav]');
    if (platformNav) platformNav.insertAdjacentElement('afterend', nav);
    else {
      var header = document.querySelector('body > header');
      if (header) header.insertAdjacentElement('afterend', nav);
      else document.body.insertAdjacentElement('afterbegin', nav);
    }
  }

  function ensureControlNames(root) {
    var controls = (root || document).querySelectorAll
      ? (root || document).querySelectorAll('input, select, textarea')
      : [];
    Array.prototype.forEach.call(controls, function (control) {
      if (control.getAttribute('aria-label') || control.getAttribute('aria-labelledby')) return;
      if (control.id && document.querySelector('label[for="' + CSS.escape(control.id) + '"]')) return;
      var wrappingLabel = control.closest('label');
      if (wrappingLabel && wrappingLabel.textContent.trim()) return;

      var group = control.closest(
        '.input-group, .field-group, .form-group, .person-row, td, section'
      );
      var label = group && group.querySelector('label, .card-title, .field-label, .input-label');
      var name = label && label.textContent.replace(/\s+/g, ' ').trim();
      if (!name && control.classList.contains('p-alive')) name = '此順位繼承人是否在世';
      if (!name && control.classList.contains('p-rel')) name = '與被繼承人的關係';
      if (!name) {
        name = control.getAttribute('placeholder') ||
          control.getAttribute('name') ||
          control.id ||
          (control.tagName === 'SELECT' ? '請選擇項目' : '請輸入資料');
      }
      if (label && control.id && !label.htmlFor) {
        label.htmlFor = control.id;
      } else {
        control.setAttribute('aria-label', name);
      }
    });
  }

  function enhanceClickTargets(root) {
    var selector = '[onclick]:not(button):not(a):not(input):not(select):not(textarea):not(label):not(summary)';
    var targets = (root || document).querySelectorAll ? (root || document).querySelectorAll(selector) : [];
    Array.prototype.forEach.call(targets, function (target) {
      if (target.dataset.keyboardClickReady === 'true') return;
      target.dataset.keyboardClickReady = 'true';
      if (!target.hasAttribute('role')) target.setAttribute('role', 'button');
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '0');
      var updatePressed = function () {
        if (
          target.classList.contains('active')
          || target.classList.contains('selected')
          || target.classList.contains('sel')
          || target.hasAttribute('aria-pressed')
        ) {
          target.setAttribute(
            'aria-pressed',
            target.classList.contains('active') || target.classList.contains('selected') || target.classList.contains('sel')
              ? 'true'
              : 'false'
          );
        }
      };
      updatePressed();
      new MutationObserver(updatePressed).observe(target, { attributes: true, attributeFilter: ['class'] });
      target.addEventListener('keydown', function (event) {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        target.click();
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    ensurePlatformNavigation();
    ensureToolNavigation();
    var contrastStyle = document.createElement('style');
    contrastStyle.id = 'ip-accessible-contrast';
    contrastStyle.textContent = [
      '.law-pill,.ip-law-pill,.law-tag,.basis-label{color:#765400!important}',
      '.law-basis__date,.law-basis__empty{color:#655e52!important}',
      '.disclaimer,.ip-disclaimer,.subtitle em{color:#66615b!important}',
      ':root:not([data-theme="dark"]) .home-link,:root:not([data-theme="dark"]) .ip-home-link,:root:not([data-theme="dark"]) header>a[href="index.html"]{color:#3f4d63!important}',
      '.asset-total-label,#assetTotalDisplay>div{color:#cbd5e1!important;opacity:1!important}',
      '.info-box span[style*="#888"],.ip-tab-panel.active>div[style*="#888"]{color:#625d57!important}',
      '.type-law{color:#526987!important}',
      '.type-note{color:#8d4854!important}',
      '.type-btn.uncommon{opacity:1!important;border-style:dashed}',
      '.type-btn .type-law,.type-btn .type-note{opacity:1!important}',
      '.legal-page .parent-brand,.legal-page .parent-brand>span,.legal-page .logo{color:#3f3a34!important}',
      '.legal-page .logo>span{color:#765400!important}',
      '.legal-page .page-sub,.legal-page .updated,.legal-page .disclaimer-bar>a{color:#655e52!important}',
      ':root:not([data-theme="dark"]) body:not(.pricing-page):not(.property-check-page) .back-link{color:#3f4d63!important}',
      '.calculator-page footer>div:nth-child(2),.calculator-page footer .disclaimer{color:#aeb8c7!important}',
      '.law-highlight>strong,.sh-eyebrow,.sh-xlink a,.sh-foot a{color:#765400!important}',
      '#progressLabel{color:#655e52!important}',
      'main>.subtitle{color:#655e52!important}',
      '.property-check-page main p{color:#655e52!important}',
      ':root:not([data-theme="dark"]) .deadline-page .top-bar a[href="index.html"]{color:#cbd5e1!important}',
      '.deadline-page .top-bar>a[href="index.html"]{color:#cbd5e1!important}',
      '.deadline-page .choulegal-tool-nav a{color:#17325c!important}',
      '.pricing-page .parent-brand,.pricing-page .parent-brand>span,.pricing-page .logo{color:#dbe4f0!important}',
      '.pricing-page .choulegal-tool-nav a{color:#243b5a!important}',
      ':root body.pricing-page .back-link{color:#dbe4f0!important;opacity:1!important}',
      '.deadline-page .disclaimer a{text-decoration:underline!important;text-underline-offset:3px!important}',
      '.property-check-page header .parent-brand,.property-check-page header .parent-brand>span,.property-check-page header .logo,.property-check-page header .back-link{color:#dbe4f0!important}',
      '.property-check-page .q-num,.property-check-page .q-hint{color:#655e52!important}',
      'input:focus-visible,select:focus-visible,textarea:focus-visible,[role="button"]:focus-visible{outline:3px solid #9b6b00!important;outline-offset:3px!important}'
    ].join('');
    document.head.appendChild(contrastStyle);

    var main = document.querySelector('main, [role="main"], .ip-main, .wizard, .wrap, .sh-wrap');
    if (main) {
      if (!main.id) main.id = 'main-content';
      if (main.tagName !== 'MAIN' && !main.hasAttribute('role')) main.setAttribute('role', 'main');
      if (!document.querySelector('.skip-link, .ip-skip-link')) {
        var skip = document.createElement('a');
        skip.className = 'ip-skip-link';
        skip.href = '#' + main.id;
        skip.textContent = '跳至主要內容';
        var skipStyle = document.createElement('style');
        skipStyle.textContent = '.ip-skip-link{position:fixed;top:12px;left:12px;z-index:1400;padding:10px 14px;border-radius:8px;background:#081220;color:#fff;text-decoration:none;transform:translateY(-170%)}.ip-skip-link:focus{transform:translateY(0);outline:3px solid #9b6b00;outline-offset:3px}';
        document.head.appendChild(skipStyle);
        document.body.insertBefore(skip, document.body.firstChild);
      }
    }

    var btn = document.getElementById('themeToggle');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'themeToggle';
      btn.type = 'button';
      btn.className = 'theme-toggle-floating';
      btn.setAttribute('aria-label', '切換深色/淺色模式');
      btn.style.cssText = 'position:fixed;top:12px;right:12px;width:44px;height:44px;border-radius:50%;background:#ffffff;border:1px solid #c8bfb0;color:#425676;font-size:16px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;padding:0;z-index:1000;box-shadow:0 2px 8px rgba(0,0,0,0.08);';
      document.body.appendChild(btn);
    }
    updateIcon(html.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
    btn.addEventListener('click', function () {
      html.classList.add('theme-transitioning');
      var current = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      if (current === 'light') html.setAttribute('data-theme', 'light');
      else html.removeAttribute('data-theme');
      localStorage.setItem('theme', current);
      updateIcon(current);
      setTimeout(function () { html.classList.remove('theme-transitioning'); }, 350);
    });

    ensureControlNames(document);
    enhanceClickTargets(document);
    new MutationObserver(function (mutations) {
      mutations.forEach(function (mutation) {
        Array.prototype.forEach.call(mutation.addedNodes, function (node) {
          if (node.nodeType === 1) {
            ensureControlNames(node);
            enhanceClickTargets(node);
          }
        });
      });
    }).observe(document.body, { childList: true, subtree: true });
  });
})();
