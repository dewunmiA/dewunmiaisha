/* =====================================================================
   Dewunmi Aisha — shared site script
   Page-routed by body class: page-home | page-blog | page-diagnostic | page-anchor
   No frameworks. Vanilla JS.
   ===================================================================== */
(function () {
  'use strict';

  var body = document.body;
  if (body.classList.contains('page-home')) initHome();
  if (body.classList.contains('page-blog')) initBlog();
  if (body.classList.contains('page-diagnostic')) initDiagnostic();
  if (body.classList.contains('page-anchor')) initAnchor();

  /* ===================================================================
     HOME
     =================================================================== */
  function initHome() {
    setupMobileNav();
    setupScrollSpy();
    setupSmoothScroll();
    setupCarousel(document.getElementById('recognitionCarousel'));
    setupCarousel(document.getElementById('testimonialCarousel'));
    setupGallery();
    setupContactForm();
  }

  function setupMobileNav() {
    var toggle = document.getElementById('navToggle');
    var links = document.getElementById('navLinks');
    if (!toggle || !links) return;
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    // Close the menu after tapping a link (mobile)
    links.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  function setupSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        if (id.length < 2) return;
        var target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        var top = target.getBoundingClientRect().top + window.pageYOffset - 70;
        window.scrollTo({ top: top, behavior: 'smooth' });
      });
    });
  }

  function setupScrollSpy() {
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-links a'));
    if (!navLinks.length) return;
    // Map each nav link to the section(s) it represents
    var map = {
      portfolio: ['hero', 'philosophy', 'journey', 'portfolio'],
      speaking: ['speaking', 'recognition'],
      blog: ['blog'],
      contact: ['contact']
    };
    var onScroll = function () {
      var y = window.pageYOffset + 120;
      var current = 'portfolio';
      navLinks.forEach(function (link) {
        var key = link.getAttribute('href').replace('#', '');
        var sectionIds = map[key] || [key];
        sectionIds.forEach(function (sid) {
          var el = document.getElementById(sid);
          if (el && el.offsetTop <= y) current = key;
        });
      });
      navLinks.forEach(function (link) {
        var key = link.getAttribute('href').replace('#', '');
        link.classList.toggle('active', key === current);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* Generic carousel: one slide visible, dots + prev/next + autoplay */
  function setupCarousel(root) {
    if (!root) return;
    var track = root.querySelector('.carousel__track');
    var slides = Array.prototype.slice.call(root.querySelectorAll('.carousel__slide'));
    var dotsWrap = root.querySelector('.carousel__dots');
    var prev = root.querySelector('.carousel__btn.prev');
    var next = root.querySelector('.carousel__btn.next');
    if (!track || slides.length === 0) return;

    var index = 0;
    var interval = parseInt(root.getAttribute('data-interval'), 10) || 0;
    var timer = null;

    // Build dots
    var dots = [];
    if (dotsWrap) {
      slides.forEach(function (_, i) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', 'Go to slide ' + (i + 1));
        b.addEventListener('click', function () { go(i); restart(); });
        dotsWrap.appendChild(b);
        dots.push(b);
      });
    }

    function update() {
      track.style.transform = 'translateX(-' + (index * 100) + '%)';
      dots.forEach(function (d, i) { d.classList.toggle('active', i === index); });
    }
    function go(i) { index = (i + slides.length) % slides.length; update(); }
    function nextSlide() { go(index + 1); }
    function prevSlide() { go(index - 1); }

    if (next) next.addEventListener('click', function () { nextSlide(); restart(); });
    if (prev) prev.addEventListener('click', function () { prevSlide(); restart(); });

    function start() { if (interval > 0 && slides.length > 1) timer = setInterval(nextSlide, interval); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function restart() { stop(); start(); }

    // Pause on hover
    var pauseTarget = root.closest('section') || root;
    pauseTarget.addEventListener('mouseenter', stop);
    pauseTarget.addEventListener('mouseleave', start);

    update();
    start();
  }

  function setupGallery() {
    var track = document.getElementById('galleryTrack');
    var prev = document.getElementById('galleryPrev');
    var next = document.getElementById('galleryNext');
    if (!track) return;
    var scroll = function (dir) {
      var amount = Math.min(track.clientWidth * 0.8, 720);
      track.scrollBy({ left: dir * amount, behavior: 'smooth' });
    };
    if (prev) prev.addEventListener('click', function () { scroll(-1); });
    if (next) next.addEventListener('click', function () { scroll(1); });
  }

  function setupContactForm() {
    var form = document.getElementById('contactForm');
    var statusEl = document.getElementById('contactStatus');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var action = form.getAttribute('action');
      var btn = form.querySelector('button[type="submit"]');
      if (statusEl) { statusEl.textContent = 'Sending\u2026'; statusEl.classList.remove('error'); }
      if (btn) btn.setAttribute('disabled', 'true');
      fetch(action, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: new FormData(form)
      }).then(function (res) {
        if (res.ok) {
          if (statusEl) statusEl.textContent = '\u2713 Message dispatched. Talk soon.';
          form.reset();
          setTimeout(function () { if (statusEl) statusEl.textContent = 'Replies within 48 hrs.'; }, 5000);
        } else {
          if (statusEl) { statusEl.textContent = 'Something went wrong \u2014 please try again.'; statusEl.classList.add('error'); }
        }
      }).catch(function () {
        if (statusEl) { statusEl.textContent = 'Something went wrong \u2014 please try again.'; statusEl.classList.add('error'); }
      }).finally(function () {
        if (btn) btn.removeAttribute('disabled');
      });
    });
  }

  /* ===================================================================
     BLOG  (archive + reader + localStorage new entries)
     =================================================================== */
  function initBlog() {
    var TONES = ['#3D5B92', '#1A4D4D', '#8C5A0E', '#4A2C6B', '#1B3A5C', '#6B2C3E'];
    var STORE_KEY = 'da_blog_posts_v1';

    var SEED = [
      {
        id: 'seed-1', date: 'Feb 23, 2026', tag: 'Systems Change', read: '8 min read',
        title: 'Stop doing CSR. Start designing systems.',
        body: 'Corporate social responsibility, as most organisations practise it, is a series of disconnected gestures \u2014 a donation here, a volunteering day there. It photographs well and changes little.\n\nSystems design asks a harder question: what is the smallest set of relationships that, once aligned, makes the outcome inevitable? That shift \u2014 from activity to architecture \u2014 is the difference between a campaign and a legacy.\n\nThe organisations that will matter in the next decade are the ones treating partnership as permanent infrastructure, not temporary projects.'
      },
      {
        id: 'seed-2', date: 'Jan 24, 2026', tag: 'Partnerships', read: '11 min read',
        title: 'Five counter-intuitive truths about institutional partnerships.',
        body: 'First: the strongest partnerships are slow to form and fast to act. Second: alignment is not agreement \u2014 it is knowing exactly where you disagree and building around it.\n\nThird: the person with the budget is rarely the person with the mandate. Fourth: a coalition\u2019s durability is set in its first ninety days. Fifth: you cannot scale trust, but you can scale the conditions that produce it.\n\nEach of these took me years and several expensive mistakes to learn. I offer them so yours are cheaper.'
      },
      {
        id: 'seed-3', date: 'Dec 15, 2025', tag: 'Convening', read: '6 min read',
        title: 'Beyond the handshake: making coalitions stick.',
        body: 'Convening is easy. Anyone can fill a room. The work begins the moment everyone leaves it.\n\nThe coalitions that endure share three habits: a shared scoreboard everyone can see, a rhythm of small wins that compound, and a named owner for the unglamorous middle. Without these, even the most celebrated launch quietly dissolves into calendars and good intentions.'
      },
      {
        id: 'seed-4', date: 'Sep 10, 2025', tag: 'Future of Work', read: '9 min read',
        title: 'Why Africa needs impact architects, not just implementers.',
        body: 'Implementation is necessary and abundant. Architecture is rare. The continent does not lack people who can run a programme \u2014 it lacks people who can design the conditions under which many programmes reinforce one another.\n\nAn impact architect thinks in decades, designs for handover, and measures success by what continues after they leave. That is the discipline I am trying to build, and to teach.'
      }
    ];

    var grid = document.getElementById('grid');
    var filtersEl = document.getElementById('filters');
    var countEl = document.getElementById('count');
    var activeFilter = 'All';

    function load() {
      try { var raw = localStorage.getItem(STORE_KEY); return raw ? JSON.parse(raw) : []; }
      catch (e) { return []; }
    }
    function save(arr) { try { localStorage.setItem(STORE_KEY, JSON.stringify(arr)); } catch (e) {} }
    function allPosts() { return load().concat(SEED); }
    function sortKey(p) {
      if (p.createdAt) return p.createdAt;
      var t = Date.parse(p.date); return isNaN(t) ? 0 : t;
    }
    function sorted() { return allPosts().slice().sort(function (a, b) { return sortKey(b) - sortKey(a); }); }
    function hash(s) { var h = 0; s = s || ''; for (var i = 0; i < s.length; i++) { h = (h << 5) - h + s.charCodeAt(i); h |= 0; } return h; }
    function toneFor(p) { if (p.tone) return p.tone; return TONES[Math.abs(hash(p.id)) % TONES.length]; }
    function toneFor2(p) { return TONES[(Math.abs(hash(p.id)) + 1) % TONES.length]; }
    function excerpt(body) { return (body || '').split('\n\n')[0]; }
    function esc(s) { return (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

    function renderFilters() {
      var tags = ['All'];
      sorted().forEach(function (p) { if (p.tag && tags.indexOf(p.tag) === -1) tags.push(p.tag); });
      filtersEl.innerHTML = '';
      tags.forEach(function (t) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip' + (t === activeFilter ? ' active' : '');
        b.textContent = t;
        b.onclick = function () { activeFilter = t; render(); };
        filtersEl.appendChild(b);
      });
      var dl = document.getElementById('tagList');
      if (dl) {
        dl.innerHTML = '';
        tags.filter(function (t) { return t !== 'All'; }).forEach(function (t) {
          var o = document.createElement('option'); o.value = t; dl.appendChild(o);
        });
      }
    }

    function render() {
      renderFilters();
      var list = sorted().filter(function (p) { return activeFilter === 'All' || p.tag === activeFilter; });
      countEl.textContent = list.length + (list.length === 1 ? ' dispatch' : ' dispatches');
      grid.innerHTML = '';
      if (!list.length) {
        var e = document.createElement('div'); e.className = 'empty'; e.textContent = 'No dispatches yet.';
        grid.appendChild(e); return;
      }
      list.forEach(function (p) {
        var art = document.createElement('article');
        art.className = 'post';
        var c1 = toneFor(p), c2 = toneFor2(p);
        art.innerHTML =
          (p.createdAt ? '<span class="badge-custom">New</span>' : '') +
          '<div class="cover" style="background:linear-gradient(135deg,' + c1 + ' 0%,' + c2 + ' 100%);">' +
            '<div class="stripes"></div>' +
            (p.tag ? '<div class="tag">' + esc(p.tag) + '</div>' : '') +
          '</div>' +
          '<div class="body">' +
            '<div class="eyebrow date">' + esc(p.date) + '</div>' +
            '<h3>' + esc(p.title) + '</h3>' +
            (excerpt(p.body) ? '<p class="excerpt">' + esc(excerpt(p.body)) + '</p>' : '') +
            '<div class="meta"><span>' + esc(p.read || '') + '</span>' +
              (p.createdAt ? '<button class="delete-btn" data-del="' + p.id + '">Delete</button>' : '<span style="color:var(--gold);font-family:var(--mono);">Read &rarr;</span>') +
            '</div>' +
          '</div>';
        art.onclick = function (ev) {
          if (ev.target && ev.target.getAttribute('data-del')) {
            ev.stopPropagation();
            deletePost(ev.target.getAttribute('data-del'));
            return;
          }
          openReader(p);
        };
        grid.appendChild(art);
      });
    }

    function deletePost(id) {
      if (!confirm('Delete this entry? This cannot be undone.')) return;
      save(load().filter(function (p) { return p.id !== id; }));
      render();
    }

    var readerOverlay = document.getElementById('readerOverlay');
    function openReader(p) {
      document.getElementById('readerCover').style.background = 'linear-gradient(135deg,' + toneFor(p) + ' 0%,' + toneFor2(p) + ' 100%)';
      document.getElementById('readerTag').textContent = p.tag || '';
      document.getElementById('readerDate').textContent = (p.date || '') + (p.read ? '  \u00b7  ' + p.read : '');
      document.getElementById('readerTitle').textContent = p.title || '';
      var bodyEl = document.getElementById('readerBody');
      bodyEl.innerHTML = '';
      (p.body || '').split('\n\n').forEach(function (para) {
        if (!para.trim()) return;
        var el = document.createElement('p'); el.textContent = para.trim(); bodyEl.appendChild(el);
      });
      openOverlay(readerOverlay);
    }

    var formOverlay = document.getElementById('formOverlay');
    var newBtn = document.getElementById('newBtn');
    if (newBtn) newBtn.onclick = function () { openOverlay(formOverlay); };
    var entryForm = document.getElementById('entryForm');
    if (entryForm) entryForm.onsubmit = function (e) {
      e.preventDefault();
      var titleEl = document.getElementById('f-title');
      var tagEl = document.getElementById('f-tag');
      var readEl = document.getElementById('f-read');
      var bodyEl = document.getElementById('f-body');
      var title = titleEl.value.trim();
      if (!title) return;
      var now = new Date();
      var date = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      var post = {
        id: 'u-' + Date.now(), createdAt: Date.now(), date: date,
        tag: tagEl.value.trim() || 'Field Note',
        read: readEl.value.trim() || estimateRead(bodyEl.value),
        title: title, body: bodyEl.value.trim()
      };
      var custom = load(); custom.unshift(post); save(custom);
      entryForm.reset(); closeOverlays(); activeFilter = 'All'; render();
    };
    function estimateRead(b) {
      var words = (b || '').trim().split(/\s+/).filter(Boolean).length;
      return Math.max(1, Math.round(words / 200)) + ' min read';
    }

    function openOverlay(ov) { ov.classList.add('open'); document.body.style.overflow = 'hidden'; }
    function closeOverlays() {
      if (readerOverlay) readerOverlay.classList.remove('open');
      if (formOverlay) formOverlay.classList.remove('open');
      document.body.style.overflow = '';
    }
    document.querySelectorAll('[data-close]').forEach(function (b) { b.onclick = closeOverlays; });
    [readerOverlay, formOverlay].forEach(function (ov) {
      if (ov) ov.addEventListener('click', function (e) { if (e.target === ov) closeOverlays(); });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeOverlays(); });

    render();
    if (location.hash === '#new' && formOverlay) openOverlay(formOverlay);
  }

  /* ===================================================================
     PARTNERSHIP READINESS DIAGNOSTIC  (5-step wizard)
     =================================================================== */
  function initDiagnostic() {
    var yearEl = document.getElementById('diag-year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    var root = document.getElementById('diag-root');
    if (!root) return;

    var CATEGORIES = [
      { id: 'strategy', label: 'Strategic Alignment', description: 'Alignment with mission and long-term goals.', question: 'Does your organization have a clear strategic plan that explicitly includes partnerships as a key lever for impact?' },
      { id: 'leadership', label: 'Leadership Commitment', description: 'Buy-in from board and executive leadership.', question: 'Do your Board and Executive Director actively champion cross-sector partnerships and allocate time to them?' },
      { id: 'value', label: 'Value Proposition', description: 'Clarity of what you offer to partners.', question: 'Can you clearly articulate the unique assets (beyond "goodwill") your organization brings to a corporate partner?' },
      { id: 'track_record', label: 'Track Record', description: 'History of successful collaborations.', question: 'Does your organization have a history of successfully managing external relationships or smaller partnerships?' },
      { id: 'financial', label: 'Financial Stability', description: 'Fiscal health and transparency.', question: 'Are your financials robust, transparent, and able to withstand the scrutiny of a corporate due diligence process?' },
      { id: 'risk', label: 'Risk Management', description: 'Ability to identify and mitigate risks.', question: 'Do you have a process for assessing the reputational and operational risks of potential partners?' },
      { id: 'staffing', label: 'Staff Capacity', description: 'Dedicated resources for relationship management.', question: 'Is there a dedicated staff member or team with the skills and bandwidth to manage complex relationships?' },
      { id: 'comms', label: 'Communication Assets', description: 'Marketing and storytelling capabilities.', question: 'Do you have high-quality marketing materials and success stories ready to share with potential partners?' },
      { id: 'legal', label: 'Legal & Compliance', description: 'Readiness for contracts and agreements.', question: 'Is your organization prepared to review and sign complex legal agreements (MOUs, NDAs) efficiently?' },
      { id: 'measurement', label: 'Impact Measurement', description: 'Data and reporting capabilities.', question: 'Do you have a system in place to track, measure, and report on the specific outcomes of a partnership?' }
    ];
    var RECS = {
      strategy: 'Codify a one-page partnership strategy that names target partner types, the impact thesis, and the internal owner \u2014 then socialise it with your board.',
      leadership: 'Add partnerships as a standing agenda item at board and leadership meetings, and have your ED personally sponsor at least one priority relationship.',
      value: 'Draft a crisp partner value proposition that quantifies your assets \u2014 reach, data, community trust, delivery capability \u2014 beyond goodwill.',
      track_record: 'Document 2\u20133 case studies of past collaborations with outcomes and testimonials to evidence your reliability to new partners.',
      financial: 'Commission (or finalise) an independent audit and prepare a clean financial pack so you can clear corporate due diligence quickly.',
      risk: 'Adopt a lightweight partner risk screen covering reputational, financial, and delivery risk, with a clear escalation path.',
      staffing: 'Name a partnerships lead with protected time, or retain fractional support, so relationships do not stall on capacity.',
      comms: 'Build a partner-ready media kit: impact one-pager, photography, and a short pitch deck tailored to corporate audiences.',
      legal: 'Pre-approve template MOUs/NDAs with counsel so you can move from interest to signature without months of delay.',
      measurement: 'Stand up a simple outcomes framework with baseline metrics and a reporting cadence partners can trust.'
    };
    var SCALE = { 1: 'Not at all / Non-existent', 2: 'Minimally / Ad-hoc', 3: 'Partially / In Progress', 4: 'Mostly / Established', 5: 'Fully / Best Practice' };

    var I = {
      arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
      check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
      check2: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
      x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
      file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
      bar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/></svg>',
      gem: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12l4 6-10 13L2 9z"/><path d="M11 3 8 9l4 13 4-13-3-6"/><path d="M2 9h20"/></svg>',
      lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
      alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
      download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
      refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><polyline points="23 20 23 14 17 14"/><path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4-4.64 4.36A9 9 0 0 1 3.51 15"/></svg>',
      loader: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="7.76" y2="16.24"/><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"/></svg>',
      badge: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/><path d="M8.21 13.89 7 23l5-3 5 3-1.21-9.12"/></svg>',
      user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
      share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>'
    };

    function esc(s) { return (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

    var state = { view: 'HERO', userInfo: null, elig: null, scores: null };
    function go(v) { state.view = v; window.scrollTo(0, 0); render(); }

    /* ---- Radar chart SVG ---- */
    function radarSVG(data) {
      var size = 320, cx = size / 2, cy = size / 2, R = 120, levels = 5, n = data.length;
      function pt(i, r) { var ang = -Math.PI / 2 + (i * 2 * Math.PI) / n; return [cx + r * Math.cos(ang), cy + r * Math.sin(ang)]; }
      var out = '<svg viewBox="0 0 ' + size + ' ' + size + '" width="100%" height="100%">';
      for (var l = 1; l <= levels; l++) {
        var rr = (R * l) / levels;
        var ring = data.map(function (_, i) { return pt(i, rr).join(','); }).join(' ');
        out += '<polygon points="' + ring + '" fill="none" stroke="#ffffff" stroke-opacity="0.18" />';
      }
      data.forEach(function (_, i) { var p = pt(i, R); out += '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0] + '" y2="' + p[1] + '" stroke="#ffffff" stroke-opacity="0.18" />'; });
      var poly = data.map(function (d, i) { return pt(i, (d.A / 5) * R).join(','); }).join(' ');
      out += '<polygon points="' + poly + '" fill="#C79A2E" fill-opacity="0.4" stroke="#FFC107" stroke-width="3" />';
      data.forEach(function (d, i) {
        var p = pt(i, R + 16);
        var anchor = Math.abs(p[0] - cx) < 8 ? 'middle' : (p[0] > cx ? 'start' : 'end');
        out += '<text x="' + p[0] + '" y="' + p[1] + '" fill="#e2e8f0" font-size="8" text-anchor="' + anchor + '" dominant-baseline="middle">' + esc(d.short) + '</text>';
      });
      out += '</svg>';
      return out;
    }

    function localAnalysis(scores, pct) {
      var ranked = CATEGORIES.slice().sort(function (a, b) { return scores[b.id] - scores[a.id]; });
      var top = ranked.slice(0, 2);
      var low = ranked.slice(-3).reverse();
      var summary;
      if (pct >= 80) summary = 'Your organization demonstrates strong partnership readiness at ' + pct + '%. You are well positioned to pursue and sustain high-value cross-sector partnerships, with only targeted refinements needed.';
      else if (pct >= 60) summary = 'Your organization shows developing capacity at ' + pct + '%. The foundations are taking shape, and focused work on a few areas will move you into partnership-ready territory.';
      else summary = 'Your organization is at an early, foundational stage of partnership readiness (' + pct + '%). Prioritising the critical actions below will materially de-risk your next corporate conversations.';
      var out = summary + '\n\nTop Strengths\n';
      top.forEach(function (c) { out += '\u2022 ' + c.label + ' (' + scores[c.id] + '/5): ' + c.description + ' This is an asset you can lead with when approaching partners.\n'; });
      out += '\nCritical Actions Needed\n';
      low.forEach(function (c) { out += '\u2022 ' + c.label + ' (' + scores[c.id] + '/5): ' + RECS[c.id] + '\n'; });
      return out.trim();
    }

    /* ---- Views ---- */
    function viewHero() {
      var cards = [
        { icon: I.check, title: 'Donor Eligibility', desc: 'Pass the critical hurdles corporate partners require.' },
        { icon: I.bar, title: 'Readiness Score', desc: 'Quantitative analysis across 10 strategic dimensions.' },
        { icon: I.file, title: 'Action Plan', desc: 'Instant downloadable report with a tailored roadmap.' }
      ];
      var feats = cards.map(function (c) {
        return '<div class="diag-feat"><div class="diag-feat__icon">' + c.icon + '</div><h3>' + c.title + '</h3><p>' + c.desc + '</p></div>';
      }).join('');
      return '<div class="diag-hero fade-in">' +
        '<span class="diag-hero__badge">' + I.gem + ' Strategic Tool for Non-Profits</span>' +
        '<h1>Are you ready for <br /><span class="accent">High-Value Partnerships?</span></h1>' +
        '<p class="diag-hero__lead">Evaluate your organization\u2019s capacity to host transformative cross-sector partnerships. Get a professional diagnostic and custom roadmap in minutes.</p>' +
        '<button class="pill-btn" data-act="start">Start Diagnostic ' + I.arrow + '</button>' +
        '<div class="diag-hero__cards">' + feats + '</div>' +
        '<p class="diag-hero__foot">Dewunmi Aisha \u00b7 Impact Strategist \u00b7 Futurist \u00b7 Catalyst</p>' +
        '</div>';
    }

    function viewLead() {
      return '<div class="diag-narrow fade-in"><div class="panel">' +
        '<div class="panel__head"><div class="panel__head-icon">' + I.lock + '</div><h2>Unlock Your Diagnostic</h2><p>Enter your details to generate your personalized Partnership Readiness Report.</p></div>' +
        '<div class="panel__body"><form id="leadForm">' +
        '<div class="field-group"><label for="ld-name">Full Name</label><input class="form-control" id="ld-name" name="name" placeholder="Jane Doe" /></div>' +
        '<div class="field-group"><label for="ld-org">Organization Name</label><input class="form-control" id="ld-org" name="organization" placeholder="Global Impact Initiative" /></div>' +
        '<div class="field-group"><label for="ld-email">Email Address</label><input class="form-control" id="ld-email" name="email" type="email" placeholder="jane@organization.org" /></div>' +
        '<div id="leadError" class="form-error" style="display:none;"></div>' +
        '<button class="pill-btn" type="submit" style="width:100%;margin-top:12px;">Start Assessment ' + I.arrow + '</button>' +
        '</form><button class="text-link" data-act="back-hero" style="width:100%;margin-top:20px;">Go Back</button></div>' +
        '</div><p class="diag-fineprint">We respect your privacy. Your information is used only to generate your report.</p></div>';
    }

    var ELIG_ITEMS = [
      { id: 'legalStatus', label: 'Registered Legal Entity', desc: 'Is your organization a registered non-profit (e.g., 501(c)(3)) or social enterprise compliant with local laws?' },
      { id: 'financials', label: 'Audited/Transparent Financials', desc: 'Do you have at least one year of clear financial records available for review?' },
      { id: 'activeBoard', label: 'Active Governance Board', desc: 'Do you have a Board of Directors that meets regularly and oversees the organization?' },
      { id: 'ethical', label: 'No Ethical Conflicts', desc: 'Is your mission free of major controversies that would pose a reputational risk to a conservative corporate partner?' }
    ];
    var eligState = { legalStatus: false, financials: false, activeBoard: false, ethical: false };

    function viewElig() {
      var items = ELIG_ITEMS.map(function (it) {
        var on = eligState[it.id];
        return '<button type="button" class="elig-item' + (on ? ' checked' : '') + '" data-elig="' + it.id + '">' +
          '<span class="elig-box">' + I.check2 + '</span>' +
          '<span><h3>' + it.label + '</h3><p>' + it.desc + '</p></span></button>';
      }).join('');
      return '<div class="diag-mid fade-in">' +
        '<div class="phase-head"><span class="eyebrow-gold">Phase 1</span><h2>Donor Eligibility Quick-Check</h2><p>Before deep-diving into strategy, let\u2019s ensure the fundamentals are in place. These are "Red Flag" items for most corporate partners.</p></div>' +
        '<div class="elig-list">' + items + '</div>' +
        '<div id="eligAlert" class="elig-alert" style="display:none;">' + I.alert + '<p></p></div>' +
        '<div class="diag-nav-row"><button class="text-link" data-act="back-hero">Back</button><button class="pill-btn" data-act="elig-next">Continue to Assessment ' + I.check2 + '</button></div>' +
        '</div>';
    }

    var assessState = { scores: {}, step: 0 };
    function viewAssess() {
      var cat = CATEGORIES[assessState.step];
      var progress = (assessState.step / CATEGORIES.length) * 100;
      var opts = [1, 2, 3, 4, 5].map(function (v) {
        var sel = assessState.scores[cat.id] === v;
        return '<button type="button" class="scale-btn' + (sel ? ' selected' : '') + '" data-val="' + v + '"><span>' + SCALE[v] + '</span><span class="scale-num">' + v + '</span></button>';
      }).join('');
      return '<div class="diag-mid">' +
        '<div class="progress"><div class="progress__bar" style="width:' + progress + '%;"></div></div>' +
        '<div class="assess-count">Assessment Point ' + (assessState.step + 1) + ' of ' + CATEGORIES.length + '</div>' +
        '<div class="assess fade-in">' +
        '<h2>' + cat.label + '</h2><p class="assess__q">' + cat.question + '</p>' +
        '<div class="scale">' + opts + '</div></div>' +
        (assessState.step > 0 ? '<button class="text-link assess-back" data-act="assess-back">\u2190 Go Back</button>' : '') +
        '</div>';
    }

    function viewResults() {
      var scores = state.scores;
      var total = 0; CATEGORIES.forEach(function (c) { total += scores[c.id]; });
      var max = CATEGORIES.length * 5;
      var pct = Math.round((total / max) * 100);
      var chart = CATEGORIES.map(function (c) { return { short: c.label.split(' ')[0], A: scores[c.id] }; });
      var level = pct >= 80 ? 'Partnership Ready' : pct >= 60 ? 'Developing Capacity' : 'Foundational Work Needed';
      var ei = state.elig;
      var checks = [
        { ok: ei.legalStatus, label: 'Legal Entity Status' },
        { ok: ei.financials, label: 'Audited Financials' },
        { ok: ei.activeBoard, label: 'Active Governance' },
        { ok: ei.ethical, label: 'No Ethical Conflicts' }
      ];
      var u = state.userInfo || {};
      var prepared = u.name ? '<div class="report-prepared"><div class="report-prepared__who">' + I.user + '<span>Prepared for: ' + esc(u.name) + ' <span class="email">(' + esc(u.email) + ')</span></span></div>' + (u.organization ? '<span class="report-prepared__org">' + esc(u.organization) + '</span>' : '') + '</div>' : '';
      var checksHtml = checks.map(function (c) {
        return '<div class="elig-checks__item ' + (c.ok ? 'ok' : 'no') + '">' + (c.ok ? I.check : I.x) + '<span>' + c.label + '</span></div>';
      }).join('');
      var breakdown = CATEGORIES.map(function (c) {
        var bars = '';
        for (var s = 1; s <= 5; s++) bars += '<span class="' + (scores[c.id] >= s ? 'on' : '') + '"></span>';
        return '<div class="breakdown__row"><div><span class="label">' + c.label + '</span><span class="desc">' + c.description + '</span></div>' +
          '<div class="breakdown__meter"><div class="bar-meter">' + bars + '</div><span class="breakdown__num">' + scores[c.id] + '</span></div></div>';
      }).join('');

      return '<div class="diag-wide" id="report-container">' +
        '<div class="report-panel">' + prepared +
        '<div class="score-hero"><div class="score-hero__inner">' +
        '<div class="score-hero__num"><h2>Overall Readiness Score</h2><div class="score-hero__val"><span class="pct">' + pct + '%</span><span class="of">/ 100%</span></div>' +
        '<div class="score-hero__level">' + I.badge + level + '</div></div>' +
        '<div class="radar-box">' + radarSVG(chart) + '</div></div></div>' +
        '<div class="report-section report-section--alt"><h3 class="kicker">Donor Eligibility Checks</h3><div class="elig-checks">' + checksHtml + '</div></div>' +
        '<div class="report-section"><div class="analysis-head"><div class="analysis-head__icon">' + I.share + '</div><h3>Strategic Analysis &amp; Roadmap</h3></div>' +
        '<div id="analysisSlot"><div class="analysis-loading">' + I.loader.replace('<svg', '<svg class="spin"') + '<p>Generating your roadmap\u2026</p></div></div></div>' +
        '<div class="report-section report-section--alt page-break"><h3 class="kicker">Detailed Breakdown</h3><div class="breakdown">' + breakdown + '</div></div>' +
        '</div>' +
        '<div class="results-actions no-print"><button class="pill-btn" data-act="print">' + I.download + ' Download Professional PDF</button><button class="pill-btn pill-btn--ghost" data-act="restart">' + I.refresh + ' Start New Assessment</button></div>' +
        '</div>';
    }

    /* ---- Render + event wiring ---- */
    function render() {
      if (state.view === 'HERO') root.innerHTML = viewHero();
      else if (state.view === 'LEAD') root.innerHTML = viewLead();
      else if (state.view === 'ELIG') root.innerHTML = viewElig();
      else if (state.view === 'ASSESS') root.innerHTML = viewAssess();
      else if (state.view === 'RESULTS') { root.innerHTML = viewResults(); fillAnalysis(); }
      wire();
    }

    function fillAnalysis() {
      var scores = state.scores;
      var total = 0; CATEGORIES.forEach(function (c) { total += scores[c.id]; });
      var pct = Math.round((total / (CATEGORIES.length * 5)) * 100);
      setTimeout(function () {
        var slot = document.getElementById('analysisSlot');
        if (slot) slot.innerHTML = '<div class="analysis-body">' + esc(localAnalysis(scores, pct)) + '</div>';
      }, 700);
    }

    function wire() {
      root.querySelectorAll('[data-act]').forEach(function (el) {
        el.addEventListener('click', function () { handleAct(el.getAttribute('data-act')); });
      });
      var leadForm = document.getElementById('leadForm');
      if (leadForm) leadForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var name = document.getElementById('ld-name').value.trim();
        var email = document.getElementById('ld-email').value.trim();
        var org = document.getElementById('ld-org').value.trim();
        var err = document.getElementById('leadError');
        if (!name || !email) { showErr(err, 'Please provide your name and email to proceed.'); return; }
        if (email.indexOf('@') === -1) { showErr(err, 'Please provide a valid email address.'); return; }
        state.userInfo = { name: name, email: email, organization: org };
        go('ELIG');
      });
      root.querySelectorAll('[data-elig]').forEach(function (el) {
        el.addEventListener('click', function () {
          var k = el.getAttribute('data-elig');
          eligState[k] = !eligState[k];
          el.classList.toggle('checked', eligState[k]);
          var alert = document.getElementById('eligAlert');
          if (alert) alert.style.display = 'none';
        });
      });
      root.querySelectorAll('[data-val]').forEach(function (el) {
        el.addEventListener('click', function () {
          var val = parseInt(el.getAttribute('data-val'), 10);
          var cat = CATEGORIES[assessState.step];
          assessState.scores[cat.id] = val;
          if (assessState.step < CATEGORIES.length - 1) {
            assessState.step++;
            setTimeout(render, 200);
          } else {
            state.scores = assessState.scores;
            go('RESULTS');
          }
        });
      });
    }
    function showErr(el, msg) { if (el) { el.textContent = msg; el.style.display = 'block'; } }

    function handleAct(act) {
      if (act === 'start') { go('LEAD'); }
      else if (act === 'back-hero') { go('HERO'); }
      else if (act === 'elig-next') {
        if (!eligState.legalStatus || !eligState.financials) {
          var alert = document.getElementById('eligAlert');
          if (alert) { alert.querySelector('p').textContent = 'To proceed with high-value partnerships, legal status and transparent financials are typically non-negotiable prerequisites.'; alert.style.display = 'flex'; }
          return;
        }
        state.elig = { legalStatus: eligState.legalStatus, financials: eligState.financials, activeBoard: eligState.activeBoard, ethical: eligState.ethical };
        assessState = { scores: {}, step: 0 };
        CATEGORIES.forEach(function (c) { assessState.scores[c.id] = 0; });
        go('ASSESS');
      }
      else if (act === 'assess-back') { if (assessState.step > 0) { assessState.step--; render(); } }
      else if (act === 'print') { window.print(); }
      else if (act === 'restart') {
        state = { view: 'HERO', userInfo: null, elig: null, scores: null };
        eligState = { legalStatus: false, financials: false, activeBoard: false, ethical: false };
        assessState = { scores: {}, step: 0 };
        go('HERO');
      }
    }

    render();
  }

  /* ===================================================================
     THE ANCHOR FRAMEWORK TOOLKIT
     Router: LANDING -> SETUP -> HOME -> tools. Paywall via localStorage.
     Note: document generation uses deterministic templates (no AI backend
     on static hosting).
     =================================================================== */
  function initAnchor() {
    var root = document.getElementById('anchor-root');
    if (!root) return;

    var C = { TEAL: '#2E8B98', CORAL: '#FF7D7D', MUSTARD: '#E8BC45', SLATE: '#4A5568', NAVY: '#2D3748', CREAM: '#F0EBE3' };

    var Ic = {
      anchor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="3"/><line x1="12" y1="22" x2="12" y2="8"/><path d="M5 12H2a10 10 0 0 0 20 0h-3"/></svg>',
      arrowLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>',
      arrowRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
      lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
      checkCircle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
      star: '<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
      alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
      check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
      users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
      trending: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>',
      scale: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18"/><path d="M5 7h14"/><path d="m5 7-3 6h6z"/><path d="m19 7-3 6h6z"/><path d="M7 21h10"/></svg>',
      handshake: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2"/><path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/><path d="M3 4h8"/></svg>',
      loader: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="7.76" y2="16.24"/><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"/></svg>',
      refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>',
      download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
      copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
      sparkles: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3z"/></svg>',
      scroll: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h12a2 2 0 0 0 2-2v-2H10v2a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v3h4"/><path d="M19 17V5a2 2 0 0 0-2-2H4"/></svg>',
      message: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
      userCheck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><polyline points="17 11 19 13 23 9"/></svg>',
      eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
      shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>'
    };

    function esc(s) { return (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

    /* ---- Light markdown renderer -> HTML string ---- */
    function MD(text) {
      var lines = (text || '').split('\n');
      var html = ''; var inList = false;
      function inline(s) {
        return esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      }
      lines.forEach(function (ln) {
        var t = ln.trim();
        if (/^#{1,3}\s/.test(t)) { if (inList) { html += '</ul>'; inList = false; } html += '<h3>' + inline(t.replace(/^#{1,3}\s/, '')) + '</h3>'; }
        else if (/^[-*]\s/.test(t)) { if (!inList) { html += '<ul>'; inList = true; } html += '<li>' + inline(t.replace(/^[-*]\s/, '')) + '</li>'; }
        else if (t === '') { if (inList) { html += '</ul>'; inList = false; } }
        else { if (inList) { html += '</ul>'; inList = false; } html += '<p>' + inline(t) + '</p>'; }
      });
      if (inList) html += '</ul>';
      return '<div class="doc">' + html + '</div>';
    }

    /* ---- Deterministic generators (no AI on static host) ---- */
    function generateDocument(toolName, context, sections) {
      return sections.map(function (s) {
        return '## ' + s + '\n\nThis section frames **' + s.toLowerCase() + '** for ' + toolName.toLowerCase() + ' based on the project context provided. Populate with the specifics of your collaboration: who is involved, the resources at stake, and the concrete next step. Use the ANCHOR principles \u2014 Assess, Nurture, Connect, Harmonise, Organise, Reinforce \u2014 to keep the document aligned and fundable.';
      }).join('\n\n');
    }
    function generateStakeholders() {
      return {
        summary: 'A representative multi-stakeholder landscape. Concentrate energy on the high-influence, high-interest champions while keeping powerful-but-detached players satisfied and informed.',
        stakeholders: [
          { name: 'Lead Funder / Investor', role: 'Capital Partner', influence: 'High', interest: 'High', strategy: 'Manage closely \u2014 co-design milestones and report against shared impact metrics.' },
          { name: 'Government / Regulator', role: 'Policy Authority', influence: 'High', interest: 'Low', strategy: 'Keep satisfied \u2014 brief early, align to policy priorities, remove compliance friction.' },
          { name: 'Community Beneficiaries', role: 'End Users', influence: 'Low', interest: 'High', strategy: 'Keep informed \u2014 create feedback loops so delivery stays grounded in real need.' },
          { name: 'Delivery Partner', role: 'Implementation', influence: 'High', interest: 'High', strategy: 'Manage closely \u2014 formalise roles in the governance charter and shared workplan.' },
          { name: 'Internal Board', role: 'Governance', influence: 'High', interest: 'High', strategy: 'Manage closely \u2014 secure explicit sponsorship and a standing partnership agenda item.' },
          { name: 'Media / Public', role: 'Amplifier', influence: 'Low', interest: 'Low', strategy: 'Monitor \u2014 prepare a narrative pack to activate at key milestones.' }
        ]
      };
    }

    /* ---- State ---- */
    var unlocked = (function () {
      try {
        var q = new URLSearchParams(window.location.search);
        if (q.get('paid') === 'true' || q.get('paid') === '1') { localStorage.setItem('anchor_unlocked', '1'); return true; }
        return localStorage.getItem('anchor_unlocked') === '1';
      } catch (e) { return false; }
    })();

    var state = { view: unlocked ? 'SETUP' : 'LANDING', project: { name: '', context: '' } };
    var TOOLS = [
      { id: 'STAKEHOLDER', title: 'Stakeholder Mapping', description: 'Assess the landscape. Map influence vs. interest to identify champions and manage risks.', icon: 'users', letter: 'A', hex: C.TEAL },
      { id: 'INVESTMENT', title: 'Investment Case', description: 'Connect for funding. Build a compelling narrative for resources that bridges the Nurture phase.', icon: 'trending', letter: 'C', hex: C.MUSTARD },
      { id: 'GOVERNANCE', title: 'Governance Charters', description: 'Harmonise & Organise. Define decision rights, conflict resolution, and structural roles.', icon: 'scale', letter: 'H', hex: C.SLATE },
      { id: 'NEGOTIATION', title: 'Negotiation Protocols', description: 'Reinforce agreements. Establish shared interests and BATNA before you meet.', icon: 'handshake', letter: 'R', hex: C.CORAL }
    ];
    var TITLES = { STAKEHOLDER: 'Assess: Stakeholder Mapping', INVESTMENT: 'Connect: Investment Case', GOVERNANCE: 'Organise: Governance Charter', NEGOTIATION: 'Reinforce: Negotiation Protocol' };
    var THEMES = { STAKEHOLDER: C.TEAL, INVESTMENT: C.MUSTARD, GOVERNANCE: C.SLATE, NEGOTIATION: C.CORAL };

    function go(v) { state.view = v; window.scrollTo(0, 0); render(); }

    /* ---- Layout wrapper ---- */
    function layout(inner, opts) {
      opts = opts || {};
      var year = new Date().getFullYear();
      var isLanding = !opts.title && !opts.projectName;
      var badgeStyle = (!isLanding && opts.theme) ? ' style="background-color:' + opts.theme + ';"' : '';
      var header = '<header class="anchor-header"><div class="anchor-wrap anchor-header__inner">' +
        '<button class="anchor-brand" data-act="brand"><span class="anchor-brand__badge"' + badgeStyle + '>' + Ic.anchor + '</span><span><span class="anchor-brand__name">ANCHOR</span><span class="anchor-brand__sub">Framework</span></span></button>' +
        '<div class="anchor-header__right">' +
        (opts.projectName ? '<div class="anchor-project-pill">' + Ic.lock + '<span>' + esc(opts.projectName) + '</span></div>' : '') +
        (opts.title ? '<div class="anchor-title-pill" style="border-color:' + (opts.theme || '#e2e8f0') + '40;color:' + (opts.theme || '#475569') + ';background-color:' + (opts.theme || '#f8fafc') + '10;">' + esc(opts.title) + '</div>' : '') +
        '<a class="anchor-exit" href="index.html">Exit</a>' +
        '</div></div></header>';
      var back = opts.showBack ? '<button class="anchor-back" data-act="home"><span class="anchor-back__icon">' + Ic.arrowLeft + '</span><span>Back to Dashboard</span></button>' : '';
      var footer = '<footer class="anchor-footer"><div class="anchor-footer__inner"><p class="principles">Assess \u00b7 Nurture \u00b7 Connect \u00b7 Harmonise \u00b7 Organise \u00b7 Reinforce</p><p>\u00a9 ' + year + ' The ANCHOR Framework Toolkit \u00b7 Dewunmi Aisha</p></div></footer>';
      return '<div class="anchor-app">' + header + '<main class="anchor-main">' + back + inner + '</main>' + footer + '</div>';
    }

    /* ---- Views ---- */
    function viewLanding() {
      var benefits = ['Align multi-stakeholder interests instantly', 'Generate investor-ready case materials', 'Create robust governance charters', 'Establish clear negotiation protocols']
        .map(function (b) { return '<li>' + Ic.checkCircle + '<span>' + b + '</span></li>'; }).join('');
      var stars = '<span class="anchor-quote__stars">' + Ic.star + Ic.star + Ic.star + Ic.star + Ic.star + '</span>';
      var inner = '<div class="anchor-landing fade-in">' +
        '<div class="anchor-landing__hero"><span class="anchor-ic">' + Ic.anchor.replace('<svg', '<svg style="color:' + C.CORAL + '"') + '</span>' +
        '<h1>Coordinate Impact.</h1><p>The ANCHOR Framework Digital Toolkit is the definitive blueprint for high-stakes partnerships.</p></div>' +
        '<div class="anchor-landing__grid">' +
        '<div class="anchor-landing__why"><h3>Why use this toolkit?</h3><ul class="anchor-benefits">' + benefits + '</ul>' +
        '<div class="anchor-quote">' + stars + '<p class="q">"This framework was instrumental in securing our $25M public-private partnership grant."</p><p class="who">\u2014 Sarah Jenkins, Director of Urban Renewal</p></div></div>' +
        '<div class="anchor-price"><div class="anchor-price__bar"></div>' +
        '<div class="anchor-price__tag"><span class="anchor-price__badge">Single Project License</span>' +
        '<div class="anchor-price__amount"><span class="num">$99</span><span class="per">/ project</span></div>' +
        '<p class="anchor-price__note">One-time payment. Lifetime access for one project.</p></div>' +
        '<button class="anchor-buy" data-act="buy">' + Ic.lock + ' Unlock Toolkit</button>' +
        '<p class="anchor-price__secure">Secure payment via Selar. 30-day money-back guarantee.</p></div>' +
        '</div></div>';
      return layout(inner, {});
    }

    function viewSetup() {
      var inner = '<div class="anchor-setup fade-in"><div class="anchor-setup__card">' +
        '<h1>Initialize Project</h1><p>Define the core parameters of your collaboration. This data will seed all tools in the framework.</p>' +
        '<div class="anchor-field"><label class="anchor-label" for="pj-name">Project Name</label><input class="anchor-input" id="pj-name" placeholder="e.g. Manchester Sustainable Housing Initiative" /></div>' +
        '<div class="anchor-field"><label class="anchor-label" for="pj-ctx">Master Project Context</label><p class="hint">Provide a comprehensive overview of the goals, partners, and challenges. The more detailed, the better the output.</p>' +
        '<textarea class="anchor-textarea" id="pj-ctx" placeholder="Who are the partners? What is the funding goal? What are the key risks?\u2026"></textarea></div>' +
        '<div class="anchor-warning">' + Ic.alert + '<div><h4>Critical Warning</h4><p>To ensure total strategic alignment across all documents, this Project Context <strong>cannot be changed</strong> once initialized. It serves as the immutable "anchor" for your investment case, charters, and protocols.</p>' +
        '<button type="button" class="anchor-ack" id="pj-ack"><span class="anchor-ack__box">' + Ic.check + '</span><span>I understand, proceed with this context.</span></button></div></div>' +
        '<button class="anchor-primary-btn" id="pj-create" disabled>Create Project Blueprint ' + Ic.arrowRight + '</button>' +
        '</div></div>';
      return layout(inner, {});
    }

    function viewHome() {
      var letters = [['A', C.TEAL], ['N', C.CORAL], ['C', C.MUSTARD], ['H', C.SLATE], ['O', C.NAVY], ['R', C.CREAM]];
      var letterRow = letters.map(function (l) {
        var tc = l[0] === 'R' ? '#2D3748' : '#fff';
        return '<div class="letter-block" style="background-color:' + l[1] + ';color:' + tc + ';">' + l[0] + '</div>';
      }).join('');
      var cards = TOOLS.map(function (t) {
        return '<button class="tool-card" data-tool="' + t.id + '"><div class="tool-card__bar" style="background-color:' + t.hex + ';"></div>' +
          '<div class="tool-card__ghost" style="color:' + t.hex + ';">' + t.letter + '</div>' +
          '<div class="tool-card__body"><div class="tool-card__icon" style="background-color:' + t.hex + ';">' + Ic[t.icon] + '</div>' +
          '<h3>' + t.title + '</h3><p>' + t.description + '</p>' +
          '<div class="tool-card__open" style="color:' + t.hex + ';">Open Tool ' + Ic.arrowRight + '</div></div></button>';
      }).join('');
      var inner = '<div class="anchor-home fade-in">' +
        '<div class="anchor-home__hero"><div class="anchor-home__anchor">' + Ic.anchor.replace('<svg', '<svg class="bounce-slow" style="color:' + C.CORAL + '"') + '</div>' +
        '<div class="anchor-letters">' + letterRow + '</div>' +
        '<div><h1>The ANCHOR Framework</h1><div class="anchor-home__kicker"><p>Digital Program &amp; Toolkit</p></div></div>' +
        '<p class="anchor-home__intro">The definitive blueprint to <b style="color:' + C.TEAL + '">Assess</b>, <b style="color:' + C.CORAL + '">Nurture</b>, <b style="color:' + C.MUSTARD + '">Connect</b>, <b style="color:' + C.SLATE + '">Harmonise</b>, <b style="color:' + C.NAVY + '">Organise</b>, and <b style="color:#64748b">Reinforce</b> collaboration so that impact is coordinated and fundable.</p></div>' +
        '<div class="anchor-tools">' + cards + '</div>' +
        '<div class="anchor-proof"><div class="anchor-proof__bg">' + Ic.anchor + '</div><div class="anchor-proof__inner">' +
        '<div><h2>Proven Impact</h2><p>Used by industry leaders to secure funding and govern complex multi-stakeholder partnerships.</p></div>' +
        '<div class="anchor-proof__stat"><div class="v">$100M+</div><div class="l">Funding Secured</div></div></div></div>' +
        '</div>';
      return layout(inner, { projectName: state.project.name });
    }

    /* ---- Tool: Stakeholder Map ---- */
    var smResult = null;
    function viewStakeholder() {
      var inner = '<div class="tool-grid tool-grid--3 fade-in">' +
        '<div class="tool-side"><div class="tool-panel"><div class="tool-panel__head"><span class="num" style="background-color:' + C.TEAL + ';">1</span><h2>Project Context</h2></div>' +
        '<div class="locked-ctx"><span class="locked-ctx__lock">' + Ic.lock + '</span><div class="locked-ctx__label">Master Context</div><div class="locked-ctx__text">' + esc(state.project.context) + '</div></div>' +
        '<p class="tool-note">Using the master context to identify and map stakeholders for <strong>' + esc(state.project.name) + '</strong>.</p>' +
        '<button class="tool-gen-btn" id="sm-gen" style="background-color:' + C.TEAL + ';">' + Ic.refresh + ' Generate Map</button></div>' +
        (smResult ? '<div class="tool-summary" style="background:#ecfeff;border:1px solid #cffafe;"><h3 style="color:#155e75;">Strategic Summary</h3><p style="color:#0e7490;">' + esc(smResult.summary) + '</p></div>' : '') +
        '</div>' +
        '<div>' + (smResult ? stakeMatrix() : '<div class="tool-empty">' + Ic.users + '<p>Assess your network to begin.</p></div>') + '</div>' +
        '</div>';
      return layout(inner, { title: TITLES.STAKEHOLDER, projectName: state.project.name, theme: C.TEAL, showBack: true });
    }
    function quad(inf, intr) {
      if (inf === 'High' && intr === 'High') return { i: Ic.userCheck, c: '#0d9488', l: 'Manage Closely' };
      if (inf === 'High' && intr === 'Low') return { i: Ic.alert, c: '#e11d48', l: 'Keep Satisfied' };
      if (inf === 'Low' && intr === 'High') return { i: Ic.eye, c: '#d97706', l: 'Keep Informed' };
      return { i: Ic.shield, c: '#64748b', l: 'Monitor' };
    }
    function stakeMatrix() {
      var cards = smResult.stakeholders.map(function (s) {
        var q = quad(s.influence, s.interest);
        var barColor = (s.influence === 'High' && s.interest === 'High') ? C.TEAL : (s.influence === 'High' ? '#e11d48' : '#cbd5e1');
        return '<div class="stake"><div class="stake__bar" style="background-color:' + barColor + ';"></div><div class="stake__inner">' +
          '<div class="stake__top"><div><div class="stake__name">' + esc(s.name) + '</div><div class="stake__role">' + esc(s.role) + '</div></div>' +
          '<div class="stake__quad" title="' + q.l + '" style="color:' + q.c + ';">' + q.i + '</div></div>' +
          '<div class="stake__tags"><span>Influence: ' + s.influence + '</span><span>Interest: ' + s.interest + '</span></div>' +
          '<div class="stake__strategy"><span class="lbl">Engagement Strategy</span>' + esc(s.strategy) + '</div></div></div>';
      }).join('');
      return '<div class="matrix-card"><div class="matrix-card__head"><h2>Stakeholder Matrix</h2><button class="tool-export" id="sm-export" style="color:' + C.TEAL + ';">' + Ic.download + ' Export</button></div><div class="matrix-grid">' + cards + '</div></div>';
    }

    /* ---- Generic document tool view ---- */
    function docTool(cfg) {
      // cfg: { id, theme, headerIcon, title, fieldsHtml, genLabel, placeholderIcon, placeholder, layoutClass }
      var result = cfg.result;
      var outputBody = result ? MD(result) : '<div class="tool-empty">' + cfg.placeholderIcon + '<p>' + cfg.placeholder + '</p></div>';
      var output = '<div class="doc-output"><div class="doc-output__head"><h3>' + cfg.docTitle + '</h3>' +
        (result ? '<button class="copy-btn" id="' + cfg.id + '-copy">' + Ic.copy + ' Copy</button>' : '') + '</div>' +
        '<div class="doc-output__body">' + outputBody + '</div></div>';
      var inner = '<div class="tool-grid ' + cfg.layoutClass + ' fade-in">' +
        '<div class="tool-side"><div class="tool-panel"><div class="tool-panel__head"><span class="ic" style="background-color:' + cfg.theme + ';">' + cfg.headerIcon + '</span><h2>' + cfg.title + '</h2></div>' +
        cfg.fieldsHtml + '</div></div>' +
        '<div>' + output + '</div></div>';
      return inner;
    }

    var icResult = '';
    function viewInvestment() {
      var fields = '<div class="anchor-field"><label class="anchor-label">Project Vision (Locked)</label><div class="locked-ctx" style="display:flex;justify-content:space-between;align-items:center;"><span style="font-weight:500;color:#64748b;">' + esc(state.project.name) + '</span>' + Ic.lock + '</div></div>' +
        '<div class="tool-two-col" style="display:grid;grid-template-columns:1fr 1fr;gap:16px;"><div class="anchor-field"><label class="anchor-label">The Ask</label><input class="anchor-input" id="ic-ask" placeholder="$2.5M / 3 years" /></div>' +
        '<div class="anchor-field"><label class="anchor-label">Audience</label><input class="anchor-input" id="ic-audience" placeholder="Impact Investors" /></div></div>' +
        '<div class="anchor-field"><label class="anchor-label">Projected Impact</label><textarea class="anchor-textarea" id="ic-impact" style="min-height:96px;" placeholder="e.g. 500 jobs created, 30% reduction in emissions"></textarea></div>' +
        '<button class="tool-gen-btn" id="ic-gen" style="background-color:' + C.MUSTARD + ';">' + Ic.sparkles + ' Draft Investment Case</button>';
      var inner = docTool({ id: 'ic', theme: C.MUSTARD, headerIcon: Ic.trending, title: 'Build Your Case', fieldsHtml: fields, docTitle: 'Document Preview', placeholderIcon: Ic.trending, placeholder: 'Connect the dots to funding.', layoutClass: 'tool-grid--2', result: icResult });
      return layout(inner, { title: TITLES.INVESTMENT, projectName: state.project.name, theme: C.MUSTARD, showBack: true });
    }

    var gcResult = '';
    function viewGovernance() {
      var fields = '<div class="anchor-field"><label class="anchor-label">Scope &amp; Risks (Locked)</label><div class="locked-ctx"><span class="locked-ctx__lock">' + Ic.lock + '</span><div class="locked-ctx__text clamp">' + esc(state.project.context) + '</div></div></div>' +
        '<div class="anchor-field"><label class="anchor-label">Partners Involved</label><input class="anchor-input" id="gc-partners" placeholder="List organizations\u2026" /></div>' +
        '<button class="tool-gen-btn" id="gc-gen" style="background-color:' + C.SLATE + ';">' + Ic.scroll + ' Generate Charter</button>';
      var inner = docTool({ id: 'gc', theme: C.SLATE, headerIcon: Ic.scale, title: 'Define Governance', fieldsHtml: fields, docTitle: 'Draft Charter', placeholderIcon: Ic.scale, placeholder: 'Harmonise operations. Reduce friction.', layoutClass: 'tool-grid--12', result: gcResult });
      return layout(inner, { title: TITLES.GOVERNANCE, projectName: state.project.name, theme: C.SLATE, showBack: true });
    }

    var npResult = '';
    function viewNegotiation() {
      var fields = '<div class="locked-ctx" style="margin-bottom:16px;"><div class="locked-ctx__label">' + Ic.lock + ' Based on</div><div class="locked-ctx__text clamp-2">' + esc(state.project.context) + '</div></div>' +
        '<div class="anchor-field"><label class="anchor-label">Scenario / Counterparty</label><textarea class="anchor-textarea" id="np-scenario" style="min-height:120px;" placeholder="Who are you negotiating with? What is at stake?"></textarea></div>' +
        '<div class="anchor-field"><label class="anchor-label">Priorities (Must-haves)</label><textarea class="anchor-textarea" id="np-priorities" style="min-height:120px;" placeholder="What can\u2019t you walk away without?"></textarea></div>' +
        '<button class="tool-gen-btn" id="np-gen" style="background-color:' + C.CORAL + ';">' + Ic.message + ' Create Protocol</button>';
      var inner = docTool({ id: 'np', theme: C.CORAL, headerIcon: Ic.handshake, title: 'Negotiation Prep', fieldsHtml: fields, docTitle: 'Strategic Protocol', placeholderIcon: Ic.handshake, placeholder: 'Prepare to reinforce your position.', layoutClass: 'tool-grid--12', result: npResult });
      return layout(inner, { title: TITLES.NEGOTIATION, projectName: state.project.name, theme: C.CORAL, showBack: true });
    }

    /* ---- Render + wiring ---- */
    function render() {
      var v = state.view;
      if (v === 'LANDING') root.innerHTML = viewLanding();
      else if (v === 'SETUP') root.innerHTML = viewSetup();
      else if (v === 'STAKEHOLDER') root.innerHTML = viewStakeholder();
      else if (v === 'INVESTMENT') root.innerHTML = viewInvestment();
      else if (v === 'GOVERNANCE') root.innerHTML = viewGovernance();
      else if (v === 'NEGOTIATION') root.innerHTML = viewNegotiation();
      else root.innerHTML = viewHome();
      wire();
    }

    function setBusy(btn, label) { if (btn) { btn.disabled = true; btn.innerHTML = Ic.loader.replace('<svg', '<svg class="spin"') + ' ' + label; } }

    function wire() {
      root.querySelectorAll('[data-act]').forEach(function (el) {
        el.addEventListener('click', function () {
          var a = el.getAttribute('data-act');
          if (a === 'brand') { go(state.project.name ? 'HOME' : (unlocked ? 'SETUP' : 'LANDING')); }
          else if (a === 'home') { go('HOME'); }
          else if (a === 'buy') {
            setBusy(el, 'Redirecting to secure checkout\u2026');
            try { localStorage.setItem('anchor_unlocked', '1'); } catch (e) {}
            window.location.href = 'https://selar.com/66e6734525';
          }
        });
      });
      root.querySelectorAll('[data-tool]').forEach(function (el) {
        el.addEventListener('click', function () { go(el.getAttribute('data-tool')); });
      });

      // Setup form
      var name = document.getElementById('pj-name');
      var ctx = document.getElementById('pj-ctx');
      var ack = document.getElementById('pj-ack');
      var create = document.getElementById('pj-create');
      if (create) {
        var ackOn = false;
        var refresh = function () { create.disabled = !(name.value.trim() && ctx.value.trim() && ackOn); };
        if (name) name.addEventListener('input', refresh);
        if (ctx) ctx.addEventListener('input', refresh);
        if (ack) ack.addEventListener('click', function () { ackOn = !ackOn; ack.classList.toggle('checked', ackOn); refresh(); });
        create.addEventListener('click', function () {
          if (create.disabled) return;
          state.project = { name: name.value.trim(), context: ctx.value.trim() };
          go('HOME');
        });
      }

      // Stakeholder generate
      var smGen = document.getElementById('sm-gen');
      if (smGen) smGen.addEventListener('click', function () {
        setBusy(smGen, 'Analyzing Landscape\u2026');
        setTimeout(function () { smResult = generateStakeholders(); render(); }, 650);
      });
      var smExport = document.getElementById('sm-export');
      if (smExport) smExport.addEventListener('click', function () {
        var text = 'STAKEHOLDER MAPPING CANVAS - ' + state.project.name + '\n\nSUMMARY:\n' + smResult.summary + '\n\nSTAKEHOLDERS:\n' +
          smResult.stakeholders.map(function (s) { return '- ' + s.name + ' (' + s.role + '): ' + s.influence + ' Influence, ' + s.interest + ' Interest. Strategy: ' + s.strategy; }).join('\n');
        downloadText(text, 'stakeholder-map.txt');
      });

      // Investment case
      wireDoc('ic-gen', function () {
        var ctxStr = 'Project Name: ' + state.project.name + '\nMaster Context: ' + state.project.context + '\n\nFunding Ask: ' + val('ic-ask') + '\nExpected Impact: ' + val('ic-impact') + '\nTarget Audience: ' + val('ic-audience');
        return generateDocument('Investment Case', ctxStr, ['Executive Summary', 'The Problem & Opportunity', 'Strategic Solution', 'Financial Ask & ROI', 'Impact Roadmap']);
      }, 'Crafting Narrative\u2026', function (r) { icResult = r; }, 'ic-copy', function () { return icResult; });

      wireDoc('gc-gen', function () {
        if (!val('gc-partners')) return null;
        var ctxStr = 'Project: ' + state.project.name + '\nContext/Scope: ' + state.project.context + '\nPartners involved: ' + val('gc-partners');
        return generateDocument('Governance Charter', ctxStr, ['Charter Preamble & Purpose', 'Guiding Principles', 'Governance Structure & Roles', 'Decision-Making Protocol', 'Conflict Resolution Mechanism']);
      }, 'Generating\u2026', function (r) { gcResult = r; }, 'gc-copy', function () { return gcResult; });

      wireDoc('np-gen', function () {
        if (!val('np-scenario')) return null;
        var ctxStr = 'Global Project Context: ' + state.project.context + '\n\nSpecific Negotiation Scenario: ' + val('np-scenario') + '\nOur Priorities/Non-negotiables: ' + val('np-priorities');
        return generateDocument('Negotiation Protocol', ctxStr, ['Preparation & Objectives', 'BATNA (Best Alternative to a Negotiated Agreement)', 'ZOPA (Zone of Possible Agreement)', 'Key Interest Alignment Strategy', 'Proposed Script/Talking Points']);
      }, 'Generating\u2026', function (r) { npResult = r; }, 'np-copy', function () { return npResult; });
    }

    function val(id) { var e = document.getElementById(id); return e ? e.value.trim() : ''; }
    function downloadText(text, filename) {
      var b = new Blob([text], { type: 'text/plain' });
      var u = URL.createObjectURL(b);
      var a = document.createElement('a'); a.href = u; a.download = filename; a.click();
      URL.revokeObjectURL(u);
    }
    function wireDoc(genId, build, busyLabel, store, copyId, getResult) {
      var gen = document.getElementById(genId);
      if (gen) gen.addEventListener('click', function () {
        var out = build();
        if (out === null) return;
        setBusy(gen, busyLabel);
        setTimeout(function () { store(out); render(); }, 650);
      });
      var copy = document.getElementById(copyId);
      if (copy) copy.addEventListener('click', function () {
        var txt = getResult();
        if (navigator.clipboard) { navigator.clipboard.writeText(txt); copy.innerHTML = Ic.check + ' Copied'; setTimeout(function () { copy.innerHTML = Ic.copy + ' Copy'; }, 1500); }
      });
    }

    render();
  }

})();
