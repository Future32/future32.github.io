(() => {
  const $ = (selector) => document.querySelector(selector);
  const root = new URL('../', document.currentScript.src);
  const page = location.pathname.slice(root.pathname.length) || 'index.html';
  const nav = $('#nav');
  const menu = $('#menu');
  for (const link of nav.children) {
    const dest = new URL(link.href).pathname.slice(root.pathname.length);
    if (dest === page || (dest === 'blog.html' && page.startsWith('posts/'))) {
      link.setAttribute('aria-current', 'page');
    }
  }
  function setMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? '收起导航' : '展开导航');
  }
  menu.onclick = () => setMenu(!nav.classList.contains('open'));
  document.addEventListener('click', e => {
    if (!e.target.closest('#menu, #nav')) setMenu(false);
  });
  const html = document.documentElement;
  const theme = $('#theme');
  const syncTheme = () => theme.setAttribute('aria-pressed', String(html.dataset.theme === 'dark'));
  syncTheme();
  theme.onclick = () => {
    html.dataset.theme = html.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('future-theme', html.dataset.theme); } catch {}
    syncTheme();
  };

  const toc = $('#TOC');
  if (toc) {
    const details = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = $('#toc-title')?.textContent || '本文目录';
    $('#toc-title')?.remove();
    toc.setAttribute('aria-label', summary.textContent);
    details.className = 'outline';
    toc.before(details);
    details.append(summary, toc);
  }

  // Both filters work on the same entries. Don't display empty controls.
  const collection = $('#listing-posts .collection, #listing-library .collection');
  if (collection) {
    const entries = [...collection.querySelectorAll('.entry')];
    const tags = entry => entry.dataset.topics
      ? JSON.parse(decodeURIComponent(entry.dataset.topics))
      : [...entry.querySelectorAll('.tags span')].map(s => s.textContent);
    const controls = document.createElement('div');
    controls.className = 'filters';
    const empty = document.createElement('p');
    empty.hidden = true;
    empty.textContent = '没有匹配的内容，请调整筛选条件。';
    collection.prepend(controls, empty);
    function filter(label, values, id) {
      const options = [...new Set(values.filter(Boolean))];
      if (options.length < 2) return {hidden: true, value: ''};
      const group = document.createElement('div');
      group.className = 'filter';
      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'filter-toggle';
      trigger.setAttribute('aria-controls', id);
      const caption = document.createElement('span');
      trigger.append(caption);
      const panel = document.createElement('div');
      panel.id = id;
      panel.className = 'filter-options';
      panel.setAttribute('role', 'group');
      panel.setAttribute('aria-label', label);
      group.append(trigger, panel);
      controls.append(group);
      const choices = ['', ...options].map(value => {
        const button = document.createElement('button');
        button.type = 'button';
        button.value = value;
        button.textContent = value || label;
        button.onclick = () => {
          choose(value);
          show(false);
          trigger.focus();
          update();
        };
        panel.append(button);
        return button;
      });
      function choose(value) {
        trigger.value = value;
        caption.textContent = value || label;
        trigger.setAttribute('aria-label', value ? label.slice(2) + '，' + value : label);
        choices.forEach(b => b.setAttribute('aria-pressed', String(b.value === value)));
      }
      function show(open) {
        panel.hidden = !open;
        trigger.setAttribute('aria-expanded', String(open));
        if (open) choices.find(b => b.value === trigger.value).focus({preventScroll:true});
      }
      trigger.onclick = () => show(panel.hidden);
      group.addEventListener('keydown', e => {
        if (e.key === 'Escape' && !panel.hidden) {
          show(false);
          trigger.focus();
        } else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
          e.preventDefault();
          if (panel.hidden) return show(true);
          const i = choices.indexOf(e.target);
          const next = e.key === 'Home' ? 0 : e.key === 'End' ? choices.length-1 :
            (i + (e.key === 'ArrowDown' ? 1 : -1) + choices.length) % choices.length;
          choices[next].focus();
        }
      });
      const dismiss = e => {
        if (!panel.hidden && !group.contains(e.target)) show(false);
      };
      document.addEventListener('pointerdown', dismiss);
      document.addEventListener('focusin', dismiss);
      choose('');
      show(false);
      return trigger;
    }
    const kind = filter('全部类型', entries.map(e => e.dataset.kind), 'filter-kind');
    const tag = filter('全部主题', entries.flatMap(tags), 'filter-topic');
    controls.hidden = tag.hidden && kind.hidden;
    function update() {
      entries.forEach(e => {
        e.hidden = !!((kind.value && kind.value !== e.dataset.kind) ||
          (tag.value && !tags(e).includes(tag.value)));
      });
      empty.hidden = entries.some(e => !e.hidden);
    }
    update();
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') setMenu(false);
  });
})();
