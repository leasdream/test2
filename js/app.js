/* ============================================================
 * 应用入口：简易哈希路由 + 顶栏渲染
 * 路由规则：#/overview  项目总览
 *           #/nodes     节点管理
 *           #/tasks     我的任务
 *           #/ai        AI 内容助手
 * ============================================================ */
(function () {
  const App = window.App;

  const PAGE_TITLE = {
    overview:  '项目总览',
    nodes:     '节点管理',
    tasks:     '我的任务',
    ai:        'AI 内容助手',
    'ai-copy':  '版本文案生成',
    'ai-qa':    '玩家提问应答',
    'ai-brief': '提需单生成',
  };

  // 侧边栏 nav-item 的 route 值 → 实际路由 key
  const ROUTE_MAP = {
    overview:  'overview',
    nodes:     'nodes',
    tasks:     'tasks',
    ai:        'ai',
    'ai-copy':  'ai-copy',
    'ai-qa':    'ai-qa',
    'ai-brief': 'ai-brief',
  };

  // 子路由 → 页面 + kind 参数（传给 ai.render(kind)）
  function resolveRoute(raw) {
    // ai 子路由：ai-copy / ai-qa / ai-brief 都走 App.pages.ai，传 kind
    if (raw === 'ai-copy' || raw === 'ai-qa' || raw === 'ai-brief') {
      return { pageKey: raw, page: App.pages.ai, kind: raw.slice(3) }; // 'copy' / 'qa' / 'brief'
    }
    if (App.pages[raw]) return { pageKey: raw, page: App.pages[raw], kind: null };
    return { pageKey: 'overview', page: App.pages.overview, kind: null };
  }

  // 侧边栏“我的任务”角标：显示当前用户的任务总数（含已完成）
  App.updateNavBadge = function () {
    const badge = document.getElementById('nav-task-badge');
    if (!badge) return;
    const me = App.state.currentUser || '苏晴';
    const mine = App.state.tasks.filter((t) => t.owner === me).length;
    badge.textContent = mine;
    badge.classList.toggle('show', mine > 0);
  };

  function renderTopbar(name) {
    const d = new Date();
    const week = '日一二三四五六'[d.getDay()];
    const dateStr = `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 周${week}`;
    document.getElementById('topbar').innerHTML = `
      <div class="crumbs">英雄无敌 <span class="sep">/</span> ${name}</div>
      <div class="topbar-right">
        <span class="date-chip">${App.icon('calendar', 14)}${dateStr}</span>
        <span class="avatar avatar-sm">我</span>
      </div>`;
  }

  const router = {
    render() {
      const raw = location.hash.replace(/^#\//, '') || 'overview';
      const { pageKey, page, kind } = resolveRoute(raw);

      const el = document.getElementById('page');
      el.innerHTML = page.render(kind);
      if (page.mount) page.mount(el);

      document.querySelectorAll('.nav-item').forEach((a) => {
        a.classList.toggle('active', a.dataset.route === pageKey);
      });
      document.title = `${PAGE_TITLE[pageKey]} · 英雄无敌运营工作台`;
      renderTopbar(PAGE_TITLE[pageKey]);
      window.scrollTo(0, 0);
    },

    init() {
      if (!location.hash) location.replace('#/overview');
      window.addEventListener('hashchange', () => this.render());
      this.render();
      App.updateNavBadge();
    },
  };

  // 供各页面在数据变化后重新渲染当前页
  App.rerender = function () {
    router.render();
    App.updateNavBadge();
  };

  App.router = router;
  document.addEventListener('DOMContentLoaded', function () {
    router.init();
  });
})();
