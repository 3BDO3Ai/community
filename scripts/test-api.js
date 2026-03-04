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

async function callApi(fetchFn, { url, method = 'GET', headers, label }) {
  console.log(`\n${'═'.repeat(60)}`);
  console.log(`▶  ${label}`);
  console.log(`   ${method} ${url}`);
  console.log('─'.repeat(60));

  try {
    const start = Date.now();
    const res = await fetchFn(url, { method, headers });
    const duration = Date.now() - start;
    const text = await res.text();
    console.log(`   Status: ${res.status}  |  Duration: ${duration}ms`);
    try {
      const json = JSON.parse(text);
      // Print a summarised view so the output isn't overwhelming
      const preview = JSON.stringify(json, null, 2).slice(0, 1200);
      console.log('   Body:\n', preview, preview.length >= 1200 ? '\n   … (truncated)' : '');
    } catch {
      console.log('   Body (text):\n', text.slice(0, 800));
    }
  } catch (err) {
    console.error(`   ✗ Error: ${err && err.message ? err.message : err}`);
  }
}

(async () => {
  try {
    const envPath = path.resolve(__dirname, '..', '.env.local');
    const envContent = fs.readFileSync(envPath, 'utf8');
    const env = parseEnv(envContent);

    const apiBase = (env.NEXT_PUBLIC_API_ENDPOINT || 'https://admin.delveng.com/api/development').replace(/\/+$/, '');
    const token = env.NEXT_PUBLIC_INSTRUCTOR_TOKEN || env.NEXT_PUBLIC_STUDENT_TOKEN || '';
    const apiKey = env.NEXT_PUBLIC_API_KEY || '';

    // Test IDs — override via env vars if available
    const TEST_COURSE_ID  = env.TEST_COURSE_ID  || '3081';
    const TEST_TOPIC_ID   = env.TEST_TOPIC_ID   || '1';
    const TEST_TASK_ID    = env.TEST_TASK_ID    || '110';

    const headers = {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
    };
    if (token)  headers['Authorization'] = `Bearer ${token}`;
    if (apiKey) headers['x-api-key'] = apiKey;

    console.log(`\nAPI Base : ${apiBase}`);
    console.log(`Course   : ${TEST_COURSE_ID}  |  Topic: ${TEST_TOPIC_ID}  |  Task: ${TEST_TASK_ID}`);
    console.log(`Token    : ${token ? token.substring(0, 24) + '…' : 'MISSING'}`);
    console.log(`API Key  : ${apiKey ? 'present' : 'MISSING'}`);

    const fetchFn = global.fetch || (await import('node-fetch')).default;

    // ── 1. Analytics dashboard (existing) ──────────────────────────────────────
    await callApi(fetchFn, {
      label: 'Dashboard Analytics',
      url: `${apiBase}/panel/dashboard/analytics`,
      headers,
    });

    // ── 2. Student Content — Course ────────────────────────────────────────────
    await callApi(fetchFn, {
      label: `Student Content: Course  (courseId=${TEST_COURSE_ID})`,
      url: `${apiBase}/panel/student-content/courses/${TEST_COURSE_ID}`,
      headers,
    });

    // ── 3. Student Content — Topic ─────────────────────────────────────────────
    await callApi(fetchFn, {
      label: `Student Content: Topic  (courseId=${TEST_COURSE_ID}, topicId=${TEST_TOPIC_ID})`,
      url: `${apiBase}/panel/student-content/courses/${TEST_COURSE_ID}/topics/${TEST_TOPIC_ID}`,
      headers,
    });

    // ── 4. Student Content — Task ──────────────────────────────────────────────
    await callApi(fetchFn, {
      label: `Student Content: Task  (courseId=${TEST_COURSE_ID}, taskId=${TEST_TASK_ID})`,
      url: `${apiBase}/panel/student-content/courses/${TEST_COURSE_ID}/tasks/${TEST_TASK_ID}`,
      headers,
    });

    console.log(`\n${'═'.repeat(60)}`);
    console.log('All checks complete.\n');
  } catch (err) {
    console.error('Fatal error:', err && err.message ? err.message : err);
    process.exitCode = 2;
  }
})();
