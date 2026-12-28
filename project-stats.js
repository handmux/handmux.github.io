// Leave the dated HTML snapshot in place when either public API is unavailable.
async function refreshCount(id, url, field) {
  const element = document.getElementById(id);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(url, {
      signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer',
    });
    if (!response.ok) return;
    const data = await response.json();
    const count = data[field];
    if (!Number.isSafeInteger(count) || count < 0) return;
    element.textContent = count.toLocaleString('en-US');
    if (field === 'downloads' && data.start && data.end) element.title = data.start + ' – ' + data.end;
    else element.removeAttribute('title');
  } catch {
    // A blocked request must not affect the other metric or homepage interactions.
  } finally {
    clearTimeout(timer);
  }
}

refreshCount('stars-count', 'https://api.github.com/repos/handmux/handmux', 'stargazers_count');
refreshCount('downloads-count', 'https://api.npmjs.org/downloads/point/last-month/handmux', 'downloads');
