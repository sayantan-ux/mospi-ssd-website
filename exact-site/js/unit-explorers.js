/* Division landing pages share the catalogue's published groups and table labels. */
(() => {
  const escape = value => String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
  const label = (el, selector) => el.querySelector(selector).textContent.trim();
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  function reveal(element) {
    element.getAnimations().forEach(animation => animation.cancel());
    if (!reducedMotion.matches) element.animate([
      { opacity: 0.55, transform: 'translateY(5px)' },
      { opacity: 1, transform: 'translateY(0)' }
    ], { duration: 260, easing: 'cubic-bezier(.22,.68,.25,1)' });
  }
  function photoStack(files) {
    return files.map((file, i) => `<img class="ux-photo${i === 0 ? ' is-current' : ''}" src="img/${file}" loading="lazy" alt="">`).join('');
  }
  function selectPhoto(container, index) {
    container.querySelectorAll('.ux-photo').forEach((photo, i) => photo.classList.toggle('is-current', i === index));
  }
  function controls(items, active, key) {
    return items.map((title, i) => `<button type="button" data-${key}="${i}" aria-pressed="${i === active}">${escape(title)}</button>`).join('');
  }
  function browse(url, title) {
    return `<a class="ux-link" href="#${url}">${escape(title)} <span aria-hidden="true">→</span></a>`;
  }

  function people(section) {
    const catalogue = document.getElementById('t-sws-catalogue').content;
    const families = [
      ['chi', 'Children', 'sdg_school.jpg'], ['you', 'Youth', 'sws_youth.jpg'],
      ['eld', 'Older people', 'sws_elderly.jpg'], ['wmi', 'Women and men', 'sws_stem.jpg']
    ];
    const groups = families.map(([key]) => [...catalogue.querySelectorAll('.sc-g[data-pub="' + key + '"]')]);
    const titles = groups.map(group => label(group[0], '.sc-gp'));
    section.innerHTML = `<div class="wrap"><p class="eyebrow ruled">Social and welfare statistics</p>
      <h2 class="h2">Whose lives would you like to explore?</h2>
      <div class="ux-people"><figure>${photoStack(families.map(f => f[2]))}<figcaption>${escape(titles[0])}</figcaption></figure>
      <div class="ux-families">${families.map(([key,name], i) => `<details name="sws-publication-family" ${i === 0 ? 'open' : ''}><summary>${name}</summary>
        <div class="ux-family-body"><p>${escape(titles[i])}</p><div class="ux-topics">${groups[i].map(group => {
          const topic = group.querySelector('.sc-gt').firstChild.textContent.trim();
          return `<a href="#catalogue-sws/${key}/${group.querySelector('.sc-row').dataset.ch}">${escape(topic)}</a>`;
        }).join('')}</div>${browse('catalogue-sws/' + key, 'Browse all ' + name.toLowerCase() + ' tables')}</div></details>`).join('')}</div></div></div>`;
    const details = [...section.querySelectorAll('details')];
    details.forEach((item, i) => item.addEventListener('toggle', () => {
      if (!item.open) return;
      selectPhoto(section, i);
      section.querySelector('figcaption').textContent = titles[i];
    }));
  }

  function catalogueGroups(div) {
    const template = document.getElementById('t-catalogue').content;
    return [...template.querySelectorAll('.cg[data-div="' + div + '"]')].map(group => ({
      key: group.dataset.g, collection: label(group, '.cg-t').split(' · ')[0],
      name: label(group, '.cg-t').split(' · ').pop(),
      rows: [...group.querySelectorAll('.cr')].map(row => ({
        title: label(row, '.cr-name'), meta: label(row, '.cr-meta').split(/\s*·\s*/)
      }))
    }));
  }

  function environment(section, accountsFirst = false) {
    const groups = catalogueGroups('env');
    const pictures = {
      'fdes-1': 'env_mangrove.jpg', 'fdes-2': 'sdg_wind.jpg', 'fdes-3': 'env_pond.jpg',
      'fdes-4': 'env_hero.jpg', 'fdes-5': 'village19.jpg', 'fdes-6': 'env_bee.jpg'
    };
    let mode = Number(accountsFirst), selected = 0;
    section.innerHTML = `<div class="wrap"><p class="eyebrow ruled">EnviStats India</p><h2 class="h2">Explore India’s environment</h2>
      <div class="ux-switch" role="group" aria-label="Environment collection">${controls(['Environment statistics','Environment accounts'],0,'mode')}</div>
      <div class="ux-environment"><div class="ux-env-scene"></div><div class="ux-env-detail"><div class="ux-topics" role="group" aria-label="Choose a topic"></div><div class="ux-result" aria-live="polite"></div></div></div></div>`;
    function update() {
      const choices = groups.filter(group => group.collection === (mode ? 'Environment accounts' : 'Environment statistics'));
      const group = choices[selected];
      section.querySelectorAll('[data-mode]').forEach((b,i) => b.setAttribute('aria-pressed', i === mode));
      const topics = section.querySelector('.ux-topics');
      if (topics.dataset.mode !== String(mode)) {
        topics.innerHTML = controls(choices.map(g => g.name), selected, 'topic');
        topics.dataset.mode = mode;
      }
      topics.querySelectorAll('button').forEach((b,i) => b.setAttribute('aria-pressed', i === selected));
      const scene = section.querySelector('.ux-env-scene');
      const wasAccounts = scene.classList.contains('accounts');
      scene.classList.toggle('accounts', Boolean(mode));
      if (mode) {
        scene.innerHTML = `<p>Environment accounts</p><h3>${selected ? 'How do ecosystems change?' : 'How do natural assets change?'}</h3>
          <ol>${(selected ? ['Ecosystem extent','Ecosystem condition','Ecosystem services'] : ['Opening stock','Changes during the period','Closing stock']).map(x=>'<li>'+x+'</li>').join('')}</ol>`;
      } else {
        if (wasAccounts || !scene.firstChild) {
          scene.innerHTML = photoStack(choices.map(g => pictures[g.key])) + '<div><p></p><h3></h3></div>';
        }
        selectPhoto(scene, selected);
        scene.querySelector('p').textContent = 'FDES component ' + (selected + 1) + ' of 6';
        scene.querySelector('h3').textContent = group.name;
      }
      const explanation = mode ? (selected ? 'Explore changes in ecosystems and the services they provide to people and the economy.' : 'Trace changes in natural resources as they grow, are extracted or are depleted.') : '';
      section.querySelector('.ux-result').innerHTML = `${explanation ? '<p class="ux-account-intro">'+explanation+'</p>' : ''}<h3>Available tables</h3><ul>${group.rows.map(r => '<li>'+escape(r.title)+'</li>').join('')}</ul>${browse('catalogue-env/'+group.key, 'Explore '+group.name.toLowerCase())}`;
    }
    section.addEventListener('click', e => {
      const b=e.target.closest('button'); if (!b) return;
      if (b.getAttribute('aria-pressed') === 'true') return;
      if (b.hasAttribute('data-mode')) { mode=Number(b.dataset.mode); selected=0; }
      else selected=Number(b.dataset.topic);
      update();
      reveal(section.querySelector('.ux-result'));
    });
    update();
  }

  function brics(section) {
    const groups = catalogueGroups('brics');
    section.innerHTML = `<div class="wrap"><p class="eyebrow ruled">BRICS Joint Statistical Publication</p><h2 class="h2">Compare BRICS statistics</h2>
      <div class="ux-brics"><div class="ux-chapters" role="group" aria-label="Publication theme">${controls(groups.map(g=>g.name),0,'chapter')}</div>
      <div class="ux-sheet" aria-live="polite"></div></div></div>`;
    function update(i) {
      const g=groups[i];
      section.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
      section.querySelector('.ux-sheet').innerHTML = `<p class="ux-caption">Joint Statistical Publication · Table index</p><h3>${escape(g.name)}</h3>
        <table><thead><tr><th>Measure</th><th>Coverage</th><th>Frequency</th></tr></thead><tbody>${g.rows.map(r=>`<tr><th scope="row">${escape(r.title)}</th><td>${escape(r.meta[1])}</td><td>${escape(r.meta[2])}</td></tr>`).join('')}</tbody></table>
        ${browse('catalogue-brics/'+g.key,'Browse '+g.name.toLowerCase()+' tables')}`;
    }
    section.addEventListener('click', e => {
      const button = e.target.closest('[data-chapter]');
      if (!button || button.getAttribute('aria-pressed') === 'true') return;
      update(Number(button.dataset.chapter));
      reveal(section.querySelector('.ux-sheet'));
    });
    update(0);
  }

  window.initDivisionExplorer = (view, route, accountsFirst = false) => {
    const section=document.createElement('section');
    section.className='ux-explorer ux-'+route+'-page acc-'+({environment:'env',sws:'sws',brics:'brics'})[route];
    ({sws:people,environment,brics})[route](section, accountsFirst);
    view.querySelector('.dx').after(section);
    return section;
  };
})();
