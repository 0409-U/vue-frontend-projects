const api = require('../../utils/request');

function stars(score) {
  const value = Math.max(0, Math.min(5, Math.round(Number(score || 0))));
  return '★★★★★'.slice(0, value) + '☆☆☆☆☆'.slice(0, 5 - value);
}

Page({
  data: {
    user: {},
    avatarText: '用',
    comments: []
  },

  async onShow() {
    const ok = await getApp().ensureLogin();
    if (!ok) return;
    const result = await api.get('/api/user/current');
    const user = result.data || {};
    const name = user.realName || user.username || '用户';
    this.setData({ user, avatarText: name.slice(0, 1) });
    await this.loadMyComments();
  },

  async loadMyComments() {
    const result = await api.get('/api/comment/my');
    if (result.code !== 200) {
      this.setData({ comments: [] });
      return;
    }
    const comments = (result.data || []).map((item) => ({
      ...item,
      dishName: item.dish_name || item.dishName || '菜品',
      starText: stars(item.score),
      content: item.content || '',
      createTime: item.create_time || item.createTime || ''
    }));
    this.setData({ comments });
  },

  goOrders() {
    wx.switchTab({ url: '/pages/orders/orders' });
  },

  async logout() {
    await api.post('/api/user/logout', {});
    api.clearLogin();
    wx.reLaunch({ url: '/pages/login/login' });
  }
});
