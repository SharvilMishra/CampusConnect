import { auth, firebaseConfig } from './firebase-auth.js';
import {
  collection, doc, getDoc, getDocsFromServer, getFirestore, query,
  setDoc, updateDoc, where, writeBatch
} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';

const db = getFirestore();
const reports = collection(db, 'reports');
const reportIndex = new Map();

class TrieNode {
  constructor() { this.children = new Map(); this.words = new Set(); }
}

class PrefixTrie {
  constructor() { this.root = new TrieNode(); }
  add(value) {
    const word = value.trim();
    if (!word) return;
    let node = this.root;
    for (const char of word.toLocaleLowerCase()) {
      if (!node.children.has(char)) node.children.set(char, new TrieNode());
      node = node.children.get(char);
      node.words.add(word);
    }
  }
  suggest(prefix, max) {
    let node = this.root;
    for (const char of prefix.toLocaleLowerCase()) {
      node = node.children.get(char);
      if (!node) return [];
    }
    return [...node.words].sort((a, b) => a.localeCompare(b)).slice(0, max);
  }
}

function fromData(id, data) {
  return {
    id,
    ...data,
    reportType: String(data.reportType || data.type || '').trim().toUpperCase(),
    // Older reports may predate the status field; the app has always treated
    // newly submitted reports as active, so keep those records discoverable.
    status: String(data.status || 'ACTIVE').trim().toUpperCase()
  };
}

function fromDoc(snapshot) { return fromData(snapshot.id, snapshot.data()); }

function decodeFirestoreValue(value) {
  if ('stringValue' in value) return value.stringValue;
  if ('integerValue' in value) return Number(value.integerValue);
  if ('doubleValue' in value) return value.doubleValue;
  if ('booleanValue' in value) return value.booleanValue;
  if ('timestampValue' in value) return value.timestampValue;
  if ('nullValue' in value) return null;
  if ('mapValue' in value) return decodeFirestoreFields(value.mapValue.fields || {});
  if ('arrayValue' in value) return (value.arrayValue.values || []).map(decodeFirestoreValue);
  return undefined;
}

function decodeFirestoreFields(fields) {
  return Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, decodeFirestoreValue(value)]));
}

