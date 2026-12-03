// Client-side pagination logic for Bestworks
const worksData = document.getElementById('works-data');
window.works = worksData ? JSON.parse(worksData.textContent) : [];

const WORKS_PER_PAGE = 6;
const totalPages = Math.ceil(window.works.length / WORKS_PER_PAGE);
let currentPage = 1;

function getTag(link) {
  if (link.includes('medium.com')) return 'Medium';
  if (link.includes('substack.com')) return 'Substack';
  if (link.includes('x.com') || link.includes('twitter.com')) return 'Twitter';
  return 'Article';
}

function getLink(work) {
  if (work.link.includes('substack.com') || work.link.includes('medium.com')) {
    const slug = work.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
    return `/blog/${slug}`;
  }
  return work.link;
}

function isExternal(work) {
  return work.link.includes('x.com') || work.link.includes('twitter.com');
}

function getLinkText(work) {
  if (work.link.includes('x.com') || work.link.includes('twitter.com')) return 'View Thread';
  if (work.link.includes('substack.com') || work.link.includes('medium.com')) return 'Read Article';
  return 'View Project';
}

function getAvifPath(image) {
  const imgName = image.replace('/', '');
  const isBlog = image.includes('blog/') || image.startsWith('/images/blog/') || image.startsWith('images/blog/');
  return isBlog
    ? `/images/blog/${imgName.replace('.jpg', '.avif').replace('.jpeg', '.avif').replace('.png', '.avif')}`
    : `/${imgName.replace('.jpg', '.avif').replace('.jpeg', '.avif').replace('.png', '.avif')}`;
}

function renderPage(page) {
  currentPage = page;
  const grid = document.getElementById('works-grid');
  const pagination = document.getElementById('works-pagination');
  if (!grid || !pagination) return;

  const startIdx = (currentPage - 1) * WORKS_PER_PAGE;
  const visibleWorks = window.works.slice(startIdx, startIdx + WORKS_PER_PAGE);

  grid.innerHTML = visibleWorks.map(work => {
    const avifPath = getAvifPath(work.image);
    const href = getLink(work);
    const external = isExternal(work);
    const tag = getTag(work.link);
    const linkText = getLinkText(work);
    return `
    <article class="bw-card" data-work-id="${work.id}">
      <div class="bw-img-wrap">
        <picture>
          <source type="image/avif" srcset="${avifPath}" sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw">
          <img src="${work.image}" alt="${work.title}" loading="lazy" class="bw-img" width="800" height="500">
        </picture>
      </div>
      <div class="bw-content">
        <span class="bw-tag">${tag}</span>
        <h3 class="bw-title">${work.title}</h3>
        <p class="bw-desc">${work.description}</p>
        <a href="${href}" ${external ? 'target="_blank" rel="noopener noreferrer"' : ''} class="bw-link">
          ${linkText}
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7M17 7H7M17 7V17"/></svg>
        </a>
      </div>
    </article>`;
  }).join('');

  renderPagination();
}

function renderPagination() {
  const pagination = document.getElementById('works-pagination');
  if (!pagination) return;

  const pages = [];
  if (totalPages <= 5) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (currentPage > 3) pages.push('...');
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (currentPage < totalPages - 2) pages.push('...');
    pages.push(totalPages);
  }

  pagination.innerHTML = `
    <button class="bw-page-btn" ${currentPage === 1 ? 'disabled' : ''} onclick="goToPage(${currentPage - 1})" aria-label="Previous page">
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
    </button>
    ${pages.map((page, idx) => page === '...'
      ? `<span class="bw-page-dots">…</span>`
      : `<button class="bw-page-btn ${currentPage === page ? 'active' : ''}" onclick="goToPage(${page})">${page}</button>`
    ).join('')}
    <button class="bw-page-btn" ${currentPage === totalPages ? 'disabled' : ''} onclick="goToPage(${currentPage + 1})" aria-label="Next page">
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>
    </button>
  `;
}

function goToPage(page) {
  if (page < 1 || page > totalPages) return;
  renderPage(page);
}

window._reobserveCards = () => {
  document.querySelectorAll('.bw-img').forEach(img => {
    if (img.complete) img.dispatchEvent(new Event('load'));
  });
};