const fs = require('fs');
const path = require('path');

function parseEnv(content) {
  const out = {};
  content.split(/\r?\n/).forEach(line => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const idx = trimmed.indexOf('=');
    if (idx === -1) return;
    const key = trimmed.slice(0, idx);
    const val = trimmed.slice(idx + 1);
    out[key] = val;
  });
  return out;
}

(async () => {
  try {
    const envPath = path.resolve(__dirname, '..', '.env.local');
    const envContent = fs.readFileSync(envPath, 'utf8');
    const env = parseEnv(envContent);

    const apiBase = env.NEXT_PUBLIC_API_ENDPOINT || 'https://admin.delveng.com/api/development';
    const token = env.NEXT_PUBLIC_INSTRUCTOR_TOKEN || '';
    const apiKey = env.NEXT_PUBLIC_API_KEY || '';

    const url = `${apiBase.replace(/\/+$/,'')}/panel/dashboard/analytics`;

    console.log('Requesting:', url);

    const headers = {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    if (apiKey) headers['x-api-key'] = apiKey;

    // Use fetch if available
    const fetchFn = global.fetch || (await import('node-fetch')).default;
    const start = Date.now();
    const res = await fetchFn(url, { method: 'GET', headers });
    const duration = Date.now() - start;
    const text = await res.text();

    console.log('Status:', res.status, 'DurationMs:', duration);
    try {
      const json = JSON.parse(text);
      console.log('JSON body:\n', JSON.stringify(json, null, 2));
    } catch (e) {
      console.log('Body (text):\n', text.slice(0, 2000));
    }
  } catch (err) {
    console.error('Error:', err && err.message ? err.message : err);
    process.exitCode = 2;
  }
})();