async function publicReportsFromRest() {
  const endpoint = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents/reports`;
  const rows = [];
  let pageToken = '';
  do {
    const url = new URL(endpoint);
    url.searchParams.set('key', firebaseConfig.apiKey);
    url.searchParams.set('pageSize', '1000');
    if (pageToken) url.searchParams.set('pageToken', pageToken);
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) throw new Error(`Firestore report read failed (${response.status}).`);
    const payload = await response.json();
    for (const document of payload.documents || []) {
      rows.push(fromData(document.name.split('/').pop(), decodeFirestoreFields(document.fields || {})));
    }
    pageToken = payload.nextPageToken || '';
  } while (pageToken);
  return rows;
}

function normalize(value = '') { return String(value ?? '').toLocaleLowerCase().trim().replace(/\s+/g, ' '); }

async function allReports() {
  // Avoid orderBy here: Firestore omits older report documents that do not yet
  // have createdAt, which made them visible in My Reports but absent elsewhere.
  // Read the public collection through both Firestore's SDK and REST API.
  // Either can fail independently because of deployment, cache, or API-key
  // configuration; merging them keeps public reports available through the
  // working path while owner-scoped reads remain a final fallback.
  const [sdkSnapshot, publicRows, ownedSnapshot] = await Promise.all([
    getDocsFromServer(reports).catch(() => null),
    publicReportsFromRest().catch(() => null),
    auth.currentUser
      ? getDocsFromServer(query(reports, where('ownerUid', '==', auth.currentUser.uid))).catch(() => null)
      : Promise.resolve(null)
  ]);
  if (!sdkSnapshot && !publicRows && !ownedSnapshot) {
    throw new Error('Could not read reports from Firestore. Check the database connection and Firestore rules.');
  }
  reportIndex.clear();
  sdkSnapshot?.docs.forEach(row => reportIndex.set(row.id, fromDoc(row)));
  publicRows?.forEach(row => reportIndex.set(row.id, row));
  // My Reports can read owner-scoped records even when a deployment's public
  // collection read is stale or returns an incomplete snapshot. Merge those
  // records by ID so the current user's reports still appear across the app.
  ownedSnapshot?.docs.forEach(row => reportIndex.set(row.id, fromDoc(row)));
  return [...reportIndex.values()];
}

function createdAtMillis(value) {
  if (value && typeof value.toMillis === 'function') return value.toMillis();
  if (value instanceof Date) return value.getTime();
  const parsed = Date.parse(value || '');
  return Number.isFinite(parsed) ? parsed : 0;
}

function newestFirst(rows) {
  return rows.sort((a, b) => createdAtMillis(b.createdAt) - createdAtMillis(a.createdAt));
}

function activeReports(rows, status = 'ACTIVE') { return rows.filter(row => row.status === status); }

function searchRows(rows, params) {
  const status = params.get('status') || 'ACTIVE';
  const type = params.get('type');
  const category = normalize(params.get('category'));
  const term = normalize(params.get('q'));
  return rows.filter(report => report.status === status
      && (!type || report.reportType === type)
      && (!category || normalize(report.category) === category)
      && (!term || [report.itemName, report.category, report.description, report.location].some(value => normalize(value).includes(term))))
    .sort((a, b) => createdAtMillis(b.createdAt) - createdAtMillis(a.createdAt));
}

function wordTokens(value = '') {
  return new Set(String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase().split(/[^\p{L}\p{N}]+/u).filter(word => word.length > 1));
}

function overlap(leftValue, rightValue, max) {
  const left = wordTokens(leftValue), right = wordTokens(rightValue);
  if (!left.size || !right.size) return 0;
  const common = [...left].filter(word => right.has(word)).length;
  const union = new Set([...left, ...right]).size;
  return Math.round(max * common / union);
}

function matchScore(lost, found) {
  const reasons = [];
  let score = 0;
  if (normalize(lost.category) === normalize(found.category)) { score += 30; reasons.push('same category (+30)'); }
  const name = overlap(lost.itemName, found.itemName, 30);
  if (name) { score += name; reasons.push(`similar item name (+${name})`); }
  if (normalize(lost.location) === normalize(found.location)) { score += 20; reasons.push('same location (+20)'); }
  const description = overlap(lost.description, found.description, 20);
  if (description) { score += description; reasons.push(`description keyword overlap (+${description})`); }
  return { report: found, score: Math.min(score, 100), explanation: reasons.join(', ') };
}

function rankMatches(lost, rows, max) {
  return rows.filter(row => row.reportType === 'FOUND' && row.status === 'ACTIVE')
    .map(row => matchScore(lost, row)).filter(match => match.score > 0)
    .sort((a, b) => b.score - a.score || a.report.itemName.localeCompare(b.report.itemName) || a.report.id.localeCompare(b.report.id))
    .slice(0, max);
}

async function requireUser() {
  const user = auth.currentUser;
  if (!user) throw new Error('Please sign in to continue.');
  return user;
}

async function syncProfile() {
  const user = await requireUser();
  const ref = doc(db, 'users', user.uid);
  const snapshot = await getDoc(ref);
  const existing = snapshot.exists() ? snapshot.data() : null;
  const profile = {
    email: user.email || '',
    displayName: existing?.displayName || user.displayName || user.email?.split('@')[0] || 'CampusConnect user',
    createdAt: existing?.createdAt || new Date().toISOString()
  };
  if (!existing) await setDoc(ref, profile);
  return { id: user.uid, ...profile };
}

async function createReport(payload) {
  const user = await requireUser();
  const { imageDataUrl, contact, ...report } = payload;
  const contactDetail = String(contact || '').trim();
  if (!contactDetail) throw new Error('Add an email address or another contact detail so people can return the item.');
  if (contactDetail.length > 160) throw new Error('Contact details must be 160 characters or fewer.');
  const ref = doc(reports);
  const batch = writeBatch(db);
  batch.set(ref, { ...report, status: 'ACTIVE', ownerUid: user.uid, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
  batch.set(doc(db, 'reports', ref.id, 'private', 'contact'), { contact: contactDetail });
  if (imageDataUrl) batch.set(doc(db, 'reports', ref.id, 'images', 'photo'), { dataUrl: imageDataUrl, contentType: 'image/jpeg' });
  await batch.commit();
  const created = { ...report, id: ref.id, status: 'ACTIVE', ownerUid: user.uid, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  reportIndex.set(ref.id, created);
  return created;
}

async function api(path, options = {}) {
  const url = new URL(path, 'https://campusconnect.invalid');
  const pathname = url.pathname.replace(/^\/api/, '');
  const method = (options.method || 'GET').toUpperCase();
  const payload = options.body ? JSON.parse(options.body) : {};

  if (pathname === '/auth/providers') return { emailPassword: true, google: true };
  if (pathname === '/auth/me') {
    if (!auth.currentUser) return { authenticated: false, user: null };
    return { authenticated: true, user: await syncProfile() };
  }
  if (pathname === '/profile' && method === 'GET') return syncProfile();
  if (pathname === '/profile' && method === 'PATCH') {
    const user = await requireUser();
    const current = await syncProfile();
    const profile = { ...current, displayName: String(payload.displayName || '').trim() };
    if (!profile.displayName || profile.displayName.length > 80) throw new Error('Display name must be between 1 and 80 characters.');
    await setDoc(doc(db, 'users', user.uid), { email: profile.email, displayName: profile.displayName, createdAt: profile.createdAt });
    return profile;
  }
  if (pathname === '/reports' && method === 'POST') return createReport(payload);
  if (pathname === '/reports' && method === 'GET') {
    const rows = await allReports();
    return searchRows(rows, url.searchParams);
  }
  if (pathname === '/reports/suggestions' && method === 'GET') {
    const prefix = url.searchParams.get('q') || '';
    if (prefix.trim().length < 2) return [];
    const trie = new PrefixTrie();
    activeReports(await allReports()).forEach(row => trie.add(row.itemName));
    return trie.suggest(prefix, Math.max(1, Math.min(Number(url.searchParams.get('limit')) || 8, 20)));
  }
  if (pathname === '/reports/mine' && method === 'GET') {
    const user = await requireUser();
    const snapshot = await getDocsFromServer(query(reports, where('ownerUid', '==', user.uid)));
    return newestFirst(snapshot.docs.map(fromDoc));
  }
  const photoMatch = pathname.match(/^\/reports\/([^/]+)\/photo$/);
  if (photoMatch && method === 'GET') {
    const photo = await getDoc(doc(db, 'reports', photoMatch[1], 'images', 'photo'));
    return photo.exists() ? photo.data().dataUrl : null;
  }
  const contactMatch = pathname.match(/^\/reports\/([^/]+)\/contact$/);
  if (contactMatch && method === 'GET') {
    const user = await requireUser();
    const owner = await getDoc(doc(db, 'reports', contactMatch[1]));
    if (!owner.exists()) throw new Error('Report not found.');
    if (owner.data().ownerUid !== user.uid && owner.data().status !== 'ACTIVE') {
      throw new Error('Contact details are available only for active reports.');
    }
    const contact = await getDoc(doc(db, 'reports', contactMatch[1], 'private', 'contact'));
    return contact.exists() ? contact.data().contact : null;
  }
  if (contactMatch && method === 'PATCH') {
    const user = await requireUser();
    const contact = String(payload.contact || '').trim();
    if (!contact || contact.length > 160) throw new Error('Enter a contact detail up to 160 characters.');
    const report = await getDoc(doc(db, 'reports', contactMatch[1]));
    if (!report.exists()) throw new Error('Report not found.');
    if (report.data().ownerUid !== user.uid) throw new Error('Only the report owner can update its contact details.');
    if (report.data().status !== 'ACTIVE') throw new Error('Contact details can only be updated while the report is active.');
    await setDoc(doc(db, 'reports', contactMatch[1], 'private', 'contact'), { contact });
    return contact;
  }
  const matchesMatch = pathname.match(/^\/reports\/([^/]+)\/matches$/);
  if (matchesMatch && method === 'GET') {
    const rows = await allReports();
    const lost = reportIndex.get(matchesMatch[1]);
    if (!lost) throw new Error('Report not found.');
    if (lost.reportType !== 'LOST') throw new Error('Matches can only be requested for a LOST report.');
    return rankMatches(lost, rows, Math.max(1, Math.min(Number(url.searchParams.get('limit')) || 10, 50)));
  }
  const statusMatch = pathname.match(/^\/reports\/([^/]+)\/status$/);
  if (statusMatch && method === 'PATCH') {
    const user = await requireUser();
    const ref = doc(db, 'reports', statusMatch[1]);
    const snapshot = await getDoc(ref);
    if (!snapshot.exists()) throw new Error('Report not found.');
    const row = fromDoc(snapshot);
    if (row.ownerUid !== user.uid) throw new Error('Only the report owner can resolve it.');
    if (row.status === 'RESOLVED' && payload.status === 'RESOLVED') return row;
    if (row.status !== 'ACTIVE' || payload.status !== 'RESOLVED') throw new Error('Only ACTIVE reports can be changed to RESOLVED.');
    await updateDoc(ref, { status: 'RESOLVED', updatedAt: new Date().toISOString() });
    return { ...row, status: 'RESOLVED' };
  }
  const reportMatch = pathname.match(/^\/reports\/([^/]+)$/);
  if (reportMatch && method === 'GET') {
    const snapshot = await getDoc(doc(db, 'reports', reportMatch[1]));
    if (!snapshot.exists()) throw new Error('Report not found.');
    return fromDoc(snapshot);
  }
  throw new Error('This CampusConnect data request is not supported.');
}

export { api as firebaseDataApi };
