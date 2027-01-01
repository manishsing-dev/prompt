(() => {
  'use strict';

  const BUNDLE = window.PROMPTFORGE_BUNDLE;
  const PROMPTS = window.PROMPTFORGE_PROMPTS || [];
  const CATS = window.PROMPTFORGE_CATS || {};
  const adaptPromptForModel = window.adaptPromptForModel || ((text) => ({ text, apiNotes: [] }));

  const MODELS_DATA = BUNDLE?.modelsData || { models: [], providers: [], adapterProfiles: [], snapshotDate: '2026-12-23' };
  const MODEL_DOCS = BUNDLE?.modelDocs || [];
  const GUIDES = BUNDLE?.guides || [];
  const SKILLS = BUNDLE?.skills || [];
  const TEMPLATES = BUNDLE?.templates || [];
  const GLOSSARY = BUNDLE?.glossary || { categories: [], terms: [] };

  const mainEl = document.getElementById('mainContent');
  const promptDialog = document.getElementById('promptDialog');
  const searchDialog = document.getElementById('searchDialog');
  const compareDialog = document.getElementById('compareDialog');
  const compareTray = document.getElementById('compareTray');
  const toastEl = document.getElementById('toast');

  function loadFavs() {
    try {
      const parsed = JSON.parse(localStorage.getItem('pf-favs') || '{}');
      return { prompts: Array.isArray(parsed.prompts) ? parsed.prompts : [], skills: Array.isArray(parsed.skills) ? parsed.skills : [] };
    } catch {
      return { prompts: [], skills: [] };
    }
  }

  const state = {
    favs: loadFavs(),
    compareIds: [],
    modelFilterProvider: 'all',
    modelFilterWeights: 'all',
    modelSearch: '',
    modelSort: 'aa',
    dictCategory: 'All',
    dictSearch: '',
    skillCategory: 'All',
    skillSearch: '',
    promptCategory: 'All',
    promptSearch: '',
    currentPrompt: null,
    currentAdapter: 'universal',
    rawGenerated: '',
    searchActiveIdx: -1,
    searchItems: [],
    router: {
      task: 'coding',
      privacy: 'closed',
      budget: 'balanced',
      latency: 'normal',
      inM: 10,
      outM: 2,
    },
  };

  function saveFavs() {
    localStorage.setItem('pf-favs', JSON.stringify(state.favs));
  }
  function toggleFav(kind, id) {
    const list = state.favs[kind];
    const idx = list.indexOf(id);
    if (idx === -1) list.push(id);
    else list.splice(idx, 1);
    saveFavs();
    return idx === -1;
  }
  function isFav(kind, id) {
    return state.favs[kind].includes(id);
  }

  // ═══ SAFE HTML & MARKDOWN HELPERS ═══
  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeHref(url, sourcePath) {
    const raw = String(url || '').trim();
    if (/^https?:\/\//i.test(raw) || /^mailto:/i.test(raw)) return raw;
    if (raw.startsWith('#')) return raw;
    if (/^javascript:/i.test(raw) || /^data:/i.test(raw)) return '#';

    if (sourcePath) {
      const baseDir = sourcePath.split('/').slice(0, -1).join('/');
      const resolved = resolveRelative(baseDir, raw);
      if (/^models\/([^/]+)\.md$/.test(resolved)) {
        const slug = resolved.match(/^models\/([^/]+)\.md$/)[1];
        return slug === 'README' ? '#/models' : `#/models/${slug}`;
      }
      if (/^guides\/([^/]+)\.md$/.test(resolved)) {
        const slug = resolved.match(/^guides\/([^/]+)\.md$/)[1];
        return slug === 'README' ? '#/guides' : `#/guides/${slug}`;
      }
      if (/^skills\/([^/]+)\/SKILL\.md$/.test(resolved)) {
        return `#/skills/${resolved.match(/^skills\/([^/]+)\/SKILL\.md$/)[1]}`;
      }
      if (resolved.startsWith('templates/')) return '#/skills';
      return `./${resolved}`;
    }
    return raw;
  }

  function resolveRelative(baseDir, rel) {
    const parts = (baseDir ? baseDir.split('/') : []).concat(rel.split('/'));
    const out = [];
    for (const p of parts) {
      if (!p || p === '.') continue;
      if (p === '..') out.pop();
      else out.push(p);
    }
    return out.join('/');
  }

  function inlineMd(text, sourcePath) {
    let s = esc(text);
    const codes = [];
    s = s.replace(/`([^`]+)`/g, (_, c) => {
      codes.push(`<code>${c}</code>`);
      return `\u0000C${codes.length - 1}\u0000`;
    });
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => {
      const cleanHref = safeHref(href, sourcePath);
      const isExternal = /^https?:\/\//i.test(cleanHref);
      const extra = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
      return `<a href="${esc(cleanHref)}"${extra}>${label}</a>`;
    });
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/\*([^*\n]+)\*/g, '<em>$1</em>');
    s = s.replace(/\u0000C(\d+)\u0000/g, (_, i) => codes[Number(i)]);
    return s;
  }

  function renderMarkdown(md, sourcePath = '') {
    const lines = String(md || '').replace(/\r\n/g, '\n').split('\n');
    const out = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];

      if (line.trim().startsWith('```')) {
        const lang = line.trim().slice(3).trim() || 'text';
        const codeLines = [];
        i++;
        while (i < lines.length && !lines[i].trim().startsWith('```')) {
          codeLines.push(lines[i]);
          i++;
        }
        i++;
        const rawCode = codeLines.join('\n');
        out.push(
          `<div class="code-wrap"><div class="code-bar"><span class="code-lang">${esc(lang)}</span><button type="button" class="code-copy-btn">Copy</button></div><pre><code class="lang-${esc(lang)}">${esc(rawCode)}</code></pre></div>`
        );
        continue;
      }

      if (!line.trim()) { i++; continue; }

      const h = line.match(/^(#{1,4})\s+(.+)$/);
      if (h) {
        out.push(`<h${h[1].length}>${inlineMd(h[2], sourcePath)}</h${h[1].length}>`);
        i++;
        continue;
      }

      if (/^---+$/.test(line.trim())) { out.push('<hr>'); i++; continue; }

      if (line.trim().startsWith('>')) {
        const bqLines = [];
        while (i < lines.length && lines[i].trim().startsWith('>')) {
          bqLines.push(lines[i].trim().replace(/^>\s?/, ''));
          i++;
        }
        out.push(`<blockquote>${bqLines.map((l) => inlineMd(l, sourcePath)).join('<br>')}</blockquote>`);
        continue;
      }

      if (line.includes('|') && i + 1 < lines.length && /^\|?[\s:-]+\|[\s|:-]+$/.test(lines[i + 1].trim())) {
        const parseRow = (r) => r.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
        const headers = parseRow(line);
        i += 2;
        const rows = [];
        while (i < lines.length && lines[i].includes('|') && lines[i].trim()) {
          rows.push(parseRow(lines[i]));
          i++;
        }
        out.push(
          `<table><thead><tr>${headers.map((c) => `<th>${inlineMd(c, sourcePath)}</th>`).join('')}</tr></thead><tbody>${rows
            .map((row) => `<tr>${row.map((c) => `<td>${inlineMd(c, sourcePath)}</td>`).join('')}</tr>`)
            .join('')}</tbody></table>`
        );
        continue;
      }

      if (/^\s*[-*]\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\s*[-*]\s+/, ''));
          i++;
        }
        out.push(`<ul>${items.map((it) => `<li>${inlineMd(it, sourcePath)}</li>`).join('')}</ul>`);
        continue;
      }

      if (/^\s*\d+\.\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\s*\d+\.\s+/, ''));
          i++;
        }
        out.push(`<ol>${items.map((it) => `<li>${inlineMd(it, sourcePath)}</li>`).join('')}</ol>`);
        continue;
      }

      const pLines = [];
      while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|```|>|\s*[-*]\s|\s*\d+\.\s|---+$)/.test(lines[i])) {
        pLines.push(lines[i].trim());
        i++;
      }
      out.push(`<p>${inlineMd(pLines.join(' '), sourcePath)}</p>`);
    }

    return out.join('\n');
  }

  function wireCodeCopyButtons(container) {
    container.querySelectorAll('.code-copy-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const code = btn.closest('.code-wrap')?.querySelector('code')?.textContent || '';
        copyText(code, 'Copied snippet');
        btn.textContent = 'Copied!';
        setTimeout(() => { btn.textContent = 'Copy'; }, 1600);
      });
    });
  }

  let toastTimer;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  async function copyText(text, successMsg = 'Copied to clipboard') {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast(successMsg);
    }
  }

  function downloadFile(filename, content) {
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${filename}`);
  }

  // ═══ THEME SYSTEM (Default: Signature Warm Parchment Light) ═══
  function applyTheme(theme) {
    const valid = ['light', 'dark', 'terminal', 'luxury'].includes(theme) ? theme : 'light';
    document.documentElement.setAttribute('data-theme', valid);
    localStorage.setItem('pf-theme', valid);
    document.querySelectorAll('.theme-option').forEach((btn) => {
      btn.setAttribute('aria-checked', String(btn.dataset.themeTarget === valid));
    });
    const modeBtn = document.getElementById('modeToggleBtn');
    if (modeBtn) modeBtn.textContent = valid === 'light' ? '☾' : '☀';
  }
  document.querySelectorAll('.theme-option').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyTheme(btn.dataset.themeTarget);
      document.getElementById('themePopover')?.hidePopover?.();
    });
  });
  document.getElementById('modeToggleBtn')?.addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme');
    applyTheme(cur === 'light' ? 'dark' : 'light');
  });
  applyTheme(localStorage.getItem('pf-theme') || 'light');

  // Feature-detected popover fallback for older browsers
  const mobileNavPop = document.getElementById('mobileNavPopover');
  mobileNavPop?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileNavPop.hidePopover?.();
      mobileNavPop.classList.remove(':popover-open');
    });
  });

  if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
    const pop = document.getElementById('themePopover');
    const trig = document.getElementById('themeMenuTrigger');
    const mTrig = document.getElementById('mobileMenuTrigger');
    trig?.addEventListener('click', (e) => {
      e.stopPropagation();
      mobileNavPop?.classList.remove(':popover-open');
      pop?.classList.toggle(':popover-open');
    });
    mTrig?.addEventListener('click', (e) => {
      e.stopPropagation();
      pop?.classList.remove(':popover-open');
      mobileNavPop?.classList.toggle(':popover-open');
    });
    document.addEventListener('click', () => {
      pop?.classList.remove(':popover-open');
      mobileNavPop?.classList.remove(':popover-open');
    });
  }

  // ═══ ACCESSIBLE TABS ═══
  function wireTablist(tablistEl) {
    if (!tablistEl) return;
    const tabs = Array.from(tablistEl.querySelectorAll('[role="tab"]'));
    const panels = tabs.map((t) => document.querySelector(`[role="tabpanel"][aria-labelledby="${t.id}"]`));

    function activate(tab, shouldFocus = false) {
      tabs.forEach((t, idx) => {
        const active = t === tab;
        t.setAttribute('aria-selected', String(active));
        t.toggleAttribute('focusgroupstart', active);
        if (panels[idx]) {
          if (active) { panels[idx].removeAttribute('hidden'); panels[idx].setAttribute('tabindex', '0'); }
          else { panels[idx].setAttribute('hidden', 'until-found'); panels[idx].removeAttribute('tabindex'); }
        }
      });
      if (shouldFocus) tab.focus();
      tab.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    }

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => activate(tab, false));
      tab.addEventListener('keydown', (e) => {
        let next = null;
        if (e.key === 'ArrowRight') next = tabs[(idx + 1) % tabs.length];
        if (e.key === 'ArrowLeft') next = tabs[(idx - 1 + tabs.length) % tabs.length];
        if (e.key === 'Home') next = tabs[0];
        if (e.key === 'End') next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); activate(next, true); }
      });
      panels[idx]?.addEventListener('beforematch', () => activate(tab, false));
    });
  }

  // Fallback for <dialog closedby="any">
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e, dialog); });
      dialog.addEventListener('pointerup', (e) => { if (pressedOutside && outside(e, dialog)) dialog.close(); });
    });
  }

  function formatSnapshotAge(dateStr) {
    const dt = Date.parse(`${dateStr}T00:00:00Z`);
    if (!Number.isFinite(dt)) return dateStr || 'Snapshot';
    const days = Math.max(0, Math.floor((Date.now() - dt) / 86400000));
    if (days === 0) return `${dateStr} · today`;
    if (days === 1) return `${dateStr} · 1 day ago`;
    return `${dateStr} · ${days} days ago`;
  }

  // ═══ COMPARE TRAY HELPERS ═══
  function updateCompareTray() {
    const n = state.compareIds.length;
    compareTray.hidden = n === 0;
    document.body.classList.toggle('has-compare-tray', n > 0);
    document.getElementById('compareTrayText').textContent = `${n} selected (max 3)`;
    document.getElementById('openCompareBtn').disabled = n < 2;
  }

  function openCompareDialog() {
    const selected = state.compareIds.map((id) => MODELS_DATA.models.find((m) => m.id === id)).filter(Boolean);
    if (selected.length < 2) { showToast('Select 2 or 3 models to compare'); return; }

    const rows = [
      ['Provider', (m) => m.provider],
      ['Tier', (m) => m.tier],
      ['Weights', (m) => m.weights],
      ['Released', (m) => m.released],
      ['Context Window', (m) => m.contextWindow],
      ['Max Output', (m) => m.maxOutput],
      ['API Price / 1M', (m) => m.priceDisplay],
      ['Est. 10M in + 2M out', (m) => (m.inputPrice != null && m.outputPrice != null) ? `$${(10 * m.inputPrice + 2 * m.outputPrice).toFixed(2)}` : 'Self-host / TBD'],
      ['AA Index v5.1', (m) => m.aaIndex ?? 'Not stated'],
      ['Terminal-Bench 4.1', (m) => m.terminalBench != null ? `${m.terminalBench}%` : 'Not stated'],
      ['Speed', (m) => m.speed],
      ['Modalities', (m) => (m.modalities || []).join(', ')],
      ['Best For', (m) => (m.bestFor || []).join(' · ')],
      ['Summary', (m) => m.summary],
    ];

    document.getElementById('compareDialogBody').innerHTML = `
      <div class="compare-table-wrap">
        <table class="compare-table">
          <thead>
            <tr>
              <th>Dimension</th>
              ${selected.map((m) => `<th>${esc(m.name)}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${rows.map(([label, fn]) => `<tr><th>${esc(label)}</th>${selected.map((m) => `<td>${esc(fn(m))}</td>`).join('')}</tr>`).join('')}
            <tr>
              <th>Playbook</th>
              ${selected.map((m) => {
                const slug = m.docPath.replace(/^models\/|\.md$/g, '');
                return `<td><a class="btn btn-secondary btn-sm" href="#/models/${esc(slug)}" data-close-compare>Open Guide →</a></td>`;
              }).join('')}
            </tr>
          </tbody>
        </table>
      </div>
    `;
    compareDialog.querySelectorAll('[data-close-compare]').forEach((el) => el.addEventListener('click', () => compareDialog.close()));
    compareDialog.showModal();
  }

  document.getElementById('openCompareBtn').addEventListener('click', openCompareDialog);
  document.getElementById('clearCompareBtn').addEventListener('click', () => {
    state.compareIds = [];
    updateCompareTray();
    document.querySelectorAll('.compare-check').forEach((c) => { c.checked = false; });
  });
  document.getElementById('compareDialogClose').addEventListener('click', () => compareDialog.close());

  // ═══ ROUTING (with deep-link support for #/prompts/<id>) ═══
  function parseRoute() {
    const hash = location.hash.replace(/^#\/?/, '');
    if (!hash) return { page: 'overview', slug: '' };
    const [page, slug] = hash.split('/');
    return { page: page || 'overview', slug: decodeURIComponent(slug || '') };
  }

  function updateNav(page) {
    document.querySelectorAll('.desktop-nav a, .mobile-nav-popover a[data-nav]').forEach((a) => {
      if (a.dataset.nav === page) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  let overviewObserver = null;

  function renderRoute() {
    if (overviewObserver) { overviewObserver.disconnect(); overviewObserver = null; }
    mobileNavPop?.hidePopover?.();
    mobileNavPop?.classList.remove(':popover-open');
    const { page, slug } = parseRoute();
    updateNav(page);
    if (page !== 'models') {
      compareTray.hidden = true;
      document.body.classList.remove('has-compare-tray');
    } else updateCompareTray();
    if (searchDialog.open) searchDialog.close();
    if (compareDialog.open) compareDialog.close();
    if (promptDialog.open && !(page === 'prompts' && slug)) promptDialog.close();

    switch (page) {
      case 'models':
        slug ? renderModelDocView(slug) : renderModelsView();
        break;
      case 'guides':
        renderGuidesView(slug || GUIDES[0]?.id || '');
        break;
      case 'dictionary':
        renderDictionaryView(slug);
        break;
      case 'skills':
        slug ? renderSkillDetailView(slug) : renderSkillsView();
        break;
      case 'prompts':
        renderPromptsView();
        if (slug && PROMPTS.some((p) => p.id === slug)) {
          openPromptModal(slug, false);
        }
        break;
      case 'router':
        renderRouterView();
        break;
      default:
        renderOverview();
        break;
    }
    if (!(page === 'prompts' && slug)) window.scrollTo({ top: 0, behavior: 'instant' });
  }

  window.addEventListener('hashchange', renderRoute);

  const SKILL_SECTORS = [
    { name: 'AI & Prompting', desc: 'Model routing, prompt design, context compression, evals & SKILL.md authoring.' },
    { name: 'Engineering & Security', desc: 'Reviews, specs, debugging, APIs, databases, CI/CD, QA & security audits.' },
    { name: 'Data & Research', desc: 'Schema extraction, SQL/BI diagnostics, RAG pipelines & paper synthesis.' },
    { name: 'Design & Frontend', desc: 'Modern HTML/CSS/JS architecture, design tokens & WCAG 2.2 accessibility.' },
    { name: 'Product & Business', desc: 'PRDs, acceptance criteria, startup strategy & RACI/RAID execution plans.' },
    { name: 'Finance & Legal', desc: 'Budgets, modeling, tax prep, contract redlines & privacy mapping.' },
    { name: 'Growth & Support', desc: 'SEO clusters, GTM copywriting, sales playbooks & support triage.' },
    { name: 'People, Learning & Creative', desc: 'Hiring, curricula, fitness, tech writing, media direction & leadership.' },
  ];

  // ═══ VIEW 1: COMPLETE OVERVIEW (Every PromptForge Pillar Visible & Clickable) ═══
  function renderOverview() {
    const terms = GLOSSARY.terms || [];
    const dictCats = GLOSSARY.categories || [];
    const promptCats = Object.keys(CATS).filter((c) => PROMPTS.some((p) => p.cat === c));

    const picks = [
      { job: 'Hardest Reasoning & Synthesis', model: 'Claude Opus 5.6', alt: 'Runner-up: Claude Fable 5.2 · AA Index 65 vs 62', href: '#/models/anthropic-claude' },
      { job: 'Autonomous Coding Agents', model: 'GPT-6.3 Astra', alt: 'Runner-up: Claude Opus 5.6 · TB 4.1: 71.7% vs 67.2%', href: '#/models/openai-gpt6' },
      { job: 'Best Near-Flagship Value', model: 'Claude Sonnet 5.6', alt: 'Runner-up: Gemini 4 Neon · $2/$10 vs $3/$15', href: '#/models/google-gemini' },
      { job: 'Best Open Weights (Coding)', model: 'Kimi K3.1 Pro', alt: 'Runner-up: DeepSeek-V4.1-Flash · TB 4.1: 64.1%', href: '#/models/moonshot-kimi' },
      { job: 'Lowest Cost / Subagents', model: 'Muse Ember 1.1', alt: 'Runner-up: GPT-6 Luna · $0.07/$0.35 per 1M', href: '#/models/meta-muse-llama' },
      { job: 'Fast Long-Context MoE', model: 'DeepSeek-V4.1-Flash', alt: '384K max output · $0.30/$1.20 (half off-peak)', href: '#/models/deepseek' },
    ];

    const spotlightIds = [
      'claude-opus-5-6',
      'gpt-6-3-astra',
      'claude-sonnet-5-6',
      'gemini-4-neon',
      'kimi-k3-1-pro',
      'deepseek-v4-1-flash',
      'grok-4-7',
      'muse-ember-1-1',
    ];
    const spotlightModels = spotlightIds
      .map((id) => MODELS_DATA.models.find((m) => m.id === id))
      .filter(Boolean);
    const previewModels = spotlightModels.length >= 6 ? spotlightModels : MODELS_DATA.models.slice(0, 8);

    const sectorBlocks = SKILL_SECTORS.map((sec) => ({
      ...sec,
      items: SKILLS.filter((s) => s.category === sec.name),
    })).filter((sec) => sec.items.length > 0);

    const essentialTermIds = [
      'few-shot', 'explicit-instruction', 'prompt-chaining', 'native-thinking',
      'persistent-reasoning', 'reasoning-effort', 'context-rot', 'prompt-caching',
      'mcp', 'react-loop', 'tool-use-strict', 'rag', 'citation-anchoring',
      'temperature', 'structured-outputs', 'golden-dataset', 'llm-as-judge',
      'prompt-injection', 'sycophancy',
    ];
    const essentialTerms = essentialTermIds
      .map((id) => terms.find((t) => t.id === id))
      .filter(Boolean);

    const featuredPromptIds = ['ai3', 'ai4', 'ai6', 'cod6', 'pro2', 'mkt3'];
    const featuredPrompts = featuredPromptIds
      .map((id) => PROMPTS.find((p) => p.id === id))
      .filter(Boolean);

    const routerPresets = [
      { label: 'Coding Agent', task: 'coding', privacy: 'closed', budget: 'balanced', latency: 'normal' },
      { label: 'Best Open Weights', task: 'coding', privacy: 'open', budget: 'balanced', latency: 'normal' },
      { label: 'Lowest Cost / Subagents', task: 'extraction', privacy: 'closed', budget: 'low', latency: 'fast' },
      { label: 'Long-Context Research', task: 'research', privacy: 'closed', budget: 'balanced', latency: 'normal' },
      { label: 'Multimodal (Audio/Video)', task: 'multimodal', privacy: 'closed', budget: 'balanced', latency: 'normal' },
      { label: 'EU / Sovereign', task: 'coding', privacy: 'eu', budget: 'balanced', latency: 'normal' },
    ];

    const claudeBulkCmd = 'cp -r skills/<skill-name> ~/.claude/skills/';
    const codexBulkCmd = 'cp -r skills/<skill-name> .agents/skills/';

    mainEl.innerHTML = `
      <section class="hero">
        <div>
          <p class="eyebrow">AI Model Wiki <span class="eyebrow-sep">/</span> Agent Skills <span class="eyebrow-sep">/</span> Prompt Vault</p>
          <h1>Use every modern AI model properly.</h1>
          <p class="hero-lede">One page to browse everything: ${MODELS_DATA.models.length} models, ${SKILLS.length} skills, ${terms.length} terms, ${GUIDES.length} guides &amp; ${PROMPTS.length} prompts.</p>
          <p class="hero-copy">
            Skip outdated prompt rituals. Compare frontier and open-weight models side by side, install portable <code>agentskills.io</code> <code>SKILL.md</code> workflows across Claude Code, Codex, Cursor, Gemini CLI, and Antigravity, and adapt any prompt with exact API &amp; effort tuning notes.
          </p>
          <div class="hero-cta-row">
            <a class="btn btn-primary" href="#/skills">Browse ${SKILLS.length} Skills →</a>
            <a class="btn btn-secondary" href="#/models">Compare ${MODELS_DATA.models.length} Models</a>
            <a class="btn btn-ghost" href="#/dictionary">${terms.length}-Term Dictionary</a>
          </div>
          <div class="hero-footnote">
            <span class="scroll-line" aria-hidden="true"></span>
            <span>SNAPSHOT ${esc(MODELS_DATA.snapshotDate)}</span>
            <span style="margin-left:auto">ZERO-BUILD STATIC</span>
          </div>
        </div>

        <aside class="hero-aside" aria-label="Interactive quick-reference card">
          <div class="card-stage">
            <div class="stage-ring stage-ring-one" aria-hidden="true"></div>
            <div class="stage-ring stage-ring-two" aria-hidden="true"></div>
            <div class="identity-shell" id="heroCardShell">
              <div class="identity-card" id="heroFlipCard" role="button" tabindex="0" aria-label="Flip card to view top AI model picks" aria-pressed="false">
                <div class="identity-face">
                  <div class="id-top">
                    <span class="id-chip">PF / WIKI</span>
                    <span class="id-live"><i></i> Dec 2026</span>
                  </div>
                  <div class="id-monogram">PF<span>.</span></div>
                  <div class="id-metrics">
                    <div class="id-metric"><strong>${MODELS_DATA.models.length}</strong><span>Models</span></div>
                    <div class="id-metric"><strong>${SKILLS.length}</strong><span>SKILL.md</span></div>
                    <div class="id-metric"><strong>${terms.length}</strong><span>Terms</span></div>
                    <div class="id-metric"><strong>${PROMPTS.length}</strong><span>Prompts</span></div>
                  </div>
                  <div class="id-bottom">
                    <span class="id-chip">Open Standard</span>
                    <span class="id-chip">Tap to flip ↻</span>
                  </div>
                </div>

                <div class="identity-face identity-back">
                  <div class="id-top">
                    <span class="id-chip">Quick Picks</span>
                    <span class="id-live"><i></i> Top Tier</span>
                  </div>
                  <div class="id-back-list">
                    <a href="#/models/anthropic-claude">Claude Opus 5.6 <span>#1 AA</span></a>
                    <a href="#/models/openai-gpt6">GPT-6.3 Astra <span>#1 TB 4.1</span></a>
                    <a href="#/models/google-gemini">Gemini 4 Neon <span>Balanced</span></a>
                    <a href="#/models/moonshot-kimi">Kimi K3.1 Pro <span>Open Code</span></a>
                    <a href="#/models/deepseek">DeepSeek-V4.1 <span>384K Out</span></a>
                    <a href="#/models/meta-muse-llama">Muse Ember 1.1 <span>$0.07/M</span></a>
                  </div>
                  <div class="id-bottom">
                    <span class="id-chip">${(MODELS_DATA.adapterProfiles || []).length} Model Adapters</span>
                    <span class="id-chip">Front ↻</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <button type="button" class="flip-control" id="heroFlipBtn">Flip Reference Card ↻</button>
        </aside>
      </section>

      <section class="vault-bento" aria-label="Everything inside PromptForge">
        <a class="vault-tile" href="#/skills">
          <div class="vault-tile-top"><span class="vault-num">${SKILLS.length}</span><span class="pill pill-accent">${sectorBlocks.length} sectors</span></div>
          <h2>Agent Skills (<code>SKILL.md</code>)</h2>
          <p>Copy, download, or install portable workflows for engineering, data, product, legal, finance, growth &amp; more.</p>
          <span class="vault-tile-link">Open Skills Hub →</span>
        </a>
        <a class="vault-tile" href="#/models">
          <div class="vault-tile-top"><span class="vault-num">${MODELS_DATA.models.length}</span><span class="pill pill-accent">${MODEL_DOCS.length} labs</span></div>
          <h2>AI Models &amp; Playbooks</h2>
          <p>Side-by-side matrix with context windows, API prices, AA Index, Terminal-Bench 4.1 &amp; provider guides.</p>
          <span class="vault-tile-link">Compare Models →</span>
        </a>
        <a class="vault-tile" href="#/dictionary">
          <div class="vault-tile-top"><span class="vault-num">${terms.length}</span><span class="pill pill-accent">${dictCats.length} groups</span></div>
          <h2>Prompt &amp; AI Dictionary</h2>
          <p>A–Z encyclopedia covering prompting patterns, reasoning, caching, agents, RAG, API params, evals &amp; safety.</p>
          <span class="vault-tile-link">Browse Dictionary →</span>
        </a>
        <a class="vault-tile" href="#/guides">
          <div class="vault-tile-top"><span class="vault-num">${GUIDES.length}</span><span class="pill pill-accent">Ch 01–${String(GUIDES.length).padStart(2, '0')}</span></div>
          <h2>Handbook Guides</h2>
          <p>Practical vendor-neutral chapters on prompting, routing, effort tuning, context engineering &amp; security.</p>
          <span class="vault-tile-link">Read Guides →</span>
        </a>
        <a class="vault-tile" href="#/prompts">
          <div class="vault-tile-top"><span class="vault-num">${PROMPTS.length}</span><span class="pill pill-accent">${promptCats.length} cats</span></div>
          <h2>Interactive Prompt Vault</h2>
          <p>Fill inputs, switch between ${(MODELS_DATA.adapterProfiles || []).length} model family adapters, inspect API notes &amp; copy or export Markdown.</p>
          <span class="vault-tile-link">Build Prompts →</span>
        </a>
        <a class="vault-tile" href="#/router">
          <div class="vault-tile-top"><span class="vault-num">${TEMPLATES.length}+</span><span class="pill pill-accent">Router</span></div>
          <h2>Model Router &amp; Templates</h2>
          <p>Match task, budget, latency &amp; privacy to the right primary/worker models plus <code>SKILL.md</code> / <code>AGENTS.md</code> starters.</p>
          <span class="vault-tile-link">Launch Router →</span>
        </a>
      </section>

      <nav class="jump-bar" aria-label="Jump to landing page section">
        <span class="jump-label">On this page</span>
        <button type="button" class="jump-pill is-active" data-jump="sec-skills" aria-current="location">Skills (${SKILLS.length})</button>
        <button type="button" class="jump-pill" data-jump="sec-models">Models (${MODELS_DATA.models.length})</button>
        <button type="button" class="jump-pill" data-jump="sec-dictionary">Dictionary (${terms.length})</button>
        <button type="button" class="jump-pill" data-jump="sec-guides">Guides (${GUIDES.length})</button>
        <button type="button" class="jump-pill" data-jump="sec-prompts">Prompts (${PROMPTS.length})</button>
        <button type="button" class="jump-pill" data-jump="sec-templates">Router &amp; Templates</button>
      </nav>

      <section class="section-block overview-sec" id="sec-skills" tabindex="-1">
        <div class="section-head">
          <div>
            <span class="eyebrow">agentskills.io · ${sectorBlocks.length} Sectors</span>
            <h2>All ${SKILLS.length} Agent Skills by Sector</h2>
          </div>
          <div class="skills-toolbar-actions">
            <button type="button" class="btn btn-secondary btn-sm" id="ovCopySkillsIndexBtn">Copy Index</button>
            <button type="button" class="btn btn-primary btn-sm" id="ovDlSkillsPackBtn">Download All (.md)</button>
            <a class="text-link" href="#/skills" data-goto-sector="All">Full hub →</a>
          </div>
        </div>
        <div class="sector-grid">
          ${sectorBlocks.map((sec) => `
            <article class="sector-card">
              <div class="sector-card-head">
                <h3>${esc(sec.name)}</h3>
                <span class="pill pill-accent">${sec.items.length}</span>
              </div>
              <p class="sector-card-desc">${esc(sec.desc)}</p>
              <div class="sector-slugs">
                ${sec.items.map((s) => `<a class="sector-slug-chip" href="#/skills/${esc(s.id)}">${esc(s.name)}</a>`).join('')}
              </div>
              <div class="sector-card-foot">
                <span class="pill pill-muted">SKILL.md</span>
                <a class="text-link" href="#/skills" data-goto-sector="${esc(sec.name)}">Explore sector →</a>
              </div>
            </article>`).join('')}
        </div>
      </section>

      <section class="section-block overview-sec" id="sec-models" tabindex="-1">
        <div class="section-head">
          <div>
            <span class="eyebrow">${esc(formatSnapshotAge(MODELS_DATA.snapshotDate))} · ${MODEL_DOCS.length} Provider Playbooks</span>
            <h2>Models Matrix &amp; Quick Picks</h2>
          </div>
          <a class="text-link" href="#/models">Compare all ${MODELS_DATA.models.length} models →</a>
        </div>

        <div class="pick-grid" style="margin-bottom:14px">
          ${picks.map((p) => `
            <a class="pick-card" href="${p.href}">
              <span class="pick-job">${esc(p.job)}</span>
              <span class="pick-model">${esc(p.model)}</span>
              <span class="pick-alt">${esc(p.alt)}</span>
            </a>`).join('')}
        </div>

        <details class="sec-disclosure" ${window.innerWidth > 680 ? 'open' : ''}>
          <summary><span>Spotlight Comparison Table</span><span class="sec-disclosure-summary-meta">${previewModels.length} models</span></summary>
          <div class="sec-disclosure-body">
            <div tabindex="0" role="region" aria-labelledby="ovModelsCaption" class="table-wrapper">
              <table class="data-table">
                <caption id="ovModelsCaption">Spotlight: ${previewModels.length} leading frontier, value, and open-weight models — open the full matrix to filter &amp; compare up to 3 side by side.</caption>
                <thead>
                  <tr>
                    <th>Model</th>
                    <th>Weights</th>
                    <th>Context</th>
                    <th>API In / Out (1M)</th>
                    <th>AA</th>
                    <th title="Terminal-Bench 4.1">TB 4.1</th>
                    <th>Playbook</th>
                  </tr>
                </thead>
                <tbody>
                  ${previewModels.map((m) => {
                    const docSlug = m.docPath.replace(/^models\/|\.md$/g, '');
                    return `<tr>
                      <th>
                        <a class="model-row-btn" href="#/models/${esc(docSlug)}">${esc(m.name)}</a>
                        <span class="provider-sub">${esc(m.provider)} · ${esc(m.released)}</span>
                      </th>
                      <td data-label="Weights"><span class="pill ${m.weights === 'Open' ? 'pill-accent' : m.weights === 'Pending' ? 'pill-warm' : ''}">${esc(m.weights)}</span></td>
                      <td data-label="Context" class="num">${esc(m.contextWindow)}</td>
                      <td data-label="Price / 1M" class="num">${esc(m.priceDisplay)}</td>
                      <td data-label="AA Index" class="num">${m.aaIndex ?? '—'}</td>
                      <td data-label="TB 4.1" class="num">${m.terminalBench != null ? `${m.terminalBench}%` : '—'}</td>
                      <td data-label="Playbook"><a class="text-link" href="#/models/${esc(docSlug)}">Guide →</a></td>
                    </tr>`;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </details>

        <details class="sec-disclosure" ${window.innerWidth > 680 ? 'open' : ''}>
          <summary><span>All Provider Playbooks</span><span class="sec-disclosure-summary-meta">${MODEL_DOCS.length} labs</span></summary>
          <div class="sec-disclosure-body">
            <div class="playbook-grid">
              ${MODEL_DOCS.map((d) => {
                const shortTitle = d.title.split('(')[0].trim();
                const modelCount = MODELS_DATA.models.filter((m) => m.docPath === d.path).length;
                return `<a class="playbook-card" href="#/models/${esc(d.id)}">
                  <strong>${esc(shortTitle)}</strong>
                  <span>${modelCount} model${modelCount === 1 ? '' : 's'} · ${esc(d.updated)}</span>
                </a>`;
              }).join('')}
            </div>
          </div>
        </details>
      </section>

      <section class="section-block overview-sec deferred-sec" id="sec-dictionary" tabindex="-1">
        <div class="section-head">
          <div>
            <span class="eyebrow">A–Z Encyclopedia · ${dictCats.length} Categories</span>
            <h2>Complete ${terms.length}-Term Dictionary</h2>
          </div>
          <a class="text-link" href="#/dictionary" data-goto-dict-cat="All">Browse all ${terms.length} terms →</a>
        </div>
        <div class="dict-cat-grid">
          ${dictCats.map((cat) => {
            const count = terms.filter((t) => t.category === cat).length;
            return `<a class="dict-cat-card" href="#/dictionary" data-goto-dict-cat="${esc(cat)}">
              <span>${esc(cat)}</span>
              <span class="pill pill-accent">${count}</span>
            </a>`;
          }).join('')}
        </div>
        <span class="sub-strip-label">Jump Directly To Core Terms</span>
        <div class="term-cloud">
          ${essentialTerms.map((t) => `<a class="term-chip" href="#/dictionary/${esc(t.id)}">${esc(t.term)} <em>→</em></a>`).join('')}
        </div>
      </section>

      <section class="section-block overview-sec deferred-sec" id="sec-guides" tabindex="-1">
        <div class="section-head">
          <div>
            <span class="eyebrow">Handbook · Chapters 01–${String(GUIDES.length).padStart(2, '0')}</span>
            <h2>All ${GUIDES.length} Usage Guides</h2>
          </div>
          <a class="text-link" href="#/guides">Open reader view →</a>
        </div>
        <details class="sec-disclosure" ${window.innerWidth > 680 ? 'open' : ''}>
          <summary><span>Browse Chapters 01–${String(GUIDES.length).padStart(2, '0')}</span><span class="sec-disclosure-summary-meta">${GUIDES.length} guides</span></summary>
          <div class="sec-disclosure-body">
            <div class="guide-index-grid">
              ${GUIDES.map((g) => `
                <a class="guide-index-card" href="#/guides/${esc(g.id)}">
                  <div class="card-top">
                    <span class="pill pill-accent">Ch ${String(g.order).padStart(2, '0')} · ${esc(g.category)}</span>
                    <span class="pill pill-muted">${esc(g.readTime)}</span>
                  </div>
                  <h3>${esc(g.title)}</h3>
                  <p>${esc(g.summary)}</p>
                </a>`).join('')}
            </div>
          </div>
        </details>
      </section>

      <section class="section-block overview-sec deferred-sec" id="sec-prompts" tabindex="-1">
        <div class="section-head">
          <div>
            <span class="eyebrow">Interactive Builder · ${promptCats.length} Categories · ${(MODELS_DATA.adapterProfiles || []).length} Adapters</span>
            <h2>Master Prompt Vault (${PROMPTS.length})</h2>
          </div>
          <a class="text-link" href="#/prompts" data-goto-prompt-cat="All">Open all ${PROMPTS.length} prompts →</a>
        </div>
        <div class="term-cloud" style="margin-bottom:14px">
          ${promptCats.map((cat) => {
            const count = PROMPTS.filter((p) => p.cat === cat).length;
            return `<a class="term-chip" href="#/prompts" data-goto-prompt-cat="${esc(cat)}">${CATS[cat]?.emoji || ''} ${esc(cat)} <em>${count}</em></a>`;
          }).join('')}
        </div>
        <details class="sec-disclosure" ${window.innerWidth > 680 ? 'open' : ''}>
          <summary><span>Featured Quick-Launch Prompts</span><span class="sec-disclosure-summary-meta">${featuredPrompts.length} picks</span></summary>
          <div class="sec-disclosure-body">
            <div class="card-grid">
              ${featuredPrompts.map((p) => `
                <article class="card">
                  <div class="card-top">
                    <span class="pill pill-accent">${CATS[p.cat]?.emoji || ''} ${esc(p.cat)}</span>
                    <span class="pill pill-muted">${p.fields.length} inputs</span>
                  </div>
                  <h3>${esc(p.title)}</h3>
                  <p>${esc(p.desc)}</p>
                  <div class="card-footer">
                    <span class="pill pill-muted">${esc((p.tags || [])[0] || 'prompt')}</span>
                    <a class="btn btn-primary btn-sm" href="#/prompts/${esc(p.id)}">Build &amp; Adapt →</a>
                  </div>
                </article>`).join('')}
            </div>
          </div>
        </details>
        <div class="adapter-strip">
          <strong>6 Adapters:</strong>
          ${(MODELS_DATA.adapterProfiles || []).map((a) => `<span class="pill">${esc(a.shortLabel)}</span>`).join('')}
          <span style="margin-left:auto">Every prompt exports tailored API &amp; effort tuning notes.</span>
        </div>
      </section>

      <section class="section-block overview-sec deferred-sec" id="sec-templates" tabindex="-1">
        <div class="section-head">
          <div>
            <span class="eyebrow">Decision Tool &amp; Scaffolding</span>
            <h2>Quick Router, Templates &amp; 1-Line Install</h2>
          </div>
          <a class="text-link" href="#/router">Open full Router →</a>
        </div>

        <div class="router-preset-panel">
          <div class="router-preset-head">
            <div>
              <span class="eyebrow" style="margin-bottom:4px">Instant Recommendation</span>
              <h3>Route Any Workload in One Click</h3>
            </div>
            <a class="btn btn-primary btn-sm" href="#/router">Customize Budget &amp; Tokens →</a>
          </div>
          <div class="term-cloud">
            ${routerPresets.map((pr, idx) => `<a class="term-chip" href="#/router" data-router-preset="${idx}">${esc(pr.label)} <em>→</em></a>`).join('')}
          </div>
        </div>

        <div class="card-grid tight">
          ${TEMPLATES.map((t) => `
            <article class="card">
              <h3><code>${esc(t.title)}</code></h3>
              <p>${esc(t.path)}</p>
              <div class="card-footer">
                <button type="button" class="btn btn-ghost btn-sm" data-ov-copy-tpl="${esc(t.id)}">Copy</button>
                <button type="button" class="btn btn-secondary btn-sm" data-ov-dl-tpl="${esc(t.id)}">Download</button>
              </div>
            </article>`).join('')}
        </div>

        <div class="install-grid">
          <div class="cmd-box"><code>${esc(claudeBulkCmd)}</code><button type="button" class="btn btn-ghost btn-sm" id="ovCopyClaude">Copy Claude</button></div>
          <div class="cmd-box"><code>${esc(codexBulkCmd)}</code><button type="button" class="btn btn-ghost btn-sm" id="ovCopyCodex">Copy Codex</button></div>
        </div>
      </section>
    `;

    // Wire cross-view filter jumps
    mainEl.querySelectorAll('[data-goto-sector]').forEach((el) => {
      el.addEventListener('click', () => {
        state.skillCategory = el.dataset.gotoSector;
        state.skillSearch = '';
      });
    });
    mainEl.querySelectorAll('[data-goto-dict-cat]').forEach((el) => {
      el.addEventListener('click', () => {
        state.dictCategory = el.dataset.gotoDictCat;
        state.dictSearch = '';
      });
    });
    mainEl.querySelectorAll('[data-goto-prompt-cat]').forEach((el) => {
      el.addEventListener('click', () => {
        state.promptCategory = el.dataset.gotoPromptCat;
        state.promptSearch = '';
      });
    });
    mainEl.querySelectorAll('[data-router-preset]').forEach((el) => {
      el.addEventListener('click', () => {
        const pr = routerPresets[Number(el.dataset.routerPreset)];
        if (pr) {
          state.router.task = pr.task;
          state.router.privacy = pr.privacy;
          state.router.budget = pr.budget;
          state.router.latency = pr.latency;
        }
      });
    });

    // Wire skill index/bundle export & templates right on landing page
    document.getElementById('ovCopySkillsIndexBtn')?.addEventListener('click', () => copyText(buildSkillsIndexMd(), `Copied ${SKILLS.length}-skill Markdown index`));
    document.getElementById('ovDlSkillsPackBtn')?.addEventListener('click', () => downloadFile(`promptforge-${SKILLS.length}-skills.md`, buildSkillsBundleMd()));
    mainEl.querySelectorAll('[data-ov-copy-tpl]').forEach((b) => b.addEventListener('click', () => {
      const tpl = TEMPLATES.find((t) => t.id === b.dataset.ovCopyTpl);
      if (tpl) copyText(tpl.content, `Copied ${tpl.title}`);
    }));
    mainEl.querySelectorAll('[data-ov-dl-tpl]').forEach((b) => b.addEventListener('click', () => {
      const tpl = TEMPLATES.find((t) => t.id === b.dataset.ovDlTpl);
      if (tpl) downloadFile(tpl.title, tpl.content);
    }));
    document.getElementById('ovCopyClaude')?.addEventListener('click', () => copyText(claudeBulkCmd, 'Copied Claude Code install command'));
    document.getElementById('ovCopyCodex')?.addEventListener('click', () => copyText(codexBulkCmd, 'Copied Codex CLI install command'));

    // Wire smooth in-page section jump pills (buttons avoid conflicting with hash routing)
    const jumpPills = Array.from(mainEl.querySelectorAll('.jump-pill'));
    const secTargets = jumpPills.map((btn) => document.getElementById(btn.dataset.jump)).filter(Boolean);
    const setActiveJump = (id) => {
      jumpPills.forEach((btn) => {
        const active = btn.dataset.jump === id;
        btn.classList.toggle('is-active', active);
        if (active) btn.setAttribute('aria-current', 'location');
        else btn.removeAttribute('aria-current');
      });
    };
    const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    jumpPills.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.dataset.jump);
        if (!target) return;
        setActiveJump(btn.dataset.jump);
        target.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
        target.focus({ preventScroll: true });
      });
    });
    if ('IntersectionObserver' in window && secTargets.length) {
      overviewObserver = new IntersectionObserver((entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) setActiveJump(visible[0].target.id);
      }, { rootMargin: '-25% 0px -60% 0px', threshold: [0, 0.15, 0.4] });
      secTargets.forEach((sec) => overviewObserver.observe(sec));
    }

    const shell = document.getElementById('heroCardShell');
    const card = document.getElementById('heroFlipCard');
    const flipBtn = document.getElementById('heroFlipBtn');
    const toggleFlip = (e) => {
      if (e?.target?.closest('a')) return;
      const flipped = shell.classList.toggle('is-flipped');
      card.setAttribute('aria-pressed', String(flipped));
    };
    card.addEventListener('click', toggleFlip);
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleFlip(); } });
    flipBtn.addEventListener('click', () => toggleFlip());
  }

  // ═══ VIEW 2: MODELS MATRIX (+ Side-by-Side Compare Checkboxes) ═══
  function renderModelsView() {
    mainEl.innerHTML = `
      <header class="page-header">
        <span class="eyebrow">Model Wiki <span class="eyebrow-sep">/</span> ${esc(formatSnapshotAge(MODELS_DATA.snapshotDate))}</span>
        <h1>Latest AI Models &amp; Comparison Matrix</h1>
        <p class="page-lead">${esc(MODELS_DATA.note)} Check 2–3 models to compare them side by side.</p>
      </header>

      <div class="toolbar">
        <input type="search" id="modelSearchInput" placeholder="Filter by model, lab, capability (e.g. open weights, audio, coding)..." value="${esc(state.modelSearch)}">
        <select id="modelProviderSelect" aria-label="Filter by provider">
          <option value="all">All Providers</option>
          ${MODELS_DATA.providers.map((p) => `<option value="${esc(p.id)}" ${state.modelFilterProvider === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}
        </select>
        <select id="modelWeightsSelect" aria-label="Filter by weights">
          <option value="all" ${state.modelFilterWeights === 'all' ? 'selected' : ''}>All Weights</option>
          <option value="Closed" ${state.modelFilterWeights === 'Closed' ? 'selected' : ''}>Closed API</option>
          <option value="Open" ${state.modelFilterWeights === 'Open' ? 'selected' : ''}>Open Weights</option>
          <option value="Pending" ${state.modelFilterWeights === 'Pending' ? 'selected' : ''}>Weights Pending</option>
        </select>
        <select id="modelSortSelect" aria-label="Sort models">
          <option value="aa" ${state.modelSort === 'aa' ? 'selected' : ''}>Sort: AA Index</option>
          <option value="tb" ${state.modelSort === 'tb' ? 'selected' : ''}>Sort: Terminal-Bench 4.1</option>
          <option value="price" ${state.modelSort === 'price' ? 'selected' : ''}>Sort: Lowest Input Price</option>
          <option value="newest" ${state.modelSort === 'newest' ? 'selected' : ''}>Sort: Newest Release</option>
        </select>
      </div>

      <div id="modelsTableHost"></div>

      <section class="section-block" style="margin-top:52px">
        <div class="section-head">
          <div>
            <span class="eyebrow">Provider Guides</span>
            <h2>Deep-Dive Model Playbooks</h2>
          </div>
        </div>
        <div class="card-grid tight">
          ${MODEL_DOCS.map((d) => `
            <article class="card">
              <h3>${esc(d.title)}</h3>
              <p>${esc(d.summary)}</p>
              <div class="card-footer">
                <span class="pill pill-muted">${esc(d.updated)}</span>
                <a class="btn btn-secondary btn-sm" href="#/models/${esc(d.id)}">Open →</a>
              </div>
            </article>`).join('')}
        </div>
      </section>
    `;

    const refresh = () => {
      const q = state.modelSearch.toLowerCase();
      let list = MODELS_DATA.models.filter((m) => {
        if (state.modelFilterProvider !== 'all' && m.providerId !== state.modelFilterProvider) return false;
        if (state.modelFilterWeights !== 'all' && m.weights !== state.modelFilterWeights) return false;
        if (!q) return true;
        return [m.name, m.provider, m.tier, m.summary, m.weights, ...(m.bestFor || []), ...(m.modalities || [])]
          .join(' ').toLowerCase().includes(q);
      });

      list = list.slice().sort((a, b) => {
        if (state.modelSort === 'tb') return (b.terminalBench ?? -1) - (a.terminalBench ?? -1);
        if (state.modelSort === 'price') return (a.inputPrice ?? 9999) - (b.inputPrice ?? 9999);
        if (state.modelSort === 'newest') return (b.released || '').localeCompare(a.released || '');
        return (b.aaIndex ?? -1) - (a.aaIndex ?? -1) || (b.terminalBench ?? -1) - (a.terminalBench ?? -1);
      });

      const host = document.getElementById('modelsTableHost');
      if (!list.length) {
        host.innerHTML = `<div class="empty-state">No models match those filters. Clear search or choose All Providers.</div>`;
        return;
      }

      host.innerHTML = `
        <div tabindex="0" role="region" aria-labelledby="modelsTableCaption" class="table-wrapper">
          <table class="data-table">
            <caption id="modelsTableCaption">Showing ${list.length} of ${MODELS_DATA.models.length} models — click any model name for its playbook or check up to 3 to compare.</caption>
            <thead>
              <tr>
                <th aria-label="Compare">Cmp</th>
                <th>Model</th>
                <th>Weights</th>
                <th>Context</th>
                <th>API In / Out (1M)</th>
                <th>AA</th>
                <th title="Terminal-Bench 4.1">TB 4.1</th>
                <th>Best For</th>
              </tr>
            </thead>
            <tbody>
              ${list.map((m) => {
                const docSlug = m.docPath.replace(/^models\/|\.md$/g, '');
                const checked = state.compareIds.includes(m.id);
                return `<tr>
                  <td data-label="Compare"><input type="checkbox" class="compare-check" data-cmp="${esc(m.id)}" aria-label="Select ${esc(m.name)} to compare" ${checked ? 'checked' : ''}></td>
                  <th>
                    <a class="model-row-btn" href="#/models/${esc(docSlug)}">${esc(m.name)}</a>
                    <span class="provider-sub">${esc(m.provider)} · ${esc(m.released)}</span>
                  </th>
                  <td data-label="Weights"><span class="pill ${m.weights === 'Open' ? 'pill-accent' : m.weights === 'Pending' ? 'pill-warm' : ''}">${esc(m.weights)}</span></td>
                  <td data-label="Context" class="num">${esc(m.contextWindow)}</td>
                  <td data-label="Price / 1M" class="num">${esc(m.priceDisplay)}</td>
                  <td data-label="AA Index" class="num">${m.aaIndex ?? '—'}</td>
                  <td data-label="TB 4.1" class="num">${m.terminalBench != null ? `${m.terminalBench}%` : '—'}</td>
                  <td data-label="Best For">${(m.bestFor || []).slice(0, 2).map((t) => `<span class="pill" style="margin:0 4px 4px 0">${esc(t)}</span>`).join('')}</td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>`;

      host.querySelectorAll('.compare-check').forEach((chk) => {
        chk.addEventListener('change', () => {
          const id = chk.dataset.cmp;
          if (chk.checked) {
            if (state.compareIds.length >= 3) {
              chk.checked = false;
              showToast('You can compare up to 3 models at once');
              return;
            }
            if (!state.compareIds.includes(id)) state.compareIds.push(id);
          } else {
            state.compareIds = state.compareIds.filter((x) => x !== id);
          }
          updateCompareTray();
        });
      });
    };

    document.getElementById('modelSearchInput').addEventListener('input', (e) => { state.modelSearch = e.target.value.trim(); refresh(); });
    document.getElementById('modelProviderSelect').addEventListener('change', (e) => { state.modelFilterProvider = e.target.value; refresh(); });
    document.getElementById('modelWeightsSelect').addEventListener('change', (e) => { state.modelFilterWeights = e.target.value; refresh(); });
    document.getElementById('modelSortSelect').addEventListener('change', (e) => { state.modelSort = e.target.value; refresh(); });
    refresh();
    updateCompareTray();
  }

  function renderModelDocView(slug) {
    const doc = MODEL_DOCS.find((d) => d.id === slug);
    if (!doc) {
      mainEl.innerHTML = `<div class="empty-state">Model playbook not found. <a href="#/models">Back to Models Matrix</a></div>`;
      return;
    }
    const provider = MODELS_DATA.providers.find((p) => p.id === doc.providerId);
    mainEl.innerHTML = `
      <div class="wiki-layout">
        <aside class="wiki-sidebar" aria-label="Provider playbooks">
          <div class="wiki-sidebar-title">Model Playbooks</div>
          <nav class="wiki-toc">
            <a href="#/models">← All Models Matrix</a>
            ${MODEL_DOCS.map((d) => `<a href="#/models/${esc(d.id)}" ${d.id === slug ? 'aria-current="page"' : ''}>${esc(d.title.split('(')[0].trim())}</a>`).join('')}
          </nav>
        </aside>
        <article class="article-card">
          <div class="article-meta-bar">
            <div class="pill-row">
              <span class="pill pill-accent">Model Playbook</span>
              <span class="pill pill-muted">Updated ${esc(doc.updated)}</span>
            </div>
            <div class="pill-row">
              ${provider?.docsUrl ? `<a class="btn btn-ghost btn-sm" href="${esc(provider.docsUrl)}" target="_blank" rel="noopener noreferrer">Official Docs ↗</a>` : ''}
              <button type="button" class="btn btn-secondary btn-sm" id="copyModelMdBtn">Copy Markdown</button>
            </div>
          </div>
          <div class="md-body">${renderMarkdown(doc.content, doc.path)}</div>
        </article>
      </div>
    `;
    wireCodeCopyButtons(mainEl);
    document.getElementById('copyModelMdBtn').addEventListener('click', () => copyText(doc.content, 'Copied playbook Markdown'));
  }

  // ═══ VIEW 3: HANDBOOK GUIDES ═══
  function renderGuidesView(slug) {
    const guide = GUIDES.find((g) => g.id === slug) || GUIDES[0];
    const idx = GUIDES.indexOf(guide);
    const prev = idx > 0 ? GUIDES[idx - 1] : null;
    const next = idx < GUIDES.length - 1 ? GUIDES[idx + 1] : null;

    mainEl.innerHTML = `
      <header class="page-header">
        <span class="eyebrow">AI Usage Handbook</span>
        <h1>How to Use AI Models Properly</h1>
        <p class="page-lead">Practical, vendor-neutral chapters covering prompting, routing, effort tuning, caching, <code>SKILL.md</code> authoring, multi-model pipelines, evals, and agent security.</p>
      </header>

      <div class="wiki-layout">
        <aside class="wiki-sidebar" aria-label="Guide chapters">
          <div class="wiki-sidebar-title">Chapters (${GUIDES.length})</div>
          <nav class="wiki-toc">
            ${GUIDES.map((g) => `<a href="#/guides/${esc(g.id)}" ${g.id === guide.id ? 'aria-current="page"' : ''}>${String(g.order).padStart(2, '0')} · ${esc(g.title)}</a>`).join('')}
          </nav>
        </aside>

        <article class="article-card">
          <div class="article-meta-bar">
            <div class="pill-row">
              <span class="pill pill-accent">${esc(guide.category)}</span>
              <span class="pill pill-muted">${esc(guide.readTime)} read</span>
              <span class="pill pill-muted">Updated ${esc(guide.updated)}</span>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" id="copyGuideBtn">Copy Markdown</button>
          </div>
          <div class="md-body">${renderMarkdown(guide.content, guide.path)}</div>
          <div class="article-nav">
            ${prev ? `<a class="btn btn-ghost btn-sm" href="#/guides/${esc(prev.id)}">← ${esc(prev.title)}</a>` : '<span></span>'}
            ${next ? `<a class="btn btn-secondary btn-sm" href="#/guides/${esc(next.id)}">${esc(next.title)} →</a>` : '<span></span>'}
          </div>
        </article>
      </div>
    `;
    wireCodeCopyButtons(mainEl);
    document.getElementById('copyGuideBtn').addEventListener('click', () => copyText(guide.content, 'Copied guide Markdown'));
  }

  // ═══ VIEW 4: AGENT SKILLS HUB (8 Sectors + Export + Favorites) ═══
  function buildSkillsIndexMd() {
    const lines = [
      `# PromptForge — ${SKILLS.length} Agent Skills Index (agentskills.io)`,
      '',
      `Snapshot: ${MODELS_DATA.snapshotDate}`,
      '',
    ];
    SKILL_SECTORS.forEach((sec) => {
      const items = SKILLS.filter((s) => s.category === sec.name);
      if (!items.length) return;
      lines.push(`## ${sec.name} (${items.length})`);
      items.forEach((s) => {
        lines.push(`- **${s.name}** — ${s.description.replace(/\s+/g, ' ').trim()} (\`${s.path}\`)`);
      });
      lines.push('');
    });
    return lines.join('\n');
  }

  function buildSkillsBundleMd() {
    const header = [
      `# PromptForge — Complete ${SKILLS.length} Agent Skills Pack`,
      '',
      `Snapshot: ${MODELS_DATA.snapshotDate} · Standard: agentskills.io`,
      '',
      'Each section below is a complete standalone `SKILL.md` file ready to save under `skills/<name>/SKILL.md`.',
      '',
      '---',
      '',
    ].join('\n');
    const sections = SKILL_SECTORS.flatMap((sec) =>
      SKILLS.filter((s) => s.category === sec.name).map(
        (s) => `<!-- FILE: ${s.path} -->\n\n# [${sec.name}] ${s.name}\n\n${s.rawMarkdown.trim()}\n`
      )
    );
    return header + sections.join('\n---\n\n');
  }

  function renderSkillsView() {
    const knownNames = SKILL_SECTORS.map((s) => s.name);
    const extraCats = [...new Set(SKILLS.map((s) => s.category))].filter((c) => !knownNames.includes(c));
    const orderedSectorNames = [...knownNames.filter((n) => SKILLS.some((s) => s.category === n)), ...extraCats];
    const categories = ['All', 'Saved', ...orderedSectorNames];
    const sectorDescByName = Object.fromEntries(SKILL_SECTORS.map((s) => [s.name, s.desc]));

    mainEl.innerHTML = `
      <header class="page-header">
        <span class="eyebrow">Open Standard <span class="eyebrow-sep">/</span> agentskills.io · ${orderedSectorNames.length} Sectors</span>
        <h1>Portable Agent Skills (${SKILLS.length} <code>SKILL.md</code>)</h1>
        <p class="page-lead">Drop any folder into Claude Code, Codex CLI, Gemini CLI, Cursor, VS Code, or Antigravity. Every skill is CI-validated for YAML frontmatter, kebab-case naming, and progressive disclosure.</p>
      </header>

      <div class="toolbar">
        <input type="search" id="skillSearchInput" placeholder="Search ${SKILLS.length} skills by name or sector..." value="${esc(state.skillSearch)}">
        <div class="skills-toolbar-actions">
          <button type="button" class="btn btn-secondary btn-sm" id="copySkillsIndexBtn">Copy Index</button>
          <button type="button" class="btn btn-primary btn-sm" id="dlSkillsPackBtn">Download All (.md)</button>
        </div>
      </div>
      <div class="chip-row" id="skillChips"></div>
      <div id="skillsHost"></div>

      <section class="section-block" style="margin-top:52px">
        <div class="section-head">
          <div>
            <span class="eyebrow">Scaffolding</span>
            <h2>Starter Templates</h2>
          </div>
        </div>
        <div class="card-grid tight">
          ${TEMPLATES.map((t) => `
            <article class="card">
              <h3><code>${esc(t.title)}</code></h3>
              <p>${esc(t.path)}</p>
              <div class="card-footer">
                <button type="button" class="btn btn-ghost btn-sm" data-copy-tpl="${esc(t.id)}">Copy</button>
                <button type="button" class="btn btn-secondary btn-sm" data-dl-tpl="${esc(t.id)}">Download</button>
              </div>
            </article>`).join('')}
        </div>
      </section>
    `;

    const drawChips = () => {
      const host = document.getElementById('skillChips');
      host.innerHTML = categories.map((c) => {
        const count = c === 'All' ? SKILLS.length : c === 'Saved' ? state.favs.skills.length : SKILLS.filter((s) => s.category === c).length;
        return `<button type="button" class="chip ${state.skillCategory === c ? 'active' : ''}" data-cat="${esc(c)}">${c === 'Saved' ? '★ ' : ''}${esc(c)} <span class="chip-count">${count}</span></button>`;
      }).join('');
      host.querySelectorAll('.chip').forEach((ch) => {
        ch.addEventListener('click', () => { state.skillCategory = ch.dataset.cat; drawChips(); draw(); });
      });
    };

    const draw = () => {
      const q = state.skillSearch.toLowerCase();
      const list = SKILLS.filter((s) => {
        if (state.skillCategory === 'Saved' && !isFav('skills', s.id)) return false;
        if (state.skillCategory !== 'All' && state.skillCategory !== 'Saved' && s.category !== state.skillCategory) return false;
        if (!q) return true;
        return [s.name, s.title, s.description, s.category, s.bestModels].join(' ').toLowerCase().includes(q);
      });
      const host = document.getElementById('skillsHost');
      if (!list.length) {
        host.innerHTML = `<div class="empty-state">${state.skillCategory === 'Saved' ? 'No saved skills yet — click ☆ on any skill to bookmark it.' : `No skills matched "${esc(state.skillSearch)}".`}</div>`;
        return;
      }

      const groups = orderedSectorNames
        .map((cat) => ({ cat, items: list.filter((s) => s.category === cat) }))
        .filter((g) => g.items.length > 0);

      host.innerHTML = groups.map(({ cat, items }) => `
        <section class="section-block">
          <div class="section-head">
            <div>
              <span class="eyebrow">${esc(sectorDescByName[cat] || 'Agent Skills')}</span>
              <h2>${esc(cat)}</h2>
            </div>
            <span class="pill pill-muted">${items.length} skill${items.length === 1 ? '' : 's'}</span>
          </div>
          <div class="card-grid">
            ${items.map((s) => {
              const fav = isFav('skills', s.id);
              const extras = s.extraFiles || [];
              const pkgLabel = extras.length
                ? [
                    s.evalCount ? `${s.evalCount} evals` : '',
                    extras.some((x) => x.kind === 'script') ? 'script' : '',
                    extras.some((x) => x.kind === 'reference') ? 'ref' : '',
                  ].filter(Boolean).join(' · ')
                : '';
              return `<article class="card">
                <div class="card-top">
                  <span class="pill pill-accent">${esc(s.category)}</span>
                  <div class="pill-row">
                    <span class="pill pill-muted">${s.lines} lines</span>
                    <button type="button" class="fav-btn" data-fav-skill="${esc(s.id)}" aria-pressed="${fav}" aria-label="${fav ? 'Remove bookmark' : 'Bookmark skill'}" title="Save favorite">${fav ? '★' : '☆'}</button>
                  </div>
                </div>
                <h3>${esc(s.title)}</h3>
                <p>${esc(s.description)}</p>
                <div class="pill-row">
                  <span class="pill">Best: ${esc(s.bestModels.split(',')[0].trim())}</span>
                  ${pkgLabel ? `<span class="pill pkg-pill">+ ${esc(pkgLabel)}</span>` : ''}
                </div>
                <div class="card-footer">
                  <code>${esc(s.name)}</code>
                  <div class="pill-row">
                    <button type="button" class="btn btn-ghost btn-sm" data-copy-skill="${esc(s.id)}">Copy</button>
                    <a class="btn btn-secondary btn-sm" href="#/skills/${esc(s.id)}">Inspect →</a>
                  </div>
                </div>
              </article>`;
            }).join('')}
          </div>
        </section>`).join('');

      host.querySelectorAll('[data-copy-skill]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const sk = SKILLS.find((x) => x.id === btn.dataset.copySkill);
          if (sk) copyText(sk.rawMarkdown, `Copied ${sk.name}/SKILL.md`);
        });
      });
      host.querySelectorAll('[data-fav-skill]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const added = toggleFav('skills', btn.dataset.favSkill);
          showToast(added ? 'Saved skill to favorites' : 'Removed from favorites');
          drawChips();
          draw();
        });
      });
    };

    document.getElementById('skillSearchInput').addEventListener('input', (e) => { state.skillSearch = e.target.value.trim(); draw(); });
    document.getElementById('copySkillsIndexBtn').addEventListener('click', () => copyText(buildSkillsIndexMd(), `Copied ${SKILLS.length}-skill Markdown index`));
    document.getElementById('dlSkillsPackBtn').addEventListener('click', () => downloadFile(`promptforge-${SKILLS.length}-skills.md`, buildSkillsBundleMd()));
    mainEl.querySelectorAll('[data-copy-tpl]').forEach((b) => b.addEventListener('click', () => {
      const tpl = TEMPLATES.find((t) => t.id === b.dataset.copyTpl);
      if (tpl) copyText(tpl.content, `Copied ${tpl.title}`);
    }));
    mainEl.querySelectorAll('[data-dl-tpl]').forEach((b) => b.addEventListener('click', () => {
      const tpl = TEMPLATES.find((t) => t.id === b.dataset.dlTpl);
      if (tpl) downloadFile(tpl.title, tpl.content);
    }));
    drawChips();
    draw();
  }

  function renderSkillDetailView(slug) {
    const sk = SKILLS.find((s) => s.id === slug);
    if (!sk) {
      mainEl.innerHTML = `<div class="empty-state">Skill not found. <a href="#/skills">Back to Skills Hub</a></div>`;
      return;
    }

    const extras = sk.extraFiles || [];
    const hasExtras = extras.length > 0;
    const claudeCmd = hasExtras
      ? `mkdir -p ~/.claude/skills && cp -r skills/${sk.name} ~/.claude/skills/`
      : `mkdir -p ~/.claude/skills/${sk.name} && cp skills/${sk.name}/SKILL.md ~/.claude/skills/${sk.name}/`;
    const codexCmd = hasExtras
      ? `mkdir -p .agents/skills && cp -r skills/${sk.name} .agents/skills/`
      : `mkdir -p .agents/skills/${sk.name} && cp skills/${sk.name}/SKILL.md .agents/skills/${sk.name}/`;

    const renderCompanionCard = (ef, idx) => {
      let bodyHtml = '';
      if (ef.kind === 'eval') {
        let evalObj = null;
        try { evalObj = JSON.parse(ef.content); } catch { evalObj = null; }
        if (evalObj && Array.isArray(evalObj.cases)) {
          bodyHtml = `<div class="eval-grid">
            ${evalObj.cases.map((c, cIdx) => `
              <article class="eval-case-card">
                <div class="eval-case-head">
                  <div class="pill-row">
                    <span class="pill ${c.type === 'adversarial' ? 'pill-warm' : 'pill-accent'}">${esc(c.type || 'case')}</span>
                    <code>${esc(c.id)}</code>
                  </div>
                  <button type="button" class="btn btn-ghost btn-sm" data-copy-eval="${idx}:${cIdx}">Copy Prompt</button>
                </div>
                <pre class="eval-prompt">${esc(c.prompt)}</pre>
                <div>
                  <strong style="font-size:12px">Must Pass Checks</strong>
                  <ul class="eval-list">${(c.checks || []).map((ck) => `<li>${esc(ck)}</li>`).join('')}</ul>
                </div>
                ${(c.mustNotDo || []).length ? `<div class="eval-dont"><strong style="font-size:12px">Must NOT Do</strong><ul class="eval-list">${c.mustNotDo.map((d) => `<li>${esc(d)}</li>`).join('')}</ul></div>` : ''}
              </article>`).join('')}
          </div>`;
        } else {
          bodyHtml = `<pre class="prompt-output has-content" style="max-height:none">${esc(ef.content)}</pre>`;
        }
      } else if (ef.name.endsWith('.md')) {
        bodyHtml = `<div class="md-body">${renderMarkdown(ef.content, ef.path)}</div>`;
      } else {
        bodyHtml = `<pre class="prompt-output has-content" style="max-height:none">${esc(ef.content)}</pre>`;
      }

      return `<section class="companion-card">
        <div class="companion-head">
          <div class="pill-row">
            <span class="pill ${ef.kind === 'eval' ? 'pill-warm' : 'pill-accent'}">${esc(ef.kind)}</span>
            <code>${esc(ef.relPath)}</code>
            <span class="pill pill-muted">${ef.lines} lines</span>
          </div>
          <div class="pill-row">
            <button type="button" class="btn btn-ghost btn-sm" data-copy-extra="${idx}">Copy</button>
            <button type="button" class="btn btn-secondary btn-sm" data-dl-extra="${idx}">Download</button>
          </div>
        </div>
        <div class="companion-body">${bodyHtml}</div>
      </section>`;
    };

    mainEl.innerHTML = `
      <div class="wiki-layout">
        <aside class="wiki-sidebar" aria-label="Skills navigation">
          <div class="wiki-sidebar-title">All Skills (${SKILLS.length})</div>
          <nav class="wiki-toc">
            <a href="#/skills">← Skills Hub</a>
            ${SKILLS.map((s) => `<a href="#/skills/${esc(s.id)}" ${s.id === slug ? 'aria-current="page"' : ''}>${esc(s.name)}</a>`).join('')}
          </nav>
        </aside>

        <article class="article-card">
          <div class="article-meta-bar">
            <div class="pill-row">
              <span class="pill pill-accent">${esc(sk.category)}</span>
              <span class="pill">agentskills.io</span>
              <span class="pill pill-muted">${sk.lines} lines</span>
              ${hasExtras ? `<span class="pill pkg-pill">${extras.length} companion file${extras.length === 1 ? '' : 's'}</span>` : ''}
            </div>
            <div class="pill-row">
              <button type="button" class="fav-btn" id="detailFavSkillBtn" aria-pressed="${isFav('skills', sk.id)}" aria-label="Bookmark skill">${isFav('skills', sk.id) ? '★' : '☆'}</button>
              <button type="button" class="btn btn-primary btn-sm" id="copyRawSkillBtn">Copy SKILL.md</button>
              <button type="button" class="btn btn-secondary btn-sm" id="dlSkillBtn">Download</button>
            </div>
          </div>

          <p class="page-lead" style="margin-bottom:14px">${esc(sk.description)}</p>
          <p style="font-size:13px;color:var(--ink-3);margin-top:0"><strong>Best models:</strong> ${esc(sk.bestModels)} · <strong>Path:</strong> <code>${esc(sk.path)}</code></p>

          <div style="margin:20px 0 26px">
            <div class="cmd-box"><code>${esc(claudeCmd)}</code><button type="button" class="btn btn-ghost btn-sm" id="copyClaudeCmd">Copy Claude</button></div>
            <div class="cmd-box"><code>${esc(codexCmd)}</code><button type="button" class="btn btn-ghost btn-sm" id="copyCodexCmd">Copy Codex</button></div>
          </div>

          <div class="tabs-bar">
            <div focusgroup="tablist nomemory" class="tablist" id="skillViewTabs" aria-label="Skill content view">
              <button type="button" role="tab" id="sk-tab-rendered" aria-selected="true" focusgroupstart>Rendered Playbook</button>
              <button type="button" role="tab" id="sk-tab-raw" aria-selected="false">Raw SKILL.md</button>
              ${hasExtras ? `<button type="button" role="tab" id="sk-tab-pkg" aria-selected="false">Package &amp; Evals (${extras.length})</button>` : ''}
            </div>
          </div>

          <div role="tabpanel" aria-labelledby="sk-tab-rendered" tabindex="0">
            <div class="md-body">${renderMarkdown(sk.content, sk.path)}</div>
          </div>
          <div role="tabpanel" aria-labelledby="sk-tab-raw" hidden="until-found">
            <pre class="prompt-output has-content" style="max-height:none">${esc(sk.rawMarkdown)}</pre>
          </div>
          ${hasExtras ? `<div role="tabpanel" aria-labelledby="sk-tab-pkg" hidden="until-found">
            <div class="companion-list">${extras.map((ef, idx) => renderCompanionCard(ef, idx)).join('')}</div>
          </div>` : ''}
        </article>
      </div>
    `;

    wireTablist(document.getElementById('skillViewTabs'));
    wireCodeCopyButtons(mainEl);
    document.getElementById('detailFavSkillBtn').addEventListener('click', (e) => {
      const added = toggleFav('skills', sk.id);
      e.currentTarget.setAttribute('aria-pressed', String(added));
      e.currentTarget.textContent = added ? '★' : '☆';
      showToast(added ? 'Saved skill to favorites' : 'Removed from favorites');
    });
    document.getElementById('copyRawSkillBtn').addEventListener('click', () => copyText(sk.rawMarkdown, `Copied ${sk.name}/SKILL.md`));
    document.getElementById('dlSkillBtn').addEventListener('click', () => downloadFile(`${sk.name}-SKILL.md`, sk.rawMarkdown));
    document.getElementById('copyClaudeCmd').addEventListener('click', () => copyText(claudeCmd, 'Copied Claude Code install command'));
    document.getElementById('copyCodexCmd').addEventListener('click', () => copyText(codexCmd, 'Copied Codex CLI install command'));
    mainEl.querySelectorAll('[data-copy-extra]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ef = extras[Number(btn.dataset.copyExtra)];
        if (ef) copyText(ef.content, `Copied ${ef.relPath}`);
      });
    });
    mainEl.querySelectorAll('[data-dl-extra]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ef = extras[Number(btn.dataset.dlExtra)];
        if (ef) downloadFile(`${sk.name}-${ef.name}`, ef.content);
      });
    });
    mainEl.querySelectorAll('[data-copy-eval]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [eIdx, cIdx] = btn.dataset.copyEval.split(':').map(Number);
        const ef = extras[eIdx];
        if (!ef) return;
        try {
          const parsed = JSON.parse(ef.content);
          const ev = parsed.cases?.[cIdx];
          if (ev) copyText(ev.prompt, `Copied eval prompt: ${ev.id}`);
        } catch { /* ignore */ }
      });
    });
  }

  // ═══ VIEW 4B: COMPLETE AI & PROMPTING DICTIONARY ═══
  function renderDictionaryView(focusSlug = '') {
    const terms = GLOSSARY.terms || [];
    const categories = ['All', ...(GLOSSARY.categories || [])];

    mainEl.innerHTML = `
      <header class="page-header">
        <span class="eyebrow">A–Z Encyclopedia <span class="eyebrow-sep">/</span> ${terms.length} Terms</span>
        <h1>Prompt &amp; AI Engineering Dictionary</h1>
        <p class="page-lead">Every core prompting pattern, reasoning control, context/caching technique, agent primitive, RAG concept, API parameter, multimodal cue, eval metric, and security pitfall — with concise examples and direct links to playbooks.</p>
      </header>

      <div class="toolbar">
        <input type="search" id="dictSearchInput" placeholder="Search techniques, parameters, pitfalls (e.g. temperature, caching, RAG, injection)..." value="${esc(state.dictSearch)}">
      </div>
      <div class="chip-row" id="dictChips"></div>
      <div class="card-grid" id="dictGrid"></div>
    `;

    const drawChips = () => {
      const host = document.getElementById('dictChips');
      host.innerHTML = categories.map((c) => {
        const count = c === 'All' ? terms.length : terms.filter((t) => t.category === c).length;
        return `<button type="button" class="chip ${state.dictCategory === c ? 'active' : ''}" data-dcat="${esc(c)}">${esc(c)} <span class="chip-count">${count}</span></button>`;
      }).join('');
      host.querySelectorAll('.chip').forEach((ch) => {
        ch.addEventListener('click', () => { state.dictCategory = ch.dataset.dcat; drawChips(); draw(); });
      });
    };

    const draw = () => {
      const q = state.dictSearch.toLowerCase();
      const filtered = terms.filter((t) => {
        if (state.dictCategory !== 'All' && t.category !== state.dictCategory) return false;
        if (!q) return true;
        return [t.term, t.category, t.definition, t.whenToUse, t.example, t.pitfall].join(' ').toLowerCase().includes(q);
      });

      const grid = document.getElementById('dictGrid');
      if (!filtered.length) {
        grid.innerHTML = `<div class="empty-state">No dictionary terms matched "${esc(state.dictSearch)}".</div>`;
        return;
      }

      grid.innerHTML = filtered.map((t) => {
        const relHref = t.related ? safeHref(t.related, 'index.html') : '';
        const isFocused = focusSlug && t.id === focusSlug;
        return `<article class="card" id="term-${esc(t.id)}"${isFocused ? ' style="border-color:var(--accent);box-shadow:var(--card-shadow-hover)"' : ''}>
          <div class="card-top">
            <span class="pill pill-accent">${esc(t.category)}</span>
            <button type="button" class="btn btn-ghost btn-sm" data-copy-term="${esc(t.id)}" style="min-height:26px;padding:0 10px;font-size:11px">Copy</button>
          </div>
          <h3>${esc(t.term)}</h3>
          <p>${esc(t.definition)}</p>
          ${t.whenToUse ? `<p style="font-size:12.5px"><strong>When to use:</strong> ${esc(t.whenToUse)}</p>` : ''}
          ${t.example ? `<pre class="prompt-output" style="min-height:0;max-height:110px;padding:10px 12px;font-size:11.5px;margin:2px 0">${esc(t.example)}</pre>` : ''}
          ${t.pitfall ? `<p style="font-size:12px;color:var(--warm)"><strong>Pitfall:</strong> ${esc(t.pitfall)}</p>` : ''}
          ${relHref ? `<div class="card-footer"><span class="pill pill-muted">${esc(t.id)}</span><a class="text-link" href="${esc(relHref)}">Deep Dive →</a></div>` : ''}
        </article>`;
      }).join('');

      grid.querySelectorAll('[data-copy-term]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = terms.find((x) => x.id === btn.dataset.copyTerm);
          if (item) copyText(`${item.term}\n${item.definition}\nExample: ${item.example || ''}`.trim(), `Copied "${item.term}"`);
        });
      });

      if (focusSlug) {
        const el = document.getElementById(`term-${focusSlug}`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    };

    document.getElementById('dictSearchInput').addEventListener('input', (e) => { state.dictSearch = e.target.value.trim(); draw(); });
    drawChips();
    draw();
  }

  // ═══ VIEW 5: PROMPT VAULT (+ Favorites + Deep Links) ═══
  function renderPromptsView() {
    const cats = ['All', 'Saved', ...Object.keys(CATS).filter((c) => PROMPTS.some((p) => p.cat === c))];

    mainEl.innerHTML = `
      <header class="page-header">
        <span class="eyebrow">Interactive Builder <span class="eyebrow-sep">/</span> Model-Adaptive</span>
        <h1>Master Prompt Vault (${PROMPTS.length})</h1>
        <p class="page-lead">All 29 original prompts modernized to be model-neutral plus ${Math.max(0, PROMPTS.length - 29)} new 2026 prompts spanning routing, <code>SKILL.md</code>, evals, RAG, multimodal, databases, APIs, DevOps, PRDs, SEO, support, sales, compliance, SQL, UI/UX, and leadership. Adapt any prompt cleanly for 6 model families.</p>
      </header>

      <div class="toolbar">
        <input type="search" id="promptSearchInput" placeholder="Search prompts by title, category, or tag..." value="${esc(state.promptSearch)}">
      </div>
      <div class="chip-row" id="promptCatChips"></div>
      <div id="promptsHost"></div>
    `;

    const drawChips = () => {
      const host = document.getElementById('promptCatChips');
      host.innerHTML = cats.map((c) => {
        const count = c === 'All' ? PROMPTS.length : c === 'Saved' ? state.favs.prompts.length : PROMPTS.filter((p) => p.cat === c).length;
        const prefix = c === 'All' ? '' : c === 'Saved' ? '★ ' : `${CATS[c]?.emoji || ''} `;
        return `<button type="button" class="chip ${state.promptCategory === c ? 'active' : ''}" data-cat="${esc(c)}">${prefix}${esc(c)} <span class="chip-count">${count}</span></button>`;
      }).join('');
      host.querySelectorAll('.chip').forEach((ch) => {
        ch.addEventListener('click', () => { state.promptCategory = ch.dataset.cat; drawChips(); draw(); });
      });
    };

    const draw = () => {
      const q = state.promptSearch.toLowerCase();
      const filtered = PROMPTS.filter((p) => {
        if (state.promptCategory === 'Saved' && !isFav('prompts', p.id)) return false;
        if (state.promptCategory !== 'All' && state.promptCategory !== 'Saved' && p.cat !== state.promptCategory) return false;
        if (!q) return true;
        return [p.title, p.desc, p.cat, ...(p.tags || [])].join(' ').toLowerCase().includes(q);
      });

      const host = document.getElementById('promptsHost');
      if (!filtered.length) {
        host.innerHTML = `<div class="empty-state">${state.promptCategory === 'Saved' ? 'No saved prompts yet — click ☆ on any prompt card to pin it.' : `No prompts found for "${esc(state.promptSearch || state.promptCategory)}".`}</div>`;
        return;
      }

      const byCat = {};
      filtered.forEach((p) => { (byCat[p.cat] ||= []).push(p); });

      host.innerHTML = Object.entries(byCat).map(([cat, list]) => `
        <section class="section-block">
          <div class="section-head">
            <div>
              <span class="eyebrow">${esc(CATS[cat]?.desc || '')}</span>
              <h2>${CATS[cat]?.emoji || ''} ${esc(cat)}</h2>
            </div>
            <span class="pill pill-muted">${list.length}</span>
          </div>
          <div class="card-grid">
            ${list.map((p) => {
              const diff = p.difficulty || 1;
              const dots = [1, 2, 3].map((n) => `<span class="diff-dot ${n <= diff ? 'filled' : ''}"></span>`).join('');
              const fav = isFav('prompts', p.id);
              return `<article class="card">
                <div class="card-top">
                  <span class="pill pill-accent">${esc(p.cat)}</span>
                  <div class="pill-row">
                    <span class="diff-dots" title="Difficulty ${diff}/3" aria-label="Difficulty ${diff} out of 3">${dots}</span>
                    <button type="button" class="fav-btn" data-fav-prompt="${esc(p.id)}" aria-pressed="${fav}" aria-label="${fav ? 'Remove bookmark' : 'Bookmark prompt'}" title="Save favorite">${fav ? '★' : '☆'}</button>
                  </div>
                </div>
                <h3>${esc(p.title)}</h3>
                <p>${esc(p.desc)}</p>
                <div class="pill-row">
                  ${(p.tags || []).slice(0, 3).map((t) => `<span class="pill pill-muted">${esc(t)}</span>`).join('')}
                </div>
                <div class="card-footer">
                  <span class="pill pill-muted">${p.fields.length} inputs</span>
                  <button type="button" class="btn btn-primary btn-sm" data-open-prompt="${esc(p.id)}">Build &amp; Adapt →</button>
                </div>
              </article>`;
            }).join('')}
          </div>
        </section>`).join('');

      host.querySelectorAll('[data-open-prompt]').forEach((btn) => {
        btn.addEventListener('click', () => openPromptModal(btn.dataset.openPrompt, true));
      });
      host.querySelectorAll('[data-fav-prompt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const added = toggleFav('prompts', btn.dataset.favPrompt);
          showToast(added ? 'Saved prompt to favorites' : 'Removed from favorites');
          drawChips();
          draw();
        });
      });
    };

    document.getElementById('promptSearchInput').addEventListener('input', (e) => { state.promptSearch = e.target.value.trim(); draw(); });
    drawChips();
    draw();
  }

  // ═══ VIEW 6: INTERACTIVE MODEL ROUTER ═══
  function recommendModels(r) {
    const byId = (id) => MODELS_DATA.models.find((m) => m.id === id);
    let primary = byId('claude-opus-5-6');
    let runnerUp = byId('gpt-6-2-sol');
    let worker = byId('muse-ember-1-1');
    let effort = 'output_config.effort = "medium" (raise to "high" on tricky edge cases).';
    let skills = ['model-router', 'prompt-architect'];

    if (r.privacy === 'open') {
      if (r.task === 'coding' || r.task === 'reasoning') {
        primary = byId('kimi-k3-1-pro');
        runnerUp = byId('deepseek-v4-1-flash');
        worker = byId('qwen4-35b-a3b');
        effort = 'Self-host K3.1 Pro weights for highest coding quality; use DeepSeek-V4.1-Flash reasoning_effort 60–100 for cheaper/384K-output runs.';
        skills = ['spec-driven-feature-builder', 'deep-code-review', 'eval-suite-designer'];
      } else if (r.latency === 'fast' || r.budget === 'low') {
        primary = byId('deepseek-v4-1-flash');
        runnerUp = byId('mistral-5-flash');
        worker = byId('gemma-4');
        effort = 'Disable thinking mode for temp=0 structured extraction; keep thinking on for complex synthesis.';
        skills = ['structured-data-extractor', 'context-compactor'];
      } else {
        primary = byId('mistral-large-4');
        runnerUp = byId('kimi-k3-1-pro');
        worker = byId('mistral-5-flash');
        effort = 'Verify license terms if >$1B annual revenue; pair with schema-enforced structured outputs.';
        skills = ['research-synthesizer', 'technical-writer-editor'];
      }
    } else if (r.privacy === 'eu') {
      primary = r.budget === 'low' ? byId('mistral-5-flash') : byId('mistral-large-4');
      runnerUp = byId('claude-sonnet-5-6');
      worker = byId('mistral-5-flash');
      effort = 'Use Mistral EU-sovereign endpoints or self-host weights; confirm commercial license terms.';
      skills = ['security-auditor', 'structured-data-extractor'];
    } else if (r.task === 'coding') {
      if (r.budget === 'max') {
        primary = byId('gpt-6-3-astra');
        runnerUp = byId('claude-opus-5-6');
        worker = byId('gpt-6-2-sol');
        effort = 'Use Responses API (no mode="pro" / "ultrafast"). Use Persistent reasoning for multi-hour hard bugs.';
      } else if (r.budget === 'low') {
        primary = byId('deepseek-v4-1-flash');
        runnerUp = byId('gpt-6-2-sol');
        worker = byId('muse-ember-1-1');
        effort = 'Use DeepSeek-V4.1-Flash off-peak when batchable; escalate failing PRs to GPT-6.2 Sol or Opus 5.6.';
      } else {
        primary = byId('claude-opus-5-6');
        runnerUp = byId('claude-sonnet-5-6');
        worker = byId('gpt-6-2-sol');
        effort = 'Opus 5.6 effort="medium", max_tokens=128000 streamed, 1h prompt caching for slow test loops.';
      }
      skills = ['spec-driven-feature-builder', 'deep-code-review', 'root-cause-debugger'];
    } else if (r.task === 'extraction') {
      primary = r.budget === 'max' ? byId('claude-sonnet-5-6') : byId('muse-ember-1-1');
      runnerUp = byId('gpt-6-luna');
      worker = byId('claude-haiku-5-5');
      effort = 'Use native JSON Schema / Structured Outputs + explicit null policy. Add 1–2 few-shot examples.';
      skills = ['structured-data-extractor', 'eval-suite-designer'];
    } else if (r.task === 'multimodal') {
      primary = r.budget === 'max' ? byId('gpt-6-3-astra') : byId('gemini-4-neon');
      runnerUp = byId('gpt-6-1-terra');
      worker = byId('gemini-helium');
      effort = 'Pass audio/video natively (no lossy pre-transcription) on Astra or Gemini 4.';
      skills = ['research-synthesizer', 'context-compactor'];
    } else if (r.task === 'writing') {
      primary = r.budget === 'low' ? byId('claude-sonnet-5-6') : byId('claude-opus-5-6');
      runnerUp = byId('gpt-6-2-sol');
      worker = byId('gemini-helium');
      effort = 'Give explicit audience + tone samples + completeness bar (avoid banning detail on legal/RFC docs).';
      skills = ['technical-writer-editor', 'prompt-architect'];
    } else if (r.task === 'research') {
      primary = r.budget === 'low' ? byId('gemini-helium') : byId('gemini-4-carbon');
      runnerUp = byId('claude-opus-5-6');
      worker = byId('muse-ember-1-1');
      effort = 'Supply a numbered report outline on Gemini 4 so thinking tokens reserve room for output depth.';
      skills = ['research-synthesizer', 'context-compactor'];
    }

    if (r.latency === 'fast' && primary && primary.speed === 'Deliberate') {
      primary = byId('gemini-helium') || byId('claude-sonnet-5-6');
    }
    return { primary, runnerUp, worker, effort, skills };
  }

  function renderRouterView() {
    mainEl.innerHTML = `
      <header class="page-header">
        <span class="eyebrow">Decision Tool <span class="eyebrow-sep">/</span> Cost Estimator</span>
        <h1>Interactive Model Router</h1>
        <p class="page-lead">Match your workload, hosting boundary, budget, and latency target to the right primary model, cheap worker/subagent tier, API tuning advice, and monthly cost estimate.</p>
      </header>

      <div class="router-grid">
        <section class="router-panel" aria-label="Routing inputs">
          <div class="form-group">
            <label for="rtTask">Primary Task</label>
            <select id="rtTask">
              <option value="coding">Autonomous Coding / PR Reviews</option>
              <option value="reasoning">Deep Analysis / Strategy / Math</option>
              <option value="writing">Writing, Docs, Emails, Legal Depth</option>
              <option value="research">Long-Context Research &amp; Synthesis</option>
              <option value="multimodal">Multimodal (Audio / Video / Vision)</option>
              <option value="extraction">High-Volume Routing / JSON Extraction</option>
            </select>
          </div>
          <div class="form-group">
            <label for="rtPrivacy">Hosting &amp; Privacy</label>
            <select id="rtPrivacy">
              <option value="closed">Closed APIs Allowed (Global)</option>
              <option value="eu">EU / Sovereign Preference</option>
              <option value="open">Must Self-Host Open Weights</option>
            </select>
          </div>
          <div class="form-group">
            <label for="rtBudget">Cost / Quality Target</label>
            <select id="rtBudget">
              <option value="low">Lowest Cost First</option>
              <option value="balanced">Balanced (Best Value)</option>
              <option value="max">Maximum Quality First</option>
            </select>
          </div>
          <div class="form-group">
            <label for="rtLatency">Latency Need</label>
            <select id="rtLatency">
              <option value="normal">Standard / Async OK</option>
              <option value="fast">Interactive / Low Latency</option>
            </select>
          </div>
          <div class="form-group router-num-row">
            <div><label for="rtInM">Input M Tokens / Mo</label><input type="number" id="rtInM" min="0" step="1" value="${state.router.inM}"></div>
            <div><label for="rtOutM">Output M Tokens / Mo</label><input type="number" id="rtOutM" min="0" step="1" value="${state.router.outM}"></div>
          </div>
        </section>

        <section class="router-panel" id="routerResultHost" aria-live="polite"></section>
      </div>
    `;

    ['rtTask', 'rtPrivacy', 'rtBudget', 'rtLatency', 'rtInM', 'rtOutM'].forEach((id) => {
      const el = document.getElementById(id);
      if (id === 'rtTask') el.value = state.router.task;
      if (id === 'rtPrivacy') el.value = state.router.privacy;
      if (id === 'rtBudget') el.value = state.router.budget;
      if (id === 'rtLatency') el.value = state.router.latency;
      el.addEventListener('input', () => {
        state.router.task = document.getElementById('rtTask').value;
        state.router.privacy = document.getElementById('rtPrivacy').value;
        state.router.budget = document.getElementById('rtBudget').value;
        state.router.latency = document.getElementById('rtLatency').value;
        state.router.inM = Math.max(0, Number(document.getElementById('rtInM').value) || 0);
        state.router.outM = Math.max(0, Number(document.getElementById('rtOutM').value) || 0);
        drawResult();
      });
    });

    const calcCost = (model, inM, outM) => (!model || model.inputPrice == null || model.outputPrice == null)
      ? 'Self-host / TBD'
      : `$${(inM * model.inputPrice + outM * model.outputPrice).toFixed(2)}`;

    const drawResult = () => {
      const rec = recommendModels(state.router);
      const flagship = MODELS_DATA.models.find((m) => m.id === 'gpt-6-3-astra');
      const docSlug = rec.primary?.docPath?.replace(/^models\/|\.md$/g, '') || '';
      document.getElementById('routerResultHost').innerHTML = `
        <div class="rec-hero">
          <span class="pill pill-accent">Recommended Primary · ${esc(rec.primary?.tier || '')}</span>
          <div class="rec-model-name">${esc(rec.primary?.name || 'Claude Opus 5.6')}</div>
          <p style="margin:0 0 12px;color:var(--ink-2);font-size:13.5px">${esc(rec.primary?.summary || '')}</p>
          <div class="pill-row">
            <span class="pill">${esc(rec.primary?.weights || '')}</span>
            <span class="pill">Context: ${esc(rec.primary?.contextWindow || '')}</span>
            <span class="pill">Rate: ${esc(rec.primary?.priceDisplay || '')}</span>
          </div>
          <div style="margin-top:14px"><a class="btn btn-primary btn-sm" href="#/models/${esc(docSlug)}">Read Usage Playbook →</a></div>
        </div>

        <p style="font-size:13.5px;margin:0 0 10px"><strong>Runner-up:</strong> ${esc(rec.runnerUp?.name || '—')} (${esc(rec.runnerUp?.priceDisplay || '')}) · <strong>Subagent tier:</strong> ${esc(rec.worker?.name || '—')} (${esc(rec.worker?.priceDisplay || '')})</p>
        <p style="font-size:13.5px;color:var(--ink-2);margin:0 0 16px"><strong>Tuning tip:</strong> ${esc(rec.effort)}</p>

        <div class="cost-compare-grid">
          <div class="cost-box"><span>All-Flagship (GPT-6.3 Astra)</span><strong>${calcCost(flagship, state.router.inM, state.router.outM)}</strong></div>
          <div class="cost-box highlight"><span>Recommended Primary</span><strong>${calcCost(rec.primary, state.router.inM, state.router.outM)}</strong></div>
          <div class="cost-box"><span>Subagent / Worker Tier</span><strong>${calcCost(rec.worker, state.router.inM, state.router.outM)}</strong></div>
        </div>

        <div style="margin-top:18px">
          <span class="field-label-text">Companion SKILL.md Files</span>
          <div class="pill-row">
            ${rec.skills.map((s) => `<a class="btn btn-ghost btn-sm" href="#/skills/${esc(s)}">${esc(s)}</a>`).join('')}
          </div>
        </div>`;
    };
    drawResult();
  }

  // ═══ PROMPT BUILDER MODAL ═══
  function syncModalFavBtn() {
    const favBtn = document.getElementById('promptFavBtn');
    const fav = state.currentPrompt ? isFav('prompts', state.currentPrompt.id) : false;
    favBtn.setAttribute('aria-pressed', String(fav));
    favBtn.textContent = fav ? '★' : '☆';
  }

  function openPromptModal(id, updateHash = true) {
    const p = PROMPTS.find((x) => x.id === id);
    if (!p) return;
    state.currentPrompt = p;
    state.currentAdapter = 'universal';
    state.rawGenerated = '';

    if (updateHash && location.hash !== `#/prompts/${p.id}`) {
      history.replaceState(null, '', `#/prompts/${p.id}`);
    }

    document.getElementById('promptDialogEyebrow').textContent = `${CATS[p.cat]?.emoji || ''} ${p.cat}`;
    document.getElementById('promptDialogTitle').textContent = p.title;
    document.getElementById('promptDialogDesc').textContent = p.desc;
    syncModalFavBtn();

    const tipEl = document.getElementById('promptDialogTip');
    tipEl.innerHTML = '';
    const strong = document.createElement('strong');
    strong.textContent = 'Why this works: ';
    tipEl.append(strong, document.createTextNode(p.tip));

    const fieldsHost = document.getElementById('promptFields');
    fieldsHost.innerHTML = p.fields.map((f) => {
      const req = f.req ? '<span class="req-mark">*</span>' : '';
      const hint = f.hint ? `<span class="field-hint">${esc(f.hint)}</span>` : '';
      const label = `<label for="f_${esc(f.id)}">${esc(f.label)}${req}${hint}</label>`;
      if (f.type === 'select') return `<div class="form-group">${label}<select id="f_${esc(f.id)}">${f.options.map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join('')}</select></div>`;
      if (f.type === 'textarea') return `<div class="form-group">${label}<textarea id="f_${esc(f.id)}" rows="3" placeholder="${esc(f.placeholder || '')}"></textarea></div>`;
      return `<div class="form-group">${label}<input type="text" id="f_${esc(f.id)}" placeholder="${esc(f.placeholder || '')}"></div>`;
    }).join('');

    const pillsHost = document.getElementById('adapterPills');
    pillsHost.innerHTML = MODELS_DATA.adapterProfiles.map((prof) =>
      `<button type="button" class="adapter-pill" data-adapter="${esc(prof.id)}" aria-pressed="${prof.id === 'universal'}">${esc(prof.shortLabel)}</button>`
    ).join('');
    pillsHost.querySelectorAll('.adapter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.currentAdapter = btn.dataset.adapter;
        pillsHost.querySelectorAll('.adapter-pill').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        updateAdapterNotes();
        if (state.rawGenerated) renderAdaptedOutput(false);
      });
    });

    updateAdapterNotes();
    const out = document.getElementById('promptOutput');
    out.textContent = '';
    const ph = document.createElement('span');
    ph.className = 'placeholder-msg';
    ph.textContent = 'Fill required fields above, then click Generate Prompt.';
    out.appendChild(ph);
    out.classList.remove('has-content');
    document.getElementById('tokenCount').textContent = '';

    if (!promptDialog.open) promptDialog.showModal();
  }

  function updateAdapterNotes() {
    const prof = MODELS_DATA.adapterProfiles.find((x) => x.id === state.currentAdapter) || MODELS_DATA.adapterProfiles[0];
    document.getElementById('adapterHint').textContent = prof?.name || '';
    const notesEl = document.getElementById('tuningNotes');
    notesEl.innerHTML = '';
    if (!prof) return;
    const lead = document.createElement('strong');
    lead.textContent = `${prof.name} — ${prof.effortHint}`;
    const ul = document.createElement('ul');
    (prof.keyRules || []).forEach((r) => { const li = document.createElement('li'); li.textContent = r; ul.appendChild(li); });
    notesEl.append(lead, ul);
  }

  function renderAdaptedOutput(validate = true) {
    const p = state.currentPrompt;
    if (!p) return;
    const values = {};
    let hasErr = false;
    p.fields.forEach((f) => {
      const el = document.getElementById(`f_${f.id}`);
      const val = el ? el.value.trim() : '';
      values[f.id] = val;
      if (validate && f.req && !val) {
        el?.classList.add('field-error');
        setTimeout(() => el?.classList.remove('field-error'), 2200);
        hasErr = true;
      }
    });
    if (hasErr) { showToast('Please fill all required (*) fields'); return; }

    const base = p.template(values);
    const adapted = adaptPromptForModel(base, state.currentAdapter, p);
    state.rawGenerated = adapted.text;

    const out = document.getElementById('promptOutput');
    out.innerHTML = esc(adapted.text)
      .replace(/^((?:###|===)[^\n]*)$/gm, '<span class="hl-head">$1</span>')
      .replace(/\*\*([^*\n]{1,80})\*\*/g, '<span class="hl-head">**$1**</span>')
      .replace(/\[([^\]\n]{1,48})\]/g, '<span class="hl-var">[$1]</span>');
    out.classList.add('has-content');

    if (adapted.apiNotes?.length) {
      const notesEl = document.getElementById('tuningNotes');
      notesEl.innerHTML = '';
      const heading = document.createElement('strong');
      heading.textContent = `Recommended API & Effort Settings (${state.currentAdapter.toUpperCase()}):`;
      const ul = document.createElement('ul');
      adapted.apiNotes.forEach((n) => { const li = document.createElement('li'); li.textContent = n; ul.appendChild(li); });
      notesEl.append(heading, ul);
    }

    const tokens = Math.round(adapted.text.split(/\s+/).length * 1.3);
    document.getElementById('tokenCount').textContent = `~${tokens} tokens`;
  }

  wireTablist(document.getElementById('modalOutputTabs'));
  promptDialog.addEventListener('close', () => {
    if (/^#\/prompts\/.+/.test(location.hash)) history.replaceState(null, '', '#/prompts');
  });
  document.getElementById('promptDialogClose').addEventListener('click', () => promptDialog.close());
  document.getElementById('promptFavBtn').addEventListener('click', () => {
    if (!state.currentPrompt) return;
    const added = toggleFav('prompts', state.currentPrompt.id);
    syncModalFavBtn();
    showToast(added ? 'Saved prompt to favorites' : 'Removed from favorites');
    if (parseRoute().page === 'prompts') renderPromptsView();
  });
  document.getElementById('promptShareBtn').addEventListener('click', () => {
    if (!state.currentPrompt) return;
    const url = `${location.origin}${location.pathname}#/prompts/${state.currentPrompt.id}`;
    copyText(url, 'Copied direct link to prompt');
  });
  document.getElementById('generatePromptBtn').addEventListener('click', () => renderAdaptedOutput(true));
  document.getElementById('copyPromptBtn').addEventListener('click', () => {
    if (!state.rawGenerated) { showToast('Generate a prompt first'); return; }
    copyText(state.rawGenerated, 'Copied adapted prompt');
  });
  document.getElementById('downloadPromptBtn').addEventListener('click', () => {
    if (!state.rawGenerated) { showToast('Generate a prompt first'); return; }
    downloadFile(`${state.currentPrompt.id}-${state.currentAdapter}.md`, `# ${state.currentPrompt.title} (${state.currentAdapter})\n\n${state.rawGenerated}\n`);
  });
  document.getElementById('resetPromptBtn').addEventListener('click', () => {
    if (!state.currentPrompt) return;
    state.currentPrompt.fields.forEach((f) => {
      const el = document.getElementById(`f_${f.id}`);
      if (el) el.value = f.type === 'select' ? el.options[0]?.value : '';
    });
    state.rawGenerated = '';
    const out = document.getElementById('promptOutput');
    out.textContent = '';
    const ph = document.createElement('span');
    ph.className = 'placeholder-msg';
    ph.textContent = 'Fill required fields above, then click Generate Prompt.';
    out.appendChild(ph);
    out.classList.remove('has-content');
    document.getElementById('tokenCount').textContent = '';
  });

  // ═══ GLOBAL QUICK SEARCH (Cmd+K / Ctrl+K / '/' + Arrow nav) ═══
  let suppressSearchReopenUntil = 0;

  function openSearch() {
    if (Date.now() < suppressSearchReopenUntil) return;
    document.getElementById('globalSearchInput').value = '';
    drawSearchResults('');
    if (!searchDialog.open) searchDialog.showModal();
  }

  function highlightSearchSelection() {
    const btns = Array.from(document.querySelectorAll('#globalSearchResults .search-result-item'));
    btns.forEach((b, idx) => b.classList.toggle('is-selected', idx === state.searchActiveIdx));
    btns[state.searchActiveIdx]?.scrollIntoView({ block: 'nearest' });
  }

  function drawSearchResults(query) {
    const q = query.trim().toLowerCase();
    const host = document.getElementById('globalSearchResults');
    const items = [];

    MODELS_DATA.models.forEach((m) => {
      if (!q || `${m.name} ${m.provider} ${m.tier} ${m.summary}`.toLowerCase().includes(q)) {
        const slug = m.docPath.replace(/^models\/|\.md$/g, '');
        items.push({ group: 'Models', title: m.name, sub: `${m.provider} · ${m.priceDisplay} · ${m.weights}`, action: () => { location.hash = `#/models/${slug}`; } });
      }
    });
    GUIDES.forEach((g) => {
      if (!q || `${g.title} ${g.summary} ${g.category}`.toLowerCase().includes(q)) {
        items.push({ group: 'Guides', title: g.title, sub: `${g.category} · ${g.readTime}`, action: () => { location.hash = `#/guides/${g.id}`; } });
      }
    });
    (GLOSSARY.terms || []).forEach((t) => {
      if (q && `${t.term} ${t.category} ${t.definition} ${t.pitfall || ''}`.toLowerCase().includes(q)) {
        items.push({ group: 'Dictionary', title: t.term, sub: `${t.category} · Encyclopedia`, action: () => { state.dictCategory = 'All'; state.dictSearch = ''; location.hash = `#/dictionary/${t.id}`; } });
      }
    });
    SKILLS.forEach((s) => {
      if (!q || `${s.name} ${s.title} ${s.description}`.toLowerCase().includes(q)) {
        items.push({ group: 'Agent Skills', title: s.title, sub: `SKILL.md · ${s.name}`, action: () => { location.hash = `#/skills/${s.id}`; } });
      }
    });
    PROMPTS.forEach((p) => {
      if (!q || `${p.title} ${p.desc} ${p.cat} ${(p.tags || []).join(' ')}`.toLowerCase().includes(q)) {
        items.push({ group: 'Prompts', title: p.title, sub: `${p.cat} · ${p.fields.length} inputs`, action: () => { location.hash = `#/prompts/${p.id}`; } });
      }
    });

    const sliced = q ? items.slice(0, 20) : items.slice(0, 12);
    state.searchItems = sliced;
    state.searchActiveIdx = sliced.length ? 0 : -1;

    if (!sliced.length) {
      host.innerHTML = `<div class="empty-state" style="padding:28px">No results for "${esc(query)}".</div>`;
      return;
    }

    let lastGroup = '';
    host.innerHTML = '';
    sliced.forEach((it, idx) => {
      if (it.group !== lastGroup) {
        lastGroup = it.group;
        const lbl = document.createElement('div');
        lbl.className = 'search-group-label';
        lbl.textContent = it.group;
        host.appendChild(lbl);
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `search-result-item${idx === 0 ? ' is-selected' : ''}`;
      const left = document.createElement('div');
      const strong = document.createElement('strong');
      strong.textContent = it.title;
      const sub = document.createElement('span');
      sub.className = 'search-result-sub';
      sub.textContent = it.sub;
      left.append(strong, sub);
      const arrow = document.createElement('span');
      arrow.style.color = 'var(--ink-3)';
      arrow.textContent = '→';
      btn.append(left, arrow);
      btn.addEventListener('click', () => {
        suppressSearchReopenUntil = Date.now() + 250;
        searchDialog.close();
        it.action();
      });
      host.appendChild(btn);
    });
  }

  document.getElementById('globalSearchTrigger').addEventListener('click', openSearch);
  document.getElementById('searchDialogClose').addEventListener('click', () => searchDialog.close());
  const searchInput = document.getElementById('globalSearchInput');
  searchInput.addEventListener('input', (e) => drawSearchResults(e.target.value));
  searchInput.addEventListener('keydown', (e) => {
    if (!state.searchItems.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      state.searchActiveIdx = (state.searchActiveIdx + 1) % state.searchItems.length;
      highlightSearchSelection();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      state.searchActiveIdx = (state.searchActiveIdx - 1 + state.searchItems.length) % state.searchItems.length;
      highlightSearchSelection();
    } else if (e.key === 'Enter' && state.searchActiveIdx >= 0) {
      e.preventDefault();
      e.stopPropagation();
      const item = state.searchItems[state.searchActiveIdx];
      suppressSearchReopenUntil = Date.now() + 350;
      searchDialog.close();
      item?.action();
    }
  });

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearch();
      return;
    }
    if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName) && !promptDialog.open && !searchDialog.open && !compareDialog.open) {
      e.preventDefault();
      openSearch();
    }
  });

  // ═══ SCROLL-AWARE BACK TO TOP ═══
  const backToTopBtn = document.getElementById('backToTopBtn');
  const topSentinel = document.getElementById('topSentinel');
  if (backToTopBtn && topSentinel && 'IntersectionObserver' in window) {
    const topObserver = new IntersectionObserver((entries) => {
      const scrolledPast = !entries[0].isIntersecting;
      document.body.classList.toggle('is-scrolled', scrolledPast);
      if (!scrolledPast && document.activeElement === backToTopBtn) mainEl.focus({ preventScroll: true });
    }, { threshold: 0 });
    topObserver.observe(topSentinel);
  }
  backToTopBtn?.addEventListener('click', () => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    mainEl.focus({ preventScroll: true });
  });

  renderRoute();
})();
