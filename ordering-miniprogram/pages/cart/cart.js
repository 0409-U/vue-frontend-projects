const api = require('../../utils/request');

function money(value) {
  return Number(value || 0).toFixed(2);
}

Page({
  data: {
    items: [],
    totalText: '0.00',
    submitting: false,
    form: {
      consignee: '',
      phone: '',
      address: '',
      remark: ''
    }
  },

  async onShow() {
    const ok = await getApp().ensureLogin();
    if (!ok) return;
    await this.loadCart();
  },

  async onPullDownRefresh() {
    await this.loadCart();
    wx.stopPullDownRefresh();
  },

  async loadCart() {
    const result = await api.get('/api/cart/list');
    if (result.code !== 200) {
      wx.showToast({ title: result.msg || '购物车加载失败', icon: 'none' });
      return;
    }

    let total = 0;
    const items = ((result.data && result.data.items) || []).map((item) => {
      const amount = Number(item.price || 0) * Number(item.quantity || 0);
      total += amount;
      return {
        ...item,
        imageUrl: api.assetUrl(item.image),
        priceText: money(item.price),
        amountText: money(amount)
      };
    });
    this.setData({ items, totalText: money(total) });
  },

  async updateQuantity(e) {
    const id = e.currentTarget.dataset.id;
    const quantity = e.currentTarget.dataset.quantity;
    const result = await api.post('/api/cart/update-quantity', { id, quantity });
    if (result.code === 200) {
      await this.loadCart();
    } else {
      wx.showToast({ title: result.msg || '更新失败', icon: 'none' });
    }
  },

  async deleteItem(e) {
    const result = await api.post('/api/cart/delete', { id: e.currentTarget.dataset.id });
    if (result.code === 200) {
      await this.loadCart();
    } else {
      wx.showToast({ title: result.msg || '删除失败', icon: 'none' });
    }
  },

  async clearCart() {
    if (!this.data.items.length) return;
    const confirm = await new Promise((resolve) => {
      wx.showModal({
        title: '清空购物车',
        content: '确认删除全部已选菜品吗？',
        success: (res) => resolve(res.confirm)
      });
    });
    if (!confirm) return;
    const result = await api.post('/api/cart/clear', {});
    if (result.code === 200) await this.loadCart();
  },

  onFormInput(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [`form.${field}`]: e.detail.value });
  },

  async submitOrder() {
    const form = this.data.form;
    if (!form.consignee.trim() || !form.phone.trim() || !form.address.trim()) {
      wx.showToast({ title: '请填写取餐信息', icon: 'none' });
      return;
    }
    this.setData({ submitting: true });
    try {
      const result = await api.post('/api/order/submit', {
        consignee: form.consignee.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        remark: form.remark.trim()
      });
      if (result.code === 200) {
        wx.showToast({ title: '下单成功', icon: 'success' });
        this.setData({
          form: { consignee: '', phone: '', address: '', remark: '' }
        });
        await this.loadCart();
        setTimeout(() => wx.switchTab({ url: '/pages/orders/orders' }), 600);
      } else {
        wx.showToast({ title: result.msg || '下单失败', icon: 'none' });
      }
    } finally {
      this.setData({ submitting: false });
    }
  },

  goMenu() {
    wx.switchTab({ url: '/pages/menu/menu' });
  }
});
