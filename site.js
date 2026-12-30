(() => {
  const site = SITE_CONTENT;
  const routes = {
    home: { label: '首页', file: './index.html' },
    projects: { label: '项目', file: './projects.html', number: '01', english: 'PROJECTS', description: '从想法、尝试和取舍，到最后做成的东西。' },
    notes: { label: '经验', file: './notes.html', number: '02', english: 'NOTES', description: '做过之后才知道的事，以及下次还想用的方法。' },
    archive: { label: '归档', file: './archive.html', number: '03', english: 'ARCHIVE', description: '在同一个地方回看项目与经验，也可以按类别和标签查找。' },
    about: { label: '关于', file: './about.html', number: '04', english: 'ABOUT' },
  };
  const page = document.body.dataset.page;
  const params = new URLSearchParams(location.search);
  const main = document.getElementById('main');
  const dateValue = (entry) => /^\d{4}-\d{2}-\d{2}$/.test(entry.date) ? entry.date : '';
  const entries = [...site.entries].sort((a, b) => dateValue(b).localeCompare(dateValue(a)));
  const current = page === 'entry' ? entries.find((entry) => entry.id === params.get('id')) : null;

  function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    node.append(...children.flat().filter((value) => value != null));
    return node;
  }

  const label = (text, className = '') => el('span', { class: `micro ${className}`.trim() }, text);
  const arrow = (symbol = '↗') => el('span', { class: 'arrow', 'aria-hidden': 'true' }, symbol);
  const badge = (text = '占位') => el('span', { class: 'badge' }, text);
  const dot = () => el('span', { class: 'dot', 'aria-hidden': 'true' });
  const icon = (name, className = '') => el('img', { class: className, src: `./assets/${name}.svg`, alt: '', width: '32', height: '32' });
  const entryUrl = (id) => `./entry.html?id=${encodeURIComponent(id)}`;
  const byType = (type) => entries.filter((entry) => entry.type === type);

  function archiveUrl(type = '', tag = '') {
    const query = new URLSearchParams();
    if (type) query.set('type', type);
    if (tag) query.set('tag', tag);
    const search = query.toString();
    return `${routes.archive.file}${search ? `?${search}` : ''}`;
  }

  function textLink(href, text, symbol = '↗', className = 'text-link') {
    return el('a', { href, class: className }, text, arrow(symbol));
  }

  function dateMark(entry, short = false) {
    const value = dateValue(entry);
    return value
      ? el('time', { class: 'micro', datetime: value }, (short ? value.slice(5) : value).replaceAll('-', '.'))
      : el('span', { class: 'date-empty' }, '日期待定');
  }

  function mountShell() {
    const active = current?.type || page;
    const header = document.getElementById('site-header');
    header.append(el('div', { class: 'frame header-inner' },
      el('a', { class: 'brand', href: routes.home.file },
        icon('favicon', 'brand-icon'),
        el('span', { class: 'brand-text' }, el('strong', {}, site.name), label(site.englishName)),
      ),
      el('nav', { class: 'nav', 'aria-label': '主导航' }, Object.entries(routes).map(([key, route]) => el('a', {
        href: route.file, ...(key === active ? { 'aria-current': current ? 'true' : 'page' } : {}),
      }, route.label))),
    ));

    document.getElementById('site-footer').append(el('div', { class: 'frame footer-inner' },
      el('div', { class: 'footer-signature' }, icon('favicon'), el('span', {}, site.name), label(`/ ${site.englishName}`)),
      textLink('#site-header', '回到顶部', '↑'),
    ));

    document.title = page === 'home' ? `${site.name} · 个人项目与经验记录` : `${current?.title || routes[page]?.label || '详情'} · ${site.name}`;
    document.querySelector('meta[name="description"]')?.setAttribute('content', site.intro);
  }

  function meta(entry, includeDate = false) {
    return el('div', { class: 'entry-meta' },
      includeDate ? dateMark(entry) : null,
      entry.tags.map((tag) => el('span', { class: 'inline-tag' }, tag)),
      entry.placeholder ? badge() : null,
    );
  }

  function projectCard(entry, index) {
    const headingId = `title-${entry.id}`;
    return el('li', {}, el('a', { class: 'project-card', href: entryUrl(entry.id), 'aria-labelledby': headingId },
      el('div', { class: 'card-top' },
        el('span', { class: `project-icon ${index % 2 ? 'project-icon-alt' : ''}` }, icon(index % 2 ? 'tool' : 'prototype')),
        label(`P / ${String(index + 1).padStart(2, '0')}`, 'card-number'),
      ),
      el('h3', { id: headingId }, entry.title),
      el('p', {}, entry.summary),
      el('div', { class: 'card-bottom' }, meta(entry, Boolean(dateValue(entry))), arrow()),
    ));
  }

  function noteRow(entry) {
    const headingId = `title-${entry.id}`;
    return el('li', {}, el('a', { class: 'note-row', href: entryUrl(entry.id), 'aria-labelledby': headingId },
      el('div', { class: 'note-date' }, dateMark(entry)),
      el('div', { class: 'note-content' }, el('h3', { id: headingId }, entry.title), el('p', {}, entry.summary), meta(entry)),
      arrow(),
    ));
  }

  function listing(type, items) {
    if (!items.length) return el('p', { class: 'empty' }, `还没有${routes[type].label}记录。`);
    return el('ul', { class: type === 'projects' ? 'project-grid' : 'notes-list' }, items.map(type === 'projects' ? projectCard : noteRow));
  }

  function sectionHeading(type) {
    const route = routes[type];
    return el('div', { class: 'section-heading' },
      el('div', {}, label(`${route.number} / ${route.english}`, 'accent'), el('h2', { id: `section-${type}` }, route.label)),
      textLink(route.file, `全部${route.label}`),
    );
  }

  function pageIntro(type, title, description) {
    const route = routes[type];
    return el('div', { class: 'page-intro' },
      label(`${route.number} / ${route.english}`, 'accent'), el('h1', {}, title || route.label),
      description || route.description ? el('p', { class: 'lede' }, description || route.description) : null,
    );
  }

  function renderHome() {
    main.append(el('section', { class: 'hero', 'aria-labelledby': 'home-title' },
      el('div', { class: 'hero-content' },
        el('p', { class: 'hero-kicker' }, dot(), label(`个人项目与经验记录 / ${site.edition}`, 'accent')),
        el('h1', { id: 'home-title' }, site.heroLines.map((line, index) => el('span', { class: index === 0 ? '' : 'hero-title-secondary' }, line))),
        el('p', { class: 'lede' }, site.intro),
        el('div', { class: 'hero-actions' },
          textLink(routes.projects.file, '浏览项目', '↗', 'button'),
          textLink(routes.notes.file, '读经验笔记', '→'),
        ),
      ),
      el('figure', { class: 'workbench' },
        el('div', { class: 'workbench-label', 'aria-hidden': 'true' }, label('FIG. 01'), label('WORK IN PROGRESS')),
        el('img', { src: './assets/workbench.svg', width: '400', height: '270', alt: '' }),
        el('figcaption', {}, label('从草图到记录'), label('THE WORKBENCH')),
      ),
    ));

    for (const type of ['projects', 'notes']) {
      main.append(el('section', { class: 'home-section', 'aria-labelledby': `section-${type}` },
        sectionHeading(type), listing(type, byType(type).slice(0, type === 'projects' ? 2 : 3)),
      ));
    }

    main.append(el('aside', { class: 'archive-callout', 'aria-label': '查看全部记录' },
      el('p', {}, el('strong', {}, '想找以前的记录？'), '项目和经验都收在归档里。'),
      textLink(routes.archive.file, '翻阅归档'),
    ));
  }

  function renderList(type) {
    const items = byType(type);
    main.append(pageIntro(type), el('section', { class: 'page-section', 'aria-labelledby': 'list-heading' },
      el('div', { class: 'list-heading' }, el('h2', { id: 'list-heading' }, `全部${routes[type].label}`), label(`${items.length} 条记录`)),
      listing(type, items),
    ));
  }

  function filterLink(href, text, selected) {
    return el('a', { href, class: 'filter', ...(selected ? { 'aria-current': 'true' } : {}) }, text);
  }

  function renderArchive() {
    const requestedType = params.get('type');
    const type = ['projects', 'notes'].includes(requestedType) ? requestedType : '';
    const tag = params.get('tag') || '';
    const tags = [...new Set(entries.flatMap((entry) => entry.tags))];
    const selected = entries.filter((entry) => (!type || type === entry.type) && (!tag || entry.tags.includes(tag)));
    const groups = new Map();

    for (const entry of selected) {
      const year = dateValue(entry).slice(0, 4) || '未标日期';
      if (!groups.has(year)) groups.set(year, []);
      groups.get(year).push(entry);
    }

    main.append(pageIntro('archive'), el('div', { class: 'archive-controls' },
      el('nav', { class: 'filter-row', 'aria-label': '按类别筛选' }, label('类别'),
        ['', 'projects', 'notes'].map((kind) => filterLink(archiveUrl(kind, tag), kind ? routes[kind].label : '全部', type === kind)),
      ),
      tags.length ? el('nav', { class: 'filter-row', 'aria-label': '按标签筛选' }, label('标签'),
        ['', ...tags].map((item) => filterLink(archiveUrl(type, item), item || '全部标签', tag === item)),
      ) : null,
    ));

    if (!selected.length) {
      main.append(el('div', { class: 'empty' }, el('p', {}, '没有符合当前筛选条件的记录。'), textLink(routes.archive.file, '清除筛选', '→')));
      return;
    }

    main.append(el('p', { class: 'archive-count' }, label(`共 ${selected.length} 条记录`)),
      ...Array.from(groups, ([year, items]) => el('section', { class: 'archive-group' },
        el('h2', {}, year),
        el('ul', { class: 'archive-list' }, items.map((entry) => el('li', {},
          el('a', { class: 'archive-row', href: entryUrl(entry.id) },
            dateMark(entry, true),
            el('span', { class: 'archive-name' }, entry.title),
            el('span', { class: 'archive-kind' }, routes[entry.type].label, entry.placeholder ? badge() : null),
            arrow(),
          ),
        ))),
      )),
    );
  }

  function renderEntry() {
    if (!current) {
      main.append(pageIntro('archive', '找不到这条记录', '这条记录可能已更名或移除，可以回到归档继续浏览。'), textLink(routes.archive.file, '回到归档', '→'));
      return;
    }

    const route = routes[current.type];
    main.append(el('article', { class: 'detail' },
      el('a', { class: 'text-link back-link', href: route.file }, arrow('←'), `返回${route.label}`),
      el('header', { class: 'page-intro detail-intro' }, label(`${route.number} / ${route.english}`, 'accent'),
        el('h1', {}, current.title), el('p', { class: 'lede' }, current.summary),
        el('div', { class: 'entry-meta' }, dateMark(current), current.placeholder ? badge() : null,
          current.tags.map((tag) => el('a', { class: 'filter', href: archiveUrl('', tag) }, tag)),
        ),
      ),
      current.placeholder ? el('p', { class: 'notice' }, dot(), '这是一条占位记录，正文将在后续更新。') : null,
      el('div', { class: 'prose' }, current.sections.map(({ title, paragraphs }) => el('section', {},
        el('h2', {}, title), paragraphs.map((paragraph) => el('p', {}, paragraph)),
      ))),
    ));
  }

  function contactHref(input) {
    try {
      const url = new URL(input);
      return ['https:', 'http:', 'mailto:'].includes(url.protocol) ? url.href : '';
    } catch {
      return '';
    }
  }

  function renderAbout() {
    const { profile } = site;
    main.append(pageIntro('about', '关于我'), el('div', { class: 'about-layout' },
      el('section', { class: 'profile-card', 'aria-labelledby': 'profile-name' },
        el('div', { class: 'profile-mark', 'aria-hidden': 'true' }, icon('prototype'), label('ABOUT / ME')),
        el('h2', { id: 'profile-name' }, profile.name), profile.placeholder ? badge('个人资料待更新') : null,
        el('p', {}, profile.bio),
      ),
      el('div', { class: 'prose about-notes' },
        el('section', {}, el('h2', {}, '这个站记录什么'), el('p', {}, site.intro)),
        el('section', {}, el('h2', {}, '近期关注'), el('p', {}, profile.focus)),
        el('section', {}, el('h2', {}, '联系'), profile.links.length
          ? el('ul', { class: 'contact-list' }, profile.links.map(({ label: title, url }) => {
              const href = contactHref(url);
              return el('li', {}, href ? textLink(href, title) : el('span', {}, title, badge('待补充')));
            }))
          : el('p', {}, '联系方式待补充。')),
      ),
    ));
  }

  mountShell();
  switch (page) {
    case 'home': renderHome(); break;
    case 'projects': case 'notes': renderList(page); break;
    case 'archive': renderArchive(); break;
    case 'entry': renderEntry(); break;
    case 'about': renderAbout(); break;
  }
})();
