const api = require('../../utils/request');

Page({
  data: {
    username: 'zhangsan',
    password: '123456',
    loading: false
  },

  async onShow() {
    try {
      const result = await api.get('/api/user/current');
      if (result.code === 200 && result.data) {
        wx.switchTab({ url: '/pages/menu/menu' });
      }
    } catch (e) {}
  },

  onUsernameInput(e) {
    this.setData({ username: e.detail.value });
  },

  onPasswordInput(e) {
    this.setData({ password: e.detail.value });
  },

  async login() {
    const username = this.data.username.trim();
    const password = this.data.password.trim();
    if (!username || !password) {
      wx.showToast({ title: '请输入账号和密码', icon: 'none' });
      return;
    }

    this.setData({ loading: true });
    try {
      const result = await api.post('/api/user/login', { username, password });
      if (result.code === 200) {
        wx.setStorageSync('currentUser', result.data && result.data.user);
        wx.showToast({ title: '登录成功', icon: 'success' });
        wx.switchTab({ url: '/pages/menu/menu' });
      } else {
        wx.showToast({ title: result.msg || '登录失败', icon: 'none' });
      }
    } catch (e) {
      wx.showToast({ title: '后端连接失败', icon: 'none' });
    } finally {
      this.setData({ loading: false });
    }
  }
});
