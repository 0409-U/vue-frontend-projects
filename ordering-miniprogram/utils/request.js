const BASE_URL = 'http://localhost:8080/ssm-ordering-system-server';

function readCookieJar() {
  return wx.getStorageSync('cookieJar') || {};
}

function writeCookieJar(jar) {
  wx.setStorageSync('cookieJar', jar || {});
}

function cookieHeader() {
  const jar = readCookieJar();
  return Object.keys(jar)
    .map((key) => `${key}=${jar[key]}`)
    .join('; ');
}

function saveSetCookie(setCookie) {
  if (!setCookie) return;

  const jar = readCookieJar();
  const values = Array.isArray(setCookie) ? setCookie : [setCookie];
  values.forEach((value) => {
    String(value)
      .split(/,(?=[^;,]+=)/)
      .forEach((part) => {
        const pair = part.split(';')[0].trim();
        const index = pair.indexOf('=');
        if (index > 0) {
          jar[pair.slice(0, index)] = pair.slice(index + 1);
        }
      });
  });
  writeCookieJar(jar);
}

function request(url, options = {}) {
  const method = options.method || 'GET';
  const headers = options.header || {};
  const cookie = cookieHeader();

  return new Promise((resolve, reject) => {
    wx.request({
      url: `${BASE_URL}${url}`,
      method,
      data: options.data || {},
      header: {
        'Content-Type': method === 'GET' ? 'application/json' : 'application/x-www-form-urlencoded',
        ...headers,
        ...(cookie ? { Cookie: cookie } : {})
      },
      success(res) {
        const setCookie = res.header && (res.header['Set-Cookie'] || res.header['set-cookie']);
        saveSetCookie(setCookie);
        resolve(res.data || {});
      },
      fail(err) {
        reject(err);
      }
    });
  });
}

function get(url, data) {
  return request(url, { method: 'GET', data });
}

function post(url, data) {
  return request(url, { method: 'POST', data });
}

function clearLogin() {
  writeCookieJar({});
  wx.removeStorageSync('currentUser');
}

function assetUrl(path) {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  return `${BASE_URL}${path}`;
}

module.exports = {
  baseUrl: BASE_URL,
  request,
  get,
  post,
  clearLogin,
  assetUrl
};
