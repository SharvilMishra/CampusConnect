import { auth, authReady, firebaseAuth, googleProvider } from './firebase-auth.js';
import { firebaseDataApi } from './firebase-data.js?v=report-contact-2';

(() => {
  const api = firebaseDataApi;
  const reportPhotoCache = new Map();
  const state = { activeReports: [], myReports: [], myFilter: 'ALL', currentDetailId: null, browseSeq: 0, detailSeq: 0, suggestionSeq: 0, matchSeq: 0, suggestionTimer: null, user: null, firebaseUser: null, googleEnabled: true, authMode: 'login', pendingAction: null, imageFile: null, imagePreviewUrl: null };
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  function escapeHtml(value = '') {
    return String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
  }

  function localDateValue(date = new Date()) {
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
  }

  function setImagePreview(file) {
    if (state.imagePreviewUrl) URL.revokeObjectURL(state.imagePreviewUrl);
    state.imageFile = file || null;
    state.imagePreviewUrl = file ? URL.createObjectURL(file) : null;
    $('#imagePreview').classList.toggle('hidden', !file);
    $('#imagePreviewImage').src = state.imagePreviewUrl || '';
  }

  async function compressImage(file) {
    if (!file) return null;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Choose a JPG, PNG, or WebP image.');
    if (file.size > 10 * 1024 * 1024) throw new Error('Choose an image smaller than 10 MB.');
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    for (const quality of [0.76, 0.64, 0.52, 0.4]) {
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', quality));
      if (!blob) throw new Error('This image could not be prepared. Try another file.');
      if (blob.size <= 500000) {
        return await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(new Error('This image could not be read.'));
          reader.readAsDataURL(blob);
        });
      }
    }
    throw new Error('This image is still too large after compression. Choose a smaller photo.');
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
      <img class="report-card-photo hidden" data-report-photo="${escapeHtml(report.id)}" alt="Photo of ${escapeHtml(report.itemName)}" loading="lazy">
      <h3>${escapeHtml(report.itemName)}</h3><span class="category">${escapeHtml(report.category)}</span>
      <p class="card-description">${escapeHtml(summary)}</p>
      <div class="card-meta"><span class="meta-icon" aria-hidden="true">⌖</span><span>${escapeHtml(report.location)}</span></div>
      <div class="card-bottomline"><span class="status-pill">${escapeHtml(report.status || 'ACTIVE')}</span><span class="card-arrow" aria-hidden="true">↗</span></div>
    </article>`;
  }

  function renderCards(container, reports, emptyTitle, emptyText) {
    if (!reports.length) {
      container.innerHTML = `<div class="empty-state"><span class="empty-icon">✳</span><strong>${escapeHtml(emptyTitle)}</strong><p>${escapeHtml(emptyText)}</p><button class="button button-outline" data-open-report="LOST">Report an item</button></div>`;
      return;
    }
    container.innerHTML = reports.map(reportCard).join('');
    loadReportCardPhotos(container);
  }

  function mergeOwnedReports(rows, filters) {
    const merged = new Map(rows.map(report => [report.id, report]));
    const params = filters instanceof URLSearchParams ? filters : null;
    const status = params?.get('status') || (typeof filters === 'string' ? filters : 'ACTIVE');
    const type = params?.get('type') || '';
    const category = (params?.get('category') || '').trim().toLocaleLowerCase();
    const term = (params?.get('q') || '').trim().toLocaleLowerCase();

    state.myReports.forEach(report => {
      const searchable = [report.itemName, report.category, report.description, report.location].join(' ').toLocaleLowerCase();
      if (report.status !== status
          || (type && report.reportType !== type)
          || (category && String(report.category || '').trim().toLocaleLowerCase() !== category)
          || (term && !searchable.includes(term))) return;
      merged.set(report.id, report);
    });
    return [...merged.values()].sort((a, b) =>
      String(b.createdAt || b.itemDate || '').localeCompare(String(a.createdAt || a.itemDate || '')));
  }

  function loadReportCardPhotos(container) {
    $$('[data-report-photo]', container).forEach(async image => {
      const reportId = image.dataset.reportPhoto;
      let photoRequest;
      try {
        photoRequest = reportPhotoCache.get(reportId);
        if (!photoRequest) {
          photoRequest = api(`/reports/${encodeURIComponent(reportId)}/photo`).then(photo => photo || null);
          reportPhotoCache.set(reportId, photoRequest);
        }
        const photo = await photoRequest;
        if (photo && container.contains(image)) {
          image.src = photo;
          image.classList.remove('hidden');
        }
      } catch {
        if (reportPhotoCache.get(reportId) === photoRequest) reportPhotoCache.delete(reportId);
        // A report remains usable if its optional photo cannot be loaded.
      }
    });
  }

  function showView(name) {
    $$('.page-view').forEach(page => page.classList.toggle('hidden', page.dataset.page !== name));
    $$('.nav-link').forEach(link => link.classList.toggle('active', link.dataset.viewLink === name));
    $('#mainNav')?.classList.remove('open');
    $('#menuToggle')?.setAttribute('aria-expanded', 'false');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function updateAuthHeader() {
    const signedIn = Boolean(state.user);
    $('#guestActions').classList.toggle('hidden', signedIn);
    $('#memberActions').classList.toggle('hidden', !signedIn);
    $('#headerCta')?.classList.toggle('hidden', !signedIn);
    if (signedIn) {
      const initials = state.user.displayName.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase() || 'C';
      $('#headerName').textContent = state.user.displayName;
      $('#headerAvatar').textContent = initials;
      $('#profileAvatar').textContent = initials;
      $('#profileDisplayName').textContent = state.user.displayName;
      $('#profileEmail').textContent = state.user.email || '';
      $('#profileNameInput').value = state.user.displayName;
      $('#profileEmailInput').value = state.user.email || '';
    }
  }

  function setAuthMode(mode) {
    state.authMode = mode === 'signup' ? 'signup' : 'login';
    const signup = state.authMode === 'signup';
    $('#authHeading').textContent = signup ? 'Create your account' : 'Welcome back';
    $('#authSubtitle').textContent = signup ? 'Join CampusConnect with your email and a password.' : 'Sign in to continue to your account.';
    $('#signupForm').classList.toggle('hidden', !signup);
    $('#loginForm').classList.toggle('hidden', signup);
    $$('.auth-tab').forEach(tab => {
      const active = tab.dataset.authMode === state.authMode;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-pressed', String(active));
    });
    $('#loginMessage').textContent = '';
    $('#loginMessage').className = 'form-message';
    $('#signupMessage').textContent = '';
    $('#signupMessage').className = 'form-message';
  }

  function showAuth(mode = 'login', pendingAction = null) {
    state.pendingAction = pendingAction;
    setAuthMode(mode);
    showView('auth');
  }

  async function finishSignIn(user, { newAccount = false, displayName = '' } = {}) {
    state.firebaseUser = user;
    // Firebase Authentication is the sign-in authority. Establish the local
    // session and navigate immediately; Firestore profile sync can fail or be
    // slow while the database/rules are being configured.
    state.user = {
      id: user.uid,
      email: user.email || '',
      displayName: displayName || user.displayName || user.email?.split('@')[0] || 'CampusConnect user'
    };
    updateAuthHeader();
    const next = state.pendingAction;
    state.pendingAction = null;
    if (next?.view === 'report') {
      setReportType(next.type || 'LOST');
      showView('report');
    } else if (next?.view === 'detail' && next.id) {
      await openDetail(next.id);
    } else if (next?.view === 'myreports') {
      showView('myreports');
    } else if (next?.view === 'profile') {
      showView('profile');
      void loadProfile();
    } else if (newAccount) {
      showView('profile');
      void loadProfile();
    } else {
      showView('overview');
    }
    void api('/auth/me').then(async session => {
      if (auth.currentUser?.uid !== user.uid || !session.authenticated) return;
      state.user = displayName && session.user.displayName !== displayName
        ? await api('/profile', { method: 'PATCH', body: JSON.stringify({ displayName }) })
        : session.user;
      updateAuthHeader();
      if (!$('#profilePage').classList.contains('hidden')) void loadProfile();
    }).catch(error => {
      if (!$('#profilePage').classList.contains('hidden')) {
        showAuthMessage($('#profileMessage'), `Signed in successfully. Profile storage is not ready yet: ${error.message}`);
      }
    });
    // Do not keep the user on the auth screen while report lists load.
    void loadMyReports()
      .then(() => Promise.all([loadHome(), loadBrowse()]))
      .then(() => loadDashboard());
  }

  async function loadSession() {
    try {
      state.firebaseUser = await authReady;
      const [session, providers] = await Promise.all([api('/auth/me'), api('/auth/providers')]);
      state.user = session.authenticated ? session.user : null;
      state.googleEnabled = providers.google;
      $('#googleSignIn').classList.toggle('hidden', !state.googleEnabled);
      $('#googleHint').classList.toggle('hidden', state.googleEnabled);
      updateAuthHeader();

      return state.user;
    } catch {
      state.user = null;
      state.googleEnabled = true;
      updateAuthHeader();
      return null;
    }
  }

  async function startGoogleSignIn() {
    try { await finishSignIn((await firebaseAuth.signInWithPopup(auth, googleProvider)).user); }
    catch (error) { showAuthMessage($('#loginMessage'), authFlowError(error)); }
  }

  function firebaseError(error) {
    const messages = { 'auth/invalid-credential': 'The email or password is incorrect.', 'auth/email-already-in-use': 'An account already uses this email.', 'auth/weak-password': 'Choose a stronger password.', 'auth/invalid-email': 'Enter a valid email address.', 'auth/popup-closed-by-user': 'Google sign-in was closed before it finished.', 'auth/operation-not-allowed': 'This sign-in method is not enabled in Firebase yet.', 'auth/unauthorized-domain': 'Add this website domain to Firebase Authentication’s authorized domains.' };
    if (messages[error.code]) return messages[error.code];
    return error.message || 'Sign-in could not be completed. Please try again.';
  }

  function authFlowError(error, isSignup = false) {
    if (error.firebaseSignedIn) {
      return `${isSignup ? 'Your Firebase account was created' : 'Firebase sign-in succeeded'}, but CampusConnect could not load your profile data: ${error.message}`;
    }
    return firebaseError(error);
  }

  function requireSignIn(action) {
    if (state.user) return false;
    showAuth('login', action);
    return true;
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
      const [activeRows, resolvedRows] = await Promise.all([
        api('/reports?status=ACTIVE'),
        api('/reports?status=RESOLVED')
      ]);
      const active = mergeOwnedReports(activeRows, 'ACTIVE');
      const resolved = mergeOwnedReports(resolvedRows, 'RESOLVED');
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
    return `<div class="error-state"><span class="empty-icon">⌁</span><strong>Can’t reach the reports right now</strong><p>${escapeHtml(error.message)} Check that Firestore is enabled and its rules are published.</p><button class="button button-outline" data-retry="true">Try again</button></div>`;
  }

  async function loadBrowse() {
    const requestSeq = ++state.browseSeq;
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
      const reports = mergeOwnedReports(await api(`/reports?${params.toString()}`), params);
      if (requestSeq !== state.browseSeq) return;
      $('#resultsCount').textContent = `${reports.length} ${reports.length === 1 ? 'report' : 'reports'} found`;
      renderCards(container, reports, 'No reports match that search', 'Try another keyword or clear one of the filters.');
    } catch (error) {
      if (requestSeq !== state.browseSeq) return;
      $('#resultsCount').textContent = 'Reports unavailable';
      container.innerHTML = apiErrorState(error);
    }
  }

  function renderMyReports() {
    const query = $('#myReportsSearch').value.trim().toLocaleLowerCase();
    const filtered = state.myReports.filter(report => {
      const matchesFilter = state.myFilter === 'ALL'
        || report.reportType === state.myFilter
        || report.status === state.myFilter;
      const searchText = `${report.itemName} ${report.category} ${report.description} ${report.location}`.toLocaleLowerCase();
      return matchesFilter && (!query || searchText.includes(query));
    });
    $('#myReportsCount').textContent = `${filtered.length} ${filtered.length === 1 ? 'report' : 'reports'}`;
    renderCards($('#myReportsList'), filtered, 'No reports in this view', state.myReports.length
      ? 'Try another filter or search term.'
      : 'Reports you submit from this browser will be saved here.');
  }

  async function loadMyReports() {
    if (!state.user) {
      state.myReports = [];
      $('#myReportsCount').textContent = 'Sign in required';
      $('#myReportsList').innerHTML = '<div class="empty-state"><span class="empty-icon">♙</span><strong>Sign in to see your reports</strong><p>Your reports are attached to your CampusConnect account and stay private to you.</p><button class="button button-primary" data-show-auth="login">Sign in</button></div>';
      return;
    }
    $('#myReportsList').innerHTML = '<article class="skeleton-card"><i class="skeleton skeleton-line"></i><i class="skeleton skeleton-line short"></i><i class="skeleton skeleton-line"></i></article>'.repeat(3);
    try {
      state.myReports = await api('/reports/mine');
      renderMyReports();
    } catch (error) {
      $('#myReportsCount').textContent = 'Reports unavailable';
      $('#myReportsList').innerHTML = apiErrorState(error);
    }
  }

  async function loadDashboard() {
    try {
      const [activeRows, resolvedRows] = await Promise.all([
        api('/reports?status=ACTIVE'),
        api('/reports?status=RESOLVED')
      ]);
      const active = mergeOwnedReports(activeRows, 'ACTIVE');
      const resolved = mergeOwnedReports(resolvedRows, 'RESOLVED');
      $('#dashboardStats').innerHTML = `<article class="dashboard-stat"><span>Active Lost reports</span><strong>${active.filter(report => report.reportType === 'LOST').length}</strong><i class="lost-icon">↗</i></article><article class="dashboard-stat"><span>Active Found reports</span><strong>${active.filter(report => report.reportType === 'FOUND').length}</strong><i class="found-icon">✓</i></article><article class="dashboard-stat"><span>Resolved reports</span><strong>${resolved.length}</strong><i class="resolved-icon">♡</i></article>`;
      if (state.user) renderCards($('#dashboardMyReports'), state.myReports.slice(0, 3), 'No reports yet', 'Create a report and it will appear here.');
      else $('#dashboardMyReports').innerHTML = '<div class="dashboard-empty">Sign in to keep track of the reports you submit. <button class="text-link" data-show-auth="login">Sign in →</button></div>';
      await renderMatchActivity();
    } catch (error) {
      $('#dashboardStats').innerHTML = `<div class="error-state dashboard-error"><strong>Overview unavailable</strong><p>${escapeHtml(error.message)}</p><button class="button button-outline" data-retry-dashboard="true">Try again</button></div>`;
    }
  }

  async function renderMatchActivity() {
    const container = $('#matchActivity');
    if (!state.user) {
      container.innerHTML = '<div class="dashboard-empty">Sign in to see possible matches for your Lost reports. <button class="text-link" data-show-auth="login">Sign in →</button></div>';
      return;
    }
    const lostReports = state.myReports.filter(report => report.reportType === 'LOST' && report.status === 'ACTIVE').slice(0, 3);
    if (!lostReports.length) {
      container.innerHTML = '<div class="dashboard-empty">Possible matches for your Lost reports will appear here. <button class="text-link" data-open="myreports">View your reports →</button></div>';
      return;
    }
    container.innerHTML = '<div class="dashboard-empty">Checking your recent Lost reports…</div>';
    const activity = await Promise.all(lostReports.map(async report => {
      try {
        const matches = await api(`/reports/${encodeURIComponent(report.id)}/matches?limit=1`);
        return { report, match: matches[0] || null };
      } catch { return { report, match: null }; }
    }));
    container.innerHTML = activity.map(({ report, match }) => `<article class="activity-row"><span class="activity-icon ${match ? 'found-icon' : 'lost-icon'}">${match ? '↗' : '…'}</span><span class="activity-copy"><strong>${escapeHtml(report.itemName)}</strong><small>${match ? `Possible match: ${escapeHtml(match.report.itemName)}` : 'No possible matches yet'}</small></span>${match ? `<span class="activity-score">${Number(match.score)}%</span>` : ''}</article>`).join('');
  }

  async function loadSuggestions(input) {
    const requestSeq = ++state.suggestionSeq;
    const query = input.value.trim();
    if (query.length < 2) { $('#searchSuggestions').replaceChildren(); return; }
    try {
      const suggestions = await api(`/reports/suggestions?${new URLSearchParams({ q: query, limit: '8' })}`);
      if (requestSeq !== state.suggestionSeq) return;
      $('#searchSuggestions').innerHTML = suggestions.map(value => `<option value="${escapeHtml(value)}"></option>`).join('');
    } catch { /* Suggestions are optional while the user is typing. */ }
  }

  async function openDetail(id) {
    const requestSeq = ++state.detailSeq;
    state.currentDetailId = id;
    showView('detail');
    const content = $('#detailContent');
    content.innerHTML = '<div class="skeleton-card"><i class="skeleton skeleton-line"></i><i class="skeleton skeleton-line short"></i><i class="skeleton skeleton-line"></i></div>';
    try {
      const report = await api(`/reports/${encodeURIComponent(id)}`);
      if (requestSeq !== state.detailSeq) return;
      const isOwner = Boolean(state.user && state.myReports.some(owned => owned.id === report.id));
      let contactUnavailable = false;
      const [photoDataUrl, privateContact] = await Promise.all([
        api(`/reports/${encodeURIComponent(id)}/photo`),
        state.firebaseUser && (report.status === 'ACTIVE' || isOwner)
          ? api(`/reports/${encodeURIComponent(id)}/contact`).catch(() => {
            contactUnavailable = true;
            return null;
          })
          : null
      ]);
      report.photoDataUrl = photoDataUrl;
      report.privateContact = privateContact;
      report.contactUnavailable = contactUnavailable;
      if (requestSeq !== state.detailSeq) return;
      renderDetail(report);
    } catch (error) {
      if (requestSeq !== state.detailSeq) return;
      content.innerHTML = apiErrorState(error);
    }
  }

  function renderDetail(report) {
    const type = report.reportType === 'FOUND' ? 'found' : 'lost';
    const isOwner = Boolean(state.user && state.myReports.some(owned => owned.id === report.id));
    const contactMarkup = report.privateContact
      ? `<section class="reporter-contact"><div class="eyebrow">Contact the reporter</div><strong>${contactLink(report.privateContact)}</strong><p>Use this contact to arrange returning the item.</p></section>`
      : report.contactUnavailable
        ? '<section class="reporter-contact"><div class="eyebrow">Contact the reporter</div><p>Contact details are temporarily unavailable. The item report is still available.</p></section>'
      : isOwner && report.status === 'ACTIVE'
        ? `<form class="reporter-contact" id="detailContactForm"><label class="field"><span>Add a contact detail</span><input name="contact" required maxlength="160" placeholder="Email address or phone number"><small class="field-hint">Shared with signed-in users while this report is active.</small></label><div class="form-message" id="detailContactMessage" role="status" aria-live="polite"></div><button class="button button-outline" type="submit">Save contact detail</button></form>`
        : state.firebaseUser && report.status === 'ACTIVE'
          ? '<section class="reporter-contact"><div class="eyebrow">Contact the reporter</div><p>The reporter has not added a contact detail yet.</p></section>'
          : !state.firebaseUser && report.status === 'ACTIVE'
            ? '<section class="reporter-contact"><div class="eyebrow">Contact the reporter</div><p>Sign in to view the reporter’s contact detail.</p></section>'
            : '';
    const actions = report.status === 'ACTIVE'
      ? `<div class="detail-actions">${type === 'lost' ? '<button class="button button-primary" data-load-matches="true">Check possible matches <span aria-hidden="true">→</span></button>' : ''}${isOwner ? '<button class="button button-outline" data-resolve="true">Mark as resolved</button>' : ''}</div>`
      : '<span class="status-pill">RESOLVED</span>';
    $('#detailContent').innerHTML = `<div class="detail-layout"><article class="detail-card">
      <div class="card-topline"><span class="type-pill ${type}">${report.reportType}</span><span class="status-pill">${report.status}</span></div>
      <h1>${escapeHtml(report.itemName)}</h1><span class="category">${escapeHtml(report.category)}</span>
      ${report.photoDataUrl ? `<img class="detail-photo" src="${escapeHtml(report.photoDataUrl)}" alt="Photo of ${escapeHtml(report.itemName)}">` : ''}<p class="detail-description">${escapeHtml(report.description)}</p>
      <div class="detail-info-grid"><div class="detail-info"><span>Last known location</span><strong>${escapeHtml(report.location)}</strong></div><div class="detail-info"><span>${type === 'lost' ? 'Date lost' : 'Date found'}</span><strong>${escapeHtml(formatDate(report.itemDate))}</strong></div><div class="detail-info"><span>Report status</span><strong>${escapeHtml(report.status)}</strong></div><div class="detail-info"><span>Reported on</span><strong>${escapeHtml(formatDate(report.createdAt?.slice(0, 10)))}</strong></div></div>
      ${contactMarkup}<p class="form-terms">Contact details are shared with signed-in users only while a report is active.</p>${actions}
    </article></div>`;
    $('#detailContactForm')?.addEventListener('submit', saveDetailContact);
  }

  function contactLink(value) {
    const contact = String(value || '').trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) {
      return `<a href="mailto:${escapeHtml(contact)}">${escapeHtml(contact)}</a>`;
    }
    const phone = contact.replace(/[^\d+]/g, '');
    if (/^\+?\d{7,15}$/.test(phone)) return `<a href="tel:${phone}">${escapeHtml(contact)}</a>`;
    return escapeHtml(contact);
  }

  async function saveDetailContact(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const button = form.querySelector('button[type="submit"]');
    const message = $('#detailContactMessage');
    const contact = String(new FormData(form).get('contact') || '').trim();
    if (!contact) return;
    button.disabled = true;
    try {
      await api(`/reports/${encodeURIComponent(state.currentDetailId)}/contact`, {
        method: 'PATCH', body: JSON.stringify({ contact })
      });
      await openDetail(state.currentDetailId);
    } catch (error) {
      message.textContent = error.message;
      message.classList.add('error');
      button.disabled = false;
    }
  }

  async function openMatches(reportId) {
    const requestSeq = ++state.matchSeq;
    state.detailSeq += 1;
    state.currentDetailId = reportId;
    showView('matches');
    $('#matchesForReport').innerHTML = '<div class="dashboard-empty">Loading the Lost report…</div>';
    $('#matchesContent').innerHTML = '<article class="skeleton-card"><i class="skeleton skeleton-line"></i><i class="skeleton skeleton-line short"></i><i class="skeleton skeleton-line"></i></article>'.repeat(3);
    try {
      const [report, matches] = await Promise.all([
        api(`/reports/${encodeURIComponent(reportId)}`),
        api(`/reports/${encodeURIComponent(reportId)}/matches?limit=10`)
      ]);
      if (requestSeq !== state.matchSeq) return;
      $('#matchesForReport').innerHTML = `<div class="matches-source"><span class="type-pill lost">LOST</span><strong>${escapeHtml(report.itemName)}</strong><span>${escapeHtml(report.category)} · ${escapeHtml(report.location)}</span><button class="text-link" data-back-to-detail="true">View Lost report →</button></div>`;
      const panel = $('#matchesContent');
      if (!matches.length) {
        panel.innerHTML = '<div class="empty-state"><span class="empty-icon">⌕</span><strong>No possible matches yet</strong><p>There are no active Found reports that share details with this item. Check back as new reports are added.</p></div>';
        return;
      }
      panel.innerHTML = matches.map(match => `<article class="match-result"><div class="match-result-top"><span class="type-pill found">FOUND</span><span class="match-score">${Number(match.score)} / 100</span></div><h2>${escapeHtml(match.report.itemName)}</h2><span class="category">${escapeHtml(match.report.category)}</span><p>${escapeHtml(match.report.description)}</p><div class="card-meta"><span class="meta-icon" aria-hidden="true">⌖</span>${escapeHtml(match.report.location)} · ${escapeHtml(formatDate(match.report.itemDate))}</div><p class="match-explain">${escapeHtml(match.explanation)}</p><button class="button button-outline" data-open-report-id="${escapeHtml(match.report.id)}">View Found report <span aria-hidden="true">→</span></button></article>`).join('');
    } catch (error) {
      if (requestSeq !== state.matchSeq) return;
      $('#matchesContent').innerHTML = apiErrorState(error);
    }
  }

  async function resolveCurrentReport(button) {
    if (requireSignIn({ view: 'detail', id: state.currentDetailId })) return;
    if (!window.confirm('Mark this report as resolved? It will be removed from active browsing and matching.')) return;
    button.disabled = true;
    try {
      await api(`/reports/${encodeURIComponent(state.currentDetailId)}/status`, {
        method: 'PATCH', body: JSON.stringify({ status: 'RESOLVED' })
      });
      await loadMyReports();
      await Promise.all([loadHome(), loadBrowse()]);
      await loadDashboard();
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
    if (requireSignIn({ view: 'report', type: $('#reportType').value })) return;
    clearFieldErrors();
    const form = event.currentTarget;
    const data = new FormData(form);
    const required = ['itemName', 'category', 'description', 'location', 'itemDate', 'contact'];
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
      contact: String(data.get('contact') || '').trim()
    };
    try {
      payload.imageDataUrl = await compressImage(state.imageFile);
      const created = await api('/reports', { method: 'POST', body: JSON.stringify(payload) });
      $('#formMessage').textContent = 'Report submitted. Opening your report…';
      $('#formMessage').classList.add('success');
      form.reset();
      setImagePreview(null);
      $('#itemDate').value = localDateValue();
      $('#reportType').value = 'LOST';
      $$('[data-type-option]').forEach(option => option.classList.toggle('selected', option.dataset.typeOption === 'LOST'));
      await loadMyReports();
      await Promise.all([loadHome(), loadBrowse()]);
      await loadDashboard();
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

  function showAuthMessage(target, message, kind = 'error') {
    target.textContent = message;
    target.className = `form-message ${kind}`;
  }

  async function submitLogin(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const button = $('.auth-submit', form);
    const data = new FormData(form);
    button.disabled = true;
    button.textContent = 'Signing in…';
    try {
      await finishSignIn((await firebaseAuth.signInWithEmailAndPassword(auth, String(data.get('email')).trim(), String(data.get('password')))).user);
    } catch (error) {
      showAuthMessage($('#loginMessage'), authFlowError(error));
    } finally {
      button.disabled = false;
      button.innerHTML = 'Sign in <span aria-hidden="true">→</span>';
    }
  }

  async function submitSignup(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const password = String(data.get('password') || '');
    if (password !== String(data.get('confirmPassword') || '')) {
      showAuthMessage($('#signupMessage'), 'The passwords do not match.');
      return;
    }
    if (password.length < 8) {
      showAuthMessage($('#signupMessage'), 'Use at least 8 characters for your password.');
      return;
    }
    const button = $('.auth-submit', form);
    button.disabled = true;
    button.textContent = 'Creating account…';
    try {
      const credential = await firebaseAuth.createUserWithEmailAndPassword(auth, String(data.get('email')).trim(), password);
      const displayName = String(data.get('displayName')).trim();
      try { await firebaseAuth.updateProfile(credential.user, { displayName }); }
      catch { /* Continue to the app; profile storage can be retried from Profile. */ }
      await finishSignIn(credential.user, { newAccount: true, displayName });
    } catch (error) {
      showAuthMessage($('#signupMessage'), authFlowError(error, true));
    } finally {
      button.disabled = false;
      button.innerHTML = 'Create account <span aria-hidden="true">→</span>';
    }
  }

  async function loadProfile() {
    if (!state.user) { requireSignIn({ view: 'profile' }); return; }
    try {
      const profile = await api('/profile');
      state.user = profile;
      if (state.firebaseUser && state.firebaseUser.displayName !== profile.displayName) {
        try { await firebaseAuth.updateProfile(state.firebaseUser, { displayName: profile.displayName }); }
        catch { /* Firestore remains the profile source if Auth metadata cannot sync. */ }
      }
      updateAuthHeader();
      $('#profileDisplayName').textContent = profile.displayName;
      $('#profileEmail').textContent = profile.email;
      $('#profileNameInput').value = profile.displayName;
      $('#profileEmailInput').value = profile.email;
      $('#profileCreatedAt').textContent = profile.createdAt ? formatDate(profile.createdAt.slice(0, 10)) : '—';
      const providers = state.firebaseUser?.providerData.map(provider => provider.providerId) || [];
      const methods = [providers.includes('password') ? 'Email and password' : '', providers.includes('google.com') ? 'Google' : ''].filter(Boolean);
      $('#emailMethod').textContent = methods.length ? methods.join(' · ') : 'Firebase sign-in';
      $('#googleMethod').classList.add('hidden');
      $('#profileMessage').textContent = '';
      $('#profileMessage').className = 'form-message';
    } catch (error) {
      showAuthMessage($('#profileMessage'), error.message);
    }
  }

  async function saveProfile(event) {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    if (!state.user) { requireSignIn({ view: 'profile' }); return; }
    const button = $('button[type="submit"]', event.currentTarget);
    button.disabled = true;
    try {
      const displayName = $('#profileNameInput').value.trim();
      const profile = await api('/profile', { method: 'PATCH', body: JSON.stringify({ displayName }) });
      await firebaseAuth.updateProfile(auth.currentUser, { displayName });
      state.user = profile;
      $('#profileDisplayName').textContent = profile.displayName;
      $('#profileNameInput').value = profile.displayName;
      updateAuthHeader();
      showAuthMessage($('#profileMessage'), 'Your profile has been updated.', 'success');
    } catch (error) {
      showAuthMessage($('#profileMessage'), error.message);
    } finally {
      button.disabled = false;
    }
  }

  async function signOut() {
    try { await firebaseAuth.signOut(auth); }
    catch (error) { window.alert(firebaseError(error)); return; }
    state.user = null;
    state.firebaseUser = null;
    state.myReports = [];
    updateAuthHeader();
    await Promise.all([loadMyReports(), loadHome(), loadBrowse()]);
    await loadDashboard();
    showView('home');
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
    if (viewLink) {
      event.preventDefault();
      const view = viewLink.dataset.viewLink;
      if (view === 'report' && requireSignIn({ view: 'report', type: $('#reportType').value || 'LOST' })) return;
      if (view === 'myreports' && requireSignIn({ view: 'myreports' })) return;
      showView(view);
      if (view === 'browse') loadBrowse();
      if (view === 'myreports') {
        if (requireSignIn({ view: 'myreports' })) return;
        loadMyReports();
      }
      if (view === 'profile') { if (requireSignIn({ view: 'profile' })) return; loadProfile(); }
      if (view === 'overview') loadMyReports().then(loadDashboard);
      return;
    }
    const authButton = event.target.closest('[data-show-auth]');
    if (authButton) { showAuth(authButton.dataset.showAuth); return; }
    if (event.target.closest('[data-remove-image]')) { $('#itemImage').value = ''; setImagePreview(null); return; }
    const openReport = event.target.closest('[data-open-report]');
    if (openReport) {
      const type = openReport.dataset.openReport;
      if (requireSignIn({ view: 'report', type })) return;
      setReportType(type); showView('report'); clearFieldErrors(); return;
    }
    const open = event.target.closest('[data-open]');
    if (open) {
      const view = open.dataset.open;
      showView(view);
      if (view === 'browse') loadBrowse();
      if (view === 'myreports') { if (requireSignIn({ view: 'myreports' })) return; loadMyReports(); }
      if (view === 'profile') { if (requireSignIn({ view: 'profile' })) return; loadProfile(); }
      if (view === 'overview') loadMyReports().then(loadDashboard);
      return;
    }
    const myFilter = event.target.closest('[data-my-filter]');
    if (myFilter) {
      state.myFilter = myFilter.dataset.myFilter;
      $$('.report-tab').forEach(tab => {
        const selected = tab === myFilter;
        tab.classList.toggle('active', selected);
        tab.setAttribute('aria-pressed', String(selected));
      });
      renderMyReports();
      return;
    }
    const card = event.target.closest('[data-report-id]');
    if (card) { openDetail(card.dataset.reportId); return; }
    const matchReport = event.target.closest('[data-open-report-id]');
    if (matchReport) { openDetail(matchReport.dataset.openReportId); return; }
    if (event.target.closest('[data-load-matches]')) { openMatches(state.currentDetailId); return; }
    if (event.target.closest('[data-back-to-detail]')) { openDetail(state.currentDetailId); return; }
    const resolve = event.target.closest('[data-resolve]');
    if (resolve) { resolveCurrentReport(resolve); return; }
    const authMode = event.target.closest('[data-auth-mode]');
    if (authMode) { setAuthMode(authMode.dataset.authMode); return; }
    if (event.target.closest('[data-back-to-auth]')) { showAuth('login'); return; }
    if (event.target.closest('[data-retry-dashboard]')) { loadMyReports().then(loadDashboard); return; }
    if (event.target.closest('[data-retry]')) { loadHome(); loadBrowse(); }
  });

  document.addEventListener('keydown', event => {
    const card = event.target.closest('[data-report-id]');
    if (card && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); openDetail(card.dataset.reportId); }
  });

  $('#homeSearchForm').addEventListener('submit', event => { event.preventDefault(); goToBrowse($('#homeSearch').value.trim()); });
  $('#reportForm').addEventListener('submit', submitReport);
  $('#itemImage').addEventListener('change', event => {
    const file = event.currentTarget.files?.[0] || null;
    if (file && !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      event.currentTarget.value = '';
      setImagePreview(null);
      showAuthMessage($('#formMessage'), 'Choose a JPG, PNG, or WebP image.');
      return;
    }
    setImagePreview(file);
    $('#formMessage').textContent = '';
  });
  $('#loginForm').addEventListener('submit', submitLogin);
  $('#signupForm').addEventListener('submit', submitSignup);
  $('#profileForm').addEventListener('submit', saveProfile);
  $('#googleSignIn').addEventListener('click', startGoogleSignIn);
  $('#logoutButton').addEventListener('click', signOut);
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
  $('#myReportsSearch').addEventListener('input', renderMyReports);
  $('#menuToggle').addEventListener('click', event => {
    const open = $('#mainNav').classList.toggle('open');
    event.currentTarget.setAttribute('aria-expanded', String(open));
  });
  $('#footerYear').textContent = new Date().getFullYear();
  $('#itemDate').max = localDateValue();
  $('#itemDate').value = localDateValue();
  loadSession()
    .then(() => loadMyReports())
    .then(() => Promise.all([loadHome(), loadBrowse(), loadDashboard()]))
    .finally(() => setTimeout(() => $('#startup').classList.add('done'), 220));
})();
