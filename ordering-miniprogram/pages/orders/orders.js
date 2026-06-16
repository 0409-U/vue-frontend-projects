const api = require('../../utils/request');

function money(value) {
  return Number(value || 0).toFixed(2);
}

function statusText(status) {
  const map = {
    0: '待支付',
    1: '已支付',
    2: '备餐中',
    3: '配送中',
    4: '已送达',
    5: '已完成'
  };
  return map[Number(status)] || '未知';
}

Page({
  data: {
    orders: [],
    detailVisible: false,
    detailOrderId: null,
    detailOrder: {},
    detailCanComment: false,
    detailItems: [],
    commentedKeys: {},
    commentVisible: false,
    commentTarget: {},
    commentScore: 5,
    commentContent: '',
    commentSubmitting: false,
    scoreOptions: [1, 2, 3, 4, 5]
  },

  async onShow() {
    const ok = await getApp().ensureLogin();
    if (!ok) return;
    await this.loadOrders();
  },

  async onPullDownRefresh() {
    await this.loadOrders();
    wx.stopPullDownRefresh();
  },

  async loadOrders() {
    const [result, commentResult] = await Promise.all([
      api.get('/api/order/my'),
      api.get('/api/comment/my').catch(() => ({ code: 500, data: [] }))
    ]);
    if (result.code !== 200) {
      wx.showToast({ title: result.msg || '订单加载失败', icon: 'none' });
      return;
    }
    const commentedKeys = {};
    if (commentResult.code === 200 && Array.isArray(commentResult.data)) {
      commentResult.data.forEach((item) => {
        const orderId = item.order_id || item.orderId;
        const dishId = item.dish_id || item.dishId;
        if (orderId && dishId) commentedKeys[`${orderId}_${dishId}`] = true;
      });
    }
    const orders = (result.data || []).map((item) => ({
      ...item,
      statusText: statusText(item.status),
      totalText: money(item.total_amount || item.totalAmount)
    }));
    this.setData({ orders, commentedKeys });
  },

  async payOrder(e) {
    const id = e.currentTarget.dataset.id;
    const result = await api.post('/api/order/pay', { id });
    if (result.code === 200) {
      wx.showToast({ title: '支付成功', icon: 'success' });
      await this.loadOrders();
    } else {
      wx.showToast({ title: result.msg || '支付失败', icon: 'none' });
    }
  },

  async showDetail(e) {
    const id = e.currentTarget.dataset.id;
    const result = await api.get(`/api/order/detail/${id}`);
    if (result.code !== 200 || !result.data) {
      wx.showToast({ title: result.msg || '明细加载失败', icon: 'none' });
      return;
    }
    const order = this.data.orders.find((item) => String(item.id) === String(id)) || result.data;
    const detailCanComment = Number(order.status) === 5;
    const detailOrder = {
      address: result.data.address || order.address || '',
      remark: result.data.remark || order.remark || '',
      payTime: result.data.pay_time || result.data.payTime || order.pay_time || order.payTime || '',
      completeTime: result.data.complete_time || result.data.completeTime || order.complete_time || order.completeTime || ''
    };
    const detailItems = (result.data.items || []).map((item) => ({
      ...item,
      dishId: item.dish_id || item.dishId,
      dishName: item.dish_name || item.dishName,
      imageUrl: api.assetUrl(item.image),
      priceText: money(item.price),
      amountText: money(item.amount),
      alreadyCommented: !!this.data.commentedKeys[`${id}_${item.dish_id || item.dishId}`],
      canComment: detailCanComment && !this.data.commentedKeys[`${id}_${item.dish_id || item.dishId}`]
    }));
    this.setData({ detailOrderId: id, detailOrder, detailCanComment, detailItems, detailVisible: true });
  },

  closeDetail() {
    this.setData({ detailVisible: false, detailOrderId: null, detailOrder: {}, detailCanComment: false, detailItems: [] });
  },

  openComment(e) {
    this.setData({
      commentVisible: true,
      commentTarget: {
        orderId: e.currentTarget.dataset.orderId,
        dishId: e.currentTarget.dataset.dishId,
        dishName: e.currentTarget.dataset.dishName || '菜品'
      },
      commentScore: 5,
      commentContent: ''
    });
  },

  closeComment() {
    if (this.data.commentSubmitting) return;
    this.setData({ commentVisible: false, commentTarget: {}, commentScore: 5, commentContent: '' });
  },

  setScore(e) {
    this.setData({ commentScore: Number(e.currentTarget.dataset.score || 5) });
  },

  onCommentInput(e) {
    this.setData({ commentContent: e.detail.value });
  },

  async submitComment() {
    const target = this.data.commentTarget;
    const content = this.data.commentContent.trim();
    if (!content) {
      wx.showToast({ title: '请输入评价内容', icon: 'none' });
      return;
    }

    this.setData({ commentSubmitting: true });
    try {
      const result = await api.post('/api/comment/add', {
        orderId: target.orderId,
        dishId: target.dishId,
        score: this.data.commentScore,
        content
      });
      if (result.code !== 200) {
        wx.showToast({ title: result.msg || '评价失败', icon: 'none' });
        return;
      }

      const key = `${target.orderId}_${target.dishId}`;
      const commentedKeys = { ...this.data.commentedKeys, [key]: true };
      const detailItems = this.data.detailItems.map((item) => {
        if (String(item.dishId) !== String(target.dishId)) return item;
        return { ...item, alreadyCommented: true, canComment: false };
      });
      this.setData({
        commentedKeys,
        detailItems,
        commentVisible: false,
        commentTarget: {},
        commentScore: 5,
        commentContent: ''
      });
      wx.showToast({ title: '评价成功', icon: 'success' });
    } finally {
      this.setData({ commentSubmitting: false });
    }
  },

  noop() {},

  goMenu() {
    wx.switchTab({ url: '/pages/menu/menu' });
  }
});
