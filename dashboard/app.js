(() => {
  'use strict';

  const data = window.RADAR;
  if (!data) return;
  const $ = selector => document.querySelector(selector);
  const rowsElement = $('#rows');
  const category = $('#category');
  const search = $('#search');
  const dialog = $('#detail');
  let view = 'board';
  let sort = 'rank';
  let direction = 1;

  const money = value => {
    if (value == null) return '—';
    if (value >= 1e9) return '$' + (value / 1e9).toFixed(2) + 'B';
    if (value >= 1e6) return '$' + (value / 1e6).toFixed(1) + 'M';
    if (value >= 1e3) return '$' + (value / 1e3).toFixed(0) + 'K';
    return '$' + value.toFixed(0);
  };
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[char]));

  // Snapshot totals stay visible regardless of the current filter.
  $('#asof').textContent = 'AS OF ' + data.as_of;
  $('#footDate').textContent = data.as_of;
  $('#watchCount').textContent = data.watchlist_size;
  $('#boardCount').textContent = data.board_size;
  $('#earlyCount').textContent = data.early_size;
  $('#liveCount').textContent = data.live_size;
  $('#preTabCount').textContent = data.board_size;
  $('#liveTabCount').textContent = data.live_size;

  const categories = [...new Set(data.rows.map(row => row.category).filter(Boolean))].sort();
  for (const name of categories) {
    const option = document.createElement('option');
    option.value = name;
    option.textContent = name;
    category.append(option);
  }
  $('#categoryMap').textContent = 'Category multiples: ' +
    Object.entries(data.constants.category_multiples).map(([name, value]) => `${name} ${value.toFixed(2)}`).join(' · ') +
    '. Other, missing or unmapped category: 0.25.';

  function getRows() {
    let rows = view === 'live' ? data.live : data.rows;
    const query = search.value.toLowerCase().trim();
    if (query) rows = rows.filter(row => (row.name + ' ' + (row.category || '') + ' ' + row.slug).toLowerCase().includes(query));
    if (category.value && view === 'board') rows = rows.filter(row => row.category === category.value);
    return rows.slice().sort((left, right) => {
      const a = left[sort], b = right[sort];
      if (sort === 'name') return direction * String(a).localeCompare(String(b));
      return direction * ((a ?? -Infinity) - (b ?? -Infinity));
    });
  }

  function updateFilterStatus(count) {
    const filters = [];
    if (category.value && view === 'board') filters.push('CATEGORY: ' + category.value);
    if (search.value.trim()) filters.push('SEARCH: “' + search.value.trim() + '”');
    $('#filterStatus').textContent = filters.length ? `${filters.join(' · ')} — ${count} results` : '';
  }

  function render() {
    const rows = getRows();
    $('#empty').classList.toggle('hidden', rows.length > 0);
    updateFilterStatus(rows.length);
    rowsElement.innerHTML = rows.slice(0, 100).map(row => {
      const chains = row.chains.slice(0, 3).join(', ') || '—';
      const more = row.chains.length > 3 ? ` +${row.chains.length - 3} more` : '';
      if (view === 'live') return `<tr data-slug="${escapeHtml(row.slug)}">
        <td>—</td><td><span class="name">${escapeHtml(row.name)}</span><span class="meta">${escapeHtml(row.category)} · ${escapeHtml(chains + more)}</span></td>
        <td class="number">${money(row.tvl_usd)}</td><td class="number">${row.change_7d == null ? '—' : row.change_7d.toFixed(1) + '%'}</td>
        <td>LIVE</td><td class="number positive">${money(row.mcap_usd)}</td><td class="number score">MARKET</td></tr>`;
      return `<tr data-slug="${escapeHtml(row.slug)}">
        <td>${row.rank}</td><td><span class="name">${escapeHtml(row.name)}</span>${row.watchlist ? '<span class="badge">WATCH</span>' : ''}<span class="meta">${escapeHtml(row.category || 'Uncategorized')} · ${escapeHtml(chains + more)}</span></td>
        <td class="number">${money(row.tvl_usd)}</td>
        <td class="number ${row.change_7d > 0 ? 'positive' : row.change_7d < 0 ? 'negative' : ''}">${row.change_7d == null ? '—' : row.change_7d.toFixed(1) + '%'}</td>
        <td class="number">${row.age_days == null ? '—' : row.age_days + 'd'}</td>
        <td class="number positive">${money(row.implied_value_usd)} <span class="pool">· ${money(row.est_airdrop_pool_usd)} pool</span></td>
        <td class="number score">${row.radar_score}</td></tr>`;
    }).join('');
  }

  function showDetail(slug) {
    const row = (view === 'live' ? data.live : data.rows).find(item => item.slug === slug);
    if (!row) return;
    if (view === 'live') {
      $('#detailBody').innerHTML = `<div class="detail-kicker">LIVE TOKEN · MARKET DATA</div><h2 class="detail-title">${escapeHtml(row.name)}</h2>
        <p class="detail-sub">${escapeHtml(row.category)} · ${escapeHtml(row.chains.join(', '))}</p>
        <div class="detail-stats"><div><small>MARKET CAP</small><b>${money(row.mcap_usd)}</b></div><div><small>TVL</small><b>${money(row.tvl_usd)}</b></div>
        <div><small>7D CHANGE</small><b>${row.change_7d == null ? '—' : row.change_7d + '%'}</b></div><div><small>STATUS</small><b>LIVE</b></div></div>
        <p>Live assets are set aside from the pre-token ranking and shown using the snapshot market cap.</p>`;
    } else {
      const model = row;
      const recomputed = Math.max(1, Math.round(model.effective_tvl_usd * model.category_multiple * model.growth_multiplier * model.maturity_multiplier * model.chain_multiplier));
      $('#detailBody').innerHTML = `<div class="detail-kicker">RANK ${row.rank} · ${row.watchlist ? 'WATCHLIST' : 'EARLY RADAR'}</div>
        <h2 class="detail-title">${escapeHtml(row.name)}</h2><p class="detail-sub">${escapeHtml(row.category || 'Uncategorized')} · ${escapeHtml(row.chains.join(', ') || 'No chain recorded')} · Records no token</p>
        <div class="detail-stats"><div><small>IMPLIED VALUE</small><b>${money(row.implied_value_usd)}</b></div><div><small>RADAR SCORE</small><b>${row.radar_score}/100</b></div>
        <div><small>POOL SCENARIO</small><b>${money(row.est_airdrop_pool_usd)}</b></div><div><small>TVL</small><b>${money(row.tvl_usd)}</b></div></div>
        <div class="breakdown">${money(model.effective_tvl_usd)} effective TVL × ${model.category_multiple.toFixed(2)} category × ${model.growth_multiplier.toFixed(4)} growth × ${model.maturity_multiplier.toFixed(4)} maturity × ${model.chain_multiplier.toFixed(4)} chains = ${money(recomputed)}
          <div class="check">${recomputed === row.implied_value_usd ? '✓ PAGE RECOMPUTE MATCHES BOARD' : '× RECOMPUTE MISMATCH'}</div>
          <div class="check">RADAR SCORE · 55% IMPLIED VALUE + 20% GROWTH + 15% MATURITY + 10% CHAIN BREADTH</div></div>
        <h3>Farm plan · six practical steps</h3><ol class="steps">${row.farm_steps.map(step => `<li>${escapeHtml(step)}</li>`).join('')}</ol>
        <p class="detail-sub">Pool is an illustrative allocation scenario. Farming can lose funds; check protocol risks and eligibility.</p>`;
    }
    dialog.showModal();
  }

  rowsElement.addEventListener('click', event => {
    const row = event.target.closest('tr');
    if (row) showDetail(row.dataset.slug);
  });
  document.querySelectorAll('th[data-sort]').forEach(header => header.addEventListener('click', () => {
    if (sort === header.dataset.sort) direction = -direction;
    else { sort = header.dataset.sort; direction = sort === 'rank' ? 1 : -1; }
    render();
  }));
  search.addEventListener('input', () => {
    render();
    const hash = new URLSearchParams(location.hash.slice(1));
    hash.set('q', search.value);
    history.replaceState(null, '', '#' + hash.toString());
  });
  category.addEventListener('change', () => {
    render();
    const hash = new URLSearchParams(location.hash.slice(1));
    if (category.value) hash.set('category', category.value);
    else hash.delete('category');
    history.replaceState(null, '', '#' + hash.toString());
  });
  document.querySelectorAll('.tab').forEach(button => button.addEventListener('click', () => {
    view = button.dataset.view;
    document.querySelectorAll('.tab').forEach(tab => tab.classList.toggle('active', tab === button));
    category.disabled = view === 'live';
    render();
  }));
  $('#modelToggle').addEventListener('click', event => {
    $('#modelPanel').classList.toggle('hidden');
    event.currentTarget.textContent = $('#modelPanel').classList.contains('hidden') ? 'MODEL NOTES +' : 'MODEL NOTES −';
  });
  $('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  window.addEventListener('hashchange', readHash);

  function readHash() {
    const hash = new URLSearchParams(location.hash.slice(1));
    search.value = hash.get('q') || '';
    category.value = hash.get('category') || '';
    render();
    const slug = hash.get('p');
    if (slug) showDetail(slug);
  }
  readHash();
})();
