(() => {
  const site = SITE_CONTENT;
  const page = document.body.dataset.page;
  const root = document.body.dataset.root || '.';
  const localFile = location.protocol === 'file:';
  const routes = {
    home: ['首页', ''], archive: ['归档', 'archive/'], tags: ['标签', 'tags/'],
    about: ['关于', 'cv/'], projects: ['项目', 'projects.html'], notes: ['经验', 'notes.html'],
  };
  const main = document.getElementById('main');
  const params = new URLSearchParams(location.search);
  const dateValue = (entry) => /^\d{4}-\d{2}-\d{2}$/.test(entry.date) ? entry.date : '';
  const entries = [...site.entries].sort((a, b) => dateValue(b).localeCompare(dateValue(a)));
  const current = page === 'entry' ? entries.find((entry) => entry.id === params.get('id')) : null;
  const names = (entry) => [...new Set([routes[entry.type][0], ...entry.tags])];
  const iconPaths = {
    archive: 'M4 9h16v11H4zM3 5h18v4H3zM9 13h6',
    tags: 'M3 4h8l10 10-7 7L4 11z M8 8h.01',
    about: 'M12 12a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2zM4.6 21a7.4 7.4 0 0 1 14.8 0',
    search: 'M15.8 15.8 21 21M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z',
    moon: 'M21 13.2A9 9 0 1 1 10.8 3 7.1 7.1 0 0 0 21 13.2z',
    sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19',
    close: 'm6 6 12 12M18 6 6 18',
  };

  function route(key) {
    const path = routes[key][1];
    return `${root}/${path}${localFile && (path === '' || path.endsWith('/')) ? 'index.html' : ''}`;
  }

  const entryUrl = (id) => `${root}/entry.html?id=${encodeURIComponent(id)}`;
  const tagUrl = (tag) => `${route('tags')}${tag ? `?tag=${encodeURIComponent(tag)}` : ''}`;

  function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    node.append(...children.flat().filter((value) => value != null));
    return node;
  }

  function icon(name) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    for (const [key, value] of Object.entries({ viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.55', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', focusable: 'false' })) {
      svg.setAttribute(key, value);
    }
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', iconPaths[name]);
    svg.append(path);
    return svg;
  }

  const link = (href, caption, attrs = {}) => el('a', { href, ...attrs }, caption);
  const hiddenHeading = (title) => el('h1', { class: 'sr-only' }, title);
  const dot = () => el('span', { class: 'meta-separator', 'aria-hidden': 'true' }, '·');

  function contactHref(input) {
    try {
      const url = new URL(input);
      return ['https:', 'http:', 'mailto:'].includes(url.protocol) ? url.href : '';
    } catch {
      return '';
    }
  }

  function profileLinks() {
    return site.profile.links.map(({ label, url }) => {
      const href = contactHref(url);
      return href ? link(href, label) : el('span', { title: '待补充' }, label);
    });
  }

  function setTheme(toggle) {
    const system = matchMedia('(prefers-color-scheme: dark)');
    let explicit;
    try { explicit = localStorage.getItem('fieldnotes-theme'); } catch { /* Storage can be unavailable. */ }
    const update = () => {
      const dark = explicit === 'dark' || (explicit !== 'light' && system.matches);
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
      toggle.replaceChildren(icon(dark ? 'sun' : 'moon'));
      toggle.setAttribute('aria-label', dark ? '切换到浅色模式' : '切换到深色模式');
      toggle.setAttribute('aria-pressed', String(dark));
    };
    update();
    toggle.addEventListener('click', () => {
      explicit = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('fieldnotes-theme', explicit); } catch { /* Keep the choice for this page. */ }
      update();
    });
    system.addEventListener('change', update);
  }

  function setupSearch(trigger) {
    const input = el('input', { type: 'search', 'aria-label': '搜索标题和正文', placeholder: '搜索标题和正文', autocomplete: 'off' });
    input.autofocus = true;
    const close = el('button', { type: 'button', class: 'icon-control', 'aria-label': '关闭搜索', title: '关闭搜索' }, icon('close'));
    const results = el('ul', { class: 'search-results', 'aria-label': '搜索结果' });
    const status = el('p', { class: 'sr-only', 'aria-live': 'polite' });
    const dialog = el('dialog', { class: 'search-dialog', 'aria-label': '搜索文章' },
      el('div', { class: 'search-bar' }, icon('search'), input, close), results, status,
    );
    const catalog = entries.map((entry) => [entry, [entry.title, entry.summary, ...names(entry),
      ...entry.sections.flatMap(({ title, paragraphs }) => [title, ...paragraphs]),
    ].join(' ').toLocaleLowerCase()]);

    function refresh() {
      const query = input.value.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
      const found = catalog.filter(([, text]) => query.every((word) => text.includes(word)));
      status.textContent = `找到 ${found.length} 条记录`;
      results.replaceChildren(...(found.length
        ? found.map(([entry]) => el('li', {}, link(entryUrl(entry.id), entry.title)))
        : [el('li', { class: 'search-empty' }, '没有找到符合条件的文章。')]));
    }

    function open() {
      if (dialog.open) return;
      input.value = '';
      refresh();
      dialog.showModal();
      input.focus();
    }

    document.body.append(dialog);
    trigger.addEventListener('click', open);
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
      const rect = dialog.getBoundingClientRect();
      if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
    });
    input.addEventListener('input', refresh);
    dialog.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        dialog.close();
        return;
      }
      const options = [...results.querySelectorAll('a')];
      if (!options.length) return;
      const index = options.indexOf(document.activeElement);
      if (event.key === 'Enter' && document.activeElement === input) {
        event.preventDefault();
        options[0].click();
      } else if (event.key === 'ArrowDown' || (event.key === 'ArrowUp' && index >= 0)) {
        event.preventDefault();
        const next = event.key === 'ArrowDown' ? options[Math.min(index + 1, options.length - 1)] : options[index - 1] || input;
        next.focus();
      }
    });
    document.addEventListener('keydown', (event) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey || event.target.closest?.('input, textarea, [contenteditable]')) return;
      event.preventDefault();
      open();
    });
  }

  function mountShell() {
    document.title = page === 'home' ? site.name : `${current?.title || routes[page]?.[0] || '详情'} · ${site.name}`;
    document.querySelector('meta[name="description"]')?.setAttribute('content', site.intro);
    if (page === 'about') return;

    const search = el('button', { type: 'button', class: 'icon-control', 'aria-label': '搜索文章', title: '搜索文章 (/)' }, icon('search'));
    const theme = el('button', { type: 'button', class: 'icon-control', title: '切换明暗模式' });
    const nav = el('nav', { class: 'site-nav', 'aria-label': '主导航' },
      ['archive', 'tags', 'about'].map((key) => link(route(key), icon(key), {
        class: 'icon-control', title: routes[key][0], 'aria-label': routes[key][0],
        ...(page === key ? { 'aria-current': 'page' } : {}),
      })), search, theme,
    );
    document.getElementById('site-header').append(link(route('home'), site.name, { class: 'brand', title: '首页' }), nav);
    document.getElementById('site-footer').append(
      el('div', { class: 'footer-name' }, site.name, ' · 个人博客'),
      el('div', { class: 'footer-links' }, profileLinks()),
      link('#site-header', '回到顶部 ↑', { class: 'back-top' }),
    );
    setTheme(theme);
    setupSearch(search);
  }

  function dateMark(entry, short = false) {
    const value = dateValue(entry);
    return value ? el('time', { datetime: value }, (short ? value.slice(5) : value).replaceAll('-', '.'))
      : el('span', { class: 'undated' }, short ? '—' : '日期待定');
  }

  function metadata(entry, detail = false) {
    const parts = [dateMark(entry), ...names(entry).map((tag) => link(tagUrl(tag), tag))];
    if (detail) {
      const characters = entry.sections.reduce((length, section) => length + section.paragraphs.join('').length, 0);
      parts.push(el('span', {}, `约 ${Math.max(1, Math.ceil(characters / 360))} 分钟`));
    }
    if (entry.placeholder) parts.push(el('span', {}, '占位'));
    return el('div', { class: 'entry-meta' }, parts.flatMap((part, index) => index ? [dot(), part] : [part]));
  }

  function postList(items) {
    return items.length ? el('ul', { class: 'posts' }, items.map((entry) => {
      const titleId = `title-${entry.id}`;
      return el('li', {}, el('a', { href: entryUrl(entry.id), class: 'post-link', 'aria-labelledby': titleId },
        el('h2', { id: titleId }, entry.title), entry.summary ? el('p', {}, entry.summary) : null,
      ), metadata(entry));
    })) : el('p', { class: 'empty' }, '暂时没有记录。');
  }

  function renderTags() {
    const selected = params.get('tag') || '';
    const counts = new Map();
    for (const entry of entries) for (const name of names(entry)) counts.set(name, (counts.get(name) || 0) + 1);
    const ordered = [...counts.keys()].sort((a, b) => {
      const rank = (tag) => tag === '项目' ? 0 : tag === '经验' ? 1 : 2;
      return rank(a) - rank(b) || counts.get(b) - counts.get(a);
    });
    const label = (tag, count) => link(tagUrl(tag), [tag || '全部', ' ', el('span', {}, String(count))], tag === selected ? { 'aria-current': 'page' } : {});
    main.append(hiddenHeading('标签'), el('nav', { class: 'tag-index', 'aria-label': '按标签筛选' },
      label('', entries.length), ordered.map((tag) => label(tag, counts.get(tag))),
    ), postList(selected ? entries.filter((entry) => names(entry).includes(selected)) : entries));
  }

  function renderArchive() {
    const requestedType = params.get('type');
    const type = ['projects', 'notes'].includes(requestedType) ? requestedType : '';
    const tag = params.get('tag');
    const groups = new Map();
    for (const entry of entries) {
      if ((type && entry.type !== type) || (tag && !names(entry).includes(tag))) continue;
      const year = dateValue(entry).slice(0, 4) || '日期待定';
      if (!groups.has(year)) groups.set(year, []);
      groups.get(year).push(entry);
    }
    main.append(hiddenHeading('归档'));
    if (!groups.size) main.append(el('p', { class: 'empty' }, '没有符合条件的记录。 ', link(route('archive'), '查看全部')));
    main.append(...Array.from(groups, ([year, items]) => el('section', { class: 'archive-group' },
      el('h2', {}, year), el('ul', {}, items.map((entry) => el('li', {}, dateMark(entry, true), link(entryUrl(entry.id), entry.title)))),
    )));
  }

  function renderEntry() {
    if (!current) {
      main.append(el('section', { class: 'entry-heading' }, el('h1', {}, '找不到这条记录'), el('p', {}, link(route('archive'), '回到归档'))));
      return;
    }

    const index = entries.indexOf(current);
    const adjacent = (entry, label) => entry
      ? link(entryUrl(entry.id), [el('span', {}, label), el('strong', {}, entry.title)]) : el('span');
    main.append(el('article', { class: 'article' },
      el('header', { class: 'entry-heading' }, el('h1', {}, current.title), metadata(current, true)),
      el('div', { class: 'prose' },
        current.placeholder ? el('p', { class: 'editor-note' }, '这是一条占位记录，正文待补充。') : null,
        current.sections.map(({ title, paragraphs }) => el('section', {},
          title ? el('h2', {}, title) : null, paragraphs.map((paragraph) => el('p', {}, paragraph)),
        )),
      ),
    ));
    if (entries.length > 1) main.append(el('nav', { class: 'post-nav', 'aria-label': '相邻文章' },
      adjacent(entries[index - 1], '上一篇'), adjacent(entries[index + 1], '下一篇'),
    ));
  }

  function renderAbout() {
    const profile = site.profile;
    document.getElementById('site-header').hidden = true;
    document.getElementById('site-footer').hidden = true;
    const photo = profile.portrait;
    const image = typeof photo === 'string' && /^assets\/[\w./-]+$/.test(photo) && !photo.includes('..')
      ? el('img', { class: 'profile-photo', src: `${root}/${photo}`, width: '250', height: '250', alt: profile.name })
      : el('div', { class: 'profile-photo profile-placeholder' }, '照片待补充');
    main.append(el('div', { class: 'profile-top' }, el('div', { class: 'profile-copy' },
      el('h1', {}, profile.name),
      el('p', { class: 'profile-contact' }, profile.contact || '联系方式待补充'),
      el('p', {}, profile.bio),
      el('p', {}, site.intro),
      el('nav', { class: 'profile-links', 'aria-label': '个人链接' }, [link(route('home'), '博客'), ...profileLinks()].flatMap((item, index) => index ? [' / ', item] : [item])),
    ), image),
    el('section', { class: 'profile-section' }, el('h2', {}, '近期关注'), el('p', {}, profile.focus)),
    el('section', { class: 'profile-section' }, el('h2', {}, '经历'), el('p', {}, profile.experience || '个人经历待补充。')));
  }

  mountShell();
  switch (page) {
    case 'home': main.append(hiddenHeading(site.name), postList(entries)); break;
    case 'projects': case 'notes': main.append(hiddenHeading(routes[page][0]), postList(entries.filter((entry) => entry.type === page))); break;
    case 'archive': renderArchive(); break;
    case 'tags': renderTags(); break;
    case 'entry': renderEntry(); break;
    case 'about': renderAbout(); break;
  }
})();
