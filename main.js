(() => {
  "use strict";
  const ASSET_V = '20261223';
  const p = window.profile, site = document.querySelector('#site');
  const englishTitle = document.title;
  const viewer = document.querySelector('#viewer'), detail = document.querySelector('#detail');
  const toastEl = document.querySelector('#toast');

  let lang = 0, selected = -1, leadOnly = false, expanded = false;
  let toastTimer = 0, copyEmailTimer = 0, backdropDown = false;
  let cinemaList = [], cinemaIdx = -1, lastFocus = null, touchStart = null;

  try { lang = localStorage.getItem('bz-lang') === 'zh' ? 1 : 0; } catch {}
  const save = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const t = v => Array.isArray(v) ? v[lang] : v;
  const tr = (en, zh) => lang ? zh : en;

  const canPlayMp4 = (() => {
    try {
      const v = document.createElement('video');
      return Boolean(v.canPlayType && v.canPlayType('video/mp4; codecs="avc1.42E01E"'));
    } catch { return false; }
  })();

  const icon = key => `<svg class="icon" aria-hidden="true"><use href="#${key}"/></svg>`;
  const statuses = {
    accepted: ["Accepted", "已录用"],
    review: ["Under review", "在审"],
    submitted: ["Submitted", "已投稿"]
  };
  const nav = [
    ["updates", ["News", "动态"], ["News", "近期动态"]],
    ["publications", ["Publications", "论文"], ["Publications", "学术论文"]]
  ];

  function toast(msg) {
    clearTimeout(toastTimer);
    toastEl.textContent = msg;
    toastEl.hidden = false;
    if (toastEl.showPopover) { try { toastEl.showPopover(); } catch {} }
    toastTimer = setTimeout(() => {
      if (toastEl.hidePopover) { try { toastEl.hidePopover(); } catch {} }
      toastEl.hidden = true;
    }, 2200);
  }

  function link(url, label, cls = "", name = "", relExtra = "") {
    if (!url) return "";
    const external = /^https?:|\.pdf$/i.test(url);
    const rel = [relExtra, external ? 'noopener noreferrer' : ''].filter(Boolean).join(' ');
    const target = external ? 'target="_blank"' : '';
    const relAttr = rel ? `rel="${rel}"` : '';
    const aria = name ? `aria-label="${name}" title="${name}"` : "";
    return `<a href="${url}" ${target} ${relAttr} class="${cls}" ${aria}>${label}</a>`;
  }

  const rich = text => text
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => link(url, label));

  const isLead = item => item.authors.includes(p.name[0] + '*');
  const isProjectLead = item => item.authors.includes(p.name[0] + '*†');

  const brand = (withSub = false) => `
    <div class="brand-lockup">
      <a class="brand" href="#top" lang="en">${p.name[0]}</a>
      ${withSub && p.label ? `<span class="brand-sub">${t(p.label)}</span>` : ''}
    </div>`;

  const videoUrl = slug => `assets/papers/inline/${slug}.mp4?v=${ASSET_V}`;
  const gifUrl = slug => `assets/papers/inline/${slug}.gif?v=${ASSET_V}`;
  const stillUrl = slug => `assets/papers/${slug}.webp?v=${ASSET_V}`;

  function formatAuthors(authors) {
    const me = p.name[0];
    return authors.split(', ').map(author => {
      const name = author.replace(/[*†]+$/, '');
      const marks = author.slice(name.length);
      const sup = marks ? `<sup>${marks}</sup>` : '';
      return `<span>${name === me ? `<strong>${name}${sup}</strong>` : `${name}${sup}`}</span>`;
    }).join(', ');
  }

  function formatTags(item) {
    const { venue, status } = item;
    const lead = isLead(item), projectLead = isProjectLead(item);
    const venueStatus = status === 'accepted' && venue
      ? tag(icon('star') + venue + ' · ' + t(statuses[status]), 'venue')
      : tag(t(statuses[status]), status === 'accepted' ? 'key' : '');
    return [
      venueStatus,
      lead ? tag(tr("Co-first", "共同一作"), "key") : "",
      projectLead ? tag(tr("Project lead", "项目负责人"), "lead") : ""
    ].filter(Boolean).join('');
  }

  const media = ({ slug, title }) => {
    const shortName = title.split(':')[0];
    const label = `${shortName} · ${tr('Inspect concept animation', '放大查看原理动画')}`;
    const inner = canPlayMp4
      ? `<video class="screen" muted loop playsinline preload="none" data-src="${videoUrl(slug)}" data-gif="${gifUrl(slug)}" data-still="${stillUrl(slug)}" width="640" height="360"></video>`
      : `<img class="screen" alt="" width="384" height="216" data-gif="${gifUrl(slug)}" data-still="${stillUrl(slug)}">`;
    return `<button type="button" class="paper-art" data-cinema="${slug}" aria-haspopup="dialog" style="background-image:url('${stillUrl(slug)}')" aria-label="${label}">
      ${inner}
      <span class="art-zoom" aria-hidden="true">${icon('expand')}<span class="label">${tr('Inspect', '放大')}</span></span>
    </button>`;
  };

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let autoplay = !reduced.matches;

  // Stage 1: pre-warm video metadata before viewport; Stage 2: play/pause strictly when visible
  const warmObserver = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!autoplay || !isIntersecting || !target.isConnected) continue;
      warmObserver.unobserve(target);
      if (target.tagName === 'VIDEO' && !target.getAttribute('src')) {
        target.preload = 'metadata';
        target.src = target.dataset.src;
      } else if (target.tagName === 'IMG' && !target.getAttribute('src')) {
        target.src = target.dataset.gif;
      }
    }
  }, { rootMargin: '360px 0px' });

  const playObserver = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!target.isConnected) continue;
      if (autoplay && !viewer.open && !document.hidden && isIntersecting) {
        if (!target.getAttribute('src')) {
          target.src = target.dataset.src;
          target.load();
        }
        target.play().catch(() => {});
      } else {
        target.pause();
      }
    }
  }, { rootMargin: '80px 0px' });

  function pauseInlineVideos() {
    for (const v of site.querySelectorAll('video.screen')) v.pause();
  }

  function syncPreviews() {
    warmObserver.disconnect();
    playObserver.disconnect();
    for (const el of site.querySelectorAll('.screen')) {
      const hidden = Boolean(el.closest('[hidden]'));
      if (el.tagName === 'VIDEO') {
        if (autoplay && !viewer.open && !document.hidden && !hidden) {
          warmObserver.observe(el);
          playObserver.observe(el);
        } else {
          el.pause();
        }
      } else {
        if (autoplay && !hidden) {
          if (el.getAttribute('src')) el.classList.add('ready');
          else warmObserver.observe(el);
        } else {
          el.classList.remove('ready');
          el.removeAttribute('src');
        }
      }
    }
  }

  site.addEventListener('loadeddata', ({ target }) => {
    if (target.matches?.('video.screen')) target.classList.add('ready');
  }, true);
  site.addEventListener('playing', ({ target }) => {
    if (target.matches?.('video.screen')) target.classList.add('ready');
  }, true);
  site.addEventListener('load', ({ target }) => {
    if (target.matches?.('img.screen')) target.classList.add('ready');
  }, true);
  site.addEventListener('error', ({ target }) => {
    if (target.matches?.('video.screen')) {
      const img = document.createElement('img');
      img.className = 'screen';
      img.alt = '';
      img.dataset.gif = target.dataset.gif;
      img.dataset.still = target.dataset.still;
      img.onerror = () => { img.classList.remove('ready'); img.removeAttribute('src'); img.onerror = null; };
      if (autoplay) img.src = target.dataset.gif;
      target.replaceWith(img);
    } else if (target.matches?.('img.screen')) {
      target.classList.remove('ready');
      target.removeAttribute('src');
    }
  }, true);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseInlineVideos();
    else syncPreviews();
  });

  const playbackLabel = () => autoplay ? tr('Pause animations', '暂停动画') : tr('Play animations', '播放动画');

  function setAutoplay(enabled) {
    autoplay = enabled;
    const button = document.querySelector('#playback');
    if (button) {
      button.textContent = playbackLabel();
      button.classList.toggle('paused', !autoplay);
    }
    syncPreviews();
  }
  reduced.addEventListener('change', () => setAutoplay(!reduced.matches));

  const tag = (s, style = "") => `<span class="tag ${style}">${s}</span>`;
  const mail = "mailto:" + p.email;
  const wechatLink = (withIcon = false, cls = "") => p.wechat
    ? `<a class="wechat-link ${cls}" href="${p.wechat}" aria-haspopup="dialog">${withIcon ? icon('wechat') : ''}${tr('WeChat', '微信')}</a>`
    : '';

  function header() {
    const menu = nav.map(([id, title]) => link('#' + id, t(title))).join('');
    const dark = document.documentElement.dataset.theme === 'dark';
    const themeLabel = dark
      ? tr("Switch to light mode", "切换为浅色模式")
      : tr("Switch to dark mode", "切换为深色模式");
    return `<header class="mast"><div class="wrap topbar">
      ${brand(true)}
      <nav class="desktop" aria-label="${tr('Main', '主导航')}">${menu}</nav>
      <div class="tools">
        <button type="button" id="language" lang="${tr('zh-CN', 'en')}" title="${tr('切换至中文', 'Switch to English')}" aria-label="${tr('Switch language to Chinese', '切换为英文')}">${tr('中文', 'EN')}</button>
        <button type="button" id="theme" class="square" title="${themeLabel}" aria-label="${themeLabel}">${icon(dark ? 'sun' : 'moon')}</button>
        <button type="button" id="toggle" class="square" aria-label="${tr('Menu', '菜单')}" aria-expanded="false" aria-controls="mobile"><i></i><i></i><i></i></button>
      </div>
    </div>
    <nav id="mobile" aria-label="${tr('Mobile navigation', '移动导航')}" hidden>${menu}</nav></header>`;
  }

  function formatVision(raw) {
    const html = rich(raw);
    // Keep closing punctuation glued to the smiling robot SVG so it never wraps alone
    return html.replace(/([.。!?！？])(\s*)$/, '<span class="vision-tail">$1&#8288;<img class="vision-bot" src="assets/robot-smile.svg" alt="" width="24" height="21"></span>$2');
  }

  function hero() {
    return `<div class="hero"><div class="wrap intro">
      <div class="about">
        <p class="eyebrow">${t(p.fields)}</p>
        <div class="name-row">
          <h1 lang="en">${p.name[0]}</h1>
          <p class="chinese" lang="zh-CN">${p.name[1]}</p>
        </div>
        <div class="bio">
          <p>${rich(t(p.bio))}</p>
          ${p.vision ? `<p class="vision-quote">${formatVision(t(p.vision))}</p>` : ''}
        </div>
        <div class="actions">
          <span class="email-split">
            <a href="${mail}" title="${p.email}" aria-label="${tr('Email ' + p.email, '发送邮件至 ' + p.email)}">${icon('mail')}${tr('Email', '邮箱')}</a>
            <button type="button" id="copy-email" title="${tr('Copy email', '复制邮箱')}" aria-label="${tr('Copy email address', '复制邮箱地址')}">${icon('copy')}</button>
          </span>
          ${p.github ? link(p.github, icon('github') + 'GitHub', 'action-btn', '', 'me') : ''}
          ${link(p.openReview, icon('cap') + 'OpenReview', 'action-btn', '', 'me')}
          ${wechatLink(true, 'action-btn')}
        </div>
      </div>
      <figure>
        <button id="portrait" type="button" aria-haspopup="dialog" aria-label="${tr('View photo', '查看大图')}">
          <img alt="${t(p.avatarAlt)}" fetchpriority="high" src="${p.photo}" width="2160" height="1620">
          <span class="zoom-pill" aria-hidden="true">${icon('expand')}${tr('View photo', '查看大图')}</span>
        </button>
        ${p.photoLocation ? `<figcaption><span>${icon('pin')}${t(p.photoLocation)}</span></figcaption>` : ''}
      </figure>
    </div></div>`;
  }

  function updates() {
    const news = p.news.map(n => {
      const category = n[3];
      const isAcc = category[0] === 'Acceptance';
      const badge = `<span class="news-badge${isAcc ? ' acceptance' : ''}">${isAcc ? icon('star') : ''}${t(category)}</span>`;
      const iso = n[0].replace('/', '-');
      return `<li><time datetime="${iso}">${n[0].replace('/', '.')}</time>${badge}<p>${rich(n[1 + lang])}</p></li>`;
    }).join('');
    return `<div class="news-header"><h2>${t(nav[0][2])}</h2></div>
      <ul id="entries" class="news-list ${expanded ? 'expanded' : ''}">${news}</ul>
      ${p.news.length > 3 ? `<button type="button" id="show-more" aria-expanded="${expanded}" aria-controls="entries"><span>${expanded ? tr('Show less', '收起动态') : tr('Show all news', '全部动态')}</span>${icon('down')}</button>` : ''}`;
  }

  function paper(item) {
    const { slug, status, title, cn } = item;
    const lead = isLead(item);
    const artifactButtons = [
      link(item.paper, icon("file") + tr("Paper", "论文"), "chip"),
      link(item.project, icon("web") + tr("Project", "项目页"), "chip"),
      link(item.code, icon("github") + tr("Code", "代码"), "chip"),
      item.bib ? `<button type="button" class="chip" data-cite="${slug}" aria-haspopup="dialog">${icon('copy')}BibTeX</button>` : ""
    ].filter(Boolean).join('');

    const phases = item.phases ? t(item.phases) : [];
    const footerSlot = artifactButtons
      ? `<div class="links">${artifactButtons}</div>`
      : phases.length
        ? `<button type="button" class="phase-strip" data-cinema="${slug}" aria-haspopup="dialog" title="${tr('Inspect concept animation', '放大查看原理动画')}">
            ${phases.map(s => `<span>${s}</span>`).join('<span class="sep" aria-hidden="true">→</span>')}${icon('expand')}
          </button>`
        : '';

    return `<article id="${slug}" class="paper ${lead ? 'first' : ''} ${status === 'accepted' ? 'accepted' : ''}" data-lead="${lead ? '1' : '0'}">
      ${media(item)}
      <div class="paper-info">
        <div class="tags">${formatTags(item)}</div>
        <h4 lang="en">${item.paper ? link(item.paper, title) : title}</h4>
        ${lang ? `<p class="translated">${cn}</p>` : ""}
        <p class="authors" lang="en">${formatAuthors(item.authors)}</p>
        ${footerSlot}
      </div>
    </article>`;
  }

  function research() {
    const groups = p.topics.map((label, i) => ({
      label: t(label),
      papers: p.papers.filter(q => q.topic === i)
    }));
    const filters = [["All", "全部"], ...p.topics].map((label, i) =>
      `<button type="button" aria-pressed="${selected === i - 1}" aria-controls="paper-groups" data-topic="${i - 1}">${t(label)}<span>0</span></button>`
    ).join("");

    const rows = groups.map(({ label, papers }, i) => `
      <div class="paper-group" data-group="${i}" role="group" aria-labelledby="topic-${i}">
        <h3 id="topic-${i}">${label}<span class="group-count">${papers.length}</span></h3>
        <div class="papers">${papers.map(paper).join('')}</div>
      </div>`).join('');

    return `<div class="pub-head">
        <h2>${t(nav[1][2])}</h2>
        <div class="pub-meta">
          <small>${tr('* Equal contribution · † Project lead', '* 共同第一作者 · † 项目负责人')}</small>
          <button type="button" id="playback" class="${autoplay ? '' : 'paused'}" aria-controls="paper-groups">${playbackLabel()}</button>
        </div>
      </div>
      <div class="pub-controls">
        <div class="filters" role="group" aria-label="${tr('Filter by topic', '按研究方向筛选')}">${filters}</div>
        <button type="button" id="lead-only" aria-pressed="${leadOnly}">
          <span class="dot" aria-hidden="true"></span>
          <span class="lead-text"></span>
        </button>
      </div>
      <p id="filter-status" class="sr-only" aria-live="polite"></p>
      <div id="paper-groups">${rows}</div>`;
  }

  function applyFilters(announce = false) {
    const activeSlice = leadOnly ? p.papers.filter(isLead) : p.papers;
    const topicCounts = [activeSlice.length, ...p.topics.map((_, i) => activeSlice.filter(q => q.topic === i).length)];

    document.querySelectorAll('[data-topic]').forEach((b, i) => {
      b.setAttribute("aria-pressed", String(Number(b.dataset.topic) === selected));
      const badge = b.querySelector('span');
      if (badge) badge.textContent = String(topicCounts[i]);
    });

    const leadPool = selected === -1 ? p.papers : p.papers.filter(q => q.topic === selected);
    const leadCount = leadPool.filter(isLead).length;
    const leadBtn = document.querySelector('#lead-only');
    if (leadBtn) {
      leadBtn.setAttribute("aria-pressed", String(leadOnly));
      const txt = leadBtn.querySelector('.lead-text');
      if (txt) txt.textContent = tr(`First / Co-first (${leadCount})`, `仅看一作/共一 (${leadCount})`);
    }

    let totalVis = 0;
    document.querySelectorAll('[data-group]').forEach(g => {
      const idx = Number(g.dataset.group);
      let vis = 0;
      g.querySelectorAll('.paper').forEach(card => {
        const show = !leadOnly || card.dataset.lead === '1';
        card.hidden = !show;
        if (show) vis++;
      });
      const badge = g.querySelector('.group-count');
      if (badge) badge.textContent = String(vis);
      const hideGroup = (selected !== -1 && selected !== idx) || vis === 0;
      g.hidden = hideGroup;
      if (!hideGroup) totalVis += vis;
    });

    if (announce) {
      const statusEl = document.querySelector('#filter-status');
      if (statusEl) statusEl.textContent = tr(
        `Showing ${totalVis} of ${p.papers.length} publications`,
        `当前显示 ${totalVis} / ${p.papers.length} 篇论文`
      );
    }
    syncPreviews();
  }

  function activeNav() {
    let current = '#top';
    for (const [id] of nav) {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= innerHeight * .3) current = '#' + id;
    }
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) {
      current = '#' + nav[nav.length - 1][0];
    }
    document.querySelectorAll('.mast nav a').forEach(a => a.classList.toggle('current', a.hash === current));
  }
  addEventListener('scroll', activeNav, { passive: true });

  function render() {
    document.documentElement.lang = tr('en', 'zh-CN');
    document.title = tr(englishTitle, p.name[1] + '（' + p.name[0] + '）｜中国科学院自动化研究所 · 机器人学习');
    site.innerHTML = header() + hero() + `<main id="main" class="wrap">
      <section id="updates">${updates()}</section>
      <section id="publications">${research()}</section>
    </main>
    <footer><div class="wrap">
      <div class="foot-left">${brand(false)}<small>© ${new Date().getFullYear()} ${t(p.name)} · ${tr('CASIA, Beijing', '中国科学院自动化研究所')}</small></div>
      <div class="foot-links">
        ${link(mail, tr('Email', '邮箱'))}
        ${p.github ? link(p.github, 'GitHub', '', '', 'me') : ''}
        ${link(p.openReview, 'OpenReview', '', '', 'me')}
        ${wechatLink()}
        <a href="#top" aria-label="${tr('Back to top', '返回顶部')}">${icon('arrow-up')}${tr('Top', '返回顶部')}</a>
      </div>
    </div></footer>`;
    applyFilters(false);
    activeNav();
    viewer.querySelector('.close-btn').setAttribute('aria-label', tr('Close', '关闭'));
  }

  function buildBibTeX(q) {
    const b = q.bib;
    const names = q.authors.replace(/[*†]/g, '').split(', ').join(' and ');
    const lines = [
      `@${b.type || 'inproceedings'}{${b.key || q.slug},`,
      `  title = {{${q.title}}},`,
      `  author = {${names}},`,
      b.booktitle ? `  booktitle = {${b.booktitle}},` : '',
      b.journal ? `  journal = {${b.journal}},` : '',
      `  year = {${b.year || '2026'}},`,
      b.eprint ? `  eprint = {${b.eprint}},` : '',
      b.eprint ? `  archivePrefix = {arXiv},` : '',
      b.primaryClass ? `  primaryClass = {${b.primaryClass}},` : '',
      q.paper ? `  url = {${q.paper}}` : ''
    ].filter(Boolean);
    return lines.join('\n') + '\n}';
  }

  function openDialog(type, content, label) {
    if (!viewer.open) lastFocus = document.activeElement;
    pauseInlineVideos();
    viewer.className = type;
    viewer.setAttribute('aria-label', label || t(p.name));
    detail.innerHTML = content;
    if (!viewer.open) viewer.showModal();
    viewer.focus({ preventScroll: true });
  }

  viewer.addEventListener('close', () => {
    const activeSlug = viewer.classList.contains('cinema') && cinemaList[cinemaIdx]?.slug;
    detail.replaceChildren();
    cinemaList = [];
    cinemaIdx = -1;
    syncPreviews();
    const restore = activeSlug
      ? site.querySelector(`.paper-art[data-cinema="${activeSlug}"]`)
      : lastFocus;
    if (restore?.isConnected) restore.focus({ preventScroll: true });
    lastFocus = null;
  });

  // Backdrop dismissal strictly on pointerdown+click on backdrop itself (never inner padding/drag)
  viewer.addEventListener('pointerdown', e => { backdropDown = (e.target === viewer); });
  viewer.addEventListener('click', e => {
    if (backdropDown && e.target === viewer) viewer.close();
    backdropDown = false;
  });

  function orderedPapers() {
    const vis = [...site.querySelectorAll('.paper:not([hidden])')]
      .filter(el => !el.closest('[hidden]'))
      .map(el => el.id);
    const pool = vis.length ? vis : p.papers.map(x => x.slug);
    return pool.map(slug => p.papers.find(x => x.slug === slug)).filter(Boolean);
  }

  function renderCinemaSlide(q, idx, total) {
    const phases = q.phases ? t(q.phases) : [];
    const phaseHtml = phases.length
      ? `<div class="cinema-phases" role="group" aria-label="${tr('Animation stages — click to jump', '动画阶段（点击跳转）')}">
          ${phases.map((s, i) => `<button type="button" class="step${i === 0 ? ' active' : ''}" data-seek="${i}" data-total="${phases.length}">${s}</button>`).join('<span class="sep" aria-hidden="true">→</span>')}
        </div>`
      : '';
    const extraLinks = [
      link(q.paper, icon('file') + tr('Paper', '论文'), 'chip'),
      link(q.project, icon('web') + tr('Project', '项目页'), 'chip'),
      link(q.code, icon('github') + tr('Code', '代码'), 'chip'),
      q.bib ? `<button type="button" class="chip" data-inline-cite="${q.slug}">${icon('copy')}BibTeX</button>` : ''
    ].filter(Boolean).join('');

    const stageMedia = canPlayMp4
      ? `<video id="cinema-video" src="${videoUrl(q.slug)}" poster="${stillUrl(q.slug)}" ${autoplay ? 'autoplay' : ''} loop muted playsinline></video>`
      : `<img id="cinema-img" src="${autoplay ? gifUrl(q.slug) : stillUrl(q.slug)}" data-slug="${q.slug}" data-playing="${autoplay ? '1' : '0'}" alt="${q.title}">`;

    const content = `
      <div class="cinema-stage" id="cinema-stage">
        ${stageMedia}
        <div class="cinema-bar" aria-hidden="true"><i id="cinema-progress"></i></div>
      </div>
      <div class="cinema-body">
        <div class="cinema-top">
          <div class="tags">${formatTags(q)}</div>
          <span class="cinema-counter">${idx + 1} / ${total}</span>
        </div>
        <h3 lang="en">${q.title}</h3>
        ${lang ? `<p class="translated">${q.cn}</p>` : ''}
        <p class="cinema-authors" lang="en">${formatAuthors(q.authors)}</p>
        ${phaseHtml}
        <div class="cinema-foot">
          ${extraLinks ? `<div class="links">${extraLinks}</div>` : ''}
          <div class="cinema-nav">
            <span class="cinema-hint" aria-hidden="true"><kbd>←</kbd><kbd>→</kbd> <kbd>Space</kbd></span>
            ${total > 1 ? `<button type="button" class="chip" id="cinema-prev" aria-label="${tr('Previous paper', '上一篇')}">${icon('prev')}</button>` : ''}
            <button type="button" class="chip" id="cinema-toggle">${autoplay ? icon('pause') + tr('Pause', '暂停') : icon('play') + tr('Play', '播放')}</button>
            ${total > 1 ? `<button type="button" class="chip" id="cinema-next" aria-label="${tr('Next paper', '下一篇')}">${icon('next')}</button>` : ''}
          </div>
        </div>
      </div>`;

    openDialog('cinema', content, q.title);

    const vid = detail.querySelector('#cinema-video');
    const toggleBtn = detail.querySelector('#cinema-toggle');
    const bar = detail.querySelector('#cinema-progress');
    const steps = [...detail.querySelectorAll('.cinema-phases .step')];

    if (vid) {
      const syncBtn = () => {
        if (!toggleBtn) return;
        toggleBtn.innerHTML = vid.paused
          ? icon('play') + tr('Play', '播放')
          : icon('pause') + tr('Pause', '暂停');
      };
      vid.addEventListener('play', syncBtn);
      vid.addEventListener('pause', syncBtn);
      vid.addEventListener('timeupdate', () => {
        if (!vid.duration || !isFinite(vid.duration)) return;
        const frac = Math.min(1, Math.max(0, vid.currentTime / vid.duration));
        if (bar) bar.style.width = (frac * 100).toFixed(1) + '%';
        if (steps.length) {
          const active = Math.min(steps.length - 1, Math.floor(frac * steps.length));
          steps.forEach((b, i) => b.classList.toggle('active', i === active));
        }
      });
      vid.addEventListener('error', () => {
        const img = document.createElement('img');
        img.id = 'cinema-img';
        img.src = autoplay ? gifUrl(q.slug) : stillUrl(q.slug);
        img.dataset.slug = q.slug;
        img.dataset.playing = autoplay ? '1' : '0';
        img.alt = q.title;
        img.onerror = () => { img.src = stillUrl(q.slug); img.onerror = null; };
        vid.replaceWith(img);
      });
      if (autoplay) vid.play().catch(syncBtn);
      else syncBtn();
    }
  }

  function openCinema(slug) {
    cinemaList = orderedPapers();
    cinemaIdx = Math.max(0, cinemaList.findIndex(x => x.slug === slug));
    renderCinemaSlide(cinemaList[cinemaIdx], cinemaIdx, cinemaList.length);
  }

  function stepCinema(delta) {
    if (!viewer.open || !viewer.classList.contains('cinema') || cinemaList.length < 2) return;
    cinemaIdx = (cinemaIdx + delta + cinemaList.length) % cinemaList.length;
    renderCinemaSlide(cinemaList[cinemaIdx], cinemaIdx, cinemaList.length);
  }

  function toggleCinemaPlayback() {
    const vid = detail.querySelector('#cinema-video');
    if (vid) {
      if (vid.paused) vid.play().catch(() => {});
      else vid.pause();
      return;
    }
    const img = detail.querySelector('#cinema-img');
    const btn = detail.querySelector('#cinema-toggle');
    if (!img) return;
    const playing = img.dataset.playing === '1';
    img.dataset.playing = playing ? '0' : '1';
    img.src = playing ? stillUrl(img.dataset.slug) : gifUrl(img.dataset.slug);
    if (btn) btn.innerHTML = playing ? icon('play') + tr('Play', '播放') : icon('pause') + tr('Pause', '暂停');
  }

  function menu(open) {
    document.querySelector('#toggle').setAttribute('aria-expanded', String(open));
    document.querySelector('#mobile').hidden = !open;
  }

  function citation(slug) {
    const q = p.papers.find(paper => paper.slug === slug);
    if (!q?.bib) return;
    const bib = buildBibTeX(q);
    openDialog(
      "citation",
      `<h3>BibTeX</h3><textarea aria-label="BibTeX" readonly>${bib}</textarea><button type="button" class="chip" id="copy-bib">${icon('copy')}${tr("Copy BibTeX", "复制 BibTeX")}</button>`,
      "BibTeX"
    );
  }

  async function copyText(str) {
    try { await navigator.clipboard.writeText(str); return true; }
    catch {
      const ta = document.createElement('textarea');
      ta.value = str; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      const ok = document.execCommand('copy');
      ta.remove(); return ok;
    }
  }

  // Touch swipe inside Cinema Lightbox
  viewer.addEventListener('touchstart', e => {
    if (viewer.classList.contains('cinema') && e.touches.length === 1) {
      touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  }, { passive: true });
  viewer.addEventListener('touchend', e => {
    if (!touchStart || !e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - touchStart.x;
    const dy = e.changedTouches[0].clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.5) stepCinema(dx < 0 ? 1 : -1);
  }, { passive: true });

  document.addEventListener("click", async e => {
    if (e.target.closest?.('#cinema-stage')) {
      toggleCinemaPlayback();
      return;
    }
    const el = e.target.closest('button,a');
    if (el?.id === 'toggle') { menu(document.querySelector('#mobile').hidden); return; }
    const mob = document.querySelector('#mobile');
    if (mob && !mob.hidden) menu(false);
    if (!el) return;

    if (el.classList.contains('wechat-link')) {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !viewer.showModal) return;
      e.preventDefault();
      const label = tr('WeChat QR code', '微信二维码');
      const caption = tr('Scan to connect on WeChat', `微信 · ${p.name[1]}`);
      openDialog('wechat-qr', `<img src="${p.wechat}" alt="${label}" width="820" height="1214"><p>${caption}</p>`, label);
      return;
    }
    if (el.id === 'copy-email') {
      const ok = await copyText(p.email);
      clearTimeout(copyEmailTimer);
      el.innerHTML = icon(ok ? 'check' : 'copy');
      toast(ok
        ? tr(`Copied ${p.email}`, `已复制邮箱 ${p.email}`)
        : tr(`Copy failed: ${p.email}`, `复制失败，请手动复制：${p.email}`));
      copyEmailTimer = setTimeout(() => { el.innerHTML = icon('copy'); }, 1800);
    } else if (el.id === 'show-more') {
      expanded = !expanded;
      document.querySelector('#entries').classList.toggle('expanded', expanded);
      el.setAttribute('aria-expanded', String(expanded));
      el.querySelector('span').textContent = expanded ? tr('Show less', '收起动态') : tr('Show all news', '全部动态');
    } else if (el.id === 'theme') {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next; save('bz-color', next);
      el.innerHTML = icon(next === 'dark' ? 'sun' : 'moon');
      el.title = next === 'dark'
        ? tr('Switch to light mode', '切换为浅色模式')
        : tr('Switch to dark mode', '切换为深色模式');
      el.setAttribute('aria-label', el.title);
    } else if (el.id === 'language') {
      const anchor = [...document.querySelectorAll('section,.paper')].reverse().find(n => n.offsetHeight && n.getBoundingClientRect().top <= 100);
      const dy = anchor?.getBoundingClientRect().top;
      lang = 1 - lang; save('bz-lang', tr('en', 'zh')); render();
      if (anchor) {
        const target = document.getElementById(anchor.id);
        if (target) window.scrollBy({ top: target.getBoundingClientRect().top - dy, behavior: 'instant' });
      }
      document.querySelector('#language').focus({ preventScroll: true });
    } else if (el.id === 'portrait') {
      openDialog('full', `<img src="${p.photo}" alt="${t(p.avatarAlt)}">`);
    } else if (el.dataset.cinema) {
      openCinema(el.dataset.cinema);
    } else if (el.id === 'cinema-prev') {
      stepCinema(-1);
    } else if (el.id === 'cinema-next') {
      stepCinema(1);
    } else if (el.id === 'cinema-toggle') {
      toggleCinemaPlayback();
    } else if (el.dataset.seek !== undefined) {
      const vid = detail.querySelector('#cinema-video');
      const idx = Number(el.dataset.seek), total = Number(el.dataset.total);
      if (vid && vid.duration && isFinite(vid.duration)) {
        vid.currentTime = (idx / total) * vid.duration + 0.05;
        if (vid.paused) vid.play().catch(() => {});
      }
    } else if (el.dataset.inlineCite) {
      const q = p.papers.find(x => x.slug === el.dataset.inlineCite);
      if (q?.bib) {
        const ok = await copyText(buildBibTeX(q));
        toast(ok ? tr('BibTeX copied to clipboard', '已复制 BibTeX 引用') : tr('Copy failed', '复制失败'));
        el.innerHTML = icon(ok ? 'check' : 'copy') + (ok ? tr('Copied', '已复制') : 'BibTeX');
        setTimeout(() => { if (el.isConnected) el.innerHTML = icon('copy') + 'BibTeX'; }, 1800);
      }
    } else if (el.id === 'playback') {
      setAutoplay(!autoplay);
    } else if (el.dataset.topic !== undefined) {
      selected = Number(el.dataset.topic);
      applyFilters(true);
    } else if (el.id === 'lead-only') {
      leadOnly = !leadOnly;
      applyFilters(true);
    } else if (el.dataset.cite) {
      citation(el.dataset.cite);
    } else if (el.id === 'copy-bib') {
      const box = detail.querySelector('textarea');
      const ok = await copyText(box.value);
      if (!ok) box.select();
      toast(ok
        ? tr('BibTeX copied to clipboard', '已复制 BibTeX 引用')
        : tr('Press Ctrl/Cmd+C to copy', '请按 Ctrl/Cmd+C 复制'));
      el.innerHTML = icon(ok ? 'check' : 'copy') + (ok ? tr("Copied", "已复制") : tr("Copy BibTeX", "复制 BibTeX"));
    }
  });

  document.addEventListener("keydown", e => {
    if (viewer.open && viewer.classList.contains('cinema')) {
      if (e.key === 'ArrowRight') { e.preventDefault(); stepCinema(1); return; }
      if (e.key === 'ArrowLeft') { e.preventDefault(); stepCinema(-1); return; }
      if (e.key === 'k' || (e.key === ' ' && !e.target.closest('button,a,input,textarea'))) {
        e.preventDefault(); toggleCinemaPlayback(); return;
      }
    }
    if (e.key === "Escape") {
      const mob = document.querySelector('#mobile');
      if (mob && !mob.hidden) { menu(false); document.querySelector('#toggle').focus(); }
    }
  });

  function revealHashTarget() {
    const id = location.hash.slice(1);
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;
    if (target.classList.contains('paper') && (target.hidden || target.closest('[hidden]'))) {
      selected = -1;
      leadOnly = false;
      applyFilters(false);
    }
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  addEventListener('hashchange', revealHashTarget);

  render();
  requestAnimationFrame(() => document.documentElement.classList.add('hydrated'));
  if (location.hash) {
    const target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView({ behavior: 'instant' });
  }
})();
