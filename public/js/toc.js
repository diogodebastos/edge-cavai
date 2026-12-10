/**
 * Measure the sticky nav height and expose it as a CSS variable.
 * Called once on load; sidebar sticky `top` and the scroll-spy use it.
 */
function setStickyNavOffset() {
  var wrap = document.querySelector('.site-header-wrap');
  if (!wrap) return 0;
  var h = wrap.getBoundingClientRect().height;
  document.documentElement.style.setProperty('--nav-h', h + 'px');
  return h;
}

/**
 * Build a table of contents from headings inside a content element.
 * @param {string} contentId - ID of the element containing headings
 * @param {string} tocId - ID of the nav element containing ul.toc-list
 */
function buildToc(contentId, tocId) {
  var navH = setStickyNavOffset();
  var content = document.getElementById(contentId);
  var tocNav = document.getElementById(tocId);
  var tocList = tocNav ? tocNav.querySelector('.toc-list') : null;
  if (!content || !tocList) return;

  var headings = content.querySelectorAll('h1, h2, h3');
  var slugCounts = {};
  var items = [];

  headings.forEach(function (heading, index) {
    var text = heading.textContent.trim();
    if (!text) return;

    var level = heading.tagName.toLowerCase();
    var slug = text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
    if (!slug) slug = 'section-' + (index + 1);

    if (slugCounts[slug]) {
      slugCounts[slug] += 1;
      slug = slug + '-' + slugCounts[slug];
    } else {
      slugCounts[slug] = 1;
    }

    heading.id = slug;

    var item = document.createElement('li');
    item.classList.add('toc-level-' + level);
    item.dataset.slug = slug;
    var link = document.createElement('a');
    link.href = '#' + slug;
    link.textContent = text;
    item.appendChild(link);
    tocList.appendChild(item);
    items.push({ heading: heading, item: item });
  });

  if (!items.length) {
    tocNav.style.display = 'none';
    return;
  }

  tocNav.addEventListener('click', function (event) {
    if (event.target instanceof HTMLAnchorElement) {
      event.preventDefault();
      var targetId = event.target.getAttribute('href').slice(1);
      var target = document.getElementById(targetId);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  // Scroll-spy: the current section is the last heading that has scrolled
  // past the reading line, so it stays highlighted through a long section.
  var active = null;
  var ticking = false;

  function refresh() {
    ticking = false;
    var line = (navH || 80) + window.innerHeight * 0.25;
    var current = null;
    for (var i = 0; i < items.length; i++) {
      if (items[i].heading.getBoundingClientRect().top <= line) current = items[i];
      else break;
    }
    var doc = document.documentElement;
    if (window.innerHeight + window.scrollY >= doc.scrollHeight - 2) {
      current = items[items.length - 1];
    }
    if (current === active) return;
    if (active) active.item.classList.remove('is-active');
    if (current) current.item.classList.add('is-active');
    active = current;
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(refresh);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  refresh();
}
