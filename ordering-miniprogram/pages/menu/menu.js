const api = require('../../utils/request');

let dishRequestSeq = 0;

function stars(score) {
  const value = Math.max(0, Math.min(5, Math.round(Number(score || 0))));
  return '★★★★★'.slice(0, value) + '☆☆☆☆☆'.slice(0, 5 - value);
}

function commentUserName(comment) {
  return comment.real_name || comment.realName || comment.username || '用户';
}

Page({
  data: {
    categories: [{ id: '', name: '全部' }],
    currentCategoryId: '',
    keyword: '',
    dishes: [],
    cartCount: 0,
    loading: false,
    loaded: false
  },

  async onShow() {
    const ok = await getApp().ensureLogin();
    if (!ok) return;
    if (!this.data.loaded) {
      await Promise.all([this.loadCategories(), this.loadDishes()]);
      this.setData({ loaded: true });
    }
    await this.loadCartCount();
  },

  async onPullDownRefresh() {
    await Promise.all([this.loadCategories(), this.loadDishes(), this.loadCartCount()]);
    wx.stopPullDownRefresh();
  },

  onKeywordInput(e) {
    this.setData({ keyword: e.detail.value });
  },

  async loadCategories() {
    const result = await api.get('/api/category/list');
    if (result.code !== 200) {
      wx.showToast({ title: result.msg || '分类加载失败', icon: 'none' });
      return;
      }
      const list = (result.data || [])
        .filter((item) => Number(item.status) === 1 || item.status == null)
        .map((item) => ({ id: item.id, name: item.name }));
    const categories = [{ id: '', name: '全部' }].concat(list);
    const exists = categories.some((item) => String(item.id) === String(this.data.currentCategoryId));
    this.setData({
      categories,
      currentCategoryId: exists ? this.data.currentCategoryId : ''
    });
  },

  async loadDishes() {
    const requestSeq = ++dishRequestSeq;
    this.setData({ loading: true });
    try {
      const params = {};
      if (this.data.currentCategoryId) params.categoryId = this.data.currentCategoryId;
      if (this.data.keyword.trim()) params.keyword = this.data.keyword.trim();
      const result = await api.get('/api/dish/list', params);
      if (requestSeq !== dishRequestSeq) return;
      if (result.code !== 200) {
        wx.showToast({ title: result.msg || '菜品加载失败', icon: 'none' });
        this.setData({ dishes: [] });
        return;
      }
      const dishes = (result.data || []).map((item) => ({
        ...item,
        imageUrl: api.assetUrl(item.image),
        priceText: Number(item.price || 0).toFixed(2),
        avgScoreText: '暂无评分',
        commentCountText: '（暂无评价）',
        comments: []
      }));
      this.setData({ dishes });
      this.loadDishComments(dishes, requestSeq);
    } finally {
      if (requestSeq === dishRequestSeq) {
        this.setData({ loading: false });
      }
    }
  },

  async loadDishComments(dishes, requestSeq) {
    if (!dishes.length) return;
    const enriched = await Promise.all(dishes.map(async (dish) => {
      const [statsResult, commentsResult] = await Promise.all([
        api.get('/api/comment/stats', { dishId: dish.id }).catch(() => ({ code: 500, data: null })),
        api.get('/api/comment/list', { dishId: dish.id }).catch(() => ({ code: 500, data: [] }))
      ]);

      const stats = statsResult.code === 200 && statsResult.data ? statsResult.data : {};
      const rawComments = commentsResult.code === 200 && Array.isArray(commentsResult.data) ? commentsResult.data : [];
      const avgScore = Number(stats.avg_score || stats.avgScore || 0);
      const count = Number(stats.comment_count || stats.commentCount || 0);

      return {
        ...dish,
        avgScoreText: avgScore > 0 ? avgScore.toFixed(1) : '暂无评分',
        commentCountText: count > 0 ? `（${count}条评价）` : '（暂无评价）',
        comments: rawComments.slice(0, 2).map((comment) => ({
          userName: commentUserName(comment),
          starText: stars(comment.score),
          content: comment.content || '',
          createTime: comment.create_time || comment.createTime || ''
        }))
      };
    }));

    if (requestSeq === dishRequestSeq) {
      this.setData({ dishes: enriched });
    }
  },

  async selectCategory(e) {
    const nextCategoryId = e.currentTarget.dataset.id || '';
    if (String(nextCategoryId) === String(this.data.currentCategoryId) && !this.data.loading) return;
    this.setData({ currentCategoryId: nextCategoryId });
    await this.loadDishes();
  },

  async loadCartCount() {
    const result = await api.get('/api/cart/list');
    if (result.code === 200 && result.data) {
      this.setData({ cartCount: result.data.count || 0 });
    }
  },

  async addToCart(e) {
    const dishId = e.currentTarget.dataset.id;
    const result = await api.post('/api/cart/add', { dishId, quantity: 1 });
    if (result.code === 200) {
      wx.showToast({ title: '已加入购物车', icon: 'success' });
      await this.loadCartCount();
    } else {
      wx.showToast({ title: result.msg || '加入失败', icon: 'none' });
    }
  },

  goCart() {
    wx.switchTab({ url: '/pages/cart/cart' });
  }
});
