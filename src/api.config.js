const DEFAULT_BASE_URL = 'http://45.88.189.93:10004';

function getStoredBaseUrl() {
  try {
    const saved = localStorage.getItem('yogi_api_url');
    return saved && saved.trim() ? saved.trim().replace(/\/+$/, '') : DEFAULT_BASE_URL;
  } catch {
    return DEFAULT_BASE_URL;
  }
}

const BASE_URL = getStoredBaseUrl();

function setApiBaseUrl(url) {
  const normalized = String(url || '').trim().replace(/\/+$/, '');
  if (!normalized) {
    localStorage.removeItem('yogi_api_url');
    return DEFAULT_BASE_URL;
  }
  localStorage.setItem('yogi_api_url', normalized);
  return normalized;
}
