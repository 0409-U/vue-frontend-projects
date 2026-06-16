
async function request(path, options = {}) {
  const res = await fetch(path, {
    credentials: 'include',
    headers: { ...(options.headers || {}) },
    ...options
  });
  const text = await res.text();
  let data = {};
  try { data = text ? JSON.parse(text) : {}; }
  catch (e) { throw new Error('接口返回了非 JSON 内容：' + text); }
  return data;
}
function showMessage(el, type, text) { el.className = `message show ${type}`; el.textContent = text; }
function clearMessage(el) { el.className = 'message'; el.textContent = ''; }
function yuan(value) { return '¥' + Number(value || 0).toFixed(2); }
