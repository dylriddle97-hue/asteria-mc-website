(() => {
  const config = window.ASTERIA_CONFIG || {};
  const skills = window.ASTERIA_SKILLS || [];
  const runeRecipes = window.ASTERIA_RUNE_RECIPES || [];
  const overallRanks = window.ASTERIA_OVERALL_RANKS || [];
  const furnitureCollections = window.ASTERIA_FURNITURE || [];
  const serverAddress = config.serverAddress || 'play.asteriamc.com';
  const serverAddressFallback = config.serverAddressFallback || '194.153.216.153:25750';
  const api = (path) => `${config.apiBaseUrl || ''}${path}`;
  const $ = (selector) => document.querySelector(selector);
  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  let toastTimer;
  let activeSkillCategory = 'all';
  const skillIconIndex = {Mining:0,Excavation:1,Woodcutting:2,Farming:3,Fishing:4,Combat:5,Archery:6,Defense:7,Agility:8,Magika:9,Smithing:10,Enchanting:11,Alchemy:12,Construction:13,Exploration:14,Commerce:16,Prayer:15,Runecrafting:17,Dungeoneering:18};

  function toast(message) {
    const node = $('#toast');
    if (!node) return;
    node.textContent = message;
    node.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => node.classList.remove('show'), 2300);
  }

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(serverAddress);
      toast('Server address copied: ' + serverAddress);
    } catch {
      toast('Server address: ' + serverAddress);
    }
  }

  document.querySelectorAll('[data-copy-server]').forEach(button => {
    button.addEventListener('click', () => { copyAddress(); setMenuOpen(false); });
  });
  document.querySelectorAll('#copy-ip-fallback,#copy-ip-play-fallback').forEach(button => {
    button.textContent = serverAddressFallback + ' ⧉';
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(serverAddressFallback);
        toast('Direct IP fallback copied: ' + serverAddressFallback);
      } catch {
        toast('Direct IP fallback: ' + serverAddressFallback);
      }
    });
  });
  $('#year').textContent = new Date().getFullYear();

  const guiLightbox = $('#gui-lightbox');
  const guiLightboxImage = $('#gui-lightbox-image');
  const guiLightboxCaption = $('#gui-lightbox-caption');
  let lastFocusedImage = null;
  function openGuiLightbox(image) {
    if (!guiLightbox || !guiLightboxImage || !image) return;
    lastFocusedImage = image;
    guiLightboxImage.src = image.currentSrc || image.src;
    guiLightboxImage.alt = image.alt || 'Asteria interface preview';
    guiLightboxCaption.textContent = image.closest('.gui-card')?.querySelector('figcaption strong')?.textContent || image.alt || 'Asteria interface preview';
    if (!guiLightbox.open) guiLightbox.showModal();
  }
  document.querySelectorAll('.gui-card img').forEach(image => {
    image.tabIndex = 0;
    image.setAttribute('role', 'button');
    image.setAttribute('aria-label', 'Open full-size preview: ' + (image.alt || 'Asteria interface'));
  });
  document.addEventListener('click', event => {
    const image = event.target.closest?.('.gui-card img');
    if (image) openGuiLightbox(image);
  });
  document.addEventListener('keydown', event => {
    const image = event.target.closest?.('.gui-card img');
    if (image && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      openGuiLightbox(image);
    }
  });
  $('#gui-lightbox-close')?.addEventListener('click', () => guiLightbox?.close());
  guiLightbox?.addEventListener('close', () => { lastFocusedImage?.focus(); lastFocusedImage = null; });
  guiLightbox?.addEventListener('click', event => {
    if (event.target === guiLightbox) guiLightbox.close();
  });

  const menuButton = $('#mobile-menu');
  const nav = $('#main-nav');
  function setMenuOpen(open) {
    nav?.classList.toggle('open', open);
    if (!open) document.querySelectorAll('.nav-more[open]').forEach(item => { item.open = false; });
    menuButton?.setAttribute('aria-expanded', String(open));
    menuButton?.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  }
  menuButton?.addEventListener('click', () => setMenuOpen(!nav?.classList.contains('open')));
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenuOpen(false)));

  $('.skip-link')?.addEventListener('click', event => {
    event.preventDefault();
    $('#main-content')?.focus();
    $('#main-content')?.scrollIntoView({block:'start'});
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav?.classList.contains('open')) {
      setMenuOpen(false);
      menuButton?.focus();
    }
  });
  const routeTitles = {
    home:'Minecraft Java Server', play:'How to join', world:'The Realm', codex:'The Codex',
    rankings:'Rankings', systems:'Craft, Magic & Ritual', armory:'Armory', interfaces:'Interface Atlas',
    updates:'Development news', treasury:'Store', account:'Account', rules:'Guides & Conduct', privacy:'Privacy'
  };
  let activePage;
  function route() {
    const requested = (location.hash || '#home').replace('#', '').split('?')[0];
    const page = ['home','play','world','codex','rankings','armory','interfaces','systems','updates','treasury','account','rules','privacy'].includes(requested) ? requested : 'home';
    const moved = activePage && activePage !== page;
    activePage = page;
    document.title = page === 'home' ? 'Asteria MC | Minecraft Java Server' : routeTitles[page] + ' | Asteria MC';
    document.querySelectorAll('.page-view').forEach(view => {
      const active = view.dataset.page === page;
      view.hidden = !active;
      view.classList.toggle('active', active);
    });
    document.querySelectorAll('[data-route]').forEach(link => {
      const active = link.dataset.route === page;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    setMenuOpen(false);
    if (page === 'rankings') loadLeaderboard();
    if (page === 'treasury') loadStore();
    if (page === 'account') { showAccountNotice(); loadAccount(); }
    if (moved) {
      const heading = document.querySelector('[data-page="' + page + '"] h1');
      if (heading) { heading.tabIndex = -1; heading.focus({preventScroll:true}); }
    }
    window.scrollTo({top:0,behavior:'instant'});
  }
  window.addEventListener('hashchange', route);

  function renderHomeSkillPreview() {
    const host = $('#home-skill-preview');
    if (!host) return;
    host.innerHTML = skills.slice(0, 17).map((skill, i) => `<div class="mini-seal"><span>${escapeHtml(skill.glyph || String(i+1).padStart(2,'0'))}</span><small>${escapeHtml(skill.name)}</small></div>`).join('');
  }

  function renderSkills(filter = '') {
    const host = $('#skill-grid');
    if (!host) return;
    const q = filter.trim().toLowerCase();
    const isSystem = skill => skill.name === 'Magika' || skill.name === 'Prayer';
    const matches = skills.filter(skill => {
      const text = `${skill.name} ${skill.description} ${skill.experience} ${skill.xpStatus || ''}`.toLowerCase();
      const categoryMatch = activeSkillCategory === 'all' || (activeSkillCategory === 'core' ? !isSystem(skill) : isSystem(skill));
      return categoryMatch && text.includes(q);
    });
    const count = $('#skill-count');
    if (count) count.textContent = `${matches.length} / ${skills.length} INDEXED PATHS`;
    host.innerHTML = matches.map(skill => {
      const icon = skillIconIndex[skill.name] ?? 0;
      const milestoneCount = skill.milestoneCount ?? (skill.rewards || []).length;
      const label = skill.name === 'Magika'
        ? `${milestoneCount} Wandcasting records`
        : skill.name === 'Prayer'
          ? `${milestoneCount} registered blessings`
          : `${milestoneCount} legacy milestones`;
      const state = skill.name === 'Prayer'
        ? 'PRAYER SERVICE · STAGING-TESTED'
        : skill.name === 'Magika'
          ? 'SEE IN-GAME SPELLBOOK'
          : 'LEGACY STATUS MAPPING PENDING';
      const stateClass = skill.name === 'Prayer' ? 'is-prayer' : skill.name === 'Magika' ? 'is-system' : 'is-legacy';
      return `
        <button class="skill-card codex-discipline-card" type="button" data-skill="${escapeHtml(skill.name)}" aria-label="Open ${escapeHtml(skill.name)} discipline record">
          <div class="codex-discipline-card-top"><span class="discipline-icon-sprite" data-icon-index="${icon}" aria-hidden="true"></span><span class="codex-card-state ${stateClass}">${state}</span></div>
          <h3>${escapeHtml(skill.name)}</h3><p>${escapeHtml(skill.description)}</p>
          <div class="codex-discipline-card-meta"><span>${escapeHtml(label)}</span><strong>Open record <span aria-hidden="true">↗</span></strong></div>
        </button>`;
    }).join('') || '<p class="data-note">No disciplines match this search or filter.</p>';
    host.querySelectorAll('[data-skill]').forEach(button => button.addEventListener('click', () => openSkill(button.dataset.skill)));
  }

  function openSkill(name) {
    const skill = skills.find(item => item.name === name);
    if (!skill) return;
    const dialog = $('#skill-dialog');
    const rewardMarkup = (skill.rewards || []).map((reward, index) => {
      const status = reward.implementationStatus || 'status_unmapped';
      const labels = {
        implemented: 'AVAILABLE · VERIFIED RUNTIME',
        partial: 'PARTIAL · LIMITATIONS APPLY',
        staging_verified: 'TESTED PRIVATELY · CLIENT QA OPEN',
        status_unmapped: 'LEGACY · STATUS MAPPING PENDING',
        design_preview: 'PLANNED · NOT LIVE'
      };
      return `
        <article class="mastery-item codex-mastery-item">
          <div class="mastery-top"><span>${escapeHtml(reward.tier)}</span><span>LEVEL ${escapeHtml(reward.level)}</span></div>
          <div class="codex-mastery-item-heading"><span class="mastery-seal" data-tier-index="${index}" aria-hidden="true"></span><div><h4>${escapeHtml(reward.name)}</h4><div class="mastery-type">${escapeHtml(reward.type)}</div></div></div>
          <p>${escapeHtml(reward.description)}</p><span class="preview-state status-${escapeHtml(status)}">${escapeHtml(labels[status] || 'STATUS NOT CONFIRMED')}</span>
        </article>`;
    }).join('');
    let detail = rewardMarkup;
    if (skill.name === 'Magika') {
      detail = `
        <div class="codex-magika-detail">
          <div class="codex-school-grid"><span><i class="school-aether"></i>Aether</span><span><i class="school-ember"></i>Ember</span><span><i class="school-frost"></i>Frost</span><span><i class="school-tempest"></i>Tempest</span></div>
          <h3>Wandcasting progression</h3><p>${escapeHtml(skill.detailNote)}</p>
          <p>This index counts ten Wandcasting milestones. Check the spellbook in game for their names and requirements.</p>
          <a class="button button-outline" href="#systems" data-route="systems">Open Magika systems ↗</a>
        </div>`;
    } else if (skill.name === 'Prayer') {
      const blessings = (skill.rewards || []).map(reward => `
        <article>
          <span class="codex-blessing-icon" aria-hidden="true">${escapeHtml(reward.icon || '✦')}</span>
          <div class="codex-overline">LEVEL ${escapeHtml(reward.level)}</div>
          <h3>${escapeHtml(reward.name)}</h3>
          <p>${escapeHtml(reward.description)}</p>
          <span class="codex-record-tag">STAGING-TESTED · CLIENT QA OPEN</span>
        </article>`).join('');
      detail = `
        <div class="codex-prayer-detail">
          <div class="codex-prayer-rule"><strong>One active blessing</strong><p>Prayer point costs, drain, cap and termination remain governed by the existing Prayer service. This reference does not change those rules.</p></div>
          <div class="codex-blessing-grid">${blessings}</div>
        </div>`;
    } else if (!rewardMarkup) {
      detail = `<p class="data-note">${escapeHtml(skill.detailNote || 'No individual progression entries are published for this record yet.')}</p>`;
    }
    const milestoneCount = skill.milestoneCount ?? (skill.rewards || []).length;
    const introState = skill.name === 'Magika'
      ? 'The existing spellbook and Core registry remain authoritative for exact spell rules.'
      : skill.name === 'Prayer'
        ? 'Five existing blessings are documented here. Their server-side point and activation rules remain authoritative.'
        : 'The legacy mastery rewards are preserved. Individual reward-to-runtime status mappings are still being reconciled.';
    $('#skill-dialog-content').innerHTML = `
      <div class="dialog-inner codex-dialog-inner">
        <div class="eyebrow"><span class="eyebrow-line"></span> DISCIPLINE RECORD · ${escapeHtml(skill.name.toUpperCase())}</div>
        <h2 id="skill-dialog-title" tabindex="-1">${escapeHtml(skill.name)}</h2>
        <p id="skill-dialog-description" class="dialog-description">${escapeHtml(skill.description)}</p>
        <div class="experience-box"><strong>How experience is earned</strong><p>${escapeHtml(skill.experience)}</p><small>${escapeHtml(skill.xpStatus || 'XP source status not specified')}</small></div>
        <div class="codex-dialog-audit"><strong>${escapeHtml(introState)}</strong><span>${escapeHtml(milestoneCount)} progression records in this discipline.</span></div>
        <div class="eyebrow"><span class="eyebrow-line"></span> ${escapeHtml(skill.progressionHeading || `${milestoneCount} PROGRESSION RECORDS`)}</div>
        <div class="mastery-list">${detail}</div>
      </div>`;
    if (!dialog.open) dialog.showModal();
    $('#skill-dialog-title')?.focus({preventScroll:true});
  }
  $('#dialog-close')?.addEventListener('click', () => $('#skill-dialog').close());
  $('#skill-dialog')?.addEventListener('click', event => { if (event.target === $('#skill-dialog')) $('#skill-dialog').close(); });
  $('#skill-search')?.addEventListener('input', event => renderSkills(event.target.value));
  document.querySelectorAll('[data-codex-filter]').forEach(button => button.addEventListener('click', () => {
    activeSkillCategory = button.dataset.codexFilter || 'all';
    document.querySelectorAll('[data-codex-filter]').forEach(item => {
      const active = item === button;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    renderSkills($('#skill-search')?.value || '');
  }));
  function setCodexNavActive(sectionId) {
    const key = String(sectionId || '').replace(/^codex-/, '');
    document.querySelectorAll('.codex-local-nav [data-codex-jump]').forEach(button => {
      if (button.dataset.codexJump === key) button.setAttribute('aria-current', 'location');
      else button.removeAttribute('aria-current');
    });
  }
  document.querySelectorAll('[data-codex-jump]').forEach(button => button.addEventListener('click', () => {
    const target = document.getElementById('codex-' + button.dataset.codexJump);
    if (!target) return;
    setCodexNavActive(target.id);
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({behavior: reducedMotion ? 'auto' : 'smooth', block: 'start'});
    target.focus({preventScroll: true});
  }));
  if ('IntersectionObserver' in window) {
    const codexObserver = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a,b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (visible) setCodexNavActive(visible.target.id);
    }, {rootMargin:'-18% 0px -68% 0px', threshold:0});
    document.querySelectorAll('.codex-section[id]').forEach(section => codexObserver.observe(section));
  }

  function renderCodexPrayerBlessings() {
    const host = $('#codex-prayer-blessings');
    const prayer = skills.find(skill => skill.name === 'Prayer');
    if (!host || !prayer) return;
    host.innerHTML = (prayer.rewards || []).map(reward => `
      <article>
        <span class="codex-blessing-icon" aria-hidden="true">${escapeHtml(reward.icon || '✦')}</span>
        <div class="codex-overline">LEVEL ${escapeHtml(reward.level)}</div>
        <h3>${escapeHtml(reward.name)}</h3>
        <p>${escapeHtml(reward.description)}</p>
        <span class="codex-record-tag">STAGING-TESTED · CLIENT QA OPEN</span>
      </article>`).join('');
  }

  function renderCodexRuneRecipes() {
    const host = $('#codex-rune-recipes');
    if (!host) return;
    host.innerHTML = runeRecipes.map(reward => `
      <article><div><strong>${escapeHtml(reward.name.replace(' Recipe', ''))}</strong><span>LEVEL ${escapeHtml(reward.level)}</span></div>
        <p>${escapeHtml(reward.description)}</p><small>TESTED PRIVATELY · CLIENT QA OPEN</small></article>`).join('');
  }

  function renderOverallRanks() {
    const markup = overallRanks.map((rank, index) => `
      <article class="overall-rank-card ${index === overallRanks.length - 1 ? 'rank-apex' : ''}">
        <span class="rank-step">${String(index + 1).padStart(2, '0')}</span>
        <div><strong>${escapeHtml(rank.name)}</strong><small>LEVEL ${escapeHtml(rank.level)}</small></div>
      </article>`).join('');
    ['#overall-rank-grid', '#codex-rank-grid'].forEach(selector => {
      const host = $(selector);
      if (host) host.innerHTML = markup;
    });
  }

  function renderFurnitureCollections() {
    const host = $('#furniture-collections');
    if (!host) return;
    host.innerHTML = furnitureCollections.map(collection => `
      <article class="furniture-card">
        <img src="${escapeHtml(collection.image)}" alt="${escapeHtml(collection.name)} model collection preview" loading="lazy">
        <div class="furniture-card-body">
          <div class="furniture-card-top"><span>${escapeHtml(collection.name)}</span><strong>${escapeHtml(collection.count)} MODELS</strong></div>
          <p>${escapeHtml(collection.status)}</p>
          <details><summary>View all ${escapeHtml(collection.count)} designs</summary><ul>${collection.items.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul></details>
        </div>
      </article>`).join('');
  }

  function populateLeaderboardSelect() {
    const select = $('#leaderboard-skill');
    if (!select) return;
    const current = select.value;
    select.innerHTML = '<option value="overall">Overall level</option>' + skills.map(skill => `<option value="${escapeHtml(skill.name)}">${escapeHtml(skill.name)}</option>`).join('');
    select.value = current || 'overall';
    select.addEventListener('change', loadLeaderboard);
  }

  async function loadHomeLeaderboard() {
    const host = $('#home-leaderboard-list');
    if (!host) return;
    host.innerHTML = '<p class="home-empty-state">Checking rankings…</p>';
    try {
      const response = await fetch(api('/api/leaderboards?skill=overall'), {headers:{'Accept':'application/json'}});
      if (!response.ok) throw new Error('Leaderboard service unavailable');
      const data = await response.json();
      if (!data.ready || !data.rows?.length) {
        host.innerHTML = '<div class="home-empty-state"><strong>No public rankings yet</strong><span>Players appear here after they choose to share their profile.</span></div>';
        return;
      }
      host.innerHTML = data.rows.slice(0,5).map((row,index) => `<a class="home-leaderboard-row" href="#rankings" data-route="rankings"><span class="home-leaderboard-rank">${String(index+1).padStart(2,'0')}</span><strong>${escapeHtml(row.username)}</strong><span>${escapeHtml(row.rank_name || 'Unranked')} · Lv ${escapeHtml(row.level)}</span></a>`).join('');
    } catch {
      host.innerHTML = '<div class="home-empty-state"><strong>Rankings are not available yet.</strong><span>You can still browse the rank ladder.</span></div>';
    }
  }

  async function loadLeaderboard() {
    const body = $('#leaderboard-body');
    if (!body) return;
    body.innerHTML = '<tr><td colspan="5" class="empty-table"><span class="empty-seal">✧</span><strong>Checking rankings…</strong><span>Loading public profiles.</span></td></tr>';
    try {
      const response = await fetch(api(`/api/leaderboards?skill=${encodeURIComponent($('#leaderboard-skill')?.value || 'overall')}`), {headers:{'Accept':'application/json'}});
      if (!response.ok) throw new Error('Leaderboard service unavailable');
      const data = await response.json();
      if (!data.ready || !data.rows?.length) {
        body.innerHTML = `<tr><td colspan="5" class="empty-table"><span class="empty-seal">✧</span><strong>No public rankings yet</strong><span>${escapeHtml(data.message || 'Players appear here after they choose to share their profile.')}</span></td></tr>`;
        return;
      }
      body.innerHTML = data.rows.map((row, index) => `<tr><td class="rank-number">${String(index+1).padStart(2,'0')}</td><td>${escapeHtml(row.username)}</td><td>${escapeHtml(row.rank_name || 'Unranked')}</td><td>${escapeHtml(row.level)}</td><td>${Number(row.xp || 0).toLocaleString()}</td></tr>`).join('');
    } catch {
      body.innerHTML = '<tr><td colspan="5" class="empty-table"><span class="empty-seal">✧</span><strong>Rankings are not available yet.</strong><span>You can browse the full rank ladder above.</span></td></tr>';
    }
  }

  function approvedStoreUrl(value) {
    if (typeof value !== 'string' || !value.trim()) return null;
    try {
      const url = new URL(value);
      if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;
      // Keep account URLs and checkout URLs off the public site.
      // An approved custom store domain requires an explicit code/config review.
      if (!/^[a-z0-9-]+\.tebex\.io$/i.test(url.hostname) ||
          url.pathname !== '/' || url.search || url.hash) return null;
      return url.href;
    } catch { return null; }
  }

  async function loadStore() {
    const link = $('#tebex-link');
    const closed = $('#store-closed');
    const open = $('#store-open');
    if (!link || !closed || !open) return;
    // This empty-by-default local config supports the current static Cloudflare deployment.
    let url = approvedStoreUrl(config.tebexStoreUrl);
    try {
      const response = await fetch(api('/api/store'), {headers:{'Accept':'application/json'}});
      if (response.ok && response.headers.get('content-type')?.includes('application/json')) {
        const data = await response.json();
        if (data.ready) url = approvedStoreUrl(data.url) || url;
      }
    } catch { /* keep the reviewed local fallback */ }
    if (url) link.href = url;
    else link.removeAttribute('href');
    open.hidden = !url;
    closed.hidden = !!url;
  }

  function showAccountNotice() {
    const params = new URLSearchParams((location.hash.split('?')[1] || '').replace(/^\?/,''));
    const message = $('#link-message');
    if (!message) return;
    const code = params.get('error');
    if (params.get('linked') === '1') message.textContent = 'Your Minecraft and Discord identities are linked. Your player record will appear as soon as the server bridge syncs your progression.';
    else if (code === 'invalid-code') message.textContent = 'That link code does not look valid. Request a new code in-game.';
    else if (code === 'expired-code' || code === 'expired-state') message.textContent = 'That link code has expired or has already been used. Request a fresh code in-game.';
    else if (code === 'discord-already-linked') message.textContent = 'That Discord account is already linked to another Minecraft profile.';
    else if (code) message.textContent = 'Discord verification could not be completed. Please try again with a new in-game code.';
  }

  async function loadAccount() {
    const panel = $('#account-panel');
    if (!panel) return;
    try {
      const response = await fetch(api('/api/auth/me'), {credentials:'same-origin', headers:{'Accept':'application/json'}});
      if (!response.ok) throw new Error('not ready');
      const data = await response.json();
      if (data.authenticated && data.player) {
        const p = data.player;
        const masteries = p.masteries || [];
        const achievements = p.achievements || [];
        const equipment = p.equipment || [];
        const accessories = p.accessories || [];
        const prayer = p.prayer;
        const loadout = items => items.length ? items.map(item => `<div class="profile-loadout-item"><strong>${escapeHtml(item.display_name)}</strong><span>${escapeHtml(item.slot_key)}${item.rarity ? ` · ${escapeHtml(item.rarity)}` : ''}</span></div>`).join('') : '<p class="data-note">No records synced yet.</p>';
        panel.innerHTML = `<div class="account-emblem">✧</div><div class="eyebrow">ADVENTURER RECORD</div><h2>${escapeHtml(p.username)}</h2><div class="profile-rank-banner"><span>OVERALL STANDING</span><strong>${escapeHtml(p.overallRankName || 'Awaiting rank sync')}</strong></div><div class="profile-stats"><div class="profile-stat"><strong>${escapeHtml(p.overallLevel ?? 'Not available')}</strong><span>Character level</span></div><div class="profile-stat"><strong>${Number(p.overallXp || 0).toLocaleString()}</strong><span>Total experience</span></div><div class="profile-stat"><strong>${masteries.length}</strong><span>Masteries recorded</span></div></div>${prayer ? `<div class="profile-rank-banner"><span>PRAYER</span><strong>Level ${escapeHtml(prayer.level)} · ${Number(prayer.points || 0).toLocaleString()} points</strong></div>` : ''}<label class="privacy-toggle"><input type="checkbox" id="public-profile-toggle" ${p.isPublic ? 'checked' : ''}><span><strong>Show my profile publicly</strong><small>When enabled, your username, standing, level, XP, skills, mastery unlocks, Prayer, equipment, accessories, and achievements can appear in public search and rankings. UUID and Discord ID remain private.</small></span></label><div class="profile-section-title">Discipline records</div><div class="profile-skill-grid">${(p.skills || []).map(s => `<div class="profile-skill"><strong>${escapeHtml(s.skill_key)}${s.rank_name ? ` · ${escapeHtml(s.rank_name)}` : ''}</strong><span>Level ${escapeHtml(s.level)} · ${Number(s.xp || 0).toLocaleString()} XP</span></div>`).join('') || '<p class="data-note">No skill data has synced yet.</p>'}</div><div class="profile-section-title">Equipment</div><div class="profile-loadout-grid">${loadout(equipment)}</div><div class="profile-section-title">Accessories</div><div class="profile-loadout-grid">${loadout(accessories)}</div><div class="profile-section-title">Mastery unlocks</div><div class="profile-unlocks">${masteries.slice(0,8).map(m => `<div class="profile-unlock"><strong>${escapeHtml(m.skill_key)} · ${escapeHtml(m.mastery_key)}</strong><small>${m.reward_status === 'implemented' ? 'Server-confirmed implementation' : 'Design preview · not confirmed active'}</small></div>`).join('') || '<p class="data-note">No mastery unlocks have synced yet.</p>'}</div><div class="profile-section-title">Achievements · ${achievements.length}</div><div class="profile-unlocks">${achievements.slice(0,8).map(a => `<div class="profile-unlock"><strong>${escapeHtml(a.achievement_key)}</strong><small>Unlocked ${a.unlocked_at ? new Date(a.unlocked_at).toLocaleDateString() : 'Not available'}</small></div>`).join('') || '<p class="data-note">No achievements have synced yet.</p>'}</div><button class="button button-outline" id="logout-button" type="button">Sign out</button>`;
        $('#logout-button')?.addEventListener('click', async () => { await fetch(api('/api/auth/logout'), {method:'POST', credentials:'same-origin'}); loadAccount(); });
        $('#public-profile-toggle')?.addEventListener('change', async event => {
          const control = event.target; control.disabled = true;
          try {
            const response = await fetch(api('/api/account/privacy'), {method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({isPublic:control.checked})});
            if (!response.ok) throw new Error('Could not update profile visibility');
            toast(control.checked ? 'Public profile enabled' : 'Profile set to private');
          } catch { control.checked = !control.checked; toast('Could not update profile visibility'); }
          control.disabled = false;
        });
      } else {
        const input = $('#link-code');
        const submit = $('#link-submit');
        let ready = false;
        try {
          const healthResponse = await fetch(api('/api/health'));
          const health = await healthResponse.json();
          ready = !!(health.databaseConnected && health.schemaReady && health.authConfigured && health.bridgeConfigured);
        } catch { ready = false; }
        if ($('#link-form')) $('#link-form').hidden = !ready;
        if ($('#account-steps')) $('#account-steps').hidden = !ready;
        if (input) input.disabled = !ready;
        if (submit) submit.disabled = !ready;
        const params = new URLSearchParams((location.hash.split('?')[1] || '').replace(/^\?/,''));
        if (!params.get('error') && !params.get('linked')) $('#link-message').textContent = ready ? 'In Minecraft, run /website link for a one-time code.' : 'Account linking is not available yet.';
      }
    } catch {
      const input = $('#link-code'); const submit = $('#link-submit');
      if (input) input.disabled = true; if (submit) submit.disabled = true;
      if ($('#link-form')) $('#link-form').hidden = true;
      if ($('#account-steps')) $('#account-steps').hidden = true;
    }
  }

  $('#link-form')?.addEventListener('submit', event => {
    event.preventDefault();
    if ($('#link-submit')?.disabled || $('#link-form')?.hidden) return;
    const code = $('#link-code').value.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    const message = $('#link-message');
    if (code.length < 6) { message.textContent = 'Enter the one-time code shown by the in-game website command.'; return; }
    message.textContent = 'Opening Discord verification…';
    window.location.href = `/auth/discord/start?code=${encodeURIComponent(code)}`;
  });

  async function searchPublicPlayer(name, result) {
    if (!result) return;
    if (!name) { result.textContent = 'Enter a Minecraft username to search.'; return; }
    result.textContent = 'Searching public adventurer records…';
    try {
      const response = await fetch(api(`/api/player?name=${encodeURIComponent(name)}`), {headers:{'Accept':'application/json'}});
      const data = await response.json();
      if (!response.ok || !data.found) { result.textContent = data.message || 'No public record was found.'; return; }
      const p = data.player;
      const equipment = data.equipment || [];
      const accessories = data.accessories || [];
      const prayer = data.prayer;
      const rank = p.overall_rank_name || 'Unranked';
      const loadout = items => items.length ? items.map(item => `<span>${escapeHtml(item.slot_key)}: ${escapeHtml(item.display_name)}${item.rarity ? ` · ${escapeHtml(item.rarity)}` : ''}</span>`).join('') : '<span>No records synced</span>';
      result.innerHTML = `<div class="public-player-card"><h3>${escapeHtml(p.username)}</h3><div class="public-player-meta"><span>${escapeHtml(rank)}</span><span>Character level ${escapeHtml(p.overall_level ?? 'Not available')}</span><span>${Number(p.overall_xp || 0).toLocaleString()} XP</span><span>${(data.masteries || []).length} mastery unlocks</span>${prayer ? `<span>Prayer · Lv ${escapeHtml(prayer.level)}</span>` : ''}</div><div class="public-player-skills">${(data.skills || []).map(s => `<span>${escapeHtml(s.skill_key)} · Lv ${escapeHtml(s.level)}${s.rank_name ? ` · ${escapeHtml(s.rank_name)}` : ''}</span>`).join('') || '<span>No skill records yet</span>'}</div><div class="public-player-extra"><strong>Equipment</strong><div>${loadout(equipment)}</div><strong>Accessories</strong><div>${loadout(accessories)}</div></div></div>`;
    } catch { result.textContent = 'Public player profiles aren’t available yet.'; }
  }
  document.querySelectorAll('[data-player-search]').forEach(form => {
    form.addEventListener('submit', event => {
      event.preventDefault();
      const input = form.querySelector('input');
      const result = document.querySelector(form.dataset.result || '');
      searchPublicPlayer(input?.value.trim() || '', result);
    });
  });

  async function loadPublicConfig() {
    const links = [$('#community-link'), $('#community-nav-link'), $('#home-community-link')].filter(Boolean);
    let invite = config.discordInviteUrl;
    try {
      const response = await fetch(api('/api/config'));
      if (response.ok) { const data = await response.json(); invite = data.discordInviteUrl || invite; }
    } catch { /* keep the local public config */ }
    links.forEach(link => {
      if (invite && /^https:\/\//i.test(invite)) {
        link.href = invite;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.hidden = false;
      } else {
        link.hidden = true;
      }
    });
  }

  async function loadStatus() {
    const dots = [...document.querySelectorAll('[data-status-role="dot"]')];
    const labels = [...document.querySelectorAll('[data-status-role="text"]')];
    const counts = [...document.querySelectorAll('[data-status-role="players"]')];
    const versions = [...document.querySelectorAll('[data-status-role="version"]')];
    const apply = (online, players, serverVersion) => {
      const stateClass = 'status-dot ' + (online === true ? 'online' : online === false ? 'offline' : 'unknown');
      dots.forEach(dot => { dot.className = stateClass; });
      labels.forEach(label => { label.textContent = online === true ? 'Online' : online === false ? 'Offline' : 'Status unavailable'; });
      counts.forEach(count => { count.textContent = players?.online != null ? `${players.online} / ${players.max ?? 'Not available'}` : 'Not available'; });
      versions.forEach(version => { version.textContent = serverVersion || 'Not available'; });
    };
    try {
      let response = await fetch(api('/api/status'), {headers:{'Accept':'application/json'}});
      if (!response.ok) throw new Error('Worker status unavailable');
      let data = await response.json();
      if (data.configured === false) throw new Error('Server address not configured');
      apply(data.online, data.players, data.version);
      return;
    } catch { /* direct read-only fallback keeps the status card useful before Worker deployment */ }
    try {
      const endpoint = `https://api.mcstatus.io/v2/status/java/${encodeURIComponent(serverAddress)}`;
      const response = await fetch(endpoint, {headers:{'Accept':'application/json'}});
      if (!response.ok) throw new Error('Status endpoint unavailable');
      const data = await response.json();
      apply(data.online, data.players, data.version?.name || data.version?.name_clean || 'Not available');
    } catch { apply(null, null, null); }
  }

  showAccountNotice();
  renderHomeSkillPreview();
  renderSkills();
  renderOverallRanks();
  renderCodexPrayerBlessings();
  renderCodexRuneRecipes();
  renderFurnitureCollections();
  populateLeaderboardSelect();
  loadStatus();
  loadHomeLeaderboard();
  loadPublicConfig();
  setInterval(loadStatus, 60000);
  route();
})();
