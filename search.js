(function () {
  const input = document.getElementById('site-search');
  const results = document.getElementById('search-results');
  const count = document.getElementById('search-count');
  const index = Array.isArray(window.ELYAN_SEARCH_INDEX) ? window.ELYAN_SEARCH_INDEX : [];

  function normalize(value) {
    return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  }

  function makeSnippet(text, terms) {
    const source = text.replace(/\s+/g, ' ').trim();
    const lower = source.toLowerCase();
    const hit = terms.map(term => lower.indexOf(term)).filter(pos => pos >= 0).sort((a, b) => a - b)[0] || 0;
    const start = Math.max(0, hit - 70);
    const snippet = source.slice(start, start + 180);
    return (start > 0 ? '...' : '') + snippet + (start + 180 < source.length ? '...' : '');
  }

  function render(items, query) {
    results.replaceChildren();
    count.textContent = query ? `${items.length} result${items.length === 1 ? '' : 's'}` : 'Type to search the site';

    if (!query) return;
    if (!items.length) {
      const empty = document.createElement('p');
      empty.className = 'search-empty';
      empty.textContent = 'No matching pages found.';
      results.appendChild(empty);
      return;
    }

    const terms = normalize(query).split(' ').filter(term => term.length > 1);
    for (const item of items) {
      const article = document.createElement('article');
      article.className = 'search-result';

      const title = document.createElement('h2');
      const link = document.createElement('a');
      link.href = item.url;
      link.textContent = item.title;
      title.appendChild(link);

      const description = document.createElement('p');
      description.textContent = item.description;

      const snippet = document.createElement('p');
      snippet.className = 'search-snippet';
      snippet.textContent = makeSnippet(item.text, terms);

      article.append(title, description, snippet);
      results.appendChild(article);
    }
  }

  function search(query) {
    const terms = normalize(query).split(' ').filter(term => term.length > 1);
    if (!terms.length) return [];
    return index
      .map(item => {
        const haystack = normalize(`${item.title} ${item.description} ${item.text}`);
        const score = terms.reduce((sum, term) => sum + (haystack.includes(term) ? 1 : 0), 0);
        return { item, score };
      })
      .filter(entry => terms.length > 0 && entry.score === terms.length)
      .sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title))
      .map(entry => entry.item);
  }

  function update() {
    const query = input.value;
    render(search(query), query.trim());
  }

  input.addEventListener('input', update);
  const params = new URLSearchParams(window.location.search);
  const initial = params.get('q') || '';
  if (initial) {
    input.value = initial;
  }
  update();
})();
