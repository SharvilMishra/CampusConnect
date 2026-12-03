(() => {
  const API_BASE = (window.CAMPUSCONNECT_API_BASE || document.querySelector('meta[name="api-base"]')?.content || 'http://localhost:8080/api').replace(/\/$/, '');
  const state = { activeReports: [], currentDetailId: null, suggestionTimer: null };
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  function escapeHtml(value = '') {
    return String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
  }

  async function api(path, options = {}) {
    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: { Accept: 'application/json', ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers }
    });
    const body = response.status === 204 ? null : await response.json().catch(() => null);
    if (!response.ok) {
      const fieldText = body?.fieldErrors ? Object.entries(body.fieldErrors).map(([field, message]) => `${field}: ${message}`).join(' · ') : '';
      throw new Error(fieldText || body?.message || `Request failed (${response.status})`);
    }
    return body;
  }

  function localDateValue(date = new Date()) {
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
  }

  function formatDate(value) {
    if (!value) return 'Date not provided';
    const date = new Date(`${value}T12:00:00`);
    return new Intl.DateTimeFormat('en-IN', { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
  }

  function reportCard(report) {
    const type = report.reportType === 'FOUND' ? 'found' : 'lost';
    const typeText = type === 'found' ? 'FOUND' : 'LOST';
    const summary = report.description.length > 104 ? `${report.description.slice(0, 101)}…` : report.description;
    return `<article class="report-card" tabindex="0" role="button" aria-label="View ${escapeHtml(report.itemName)} report" data-report-id="${escapeHtml(report.id)}">
      <div class="card-topline"><span class="type-pill ${type}">${typeText}</span><span class="card-date">${escapeHtml(formatDate(report.itemDate))}</span></div>
      <h3>${escapeHtml(report.itemName)}</h3><span class="category">${escapeHtml(report.category)}</span>
      <p class="card-description">${escapeHtml(summary)}</p>
      <div class="card-meta"><span class="meta-icon" aria-hidden="true">⌖</span><span>${escapeHtml(report.location)}</span></div>
      <div class="card-bottomline"><span class="card-meta">${type === 'found' ? 'Found item' : 'Lost item'} · Active</span><span class="card-arrow" aria-hidden="true">↗</span></div>
    </article>`;
  }

  function renderCards(container, reports, emptyTitle, emptyText) {
    if (!reports.length) {
      container.innerHTML = `<div class="empty-state"><span class="empty-icon">✳</span><strong>${escapeHtml(emptyTitle)}</strong><p>${escapeHtml(emptyText)}</p><button class="button button-outline" data-open-report="LOST">Report an item</button></div>`;
      return;
    }
    container.innerHTML = reports.map(reportCard).join('');
  }

  function showView(name) {
    $$('.page-view').forEach(page => page.classList.toggle('hidden', page.dataset.page !== name));
    $$('.nav-link').forEach(link => link.classList.toggle('active', link.dataset.viewLink === name));
    $('#mainNav')?.classList.remove('open');
    $('#menuToggle')?.setAttribute('aria-expanded', 'false');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function updateCategoryOptions(reports) {
    const select = $('#categoryFilter');
    const selected = select.value;
    const categories = [...new Set(reports.map(report => report.category).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    select.innerHTML = '<option value="">All categories</option>' + categories.map(category => `<option value="${escapeHtml(category)}">${escapeHtml(category)}</option>`).join('');
    if (categories.includes(selected)) select.value = selected;
  }

  async function loadHome() {
    try {
      const [active, resolved] = await Promise.all([
        api('/reports?status=ACTIVE'),
        api('/reports?status=RESOLVED')
      ]);
      state.activeReports = active;
      $('#lostCount').textContent = active.filter(report => report.reportType === 'LOST').length;
      $('#foundCount').textContent = active.filter(report => report.reportType === 'FOUND').length;
      $('#resolvedCount').textContent = resolved.length;
      renderCards($('#recentList'), active.slice(0, 3), 'No reports yet', 'Be the first to share a Lost or Found report.');
      updateCategoryOptions(active);
    } catch (error) {
      $('#lostCount').textContent = '—';
      $('#foundCount').textContent = '—';
      $('#resolvedCount').textContent = '—';
      $('#recentList').innerHTML = apiErrorState(error);
    }
  }

  function apiErrorState(error) {
    return `<div class="error-state"><span class="empty-icon">⌁</span><strong>Can’t reach the reports right now</strong><p>${escapeHtml(error.message)}. Start the Spring Boot API and refresh this page.</p><button class="button button-outline" data-retry="true">Try again</button></div>`;
  }

  async function loadBrowse() {
    const container = $('#reportList');
    container.innerHTML = '<article class="skeleton-card"><i class="skeleton skeleton-line"></i><i class="skeleton skeleton-line short"></i><i class="skeleton skeleton-line"></i></article>'.repeat(3);
    const params = new URLSearchParams();
    const query = $('#browseSearch').value.trim();
    const type = $('#typeFilter').value;
    const category = $('#categoryFilter').value;
    if (query) params.set('q', query);
    if (type) params.set('type', type);
    if (category) params.set('category', category);
    try {
      const reports = await api(`/reports?${params.toString()}`);
      $('#resultsCount').textContent = `${reports.length} ${reports.length === 1 ? 'report' : 'reports'} found`;
      renderCards(container, reports, 'No reports match that search', 'Try another keyword or clear one of the filters.');
    } catch (error) {
      $('#resultsCount').textContent = 'Reports unavailable';
      container.innerHTML = apiErrorState(error);
    }
  }

  async function loadSuggestions(input) {
    const query = input.value.trim();
    if (query.length < 2) return;
    try {
      const suggestions = await api(`/reports/suggestions?${new URLSearchParams({ q: query, limit: '8' })}`);
      $('#searchSuggestions').innerHTML = suggestions.map(value => `<option value="${escapeHtml(value)}"></option>`).join('');
    } catch { /* Suggestions are optional while the user is typing. */ }
  }

  async function openDetail(id) {
    state.currentDetailId = id;
    showView('detail');
    const content = $('#detailContent');
    content.innerHTML = '<div class="skeleton-card"><i class="skeleton skeleton-line"></i><i class="skeleton skeleton-line short"></i><i class="skeleton skeleton-line"></i></div>';
    try {
      const report = await api(`/reports/${encodeURIComponent(id)}`);
      renderDetail(report);
    } catch (error) {
      content.innerHTML = apiErrorState(error);
    }
  }

  function renderDetail(report) {
    const type = report.reportType === 'FOUND' ? 'found' : 'lost';
    const actions = report.status === 'ACTIVE'
      ? `<div class="detail-actions">${type === 'lost' ? '<button class="button button-primary" data-load-matches="true">Check possible matches <span aria-hidden="true">→</span></button>' : ''}<button class="button button-outline" data-resolve="true">Mark as resolved</button></div>`
      : '<span class="status-pill">RESOLVED</span>';
    $('#detailContent').innerHTML = `<div class="detail-layout"><article class="detail-card">
      <div class="card-topline"><span class="type-pill ${type}">${report.reportType}</span><span class="status-pill">${report.status}</span></div>
      <h1>${escapeHtml(report.itemName)}</h1><span class="category">${escapeHtml(report.category)}</span>
      <p class="detail-description">${escapeHtml(report.description)}</p>
      <div class="detail-info-grid"><div class="detail-info"><span>Last known location</span><strong>${escapeHtml(report.location)}</strong></div><div class="detail-info"><span>${type === 'lost' ? 'Date lost' : 'Date found'}</span><strong>${escapeHtml(formatDate(report.itemDate))}</strong></div><div class="detail-info"><span>Report status</span><strong>${escapeHtml(report.status)}</strong></div><div class="detail-info"><span>Reported on</span><strong>${escapeHtml(formatDate(report.createdAt?.slice(0, 10)))}</strong></div></div>
      <p class="form-terms">For privacy, contact details are not shown publicly in this demo.</p>${actions}
    </article>${type === 'lost' ? '<aside class="match-panel" id="matchPanel"><h2>Possible matches</h2><p>Suggestions are rule-based. Please verify an item before resolving your report.</p><div class="empty-match">Choose “Check possible matches” to compare active Found reports.</div></aside>' : ''}</div>`;
  }

  async function loadMatches() {
    const panel = $('#matchPanel');
    if (!panel) return;
    panel.innerHTML = '<h2>Possible matches</h2><p>Comparing active Found reports…</p><div class="skeleton-card"><i class="skeleton skeleton-line"></i><i class="skeleton skeleton-line short"></i></div>';
    try {
      const matches = await api(`/reports/${encodeURIComponent(state.currentDetailId)}/matches?limit=10`);
      if (!matches.length) {
        panel.innerHTML = '<h2>Possible matches</h2><p>Suggestions are rule-based. Please verify an item before resolving your report.</p><div class="empty-match">No active Found reports look similar yet.</div>';
        return;
      }
      panel.innerHTML = `<h2>Possible matches</h2><p>Suggestions are rule-based. Please verify an item before resolving your report.</p>${matches.map(match => `<article class="match-card"><span class="match-score">${Number(match.score)} / 100</span><h3>${escapeHtml(match.report.itemName)}</h3><span class="category">${escapeHtml(match.report.category)} · ${escapeHtml(match.report.location)}</span><p>${escapeHtml(match.report.description)}</p><p class="match-explain">${escapeHtml(match.explanation)}</p><button class="text-link" data-open-report-id="${escapeHtml(match.report.id)}">View Found report →</button></article>`).join('')}`;
    } catch (error) {
      panel.innerHTML = `<h2>Possible matches</h2><p class="form-message error">${escapeHtml(error.message)}</p>`;
    }
  }

  async function resolveCurrentReport(button) {
    if (!window.confirm('Mark this report as resolved? It will be removed from active browsing and matching.')) return;
    button.disabled = true;
    try {
      await api(`/reports/${encodeURIComponent(state.currentDetailId)}/status`, {
        method: 'PATCH', body: JSON.stringify({ status: 'RESOLVED' })
      });
      await Promise.all([loadHome(), loadBrowse()]);
      await openDetail(state.currentDetailId);
    } catch (error) {
      button.disabled = false;
      window.alert(`Could not update the report: ${error.message}`);
    }
  }

  function clearFieldErrors() {
    $$('[data-error]').forEach(node => { node.textContent = ''; });
    $('#formMessage').textContent = '';
    $('#formMessage').className = 'form-message';
  }

  function setFormError(field, message) {
    const target = $(`[data-error="${field}"]`);
    if (target) target.textContent = message;
  }

  async function submitReport(event) {
    event.preventDefault();
    clearFieldErrors();
    const form = event.currentTarget;
    const data = new FormData(form);
    const required = ['itemName', 'category', 'description', 'location', 'itemDate'];
    let hasError = false;
    required.forEach(field => {
      const input = form.elements[field];
      if (!String(data.get(field) || '').trim()) {
        setFormError(field, 'Please fill out this field.');
        input?.focus();
        hasError = true;
      }
    });
    if (hasError) return;

    const button = $('.submit-button', form);
    button.disabled = true;
    button.innerHTML = 'Submitting report…';
    const payload = {
      reportType: data.get('reportType'), itemName: String(data.get('itemName')).trim(),
      category: String(data.get('category')).trim(), description: String(data.get('description')).trim(),
      location: String(data.get('location')).trim(), itemDate: data.get('itemDate'),
      contact: String(data.get('contact') || '').trim() || null
    };
    try {
      const created = await api('/reports', { method: 'POST', body: JSON.stringify(payload) });
      $('#formMessage').textContent = 'Report submitted. Opening your report…';
      $('#formMessage').classList.add('success');
      form.reset();
      $('#itemDate').value = localDateValue();
      $('#reportType').value = 'LOST';
      $$('[data-type-option]').forEach(option => option.classList.toggle('selected', option.dataset.typeOption === 'LOST'));
      await Promise.all([loadHome(), loadBrowse()]);
      await openDetail(created.id);
    } catch (error) {
      const match = error.message.match(/^(\w+):\s*(.*)$/);
      if (match) setFormError(match[1], match[2]);
      else {
        $('#formMessage').textContent = error.message;
        $('#formMessage').classList.add('error');
      }
    } finally {
      button.disabled = false;
      button.innerHTML = 'Submit report <span aria-hidden="true">→</span>';
    }
  }

  function setReportType(type) {
    $('#reportType').value = type;
    $$('[data-type-option]').forEach(option => option.classList.toggle('selected', option.dataset.typeOption === type));
  }

  function goToBrowse(query = '') {
    $('#browseSearch').value = query;
    $('#typeFilter').value = '';
    $('#categoryFilter').value = '';
    showView('browse');
    loadBrowse();
  }

  document.addEventListener('click', event => {
    const viewLink = event.target.closest('[data-view-link]');
    if (viewLink) { event.preventDefault(); showView(viewLink.dataset.viewLink); if (viewLink.dataset.viewLink === 'browse') loadBrowse(); return; }
    const openReport = event.target.closest('[data-open-report]');
    if (openReport) { setReportType(openReport.dataset.openReport); showView('report'); clearFieldErrors(); return; }
    const open = event.target.closest('[data-open]');
    if (open) { showView(open.dataset.open); if (open.dataset.open === 'browse') loadBrowse(); return; }
    const card = event.target.closest('[data-report-id]');
    if (card) { openDetail(card.dataset.reportId); return; }
    const matchReport = event.target.closest('[data-open-report-id]');
    if (matchReport) { openDetail(matchReport.dataset.openReportId); return; }
    if (event.target.closest('[data-load-matches]')) { loadMatches(); return; }
    const resolve = event.target.closest('[data-resolve]');
    if (resolve) { resolveCurrentReport(resolve); return; }
    if (event.target.closest('[data-retry]')) { loadHome(); loadBrowse(); }
  });

  document.addEventListener('keydown', event => {
    const card = event.target.closest('[data-report-id]');
    if (card && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); openDetail(card.dataset.reportId); }
  });

  $('#homeSearchForm').addEventListener('submit', event => { event.preventDefault(); goToBrowse($('#homeSearch').value.trim()); });
  $('#reportForm').addEventListener('submit', submitReport);
  $$('[data-type-option]').forEach(option => option.addEventListener('click', () => setReportType(option.dataset.typeOption)));
  $('#browseSearch').addEventListener('input', () => {
    clearTimeout(state.browseTimer);
    state.browseTimer = setTimeout(loadBrowse, 250);
    clearTimeout(state.suggestionTimer);
    state.suggestionTimer = setTimeout(() => loadSuggestions($('#browseSearch')), 220);
  });
  $('#homeSearch').addEventListener('input', () => {
    clearTimeout(state.suggestionTimer);
    state.suggestionTimer = setTimeout(() => loadSuggestions($('#homeSearch')), 220);
  });
  $('#typeFilter').addEventListener('change', loadBrowse);
  $('#categoryFilter').addEventListener('change', loadBrowse);
  $('#menuToggle').addEventListener('click', event => {
    const open = $('#mainNav').classList.toggle('open');
    event.currentTarget.setAttribute('aria-expanded', String(open));
  });
  $('#footerYear').textContent = new Date().getFullYear();
  $('#itemDate').max = localDateValue();
  $('#itemDate').value = localDateValue();
  loadHome().then(loadBrowse).finally(() => setTimeout(() => $('#startup').classList.add('done'), 220));
})();
