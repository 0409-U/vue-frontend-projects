const api = require('./utils/request');

App({
  globalData: {
    user: null
  },

  async ensureLogin() {
    const result = await api.get('/api/user/current');
    if (result.code === 200 && result.data) {
      this.globalData.user = result.data;
      return true;
    }
    this.globalData.user = null;
    wx.reLaunch({ url: '/pages/login/login' });
    return false;
  }
});
