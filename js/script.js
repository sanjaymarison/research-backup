const escapeHtml = (value = '') => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#039;');

const assetUrl = value => /^(?:https?:|\/)/.test(value)
  ? value
  : `${window.RESEARCH_STATIC_URL}${value}`;

const renderSite = data => {
  document.title = data.site.title;
  document.querySelector('meta[name="description"]').content = data.site.description;
  document.querySelector('#site-logo').innerHTML = `${escapeHtml(data.site.brand)}<span>${escapeHtml(data.site.brandAccent)}</span>`;
  document.querySelector('#nav-links').innerHTML = data.navigation
    .map(item => `<a href="#${escapeHtml(item.section)}">${escapeHtml(item.label)}</a>`)
    .join('');

  const researchCards = data.research.items.map(item => `
    <article class="research-card">
      <div>
        <h3>${escapeHtml(item.title)}</h3>
        <span class="meta">${escapeHtml(item.meta)}</span>
        ${item.description ? `<p>${escapeHtml(item.description)}</p>` : ''}
        <ul>${item.highlights.map(value => `<li>${escapeHtml(value)}</li>`).join('')}</ul>
        <div class="tags">${item.tags.map(value => `<span>${escapeHtml(value)}</span>`).join('')}</div>
      </div>
      <div class="media">
        ${item.media.map(media => media.type === 'video'
          ? `<video controls ${media.autoplay ? 'muted autoplay loop playsinline' : ''}><source src="${escapeHtml(assetUrl(media.src))}" type="${escapeHtml(media.mimeType || 'video/mp4')}"></video>`
          : `<img src="${escapeHtml(assetUrl(media.src))}" alt="${escapeHtml(media.alt)}">`).join('')}
      </div>
    </article>`).join('');

  document.querySelector('#site-content').innerHTML = `
    <section class="hero" style="background:linear-gradient(to bottom,rgba(11,11,13,.35),rgba(11,11,13,.85)),url('${escapeHtml(assetUrl(data.hero.background))}') center/cover no-repeat">
      <div><h1>${escapeHtml(data.hero.heading)}</h1><p>${escapeHtml(data.hero.introduction)}</p></div>
    </section>
    <section id="research"><h2>${escapeHtml(data.research.heading)}</h2>${researchCards}</section>
    <section id="about" class="dark">
      <h2>${escapeHtml(data.about.heading)}</h2>
      <div class="about-layout"><div><img class="profile-image" src="${escapeHtml(assetUrl(data.about.image.src))}" alt="${escapeHtml(data.about.image.alt)}"></div><div>${data.about.paragraphs.map(value => `<p>${escapeHtml(value)}</p>`).join('')}</div></div>
    </section>
    <section id="contact"><h2>${escapeHtml(data.contact.heading)}</h2><p>${escapeHtml(data.contact.emailLabel)}: <a href="mailto:${escapeHtml(data.contact.email)}">${escapeHtml(data.contact.email)}</a></p><p>${data.contact.links.map(link => `<a href="${escapeHtml(link.url)}" target="_blank" rel="noreferrer">${escapeHtml(link.label)}</a>`).join(' · ')}</p></section>`;

  document.querySelector('#site-footer').innerHTML = `© ${escapeHtml(data.footer.year)} <a href="${escapeHtml(data.footer.url)}">${escapeHtml(data.footer.label)}</a>`;
  document.querySelector('#modal-title').textContent = data.modal.title;
  document.querySelector('#modal-message').textContent = data.modal.message;
  document.querySelector('#close-modal').textContent = data.modal.closeLabel;
};

const initializeInteractions = () => {
  const hamburger = document.querySelector('#hamburger');
  const navLinks = document.querySelector('#nav-links');
  hamburger.addEventListener('click', () => {
    const open = navLinks.classList.toggle('active');
    hamburger.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
  });
  navLinks.addEventListener('click', event => {
    if (!event.target.closest('a')) return;
    navLinks.classList.remove('active');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  });
};

fetch(window.RESEARCH_CONTENT_URL)
  .then(response => {
    if (!response.ok) throw new Error(`Unable to load research content (${response.status})`);
    return response.json();
  })
  .then(data => { renderSite(data); initializeInteractions(); })
  .catch(error => {
    document.querySelector('#site-content').innerHTML = `<section><h1>Content unavailable</h1><p>${escapeHtml(error.message)}</p></section>`;
    console.error(error);
  });
