/* ============================================================
 * 页面 1：项目总览
 * ============================================================ */
(function () {
  const App = window.App;
  App.pages = App.pages || {};

  App.pages.overview = {
    render() {
      const stats = App.taskStats();
      const total = App.state.tasks.length;
      const overallPct = total ? Math.round((stats.done / total) * 100) : 0;

      // 项目时间范围取全部节点的最早 / 最晚日期
      const dates = App.state.nodes.map((n) => n.date).sort();
      const range = `${App.fmtDate(dates[0]).md} - ${App.fmtDate(dates[dates.length - 1]).md}`;

      // 全部活动节点：按日期升序（过去 + 未来都显示）
      const allNodes = App.state.nodes.slice().sort((a, b) => a.date.localeCompare(b.date));

      const statCards = [
        { key: 'todo',        label: '待处理任务', icon: 'inbox',        tone: 'neutral', sub: '等待启动' },
        { key: 'in_progress', label: '进行中',     icon: 'clock',        tone: 'blue',    sub: '正在推进' },
        { key: 'done',        label: '已完成',     icon: 'check-circle', tone: 'green',   sub: `整体完成率 ${overallPct}%` },
        { key: 'dueSoon',     label: '即将逾期',   icon: 'alert',        tone: 'red',     sub: '48 小时内到期或已逾期' },
      ];

      return `
        <!-- 顶部主视觉 -->
        <div class="hero-banner">
          <img
            src="assets/anniversary-hero.jpg"
            alt="周年庆主视觉"
            class="hero-banner-img"
          />
          <div class="hero-banner-fade"></div>
        </div>

        <div class="page-head">
          <div>
            <h1>项目总览</h1>
            <p class="page-desc">掌握周年庆版本的整体进度、关键节点与任务风险</p>
          </div>
        </div>

        <!-- 当前项目横幅 -->
        <section class="project-hero">
          <div>
            <span class="hero-badge">${App.icon('layers', 13)}当前项目</span>
            <h2>V40周年庆版本</h2>
            <p class="hero-desc">年度最大版本：全新周年主城、限定角色卡池、登录福利与系列社区活动，覆盖预热、上线到长尾运营全周期。</p>
            <div class="hero-meta">
              <span>${App.icon('calendar')}${range}</span>
              <span>${App.icon('user')}版本负责人 · 林晓</span>
              <span>${App.badge('风险关注', 'amber')}</span>
            </div>
          </div>
          <div class="hero-right">
            <div class="hero-percent">${overallPct}<small>%</small></div>
            <div class="hero-sub">任务完成 ${stats.done}/${total}</div>
          </div>
        </section>

        <!-- 任务统计 -->
        <section class="stat-grid">
          ${statCards
            .map(
              (c) => `
            <div class="stat-card">
              <div class="stat-top">
                <span class="stat-label">${c.label}</span>
                <span class="stat-icon tone-${c.tone}">${App.icon(c.icon, 16)}</span>
              </div>
              <div class="stat-value">${stats[c.key]}</div>
              <div class="stat-sub">${c.sub}</div>
            </div>`
            )
            .join('')}
        </section>

        <!-- 活动节点与对应任务 -->
        <section class="section-block">
          <div class="section-head">
            <h3 class="section-title">活动节点与对应任务</h3>
            <div class="section-actions">
              <a class="link-more" href="#/nodes">全部节点 ${App.icon('chevron-right')}</a>
              <button class="btn btn-sm" id="btn-new-node">${App.icon('plus', 14)}新建节点</button>
            </div>
          </div>
          <div class="milestone-list">
            ${allNodes.map(this.milestoneStrip).join('')}
          </div>
        </section>
      `;
    },

    milestoneStrip(n) {
      const d = App.fmtDate(n.date);
      const diff = App.diffDays(n.date);
      const rm = App.riskMeta[n.risk];
      const related = App.state.tasks.filter((t) => t.nodeId === n.id);
      const doneCount = related.filter((t) => t.status === 'done').length;
      const pct = related.length ? Math.round((doneCount / related.length) * 100) : 0;
      let away = { text: `${diff} 天后`, tone: '' };
      if (diff === 0) away = { text: '今天', tone: 'tone-violet' };
      else if (diff === 1) away = { text: '明天', tone: 'tone-blue' };
      else if (diff === 2) away = { text: '后天', tone: 'tone-amber' };

      // 该节点下的任务小行
      const taskRows = related.length
        ? related
            .slice()
            .sort((a, b) => {
              const rank = (t) => (t.status === 'done' ? 1 : 0);
              return rank(a) - rank(b) || a.date.localeCompare(b.date);
            })
            .map((t) => {
              const dl = App.dueLabel(t);
              const sm = App.statusMeta[t.status];
              return `
              <div class="m-task-row" data-task="${t.id}">
                <div class="m-task-dot tone-${sm.tone}"></div>
                <div class="m-task-main">
                  <span class="m-task-title">${t.status === 'blocked' ? App.icon('alert') : ''}${App.esc(t.title)}</span>
                  <span class="m-task-sub">
                    ${App.fmtShort(t.date)}
                    ${dl.warn ? ` <span class="tone-${dl.tone}">${dl.text}</span>` : ''}
                    · ${App.esc(t.owner)}
                  </span>
                </div>
                <span class="m-task-status">${App.badge(sm.label, sm.tone, false)}</span>
                <span class="col-actions">${App.actionButtons('task', t.id)}</span>
              </div>`;
            })
            .join('')
        : `<div class="m-task-empty">暂无关联任务</div>`;

      return `
        <div class="m-strip is-open ${diff === 0 ? 'is-today' : ''}" data-node="${n.id}">
          <div class="m-strip-head">
            <div class="m-strip-date">
              <span class="m-date-num">${d.md.replace(/月(\d+)日/, '/$1')}</span>
              <span class="m-date-week">${d.week}</span>
            </div>
            <div class="m-strip-main">
              <div class="m-strip-title">${App.esc(n.name)}</div>
              <div class="m-strip-meta">
                <span class="m-badges">
                  ${App.badge(n.type, App.nodeTypeTone(n.type), false)}
                  ${n.risk === 'normal' ? '' : App.badge(rm.label, rm.tone, false)}
                </span>
                <span class="away-chip ${away.tone}">${away.text}</span>
                <span class="m-strip-progress">
                  ${related.length ? `<div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>` : ''}
                  ${related.length ? `${doneCount}/${related.length} · ${pct}%` : '暂无任务'}
                </span>
              </div>
            </div>
            <div class="m-strip-right">
              <button class="icon-btn icon-btn-sm" title="编辑节点" data-edit="node:${n.id}">${App.icon('edit', 13)}</button>
              <button class="icon-btn icon-btn-sm danger" title="删除节点" data-delete="node:${n.id}">${App.icon('trash', 13)}</button>
              <button class="m-toggle" aria-expanded="true" title="展开/收起任务">
                <span class="m-toggle-label">收起</span>
                <span class="m-toggle-chev">${App.icon('chevron-down', 14)}</span>
              </button>
            </div>
          </div>
          <div class="m-strip-tasks">
            ${taskRows}
          </div>
        </div>`;
    },

    mount(root) {
      root.querySelector('#btn-new-node').onclick = function () {
        App.openCreateForm('node');
      };

      // 节点长条的展开 / 收起
      root.querySelectorAll('.m-toggle').forEach((btn) => {
        btn.onclick = function () {
          const strip = btn.closest('.m-strip');
          const open = strip.classList.toggle('is-open');
          btn.setAttribute('aria-expanded', open ? 'true' : 'false');
          btn.querySelector('.m-toggle-label').textContent = open ? '收起' : '展开任务';
          btn.querySelector('.m-toggle-chev').style.transform = open ? 'rotate(0deg)' : 'rotate(-90deg)';
        };
      });

      App.bindEntityActions(root);
    },
  };
})();
