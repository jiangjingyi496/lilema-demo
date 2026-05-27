/* ===========================================================
   「立了吗」Demo · app.js
   阶段 1：地基与入口（启动页 / 首页 / 心理援助 / 危机干预 / 工具）
   后续阶段会在 pages 字典中继续追加。
   ============================================================ */

(function () {
  'use strict';

  // ---------- 1. 初始状态 ----------
  const buildInitialState = () => ({
    currentPage: 'splash',
    history: [],
    devPanelOpen: false,

    // 当前用户（实名认证带回；demo 默认演示账号）
    user: {
      name: '降景怡',
      avatar: '👤',
    },

    // 多份遗嘱列表（用户可以建多份）
    wills: [],
    currentWillId: null,

    // 商城订单（待下次遗嘱修改时合并到对应 will）
    pendingShopOrders: [],

    // 当前活动遗嘱副本（pages 直接读写）—— 来自 wills[currentWillId] 或新建空白
    will: {
      completed: false,
      auth: { idVerified: false, faceVerified: false, voiceVerified: false },
      basic: { name: '', age: '', gender: '', address: '', occupation: '' },
      family: { hasDirectFamily: null, directMembers: [], collateralMembers: [], closeFriends: [] },
      assets: {},
      liabilities: {},
      pet: { hasPet: null, pets: [] },
      livingWill: {},
      legacy: { messages: [], letters: [] },
      privacy: {},
      blacklist: [],
      afterLife: {},
      beneficiaries: [],
      executor: null,
      expiry: 'permanent',
    },

    ui: {
      surveyAnswers: [],
      riskScore: 0,
      crisisCountdown: 60,
    },
  });

  let state = buildInitialState();

  // ---------- 2. 一键填充用的示例数据 ----------
  const MOCK_DATA = {
    basic: {
      name: '林知夏',
      age: 27,
      gender: '女',
      address: '深圳市南山区科技园南路 XX 号',
      occupation: '互联网产品经理',
    },
    family: {
      hasDirectFamily: true,
      directMembers: [
        { relation: '母亲', name: '王秀珍', contact: '138****1234' },
      ],
      collateralMembers: [],
      closeFriends: [
        { relation: '挚友', name: '陈知然', contact: '139****5678' },
      ],
    },
    assets: {
      hasRealEstate: true,
      realEstate: [{ city: '深圳', area: 68, type: '普通住宅' }],
      hasVehicle: false,
      cash: 280000,
      financial: 120000,
      gold: 0,
      equity: 0,
      digitalCategories: ['微信钱包', '支付宝', '游戏账号 / 道具'],
      digitalEstimate: 25000,
      insuranceTypes: ['寿险', '社保养老'],
    },
    liabilities: {
      mortgage: 1800000,
      creditCard: 24000,
    },
    pet: {
      hasPet: true,
      pets: [{ type: '猫', count: 1, name: '小白', plan: '指定领养人' }],
    },
    beneficiaries: [
      { order: 1, name: '王秀珍', relation: '母亲', percentage: 70 },
      { order: 2, name: '陈知然', relation: '挚友', percentage: 30 },
    ],
  };

  // ---------- 3. 路由 ----------
  function navigate(pageId, params) {
    if (!pages[pageId]) {
      toast(`页面「${pageId}」开发中`);
      return;
    }
    if (state.currentPage !== pageId) {
      state.history.push(state.currentPage);
    }
    state.currentPage = pageId;
    if (params) Object.assign(state, params);
    render();
    document.querySelector('.app-viewport').scrollTop = 0;
  }

  function goBack() {
    const last = state.history.pop();
    if (last) {
      state.currentPage = last;
      render();
      document.querySelector('.app-viewport').scrollTop = 0;
    } else {
      toast('已经是首页了');
    }
  }

  // ---------- 4. 页面元信息（标题 + 是否显示返回） ----------
  const PAGE_META = {
    splash:           { title: '',           showBack: false, showNav: false, tabBar: false },
    home:             { title: '立了吗',     showBack: false, tabBar: 'home' },
    help:             { title: '心理援助',   showBack: true,  tabBar: false },
    survey:           { title: '自评问卷',   showBack: true,  tabBar: false },
    'survey-result':  { title: '评估结果',   showBack: true,  tabBar: false },
    'will-intro':     { title: '开始立遗嘱', showBack: true,  tabBar: false },
    'auth-id-front':  { title: '实名认证 1/4', showBack: true, tabBar: false },
    'auth-id-back':   { title: '实名认证 2/4', showBack: true, tabBar: false },
    'auth-face':      { title: '实名认证 3/4', showBack: true, tabBar: false },
    'auth-video':     { title: '实名认证 4/4', showBack: true, tabBar: false },
    'auth-done':      { title: '认证完成',   showBack: false, tabBar: false },
    'will-basic':     { title: '基础信息',   showBack: true,  tabBar: false },
    'will-family':    { title: '亲属关系',   showBack: true,  tabBar: false },
    'will-assets':    { title: '资产清单',   showBack: true,  tabBar: false },
    'will-liabilities': { title: '负债清单', showBack: true,  tabBar: false },
    'will-pet':       { title: '宠物安排',   showBack: true,  tabBar: false },
    'will-living-will':       { title: '生前预嘱',    showBack: true, tabBar: false },
    'will-legacy':            { title: '个性化遗书',  showBack: true, tabBar: false },
    'will-letter':            { title: '信件投递',    showBack: true, tabBar: false },
    'will-privacy':           { title: '隐私 / 黑名单', showBack: true, tabBar: false },
    'will-afterlife-method':  { title: '身后处理方式', showBack: true, tabBar: false },
    'will-afterlife-coffin':  { title: '骨灰盒商城',  showBack: true, tabBar: false },
    'will-afterlife-cemetery':{ title: '墓地商城',    showBack: true, tabBar: false },
    'will-afterlife-sweep':   { title: '扫墓 / 死后愿望', showBack: true, tabBar: false },
    'will-beneficiary':       { title: '受益人分配', showBack: true, tabBar: false },
    'will-executor':          { title: '执行方',     showBack: true, tabBar: false },
    'will-expiry':            { title: '遗嘱时效',   showBack: true, tabBar: false },
    'will-ai-generating':     { title: 'AI 生成中',  showBack: false, tabBar: false },
    'will-ai-result':         { title: '遗嘱正本',   showBack: true, tabBar: false },
    'will-history-view':      { title: '历史版本',   showBack: true, tabBar: false },
    'will-final-record':      { title: '意愿录音',   showBack: true, tabBar: false },
    'will-sign':              { title: '电子签名',   showBack: true, tabBar: false },
    'will-notary':            { title: '公证视频',   showBack: false, tabBar: false },
    'will-complete':          { title: '完成',       showBack: false, tabBar: false },
    'my-will':        { title: '我的遗嘱',   showBack: false, tabBar: 'my-will' },
    'will-detail':    { title: '遗嘱详情',   showBack: true,  tabBar: 'my-will' },
    'will-edit-modules': { title: '选择修改类目', showBack: true,  tabBar: false },
    'will-disclaimer':   { title: '免责声明',     showBack: true,  tabBar: false },
    shop:             { title: '身后商城',   showBack: false, tabBar: 'shop' },
    'shop-category':  { title: '身后商城',   showBack: true,  tabBar: 'shop' },
    'shop-cart':      { title: '我的清单',   showBack: true,  tabBar: 'shop' },
    'shop-ai-evaluate': { title: 'AI 资产评估', showBack: true, tabBar: 'shop' },
    'shop-intimate-pay': { title: '亲密付',  showBack: true,  tabBar: 'shop' },
    'shop-product-detail': { title: '商品详情', showBack: true, tabBar: 'shop' },
    placeholder:      { title: '建设中',     showBack: true,  tabBar: false },
  };

  // ---------- 5. 渲染 ----------
  function render() {
    const meta = PAGE_META[state.currentPage] || { title: '立了吗', showBack: true };
    const navBar = document.getElementById('wxNavBar');
    const navTitle = document.getElementById('wxNavTitle');
    const backBtn = document.getElementById('wxBackBtn');

    navBar.style.display = meta.showNav === false ? 'none' : 'flex';
    navTitle.textContent = meta.title;
    backBtn.style.visibility = meta.showBack ? 'visible' : 'hidden';

    // tab-bar 由壳层控制显隐与 active 状态
    const tabBar = document.getElementById('appTabBar');
    if (meta.tabBar) {
      tabBar.hidden = false;
      tabBar.querySelectorAll('.tab-bar-item').forEach(it => {
        it.classList.toggle('active', it.dataset.tab === meta.tabBar);
      });
    } else {
      tabBar.hidden = true;
    }

    const pageFn = pages[state.currentPage] || pages.placeholder;
    let pageHtml = pageFn();
    // 修改模式 sticky banner（在所有模块填写页显示，不含 will-edit-modules 自己）
    if (state.editFlow?.active && state.currentPage !== 'will-edit-modules' && state.currentPage.startsWith('will-') && !['will-detail','will-ai-result','will-ai-generating','will-final-record','will-sign','will-notary','will-complete','will-history-view','will-intro'].includes(state.currentPage)) {
      pageHtml = `
        <div class="edit-flow-banner">
          <div class="edit-flow-banner-title">✏️ 修改模式 · ${state.editFlow.draftMode ? '草稿' : '正式'} · 已改 ${state.editFlow.modified.length} 项</div>
          <button class="edit-flow-banner-btn" data-action="back-to-modules">← 返回清单</button>
        </div>
      ` + pageHtml;
    }
    document.getElementById('app').innerHTML = pageHtml;
    attachPageEvents();
  }

  // ---------- 6. 工具函数 ----------
  function toast(msg, duration = 1800) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { el.hidden = true; }, duration);
  }

  function resetDemo() {
    state = buildInitialState();
    render();
    toast('Demo 已重置');
  }

  function fillMock() {
    Object.assign(state.will.basic, MOCK_DATA.basic);
    Object.assign(state.will.family, MOCK_DATA.family);
    Object.assign(state.will.assets, MOCK_DATA.assets);
    Object.assign(state.will.liabilities, MOCK_DATA.liabilities);
    Object.assign(state.will.pet, MOCK_DATA.pet);
    state.will.beneficiaries = [...MOCK_DATA.beneficiaries];
    state.will.auth = { idVerified: true, faceVerified: true, voiceVerified: true };
    state.will.afterLife = { method: 'cremation', coffin: 'gold', cemetery: 'sz-dapeng', epitaph: '来过 · 爱过 · 笑过', renewal: '50' };
    state.will.executor = { type: 'multi', feePercent: '5' };
    state.will.expiry = 'permanent';

    // 建两份示例 wills 供列表演示
    const snap = JSON.parse(JSON.stringify(state.will));
    state.wills = [
      {
        ...snap,
        id: 'mock-will-001',
        title: '主遗嘱',
        completed: true,
        invalidated: false,
        notaryId: 'SZ-2026-58921',
        createdAt: new Date('2026-04-12').toISOString(),
        updatedAt: new Date('2026-05-26').toISOString(),
        editedThisMonth: false,
        versions: [
          { v: 1, date: '2026/04/12', label: '初版（公证生效）', notaryId: 'SZ-2026-58921', active: false, snapshot: snap },
          { v: 2, date: '2026/05/26', label: '增加挚友陈知然', notaryId: 'SZ-2026-58921', active: true, snapshot: snap },
        ],
      },
      {
        ...snap,
        id: 'mock-will-002',
        title: '探险临时遗嘱（南极行）',
        completed: false,
        invalidated: false,
        notaryId: null,
        expiry: '1y',
        createdAt: new Date('2026-03-05').toISOString(),
        updatedAt: new Date('2026-05-20').toISOString(),
        editedThisMonth: false,
        versions: [],
      },
    ];
    state.currentWillId = null;
    render();
    toast('已填充示例数据 · 含 2 份遗嘱');
  }

  function toggleDevPanel() {
    state.devPanelOpen = !state.devPanelOpen;
    const panel = document.getElementById('devPanel');
    panel.hidden = !state.devPanelOpen;
    if (state.devPanelOpen) renderDevPanel();
  }

  function renderDevPanel() {
    const list = document.getElementById('devPanelList');
    const groups = [
      { label: '入口', pages: ['splash', 'home', 'help', 'shop', 'my-will'] },
      { label: '阶段 2 · 自评 + 认证', pages: ['survey', 'survey-result', 'will-intro', 'auth-id-front', 'auth-id-back', 'auth-face', 'auth-video', 'auth-done'] },
      { label: '阶段 3 · 主表单', pages: ['will-basic', 'will-family', 'will-assets', 'will-liabilities', 'will-pet'] },
      { label: '阶段 4 · 意志 + 商城', pages: ['will-living-will', 'will-legacy', 'will-letter', 'will-privacy', 'will-afterlife-method', 'will-afterlife-coffin', 'will-afterlife-cemetery', 'will-afterlife-sweep'] },
      { label: '阶段 5 · 分配 + AI + 公证', pages: ['will-beneficiary', 'will-executor', 'will-expiry', 'will-ai-generating', 'will-ai-result', 'will-final-record', 'will-sign', 'will-notary', 'will-complete', 'will-history-view'] },
      { label: '阶段 6.2 · 多份遗嘱', pages: ['will-detail'] },
      { label: '阶段 6.3 · 模块化修改', pages: ['will-edit-modules'] },
      { label: '阶段 6.4 · 身后商城', pages: ['shop', 'shop-category', 'shop-cart', 'shop-ai-evaluate', 'shop-intimate-pay'] },
      { label: '阶段 6.5 · 免责声明', pages: ['will-disclaimer'] },
    ];
    list.innerHTML = groups.map(g => `
      <div style="font-size:10px;color:#9a9a9a;margin:8px 0 4px;">${g.label}</div>
      ${g.pages.map(p => {
        const meta = PAGE_META[p] || {};
        return `<button data-nav="${p}">${meta.title || p} <span style="opacity:.5;font-size:10px;">[${p}]</span></button>`;
      }).join('')}
    `).join('');
  }

  // ---------- 7. 危机干预弹窗 ----------
  let crisisTimer = null;
  function openCrisis() {
    document.getElementById('crisisOverlay').hidden = false;
    state.ui.crisisCountdown = 60;
    document.getElementById('crisisCount').textContent = '60';
    document.getElementById('crisisPauseBtn').hidden = false;
    document.getElementById('crisisPauseBtn').disabled = true;
    document.getElementById('crisisResumeBtn').hidden = true;
    clearInterval(crisisTimer);
    crisisTimer = setInterval(() => {
      state.ui.crisisCountdown -= 1;
      document.getElementById('crisisCount').textContent = state.ui.crisisCountdown;
      if (state.ui.crisisCountdown <= 0) {
        clearInterval(crisisTimer);
        document.getElementById('crisisPauseBtn').hidden = true;
        document.getElementById('crisisResumeBtn').hidden = false;
      }
    }, 1000);
  }

  function closeCrisis(calling) {
    document.getElementById('crisisOverlay').hidden = true;
    clearInterval(crisisTimer);
    if (calling) {
      toast('（演示）正在呼叫心理热线…');
    }
  }

  // ---------- 8. 全局事件委托 ----------
  const CRISIS_KEYWORDS = ['轻生', '自杀', '不想活', '结束生命', '活着没意思', '想死', '解脱', '撑不下去'];

  function attachPageEvents() {
    document.querySelectorAll('#app [data-nav]').forEach(el => {
      el.onclick = () => navigate(el.dataset.nav);
    });
    document.querySelectorAll('#app [data-action]').forEach(el => {
      if (el.type === 'range') {
        // slider：拖动时只就地更新显示，拖完才 full re-render
        el.oninput = (e) => {
          state.will.beneficiaries[+el.dataset.idx].percentage = +e.target.value;
          const card = el.closest('.beneficiary-slider');
          if (card) card.querySelector('.bs-percent').textContent = e.target.value;
        };
        el.onchange = () => render();
      } else {
        el.onclick = () => handleAction(el.dataset.action, el.dataset);
      }
    });
    // 表单输入双向绑定（不触发 re-render，避免失焦）
    document.querySelectorAll('#app [data-bind]').forEach(el => {
      el.oninput = () => setByPath(el.dataset.bind, el.value);
    });
    // 危机关键词检测
    document.querySelectorAll('#app [data-detect-crisis]').forEach(el => {
      el.addEventListener('input', () => {
        if (CRISIS_KEYWORDS.some(k => el.value.includes(k))) {
          openCrisis();
        }
      });
    });
  }

  function handleAction(action, dataset) {
    switch (action) {
      case 'open-crisis':
        openCrisis();
        break;
      case 'toast':
        toast(dataset.msg || '已记录');
        break;
      case 'call':
        toast(`（演示）正在呼叫 ${dataset.number}`);
        break;
      case 'answer-survey': {
        const qi = +dataset.qi, oi = +dataset.oi;
        state.ui.surveyAnswers[qi] = oi;
        render();
        break;
      }
      case 'submit-survey': {
        const total = state.ui.surveyAnswers.reduce((sum, oi, qi) => {
          const opt = SURVEY_QUESTIONS[qi].options[oi];
          return sum + (opt ? opt.score : 0);
        }, 0);
        state.ui.riskScore = total;
        navigate('survey-result');
        break;
      }
      case 'skip-survey':
        state.ui.riskScore = 0;
        navigate('will-intro');
        break;
      case 'mock-auth-step':
        toast('（演示）认证已通过');
        setTimeout(() => navigate(dataset.next), 400);
        break;
      case 'skip-auth':
        toast('已跳过 · 注入 mock 认证');
        navigate(dataset.next);
        break;
      case 'select-pill':
        setByPath(dataset.path, dataset.value);
        render();
        break;
      case 'toggle-bool': {
        const cur = getByPath(dataset.path);
        setByPath(dataset.path, !cur);
        render();
        break;
      }
      case 'toggle-list-item': {
        const list = getByPath(dataset.path) || [];
        const idx = list.indexOf(dataset.value);
        const next = idx >= 0
          ? [...list.slice(0, idx), ...list.slice(idx + 1)]
          : [...list, dataset.value];
        setByPath(dataset.path, next);
        render();
        break;
      }
      case 'switch-asset-tab':
        state.ui.assetTab = dataset.tab;
        render();
        break;
      case 'add-legacy': {
        const r = document.getElementById('legacy-recipient')?.value.trim();
        const c = document.getElementById('legacy-content')?.value.trim();
        if (!r) { toast('请填写收件人'); break; }
        if (dataset.type === 'text' && !c) { toast('请写一些内容'); break; }
        state.will.legacy.messages = state.will.legacy.messages || [];
        state.will.legacy.messages.push({ recipient: r, content: c, type: dataset.type });
        toast(dataset.type === 'voice' ? '🎤 录音已模拟保存' : '✅ 文字留言已保存');
        render();
        break;
      }
      case 'remove-legacy':
        state.will.legacy.messages.splice(+dataset.idx, 1);
        render();
        break;
      case 'set-letter-time': {
        state.ui.letterTime = dataset.value;
        const el = document.getElementById('letter-time-display');
        if (el) {
          const label = dataset.value === 'immediate' ? '即刻' : `身后 ${dataset.value} 年`;
          el.textContent = '已选：' + label;
          el.style.color = 'var(--primary)';
        }
        document.querySelectorAll('[data-action="set-letter-time"]').forEach(p => {
          p.classList.toggle('selected', p.dataset.value === dataset.value);
        });
        break;
      }
      case 'add-letter': {
        const r = document.getElementById('letter-recipient')?.value.trim();
        const phone = document.getElementById('letter-phone')?.value.trim();
        const email = document.getElementById('letter-email')?.value.trim();
        const address = document.getElementById('letter-address')?.value.trim();
        const c = document.getElementById('letter-content')?.value.trim();
        const t = state.ui.letterTime;
        if (!r) { toast('请填写收件人姓名'); break; }
        if (!t) { toast('请选投递时间'); break; }
        if (!c) { toast('请写信的内容'); break; }
        state.will.legacy.letters = state.will.legacy.letters || [];
        state.will.legacy.letters.push({ recipient: r, phone, email, address, content: c, deliverAfter: t });
        state.ui.letterTime = null;
        toast('✉️ 信件已封存');
        render();
        break;
      }
      case 'remove-letter':
        state.will.legacy.letters.splice(+dataset.idx, 1);
        render();
        break;
      case 'add-blacklist': {
        const v = document.getElementById('blacklist-input')?.value.trim();
        if (!v) { toast('请输入姓名'); break; }
        state.will.blacklist = state.will.blacklist || [];
        state.will.blacklist.push(v);
        render();
        break;
      }
      case 'remove-blacklist':
        state.will.blacklist.splice(+dataset.idx, 1);
        render();
        break;
      case 'add-beneficiary': {
        const name = document.getElementById('bf-name')?.value.trim();
        const relation = document.getElementById('bf-relation')?.value.trim();
        if (!name) { toast('请输入姓名'); break; }
        state.will.beneficiaries = state.will.beneficiaries || [];
        state.will.beneficiaries.push({ name, relation, percentage: 0 });
        render();
        break;
      }
      case 'remove-beneficiary':
        state.will.beneficiaries.splice(+dataset.idx, 1);
        render();
        break;
      case 'import-beneficiary':
        state.will.beneficiaries = state.will.beneficiaries || [];
        if (!state.will.beneficiaries.some(b => b.name === dataset.name)) {
          state.will.beneficiaries.push({ name: dataset.name, relation: dataset.relation, percentage: 0 });
          render();
        } else {
          toast(`${dataset.name} 已在受益人列表中`);
        }
        break;
      case 'start-ai-generate':
        navigate('will-ai-generating');
        runAiGenerateAnimation();
        break;
      case 'regenerate-ai':
        navigate('will-ai-generating');
        runAiGenerateAnimation();
        break;
      case 'back-edit':
        navigate('will-basic');
        break;
      case 'mock-sign': {
        const preview = document.getElementById('sign-preview');
        if (preview) {
          preview.style.opacity = '1';
          preview.style.transform = 'rotate(-3deg)';
        }
        toast('✍️ 签名已模拟');
        break;
      }
      case 'complete-notary': {
        const notaryId = 'SZ-2026-' + Math.floor(10000 + Math.random() * 90000);
        // 公证生效前：自动把其他已生效遗嘱降为草稿（同一时刻只能有 1 份生效）
        state.wills.forEach(w => {
          if (w.id !== state.currentWillId && w.completed && !w.invalidated) {
            w.completed = false;
            w.notaryId = null;
            w.demoted = true;  // 标记被降级，便于 UI 显示
            w.demotedAt = new Date().toISOString();
            (w.versions || []).forEach(v => v.active = false);
          }
        });
        state.will.notaryId = notaryId;
        state.will.completed = true;
        state.will.completedAt = new Date().toISOString();
        state.will.editedThisMonth = false;
        if (!state.will.title) state.will.title = state.user.name + ' 的主遗嘱';
        const snapshot = JSON.parse(JSON.stringify({ ...state.will, versions: undefined }));
        const oldVersions = state.will.versions || [];
        oldVersions.forEach(v => v.active = false);
        state.will.versions = [
          ...oldVersions,
          {
            v: oldVersions.length + 1,
            date: new Date().toLocaleDateString('zh-CN'),
            label: oldVersions.length === 0 ? '初版（公证生效）' : '修订版（公证生效）',
            notaryId,
            active: true,
            snapshot,
          }
        ];
        if (!state.currentWillId) {
          state.currentWillId = genWillId();
          state.will.id = state.currentWillId;
          state.wills.push(JSON.parse(JSON.stringify({ ...state.will, id: state.currentWillId })));
        } else {
          syncWillBack();
        }
        navigate('will-complete');
        break;
      }
      case 'confirm-edit':
        if (confirm('⚠️ 提醒\n\n本月只能修改 1 次，是否继续？\n\n（修改后需重新走电子签 + 公证）')) {
          state.will.editedThisMonth = true;
          syncWillBack();
          state.editFlow = { active: true, draftMode: false, modified: [] };
          toast('选择要修改的类目');
          navigate('will-edit-modules');
        }
        break;
      case 'confirm-edit-draft':
        if (confirm('📝 修改为草稿\n\n本月正式提交配额已用，你仍可改草稿，但提交按钮要到次月才能用。\n\n继续？')) {
          syncWillBack();
          state.editFlow = { active: true, draftMode: true, modified: [] };
          toast('已进入草稿编辑');
          navigate('will-edit-modules');
        }
        break;
      case 'edit-module':
        if (!state.editFlow) state.editFlow = { active: true, draftMode: false, modified: [] };
        state.editFlow.currentModule = dataset.target;
        navigate(dataset.target);
        break;
      case 'back-to-modules':
        // 标记当前模块为已修改
        if (state.editFlow?.currentModule && !state.editFlow.modified.includes(state.editFlow.currentModule)) {
          state.editFlow.modified.push(state.editFlow.currentModule);
        }
        navigate('will-edit-modules');
        break;
      case 'finish-edit-modules':
        // 同步当前 will 副本
        syncWillBack();
        if (state.editFlow?.draftMode) {
          toast('💾 草稿已保存 · 次月可正式提交');
          state.editFlow = null;
          navigate('will-detail');
        } else {
          toast('预览遗嘱正本…');
          navigate('will-ai-result');
        }
        break;
      case 'cancel-edit-flow':
        if (confirm('取消本次修改？\n\n已改的内容会保留在草稿中，不会立即生效。')) {
          state.editFlow = null;
          navigate('will-detail');
        }
        break;
      case 'open-shop-category':
        state.ui.shopCategoryId = dataset.cat;
        navigate('shop-category');
        break;
      case 'add-to-cart': {
        const prod = shopFindProduct(dataset.cat, dataset.pid);
        const cat = SHOP_CATEGORIES.find(c => c.id === dataset.cat);
        if (!prod || !cat) break;
        state.shopOrders = state.shopOrders || [];
        if (state.shopOrders.some(o => o.productId === prod.id)) break;
        state.shopOrders.push({
          productId: prod.id,
          categoryId: cat.id,
          categoryName: cat.name,
          name: prod.name,
          brand: prod.brand,
          price: prod.price,
          icon: prod.icon,
          addedAt: new Date().toISOString(),
        });
        toast(`🛒 ${prod.name} 已加入清单`);
        render();
        break;
      }
      case 'remove-from-cart': {
        state.shopOrders = (state.shopOrders || []).filter(o => o.productId !== dataset.pid);
        toast('已移除');
        render();
        break;
      }
      case 'submit-orders-to-will':
        if ((state.shopOrders || []).length === 0) { toast('清单为空'); break; }
        toast('📝 进入遗嘱修改 · 已选项目将一并提交');
        // 自动开启修改流程
        if (state.currentWillId) {
          state.editFlow = { active: true, draftMode: false, modified: ['shop-orders'], shopSubmit: true };
          navigate('will-edit-modules');
        } else {
          state.editFlow = { active: true, draftMode: false, modified: ['shop-orders'], shopSubmit: true };
          navigate('will-intro');
        }
        break;
      case 'open-intimate-pay': {
        const limit = state.ui.intimatePayLimit || 50000;
        state.intimatePay = { opened: true, limit, beneficiary: state.will.beneficiaries?.[0]?.name || '第一受益人' };
        toast(`💳 亲密付已开通 · 单次额度 ¥${(limit/10000).toFixed(0)} 万`);
        render();
        break;
      }
      case 'back-after-read':
        goBack();
        break;
      case 'cancel-intimate-pay':
        if (confirm('关闭亲密付？\n\n关闭后，受益人需走继承公证才能为身后服务付费。')) {
          state.intimatePay = { opened: false };
          toast('亲密付已关闭');
          render();
        }
        break;
      case 'start-new-will':
        createNewWill('新遗嘱');
        navigate('will-intro');
        break;
      case 'open-will':
        if (openWill(dataset.wid)) {
          navigate('will-detail');
        }
        break;
      case 'start-edit':
        state.will.editedThisMonth = true;
        navigate('will-basic');
        break;
      case 'view-version': {
        const v = state.will.versions?.[+dataset.idx];
        if (!v) { toast('版本不存在'); break; }
        state.ui.viewingVersion = v;
        navigate('will-history-view');
        break;
      }
      case 'confirm-revoke':
        if (confirm('🗑️ 撤销遗嘱\n\n撤销后将彻底删除当前遗嘱（含历史版本）。\n撤销后若立即死亡，撤销前最后版本仍生效。\n\n确认撤销？')) {
          // 从 wills 数组移除
          if (state.currentWillId) {
            state.wills = state.wills.filter(w => w.id !== state.currentWillId);
            state.currentWillId = null;
          }
          state.will.completed = false;
          state.will.notaryId = null;
          state.will.versions = [];
          state.will.invalidated = false;
          toast('遗嘱已撤销');
          navigate('my-will');
        }
        break;
      case 'confirm-invalidate':
        if (confirm('⏸️ 置为失效\n\n暂时停止本遗嘱效力，但保留所有内容与历史版本。\n你可以随时恢复。\n\n确认置为失效？')) {
          state.will.invalidated = true;
          syncWillBack();
          toast('已置为失效');
          render();
        }
        break;
      case 'resume-will':
        state.will.invalidated = false;
        syncWillBack();
        toast('遗嘱已恢复生效');
        render();
        break;
      default:
        console.log('unhandled action', action, dataset);
    }
  }

  // AI 生成动画（5 步逐项点亮，4 秒后跳到结果页）
  function runAiGenerateAnimation() {
    const steps = 5;
    let i = 0;
    const tick = () => {
      const line = document.querySelector(`.ai-step-line[data-step="${i}"]`);
      if (line) {
        line.querySelector('.ai-step-mark').textContent = '✓';
        line.querySelector('.ai-step-mark').style.color = 'var(--success)';
        line.style.color = 'var(--text-primary)';
        const status = document.getElementById('ai-status');
        if (status && i + 1 < steps) {
          const next = document.querySelector(`.ai-step-line[data-step="${i + 1}"] span:last-child`);
          if (next) status.textContent = next.textContent;
        }
      }
      i++;
      if (i < steps) {
        setTimeout(tick, 800);
      } else {
        setTimeout(() => navigate('will-ai-result'), 600);
      }
    };
    setTimeout(tick, 600);
  }

  // path-based getter/setter
  function setByPath(path, value) {
    const keys = path.split('.');
    let obj = state;
    for (let i = 0; i < keys.length - 1; i++) {
      const k = keys[i];
      if (obj[k] === undefined || obj[k] === null) {
        // 下一个 key 是数字则建数组，否则建对象
        obj[k] = isNaN(+keys[i + 1]) ? {} : [];
      }
      obj = obj[k];
    }
    obj[keys[keys.length - 1]] = value;
  }
  function getByPath(path) {
    const keys = path.split('.');
    let obj = state;
    for (const k of keys) {
      if (obj === undefined || obj === null) return undefined;
      obj = obj[k];
    }
    return obj;
  }

  // ---------- 9. 页面渲染函数 ----------
  const pages = {};

  // 9.1 启动页
  pages.splash = () => `
    <div class="splash">
      <div class="splash-logo">
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 10c0-2 2-4 4-4h16c2 0 4 2 4 4v32l-12-6-12 6V10z"/>
          <path d="M18 18h12M18 24h12M18 30h8"/>
        </svg>
      </div>
      <div class="splash-title">立了吗</div>
      <div class="splash-sub">L I · L E · M A</div>
      <div class="splash-tagline">
        在没有人能保证明天的世界里，<br>
        为你心里的牵挂留一份妥当的安排。
      </div>
      <button class="btn btn-primary splash-cta" data-nav="home">进入</button>
      <div style="margin-top:24px;font-size:11px;color:var(--text-tertiary);">
        v0.1 · Demo · 仅供产品演示
      </div>
    </div>
  `;

  // 9.2 首页
  pages.home = () => {
    const list = state.wills || [];
    const activeCount = list.filter(w => w.completed && !w.invalidated).length;
    const draftCount = list.filter(w => !w.completed).length;
    const invalidatedCount = list.filter(w => w.invalidated).length;
    const hasWill = activeCount > 0;
    const hasDraft = draftCount > 0;
    return `
      <div class="page" style="padding-top:0;">
        <div class="home-hero">
          <div class="home-greet">下午好</div>
          <div class="home-name">${state.user.name}</div>
          <div class="home-status">
            <div class="home-status-title">${hasWill ? '· 当前已有 1 份生效遗嘱' : hasDraft ? '· 草稿进行中' : '· 还没有立过遗嘱'}</div>
            ${hasWill
              ? `共 ${list.length} 份${draftCount ? '（草稿 ' + draftCount + ' 份）' : ''}${invalidatedCount ? '（失效 ' + invalidatedCount + ' 份）' : ''}`
              : hasDraft
                ? `${draftCount} 份草稿待完成 · 离正式遗嘱还差几步`
                : '人生不长，把牵挂安排妥当，是对自己也是对在乎的人的负责。'}
          </div>
        </div>
        <div class="section-title">主要功能</div>
        <div class="home-grid">
          <div class="home-tile" data-action="start-new-will">
            <div class="home-tile-icon">📝</div>
            <div class="home-tile-title">立刻立遗嘱</div>
            <div class="home-tile-desc">30 分钟完成，AI 辅助</div>
          </div>
          <div class="home-tile" data-nav="survey">
            <div class="home-tile-icon">📋</div>
            <div class="home-tile-title">自评问卷</div>
            <div class="home-tile-desc">先评估再决定</div>
          </div>
          <div class="home-tile" data-nav="my-will">
            <div class="home-tile-icon">📑</div>
            <div class="home-tile-title">我的遗嘱</div>
            <div class="home-tile-desc">${list.length > 0 ? list.length + ' 份 · ' + (activeCount === 1 ? '1 份生效' : '无生效') : '暂无'}</div>
          </div>
          <div class="home-tile" data-nav="shop">
            <div class="home-tile-icon">🕯️</div>
            <div class="home-tile-title">身后商城</div>
            <div class="home-tile-desc">墓地 · 殡葬 · 定制</div>
          </div>
        </div>

        <div class="home-banner" data-nav="help">
          <div class="home-banner-icon">🫂</div>
          <div class="home-banner-text">
            <strong style="color:var(--text-primary);">最近压力大？</strong><br>
            24h 心理援助热线 · 免费一次咨询
          </div>
          <div class="home-banner-cta">进入 ›</div>
        </div>

        <div class="section-title" style="margin-top:28px;">为什么是「立了吗」</div>
        <div class="card">
          <div class="card-row">
            <div class="card-row-label">🔒 全程公证背书</div>
            <div class="card-row-value">合规</div>
          </div>
          <div class="card-row">
            <div class="card-row-label">🤖 AI 辅助生成正本</div>
            <div class="card-row-value">省力</div>
          </div>
          <div class="card-row">
            <div class="card-row-label">💛 危机干预兜底</div>
            <div class="card-row-value">温暖</div>
          </div>
          <div class="card-row">
            <div class="card-row-label">🔗 联动粤省事 / 政务平台</div>
            <div class="card-row-value">官方</div>
          </div>
        </div>

        <div style="text-align:center;font-size:11px;color:var(--text-tertiary);margin-top:24px;line-height:1.7;">
          本应用为身后事预先安排工具。<br>
          活着永远是首选。请珍惜自己 ❤
        </div>
      </div>
    `;
  };

  // 9.3 心理援助页
  pages.help = () => `
    <div class="page">
      <div class="page-title">你不是一个人</div>
      <div class="page-desc">
        无论现在多难，请相信暗夜过后总会有人愿意听你说话。<br>
        以下热线全部免费，24 小时有人接听。
      </div>

      <div class="section-title">立即可拨打</div>

      <div class="card" style="padding:0;">
        <div class="list-row" data-action="call" data-number="010-82951332">
          <div class="list-row-icon">📞</div>
          <div class="list-row-content">
            <div class="list-row-title">北京心理危机研究与干预中心</div>
            <div class="list-row-desc">24h · 全国通用 · 010-82951332</div>
          </div>
          <div class="list-row-arrow">›</div>
        </div>
        <div class="list-row" data-action="call" data-number="4001619995">
          <div class="list-row-icon">📞</div>
          <div class="list-row-content">
            <div class="list-row-title">希望 24 热线</div>
            <div class="list-row-desc">24h · 400-161-9995</div>
          </div>
          <div class="list-row-arrow">›</div>
        </div>
        <div class="list-row" data-action="call" data-number="12320">
          <div class="list-row-icon">📞</div>
          <div class="list-row-content">
            <div class="list-row-title">全国卫生健康热线</div>
            <div class="list-row-desc">心理援助按 5 · 12320</div>
          </div>
          <div class="list-row-arrow">›</div>
        </div>
      </div>

      <div class="section-title">在线心理支持</div>
      <div class="card" style="padding:0;">
        <div class="list-row" data-action="toast" data-msg="（演示）跳转到简单心理">
          <div class="list-row-icon">💬</div>
          <div class="list-row-content">
            <div class="list-row-title">简单心理</div>
            <div class="list-row-desc">立了吗用户首单 8 折 · 含一次免费 30 分钟</div>
          </div>
          <div class="list-row-arrow">›</div>
        </div>
        <div class="list-row" data-action="toast" data-msg="（演示）跳转到壹心理">
          <div class="list-row-icon">💬</div>
          <div class="list-row-content">
            <div class="list-row-title">壹心理</div>
            <div class="list-row-desc">免费自我评估 · 心理课程</div>
          </div>
          <div class="list-row-arrow">›</div>
        </div>
      </div>

      <div class="info-box">
        💡 <strong>提示</strong>：如果你现在脑海中出现"结束自己"的念头，请暂停立遗嘱流程，先拨打上方任意一个热线。
        立遗嘱是为"以防万一"准备的工具，不是你现在最需要的答案。
      </div>

      <button class="btn btn-secondary btn-block" style="margin-top:16px;" data-action="open-crisis">
        🆘 看到「危机干预弹窗」演示
      </button>
    </div>
  `;

  // ===== 阶段 2 ：自评问卷 + 立遗嘱介绍 + 实名认证 =====

  // 9.4 自评问卷
  const SURVEY_QUESTIONS = [
    {
      q: '你目前的居住状态是？',
      options: [
        { label: '与配偶/父母/子女同住',    score: 0 },
        { label: '与朋友合租',                score: 1 },
        { label: '独自居住',                  score: 2 },
        { label: '独居 + 在异地，无亲属在身边', score: 3 },
      ],
    },
    {
      q: '你的工作性质属于以下哪种？',
      options: [
        { label: '普通办公室 / 自由职业',         score: 0 },
        { label: '长时间高压（IT / 医护 / 金融）', score: 2 },
        { label: '高危外勤（消防 / 工地 / 快递 / 货运）', score: 3 },
        { label: '极限或战地相关',                score: 3 },
      ],
    },
    {
      q: '过去 6 个月内，你的体检 / 身体情况？',
      options: [
        { label: '体检健康',           score: 0 },
        { label: '偶有不适但能控制',    score: 1 },
        { label: '几乎不体检',          score: 2 },
        { label: '有需要长期治疗的疾病', score: 2 },
      ],
    },
    {
      q: '紧急时刻可以联系到几位亲友？',
      options: [
        { label: '3 位以上',  score: 0 },
        { label: '1-2 位',    score: 1 },
        { label: '只有 1 位', score: 2 },
        { label: '没有',      score: 3 },
      ],
    },
    {
      q: '你考虑立遗嘱的主要原因？',
      options: [
        { label: '长远规划，不着急',                       score: 0 },
        { label: '即将进行高危活动（探险 / 出海 / 战地）', score: 2 },
        { label: '近期压力比较大，想提前安排',             score: 3 },
        { label: '情绪低谷，希望把后事交代清楚',           score: 5 },
      ],
    },
  ];

  pages.survey = () => {
    const answers = state.ui.surveyAnswers;
    const allAnswered = answers.length === SURVEY_QUESTIONS.length && answers.every(a => a !== undefined);
    return `
      <div class="page">
        <div class="page-title">先做一份自评</div>
        <div class="page-desc">
          5 道题，约 1 分钟。<br>
          帮我们判断现在是不是立遗嘱的合适时机。
        </div>

        <div class="progress-bar"><div class="progress-fill" style="width:${(answers.filter(a => a !== undefined).length / SURVEY_QUESTIONS.length) * 100}%"></div></div>
        <div class="step-label">已完成 ${answers.filter(a => a !== undefined).length} / ${SURVEY_QUESTIONS.length}</div>

        ${SURVEY_QUESTIONS.map((q, i) => `
          <div class="survey-question">
            <div class="survey-q-text">${i + 1}. ${q.q}</div>
            <div class="survey-q-options">
              ${q.options.map((o, oi) => `
                <div class="survey-option ${answers[i] === oi ? 'selected' : ''}" data-action="answer-survey" data-qi="${i}" data-oi="${oi}">
                  ${o.label}
                </div>
              `).join('')}
            </div>
          </div>
        `).join('')}

        <div class="bottom-bar">
          <button class="btn btn-primary btn-block" ${allAnswered ? '' : 'disabled'} data-action="submit-survey">
            ${allAnswered ? '查看评估结果' : '请先完成所有题目'}
          </button>
          <button class="btn-skip" data-action="skip-survey">跳过自评，直接开始立遗嘱</button>
        </div>
      </div>
    `;
  };

  // 9.5 问卷结果
  pages['survey-result'] = () => {
    const score = state.ui.riskScore;
    let level, color, title, sub, cta1Text, cta1Action, cta2Text, cta2Action;
    if (score <= 4) {
      level = '🌱 长远规划'; color = 'var(--success)';
      title = '挺好，你现在是从容做规划的状态';
      sub = '你的生活状态稳定，立遗嘱可以从容地写。建议先用 30 分钟做完整体安排，未来可随时修改。';
      cta1Text = '开始立遗嘱'; cta1Action = 'will-intro';
      cta2Text = '回到首页';   cta2Action = 'home';
    } else if (score <= 9) {
      level = '⚠️ 建议先了解'; color = 'var(--warning)';
      title = '你现在适合先了解一下';
      sub = '你的处境有一些需要重视的信号。我们建议你先了解清楚立遗嘱流程，再决定是否进入。如果有任何情绪困扰，先去看看心理援助。';
      cta1Text = '了解立遗嘱';   cta1Action = 'will-intro';
      cta2Text = '先看心理援助'; cta2Action = 'help';
    } else {
      level = '🆘 请先暂停'; color = 'var(--danger)';
      title = '我们想先关心一下你';
      sub = '你的回答里有一些让我们担心的信号。<br>立遗嘱是为「以防万一」准备的，不应是你现在最需要的答案。<br>请先打开心理援助，与人聊聊。';
      cta1Text = '马上看心理援助'; cta1Action = 'help';
      cta2Text = '我已平静，仍要继续'; cta2Action = 'will-intro';
    }
    return `
      <div class="page">
        <div style="text-align:center;padding:32px 0 24px;">
          <div style="font-size:13px;color:${color};font-weight:600;letter-spacing:1px;">${level}</div>
          <div style="font-size:64px;font-weight:700;color:${color};margin:12px 0 4px;line-height:1;">${score}</div>
          <div style="font-size:12px;color:var(--text-tertiary);">综合评分</div>
        </div>

        <div class="card">
          <div style="font-size:18px;font-weight:600;margin-bottom:8px;">${title}</div>
          <div style="font-size:14px;color:var(--text-secondary);line-height:1.7;">${sub}</div>
        </div>

        ${score > 9 ? `
          <div class="warn-box" style="background:#fbe9e8;color:#7c302d;border-left-color:var(--danger);">
            🆘 24h 免费心理热线：<br>
            <strong>北京心理危机干预 010-82951332</strong><br>
            <strong>希望24 热线 400-161-9995</strong>
          </div>
        ` : ''}

        <div class="bottom-bar">
          <button class="btn btn-primary btn-block" data-nav="${cta1Action}">${cta1Text}</button>
          <button class="btn btn-ghost btn-block" data-nav="${cta2Action}">${cta2Text}</button>
        </div>
      </div>
    `;
  };

  // 9.6 立遗嘱介绍
  pages['will-intro'] = () => `
    <div class="page">
      <div class="page-title">开始立遗嘱</div>
      <div class="page-desc">整个流程约 30 分钟，可中途保存继续。</div>

      <div class="section-title">流程一览</div>
      <div class="card">
        ${[
          { n: '1', t: '实名认证',     d: '身份证 + 人脸 + 视频核身',         icon: '🪪' },
          { n: '2', t: '填写基础信息', d: '个人 / 亲属关系 / 联系方式',        icon: '📋' },
          { n: '3', t: '梳理资产负债', d: '房产 / 数字遗产 / 保险 / 借款 …',  icon: '💼' },
          { n: '4', t: '安排意志',     d: '宠物 / 生前预嘱 / 遗书 / 投递',     icon: '💛' },
          { n: '5', t: '身后安排',     d: '处理方式 / 棺材墓地 / 扫墓订阅',    icon: '🕯️' },
          { n: '6', t: 'AI 生成正本',  d: '自动整合成符合法律语言的遗嘱',      icon: '🤖' },
          { n: '7', t: '签字 + 公证',  d: '跳转线上公证完成法律效力',          icon: '🔏' },
        ].map(s => `
          <div class="card-row">
            <div style="display:flex;align-items:center;gap:12px;">
              <div style="width:30px;height:30px;border-radius:50%;background:var(--primary-soft);color:var(--primary-dark);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;">${s.n}</div>
              <div>
                <div style="font-size:14px;font-weight:600;">${s.icon} ${s.t}</div>
                <div style="font-size:11px;color:var(--text-tertiary);">${s.d}</div>
              </div>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="section-title">在开始之前，请知悉</div>
      <div class="warn-box">
        ⚖️ <strong>法律效力</strong>：本应用生成的为「电子草稿」，<u>必须经线上公证</u>才具有法律效力。<br><br>
        🔁 <strong>修改限制</strong>：每月仅可修改 1 次，历史版本永久留存。<br><br>
        🆘 <strong>危机干预</strong>：填写过程中若出现轻生倾向词汇，将强制 60 秒冷静期 + 推送心理热线。<br><br>
        🔒 <strong>隐私保护</strong>：你的数据加密存储；公证前任何人（包括平台员工）都无法查阅你的填写内容。
      </div>

      <div class="bottom-bar">
        <button class="btn btn-primary btn-block" data-nav="auth-id-front">我已知悉，开始</button>
        <button class="btn btn-ghost btn-block" data-nav="will-disclaimer">📜 详细免责声明</button>
        <button class="btn btn-ghost btn-block" data-nav="home">先回首页看看</button>
      </div>
    </div>
  `;

  // 9.7 实名认证 · 通用模板
  const renderAuthStep = ({ stepIdx, title, desc, frameHtml, mainBtn, nextPage }) => `
    <div class="page auth-step">
      <div class="auth-progress">
        ${[0,1,2,3].map(i => `<div class="auth-progress-dot ${i <= stepIdx ? 'active' : ''}"></div>`).join('')}
      </div>
      <div class="auth-title">${title}</div>
      <div class="auth-desc">${desc}</div>

      ${frameHtml}

      <button class="btn btn-primary btn-block" data-action="${mainBtn.action}" data-next="${nextPage}" style="margin-top:8px;">
        ${mainBtn.label}
      </button>
      <button class="btn-skip" data-action="skip-auth" data-next="${nextPage}">跳过此步（演示用）</button>

      <div class="info-box" style="margin-top:24px;font-size:11px;">
        💡 此步骤需联动公安一所 CTID 网证 / 腾讯云人脸核身。演示版可点「跳过此步」直接进入下一步。
      </div>
    </div>
  `;

  // 9.7.1 身份证正面
  pages['auth-id-front'] = () => renderAuthStep({
    stepIdx: 0,
    title: '请拍摄身份证正面',
    desc: '把身份证放入下方框内，<br>确保头像和姓名清晰',
    frameHtml: `
      <div class="auth-frame">
        <div class="auth-frame-icon">🪪</div>
        <div class="auth-frame-text">身份证正面（含头像）</div>
      </div>
    `,
    mainBtn: { label: '📷 拍摄', action: 'mock-auth-step' },
    nextPage: 'auth-id-back',
  });

  // 9.7.2 身份证背面
  pages['auth-id-back'] = () => renderAuthStep({
    stepIdx: 1,
    title: '请拍摄身份证背面',
    desc: '请翻转身份证，<br>拍摄国徽面（含签发机关与有效期）',
    frameHtml: `
      <div class="auth-frame">
        <div class="auth-frame-icon">🛡️</div>
        <div class="auth-frame-text">身份证背面（含国徽）</div>
      </div>
    `,
    mainBtn: { label: '📷 拍摄', action: 'mock-auth-step' },
    nextPage: 'auth-face',
  });

  // 9.7.3 人脸识别
  pages['auth-face'] = () => renderAuthStep({
    stepIdx: 2,
    title: '人脸识别',
    desc: '请正脸对准圆框 · 完成以下动作：<br><span style="color:var(--primary);font-weight:600;">左右晃头 → 张嘴 → 眨眼</span>',
    frameHtml: `
      <div class="face-scanner">
        <div class="face-scanner-line"></div>
      </div>
      <div style="font-size:12px;color:var(--text-tertiary);margin-bottom:16px;">正在检测活体…</div>
    `,
    mainBtn: { label: '✅ 完成检测', action: 'mock-auth-step' },
    nextPage: 'auth-video',
  });

  // 9.7.4 视频核身
  pages['auth-video'] = () => renderAuthStep({
    stepIdx: 3,
    title: '5 秒视频核身',
    desc: `请手持身份证 · 正面入镜<br>对镜头说："本人 ${state.user.name}，自愿立遗嘱"`,
    frameHtml: `
      <div style="position:relative;width:240px;height:300px;border-radius:16px;background:#1a1a1a;display:flex;align-items:center;justify-content:center;overflow:hidden;margin:12px 0 16px;">
        <div style="position:absolute;top:12px;left:12px;display:flex;align-items:center;gap:6px;background:rgba(255,0,0,0.85);color:#fff;padding:4px 10px;border-radius:12px;font-size:11px;font-weight:600;">
          <div style="width:8px;height:8px;background:#fff;border-radius:50%;animation:pulse 1s infinite;"></div>
          REC 00:03
        </div>
        <div style="font-size:80px;opacity:0.5;">🎥</div>
        <div class="voice-bar-container" style="position:absolute;bottom:16px;height:40px;left:16px;right:16px;">
          ${'<div class="voice-bar"></div>'.repeat(12)}
        </div>
      </div>
    `,
    mainBtn: { label: '✅ 完成录制', action: 'mock-auth-step' },
    nextPage: 'auth-done',
  });

  // 9.7.5 认证完成
  pages['auth-done'] = () => `
    <div class="complete-hero">
      <div class="complete-icon">✓</div>
      <div class="complete-title">实名认证完成</div>
      <div class="complete-sub">${state.user.name} · 已通过国家网证核验<br>接下来开始填写遗嘱主体内容</div>
    </div>
    <div class="page" style="padding-top:8px;">
      <div class="card">
        <div class="card-row">
          <div class="card-row-label">身份核验</div>
          <div class="card-row-value" style="color:var(--success);">✓ 已通过</div>
        </div>
        <div class="card-row">
          <div class="card-row-label">活体检测</div>
          <div class="card-row-value" style="color:var(--success);">✓ 已通过</div>
        </div>
        <div class="card-row">
          <div class="card-row-label">视频核身</div>
          <div class="card-row-value" style="color:var(--success);">✓ 已通过</div>
        </div>
        <div class="card-row">
          <div class="card-row-label">区块链存证</div>
          <div class="card-row-value" style="color:var(--text-tertiary);font-size:12px;">蚂蚁链 0xa3f9…b2c4</div>
        </div>
      </div>

      <div class="bottom-bar">
        <button class="btn btn-primary btn-block" data-nav="will-basic">下一步：填写基础信息</button>
        <button class="btn btn-ghost btn-block" data-nav="home">回首页</button>
      </div>
    </div>
  `;

  // ===== 阶段 3 ：基础信息 / 亲属关系 / 资产 / 负债 / 宠物 =====

  // 主流程进度条 helper（共 8 步：基础 / 关系 / 资产 / 负债 / 宠物 / 意志 / 身后 / 分配）
  const willStepHeader = (current, label, total = 8) => `
    <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--text-tertiary);margin-bottom:6px;">
      <span>第 ${current} 步 · ${label}</span>
      <span>${current} / ${total}</span>
    </div>
    <div class="progress-bar"><div class="progress-fill" style="width:${(current/total)*100}%"></div></div>
  `;

  // 9.8 基础信息
  pages['will-basic'] = () => {
    const b = state.will.basic;
    const occupations = ['互联网 / 科技', '金融 / 法律', '医疗 / 教育', '制造 / 工业', '服务 / 零售', '自由职业', '在校学生', '其他'];
    return `
      <div class="page">
        ${willStepHeader(1, '基础信息')}
        <div class="page-title" style="margin-top:14px;">关于你自己</div>
        <div class="page-desc">这些信息会作为遗嘱抬头。已通过实名认证带入部分数据。</div>

        <div class="input-group">
          <label class="input-label">姓名</label>
          <input class="input-field" data-bind="will.basic.name" value="${b.name || state.user.name}" placeholder="实名认证已带入" readonly style="opacity:0.7;">
        </div>

        <div class="input-group">
          <label class="input-label">性别</label>
          <div class="pill-group">
            ${['女', '男', '其他 / 不便填写'].map(g => `
              <div class="pill ${b.gender === g ? 'selected' : ''}" data-action="select-pill" data-path="will.basic.gender" data-value="${g}">${g}</div>
            `).join('')}
          </div>
        </div>

        <div class="input-group">
          <label class="input-label">出生年份</label>
          <input class="input-field" type="number" data-bind="will.basic.birthYear" value="${b.birthYear || ''}" placeholder="例如 1998">
        </div>

        <div class="input-group">
          <label class="input-label">现居地址</label>
          <input class="input-field" data-bind="will.basic.address" value="${b.address || ''}" placeholder="例如 深圳市南山区 XX 路 XX 号">
        </div>

        <div class="input-group">
          <label class="input-label">联系电话</label>
          <input class="input-field" type="tel" data-bind="will.basic.phone" value="${b.phone || ''}" placeholder="实名认证号码（演示版可留空）">
        </div>

        <div class="input-group">
          <label class="input-label">职业 / 行业</label>
          <div class="pill-group">
            ${occupations.map(o => `
              <div class="pill ${b.occupation === o ? 'selected' : ''}" data-action="select-pill" data-path="will.basic.occupation" data-value="${o}">${o}</div>
            `).join('')}
          </div>
        </div>

        <div class="input-group">
          <label class="input-label">想给读到这份遗嘱的人说的话（可不填）</label>
          <textarea class="textarea-field" data-bind="will.basic.note" data-detect-crisis placeholder="可以是一句问候，一段往事，或者任何你想留下的话…">${b.note || ''}</textarea>
          <div style="font-size:11px;color:var(--text-tertiary);margin-top:6px;">💡 这里写的话会出现在遗嘱开头。系统会自动识别情绪状态。</div>
        </div>

        <div class="bottom-bar">
          <button class="btn btn-primary btn-block" data-nav="will-family">下一步：亲属关系</button>
          <button class="btn-skip" data-nav="will-family">跳过此步</button>
        </div>
      </div>
    `;
  };

  // 9.9 亲属关系（阶梯式）
  pages['will-family'] = () => {
    const f = state.will.family;
    const hasDirect = !!(f.parents?.length || f.children?.length || f.spouse);
    const showCollateral = f.hasDirectFamily === false;
    const showFriends = f.hasDirectFamily === false && f.hasCollateral === false;
    return `
      <div class="page">
        ${willStepHeader(2, '亲属关系')}
        <div class="page-title" style="margin-top:14px;">你的牵挂</div>
        <div class="page-desc">先填直系亲属。如果没有直系亲属，再考虑旁系或挚友。</div>

        <div class="section-title">直系亲属</div>
        <div class="card">
          <div class="toggle-row">
            <div class="toggle-label">我有在世的直系亲属</div>
            <div class="toggle ${f.hasDirectFamily ? 'on' : ''}" data-action="toggle-bool" data-path="will.family.hasDirectFamily"></div>
          </div>
        </div>

        ${f.hasDirectFamily ? `
          <div class="info-box">勾选你想纳入遗嘱的关系（可多选）：</div>
          <div class="pill-group" style="margin-bottom:12px;">
            ${['父亲', '母亲', '配偶', '儿子', '女儿', '兄弟', '姐妹'].map(r => {
              const selected = (f.directRelations || []).includes(r);
              return `<div class="pill ${selected ? 'selected' : ''}" data-action="toggle-list-item" data-path="will.family.directRelations" data-value="${r}">${r}</div>`;
            }).join('')}
          </div>

          ${(f.directRelations || []).length > 0 ? `
            <div class="section-title">填写联系方式（可跳过）</div>
            <div class="card">
              ${(f.directRelations || []).map((r, i) => `
                <div class="input-group">
                  <label class="input-label">${r}的姓名</label>
                  <input class="input-field" data-bind="will.family.directMembers.${i}.name" value="${f.directMembers?.[i]?.name || ''}" placeholder="例如 王秀珍">
                </div>
              `).join('')}
            </div>
          ` : ''}
        ` : f.hasDirectFamily === false ? `
          <div class="warn-box">没有直系亲属可以理解。下面解锁旁系亲属选项。</div>

          <div class="section-title">旁系亲属</div>
          <div class="card">
            <div class="toggle-row">
              <div class="toggle-label">愿意把遗产留给旁系亲属</div>
              <div class="toggle ${f.hasCollateral ? 'on' : ''}" data-action="toggle-bool" data-path="will.family.hasCollateral"></div>
            </div>
          </div>

          ${f.hasCollateral ? `
            <div class="pill-group" style="margin-bottom:12px;">
              ${['外甥/侄', '叔/姑/伯/姨', '表/堂兄弟姐妹', '祖父母'].map(r => {
                const selected = (f.collateralRelations || []).includes(r);
                return `<div class="pill ${selected ? 'selected' : ''}" data-action="toggle-list-item" data-path="will.family.collateralRelations" data-value="${r}">${r}</div>`;
              }).join('')}
            </div>
          ` : f.hasCollateral === false ? `
            <div class="warn-box">那我们看看挚友 / 密友。</div>

            <div class="section-title">挚友 / 密友</div>
            <div class="card">
              <div class="toggle-row">
                <div class="toggle-label">指定挚友作为受益人</div>
                <div class="toggle ${f.hasFriends ? 'on' : ''}" data-action="toggle-bool" data-path="will.family.hasFriends"></div>
              </div>
            </div>

            ${f.hasFriends ? `
              <div class="card">
                <div class="input-group">
                  <label class="input-label">挚友姓名</label>
                  <input class="input-field" data-bind="will.family.closeFriends.0.name" value="${f.closeFriends?.[0]?.name || ''}" placeholder="例如 陈知然">
                </div>
                <div class="input-group">
                  <label class="input-label">关系 / 备注</label>
                  <input class="input-field" data-bind="will.family.closeFriends.0.relation" value="${f.closeFriends?.[0]?.relation || ''}" placeholder="例如 大学室友 · 已认识 10 年">
                </div>
              </div>
            ` : `
              <div class="warn-box" style="background:#fbe9e8;border-left-color:var(--danger);color:#7c302d;">
                没有可指定的人，遗嘱将默认进入<u>无人继承程序</u> ——
                建议在心理援助页咨询，或在身后安排里指定公益机构作为受益人。
              </div>
              <button class="btn btn-secondary btn-block" data-nav="help" style="margin-top:12px;">看看心理援助</button>
            `}
          ` : ''}
        ` : `
          <div class="info-box">先告诉我们「是 / 否」有直系亲属，下面会按情况展开。</div>
        `}

        <div class="bottom-bar">
          <button class="btn btn-primary btn-block" data-nav="will-assets">下一步：资产清单</button>
          <button class="btn-skip" data-nav="will-assets">跳过此步</button>
        </div>
      </div>
    `;
  };

  // 9.10 资产清单（带内部 tab）
  const ASSET_TABS = [
    { id: 'realestate', label: '不动产 / 车' },
    { id: 'financial',  label: '金融资产' },
    { id: 'physical',   label: '实物资产' },
    { id: 'digital',    label: '数字遗产' },
    { id: 'other',      label: '其他' },
  ];

  pages['will-assets'] = () => {
    const a = state.will.assets;
    const tab = state.ui.assetTab || 'realestate';
    return `
      <div class="page">
        ${willStepHeader(3, '资产清单')}
        <div class="page-title" style="margin-top:14px;">你的资产</div>
        <div class="page-desc">分 5 类逐项盘点。每项都可"暂无"，按下方"下一步"前进。</div>

        <div class="tabs">
          ${ASSET_TABS.map(t => `
            <div class="tab ${tab === t.id ? 'active' : ''}" data-action="switch-asset-tab" data-tab="${t.id}">${t.label}</div>
          `).join('')}
        </div>

        ${renderAssetTab(tab, a)}

        <div class="bottom-bar">
          <button class="btn btn-primary btn-block" data-nav="will-liabilities">下一步：负债清单</button>
          <button class="btn-skip" data-nav="will-liabilities">跳过此步</button>
        </div>
      </div>
    `;
  };

  function renderAssetTab(tab, a) {
    switch (tab) {
      case 'realestate': return `
        <div class="card">
          <div class="toggle-row">
            <div class="toggle-label">名下有房产</div>
            <div class="toggle ${a.hasRealEstate ? 'on' : ''}" data-action="toggle-bool" data-path="will.assets.hasRealEstate"></div>
          </div>
          ${a.hasRealEstate ? `
            <div class="input-group" style="margin-top:8px;">
              <label class="input-label">城市</label>
              <input class="input-field" data-bind="will.assets.realEstate.0.city" value="${a.realEstate?.[0]?.city || ''}" placeholder="例如 深圳">
            </div>
            <div class="input-group">
              <label class="input-label">面积（平米）</label>
              <input class="input-field" type="number" data-bind="will.assets.realEstate.0.area" value="${a.realEstate?.[0]?.area || ''}" placeholder="例如 68">
            </div>
            <div class="input-group">
              <label class="input-label">类型</label>
              <div class="pill-group">
                ${['普通住宅', '公寓', '别墅', '商铺', '老家自建房'].map(t => `
                  <div class="pill ${a.realEstate?.[0]?.type === t ? 'selected' : ''}" data-action="select-pill" data-path="will.assets.realEstate.0.type" data-value="${t}">${t}</div>
                `).join('')}
              </div>
            </div>
          ` : `<div class="info-box">勾上方开关填写房产信息，租房可保持关闭。</div>`}
        </div>

        <div class="card">
          <div class="toggle-row">
            <div class="toggle-label">名下有车</div>
            <div class="toggle ${a.hasVehicle ? 'on' : ''}" data-action="toggle-bool" data-path="will.assets.hasVehicle"></div>
          </div>
          ${a.hasVehicle ? `
            <div class="input-group" style="margin-top:8px;">
              <label class="input-label">品牌型号</label>
              <input class="input-field" data-bind="will.assets.vehicle.model" value="${a.vehicle?.model || ''}" placeholder="例如 比亚迪 海豹">
            </div>
            <div class="input-group">
              <label class="input-label">预估价值（元）</label>
              <input class="input-field" type="number" data-bind="will.assets.vehicle.value" value="${a.vehicle?.value || ''}" placeholder="例如 180000">
            </div>
          ` : ''}
        </div>
      `;

      case 'financial': return `
        <div class="card">
          <div class="input-group">
            <label class="input-label">银行存款 / 现金（元）</label>
            <input class="input-field" type="number" data-bind="will.assets.cash" value="${a.cash || ''}" placeholder="例如 280000">
          </div>
          <div class="input-group">
            <label class="input-label">理财产品 / 基金（元）</label>
            <input class="input-field" type="number" data-bind="will.assets.financial" value="${a.financial || ''}" placeholder="例如 120000">
          </div>
          <div class="input-group">
            <label class="input-label">黄金 / 贵金属（元）</label>
            <input class="input-field" type="number" data-bind="will.assets.gold" value="${a.gold || ''}" placeholder="可留空">
          </div>
          <div class="input-group">
            <label class="input-label">股票 / 期权（元）</label>
            <input class="input-field" type="number" data-bind="will.assets.equity" value="${a.equity || ''}" placeholder="可留空">
          </div>
        </div>

        <div class="card">
          <div class="section-title" style="margin-top:0;">保险 / 社保</div>
          <div class="pill-group">
            ${['寿险', '意外险', '医疗险', '社保养老', '企业年金', '公积金'].map(t => {
              const selected = (a.insuranceTypes || []).includes(t);
              return `<div class="pill ${selected ? 'selected' : ''}" data-action="toggle-list-item" data-path="will.assets.insuranceTypes" data-value="${t}">${t}</div>`;
            }).join('')}
          </div>
          <div class="info-box" style="margin-top:12px;">💡 保险通常已指定受益人，不会进入遗嘱分配，但建议在此登记，便于继承人查询。</div>
        </div>
      `;

      case 'physical': return `
        <div class="card">
          <div class="section-title" style="margin-top:0;">家中有价值的物品（多选）</div>
          <div class="pill-group">
            ${['家具', '电器', '书籍 / 藏书', '艺术品 / 收藏', '乐器', '电子设备', '名表 / 首饰', '其他'].map(t => {
              const selected = (a.physicalCategories || []).includes(t);
              return `<div class="pill ${selected ? 'selected' : ''}" data-action="toggle-list-item" data-path="will.assets.physicalCategories" data-value="${t}">${t}</div>`;
            }).join('')}
          </div>
          <div class="input-group" style="margin-top:14px;">
            <label class="input-label">整体新旧程度</label>
            <div class="pill-group">
              ${['九成新', '七八成新', '五六成新', '已陈旧'].map(c => `
                <div class="pill ${a.physicalCondition === c ? 'selected' : ''}" data-action="select-pill" data-path="will.assets.physicalCondition" data-value="${c}">${c}</div>
              `).join('')}
            </div>
          </div>
          <div class="input-group">
            <label class="input-label">补充说明（可不填）</label>
            <textarea class="textarea-field" data-bind="will.assets.physicalNote" placeholder="例如：客厅一组实木沙发 2019 购入；书房约 800 册书…">${a.physicalNote || ''}</textarea>
          </div>
        </div>
      `;

      case 'digital': return `
        <div class="info-box">
          🌟 <strong>数字遗产是当代年轻人最大的一笔财产</strong><br>
          微信钱包、支付宝余额、游戏号、虚拟道具…总值往往超过现金存款。
        </div>

        <div class="card">
          <div class="section-title" style="margin-top:0;">勾选你拥有的数字资产</div>
          <div class="pill-group">
            ${[
              '微信钱包', '支付宝', '美团/京东余额', '抖音/快手账号',
              'B 站账号', '小红书账号', '游戏账号 / 道具',
              '加密货币 / NFT', '域名 / 网站', '自媒体收益',
            ].map(t => {
              const selected = (a.digitalCategories || []).includes(t);
              return `<div class="pill ${selected ? 'selected' : ''}" data-action="toggle-list-item" data-path="will.assets.digitalCategories" data-value="${t}">${t}</div>`;
            }).join('')}
          </div>

          <div class="input-group" style="margin-top:14px;">
            <label class="input-label">数字资产预估总值（元）</label>
            <input class="input-field" type="number" data-bind="will.assets.digitalEstimate" value="${a.digitalEstimate || ''}" placeholder="例如 28000">
          </div>

          <div class="warn-box">
            ⚠️ <strong>密码不要填在这里</strong>。法律上密码不能授权他人使用。<br>
            我们会在生成的遗嘱中告诉继承人"有哪些账户"，继承人凭继承公证书走平台官方继承通道。
          </div>
        </div>
      `;

      case 'other': return `
        <div class="card">
          <div class="section-title" style="margin-top:0;">别人欠我的钱（私人借款）</div>
          <div class="toggle-row">
            <div class="toggle-label">有借出未还的款项</div>
            <div class="toggle ${a.hasLending ? 'on' : ''}" data-action="toggle-bool" data-path="will.assets.hasLending"></div>
          </div>
          ${a.hasLending ? `
            <div class="input-group" style="margin-top:8px;">
              <label class="input-label">借款人姓名</label>
              <input class="input-field" data-bind="will.assets.lending.0.borrower" value="${a.lending?.[0]?.borrower || ''}" placeholder="例如 张三">
            </div>
            <div class="input-group">
              <label class="input-label">金额（元）</label>
              <input class="input-field" type="number" data-bind="will.assets.lending.0.amount" value="${a.lending?.[0]?.amount || ''}" placeholder="例如 30000">
            </div>
          ` : ''}
        </div>

        <div class="card">
          <div class="section-title" style="margin-top:0;">预付费余额</div>
          <div class="pill-group">
            ${['健身房', '美容美发', '教育课包', '亲子托管', '订阅服务'].map(t => {
              const selected = (a.prepaidCategories || []).includes(t);
              return `<div class="pill ${selected ? 'selected' : ''}" data-action="toggle-list-item" data-path="will.assets.prepaidCategories" data-value="${t}">${t}</div>`;
            }).join('')}
          </div>
        </div>

        <div class="card">
          <div class="section-title" style="margin-top:0;">跨境资产</div>
          <div class="toggle-row">
            <div class="toggle-label">海外房产 / 美股 / 港股 / USDT…</div>
            <div class="toggle ${a.hasOverseas ? 'on' : ''}" data-action="toggle-bool" data-path="will.assets.hasOverseas"></div>
          </div>
          ${a.hasOverseas ? `
            <div class="input-group" style="margin-top:8px;">
              <label class="input-label">说明（国家 / 类型 / 大致金额）</label>
              <textarea class="textarea-field" data-bind="will.assets.overseasNote" placeholder="例如：美股账户约 5000 USD，存放于富途…">${a.overseasNote || ''}</textarea>
            </div>
          ` : ''}
        </div>
      `;
    }
  }

  // 9.11 负债清单
  pages['will-liabilities'] = () => {
    const l = state.will.liabilities;
    return `
      <div class="page">
        ${willStepHeader(4, '负债清单')}
        <div class="page-title" style="margin-top:14px;">你欠的债</div>
        <div class="page-desc">
          根据继承法，继承人在继承遗产范围内承担相应债务。如实填写有助于受益人事先了解全貌。
        </div>

        <div class="card">
          <div class="input-group">
            <label class="input-label">房贷剩余本金（元）</label>
            <input class="input-field" type="number" data-bind="will.liabilities.mortgage" value="${l.mortgage || ''}" placeholder="例如 1800000，无则留空">
          </div>
          <div class="input-group">
            <label class="input-label">车贷剩余（元）</label>
            <input class="input-field" type="number" data-bind="will.liabilities.carLoan" value="${l.carLoan || ''}" placeholder="可留空">
          </div>
          <div class="input-group">
            <label class="input-label">信用卡欠款（元）</label>
            <input class="input-field" type="number" data-bind="will.liabilities.creditCard" value="${l.creditCard || ''}" placeholder="可留空">
          </div>
          <div class="input-group">
            <label class="input-label">网贷 / 消费贷（元）</label>
            <input class="input-field" type="number" data-bind="will.liabilities.onlineLoan" value="${l.onlineLoan || ''}" placeholder="可留空">
          </div>
        </div>

        <div class="card">
          <div class="section-title" style="margin-top:0;">私人借款（我欠他人的钱）</div>
          <div class="toggle-row">
            <div class="toggle-label">有向亲友借款未还</div>
            <div class="toggle ${l.hasPrivate ? 'on' : ''}" data-action="toggle-bool" data-path="will.liabilities.hasPrivate"></div>
          </div>
          ${l.hasPrivate ? `
            <div class="input-group" style="margin-top:8px;">
              <label class="input-label">出借人</label>
              <input class="input-field" data-bind="will.liabilities.private.0.lender" value="${l.private?.[0]?.lender || ''}" placeholder="例如 父亲 / 老同学李四">
            </div>
            <div class="input-group">
              <label class="input-label">金额（元）</label>
              <input class="input-field" type="number" data-bind="will.liabilities.private.0.amount" value="${l.private?.[0]?.amount || ''}" placeholder="例如 50000">
            </div>
          ` : ''}
        </div>

        <div class="info-box">
          💡 <strong>受益人可放弃继承</strong>。如果你的负债大于资产，受益人可依法选择放弃继承，不会被强制承担。
        </div>

        <div class="bottom-bar">
          <button class="btn btn-primary btn-block" data-nav="will-pet">下一步：宠物安排</button>
          <button class="btn-skip" data-nav="will-pet">跳过此步</button>
        </div>
      </div>
    `;
  };

  // 9.12 宠物安排
  pages['will-pet'] = () => {
    const p = state.will.pet;
    const plans = [
      { id: 'adopt-relative', label: '指定亲友领养', desc: '由你信任的人接手照顾' },
      { id: 'shelter',        label: '送养至机构',   desc: '联系流浪动物救助机构' },
      { id: 'trust',          label: '设立宠物信托', desc: '划出资金保障其终生照顾' },
      { id: 'euthanize',      label: '人道处理',     desc: '仅在严重病痛时考虑' },
      { id: 'no-plan',        label: '暂无规划',     desc: '由第一受益人决定' },
    ];
    return `
      <div class="page">
        ${willStepHeader(5, '宠物安排')}
        <div class="page-title" style="margin-top:14px;">你的毛孩子</div>
        <div class="page-desc">宠物没有法律继承权，必须为它指定监护人。</div>

        <div class="card">
          <div class="toggle-row">
            <div class="toggle-label">我有宠物</div>
            <div class="toggle ${p.hasPet ? 'on' : ''}" data-action="toggle-bool" data-path="will.pet.hasPet"></div>
          </div>
        </div>

        ${p.hasPet ? `
          <div class="section-title">宠物类型</div>
          <div class="pill-group" style="margin-bottom:12px;">
            ${['猫', '狗', '兔子', '鸟', '爬宠', '鱼', '其他'].map(t => `
              <div class="pill ${p.petType === t ? 'selected' : ''}" data-action="select-pill" data-path="will.pet.petType" data-value="${t}">${t}</div>
            `).join('')}
          </div>

          <div class="card">
            <div class="input-group">
              <label class="input-label">宠物名字</label>
              <input class="input-field" data-bind="will.pet.petName" value="${p.petName || ''}" placeholder="例如 小白">
            </div>
            <div class="input-group">
              <label class="input-label">几只</label>
              <input class="input-field" type="number" data-bind="will.pet.count" value="${p.count || ''}" placeholder="例如 1">
            </div>
          </div>

          <div class="section-title">希望的处理方式</div>
          <div class="choice-grid">
            ${plans.map(pl => `
              <div class="choice-card ${p.plan === pl.id ? 'selected' : ''}" data-action="select-pill" data-path="will.pet.plan" data-value="${pl.id}">
                <div class="choice-card-icon">${pl.id === 'adopt-relative' ? '🤝' : pl.id === 'shelter' ? '🏥' : pl.id === 'trust' ? '🏦' : '🕊️'}</div>
                <div class="choice-card-title">${pl.label}</div>
                <div class="choice-card-desc">${pl.desc}</div>
              </div>
            `).join('')}
          </div>

          ${p.plan === 'adopt-relative' ? `
            <div class="input-group" style="margin-top:14px;">
              <label class="input-label">指定领养人姓名</label>
              <input class="input-field" data-bind="will.pet.adopter" value="${p.adopter || ''}" placeholder="例如 陈知然">
            </div>
          ` : ''}

          ${p.plan === 'trust' ? `
            <div class="input-group" style="margin-top:14px;">
              <label class="input-label">为宠物预留的照顾基金（元）</label>
              <input class="input-field" type="number" data-bind="will.pet.trustAmount" value="${p.trustAmount || ''}" placeholder="例如 50000">
            </div>
            <div class="warn-box">
              ⚠️ 国内"宠物信托"在法律框架下通常以「遗赠扶养协议」形式落地，我们会在 AI 生成正本时自动转换为合规表述。
            </div>
          ` : ''}

          <div class="input-group" style="margin-top:14px;">
            <label class="input-label">想说的话（可不填）</label>
            <textarea class="textarea-field" data-bind="will.pet.note" placeholder="例如：它对鱼过敏，喜欢被挠下巴…">${p.note || ''}</textarea>
          </div>
        ` : `
          <div class="info-box">如果家里没有宠物，跳过即可。</div>
        `}

        <div class="bottom-bar">
          <button class="btn btn-primary btn-block" data-nav="will-living-will">下一步：生前预嘱</button>
          <button class="btn-skip" data-nav="will-living-will">跳过此步</button>
        </div>
      </div>
    `;
  };

  // ===== 阶段 4 ：意志表达（生前预嘱 / 遗书 / 信件 / 隐私）+ 身后商城 =====

  // 9.13 生前预嘱（DNR + 器官捐赠）
  pages['will-living-will'] = () => {
    const lw = state.will.livingWill;
    const yn = (path, label) => {
      const v = getByPath(path);
      const opts = [
        { val: 'yes',    text: '愿意' },
        { val: 'no',     text: '不愿意' },
        { val: 'family', text: '由家人决定' },
        { val: 'none',   text: '暂无规划' },
      ];
      return `
        <div class="lw-item">
          <div class="lw-item-title">${label}</div>
          <div class="lw-options">
            ${opts.map(o => `
              <div class="lw-opt ${v === o.val ? 'selected' : ''}" data-action="select-pill" data-path="${path}" data-value="${o.val}">
                ${v === o.val ? '<span class="lw-opt-check">✓</span>' : ''}${o.text}
              </div>
            `).join('')}
          </div>
        </div>
      `;
    };
    return `
      <div class="page">
        ${willStepHeader(6, '意志表达 · 1/4 生前预嘱')}
        <div class="page-title" style="margin-top:14px;">生前预嘱</div>
        <div class="page-desc">
          在你失去自主表达能力时，希望医生 / 家人怎么做。<br>
          深圳已立法承认生前预嘱效力（2022《深圳经济特区医疗条例》）。
        </div>

        <div class="section-title">医疗抢救意愿</div>
        <div class="card">
          ${yn('will.livingWill.cpr', '心肺复苏（CPR）')}
          ${yn('will.livingWill.intubation', '气管插管')}
          ${yn('will.livingWill.lifeSupport', '长期生命维持')}
          ${yn('will.livingWill.dialysis', '透析 / 长期治疗')}
        </div>

        <div class="section-title">器官 / 遗体捐献</div>
        <div class="card">
          <div class="toggle-row">
            <div class="toggle-label">愿意捐献</div>
            <div class="toggle ${lw.donate ? 'on' : ''}" data-action="toggle-bool" data-path="will.livingWill.donate"></div>
          </div>
          ${lw.donate ? `
            <div style="margin-top:8px;">
              <div class="input-label">可捐献部位（多选）</div>
              <div class="pill-group" style="margin-top:6px;">
                ${['眼角膜', '心脏', '肾脏', '肝脏', '肺', '皮肤', '骨骼', '完整遗体（医学研究）'].map(p => {
                  const sel = (lw.donateParts || []).includes(p);
                  return `<div class="pill ${sel ? 'selected' : ''}" data-action="toggle-list-item" data-path="will.livingWill.donateParts" data-value="${p}">${p}</div>`;
                }).join('')}
              </div>
            </div>

            <div class="input-group" style="margin-top:14px;">
              <label class="input-label">既往手术 / 遗传病声明</label>
              <textarea class="textarea-field" data-bind="will.livingWill.surgeryHistory" placeholder="如有，请说明，便于受捐方评估…">${lw.surgeryHistory || ''}</textarea>
            </div>
            <div class="info-box">💡 实际登记需对接「中国人体器官分配与共享系统（COTRS）」，本应用会代为提交意愿。</div>
          ` : ''}
        </div>

        <div class="bottom-bar">
          <button class="btn btn-primary btn-block" data-nav="will-legacy">下一步：个性化遗书</button>
          <button class="btn-skip" data-nav="will-legacy">跳过此步</button>
        </div>
      </div>
    `;
  };

  // 9.14 个性化遗书（录音 + 文字 + 收件人）
  pages['will-legacy'] = () => {
    const lg = state.will.legacy;
    const messages = lg.messages || [];
    return `
      <div class="page">
        ${willStepHeader(6, '意志表达 · 2/4 个性化遗书')}
        <div class="page-title" style="margin-top:14px;">想留给谁的话</div>
        <div class="page-desc">
          区别于法律遗嘱 —— 这里是写给具体某个人的私人留言。<br>
          可以录音或写文字，对方在你身后才会收到。
        </div>

        ${messages.length > 0 ? `
          <div class="section-title">已写好的留言</div>
          ${messages.map((m, i) => `
            <div class="card" style="padding:14px 16px;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <div>
                  <div style="font-size:14px;font-weight:600;">致 ${m.recipient || '未指定'}</div>
                  <div style="font-size:11px;color:var(--text-tertiary);margin-top:2px;">${m.type === 'voice' ? '🎤 语音 · 1 分 32 秒' : '✍️ 文字 · ' + (m.content?.length || 0) + ' 字'}</div>
                </div>
                <button class="btn btn-ghost btn-sm" data-action="remove-legacy" data-idx="${i}">删除</button>
              </div>
              ${m.type === 'text' && m.content ? `
                <div style="margin-top:10px;padding:10px;background:var(--bg-input);border-radius:8px;font-size:13px;color:var(--text-secondary);line-height:1.7;">
                  ${m.content.length > 80 ? m.content.slice(0, 80) + '…' : m.content}
                </div>
              ` : ''}
            </div>
          `).join('')}
        ` : ''}

        <div class="section-title">写一条新留言</div>
        <div class="card">
          <div class="input-group">
            <label class="input-label">收件人</label>
            <input class="input-field" id="legacy-recipient" placeholder="例如 母亲 / 挚友陈知然">
          </div>
          <div class="input-group">
            <label class="input-label">内容</label>
            <textarea class="textarea-field" id="legacy-content" data-detect-crisis placeholder="想对 ta 说的话…" style="min-height:120px;"></textarea>
          </div>
          <div style="display:flex;gap:8px;">
            <button class="btn btn-primary" style="flex:1;" data-action="add-legacy" data-type="text">💾 保存文字</button>
            <button class="btn btn-secondary" style="flex:1;" data-action="add-legacy" data-type="voice">🎤 录音（跳过）</button>
          </div>
        </div>

        <div class="info-box">
          🔒 留言加密存储，<strong>生前任何人都不能查阅</strong>（包括平台）。<br>
          只有死亡触发 + 公证执行后，会自动投递到收件人。
        </div>

        <div class="bottom-bar">
          <button class="btn btn-primary btn-block" data-nav="will-letter">下一步：信件定时投递</button>
          <button class="btn-skip" data-nav="will-letter">跳过此步</button>
        </div>
      </div>
    `;
  };

  // 9.15 信件定时投递
  pages['will-letter'] = () => {
    const letters = state.will.legacy.letters || [];
    return `
      <div class="page">
        ${willStepHeader(6, '意志表达 · 3/4 信件定时投递')}
        <div class="page-title" style="margin-top:14px;">死后定时寄出</div>
        <div class="page-desc">
          相比"立即投递"的遗书，这里的信会在你身后 <strong>过 N 年</strong> 才送达。<br>
          比如：给现在 5 岁的孩子写一封信，约定 18 岁生日寄到。
        </div>

        ${letters.length > 0 ? `
          <div class="section-title">已写的信</div>
          ${letters.map((l, i) => `
            <div class="card" style="padding:14px 16px;">
              <div style="display:flex;justify-content:space-between;">
                <div style="flex:1;">
                  <div style="font-size:14px;font-weight:600;">致 ${l.recipient || '未指定'}</div>
                  <div style="font-size:11px;color:var(--text-tertiary);margin-top:2px;">
                    📅 ${l.deliverAfter === 'immediate' ? '即刻' : `身后 ${l.deliverAfter} 年`} · ✉️ ${l.content?.length || 0} 字
                  </div>
                </div>
                <button class="btn btn-ghost btn-sm" data-action="remove-letter" data-idx="${i}">删除</button>
              </div>
            </div>
          `).join('')}
        ` : ''}

        <div class="section-title">写一封新信</div>
        <div class="card">
          <div class="input-group">
            <label class="input-label">收件人姓名</label>
            <input class="input-field" id="letter-recipient" placeholder="例如 我的女儿 / 未来的爱人 / 还没出生的孩子">
          </div>

          <div class="input-group">
            <label class="input-label">联系电话</label>
            <input class="input-field" id="letter-phone" type="tel" placeholder="例如 138 0000 1234（执行人代为联系用）">
          </div>

          <div class="input-group">
            <label class="input-label">邮箱（备用）</label>
            <input class="input-field" id="letter-email" type="email" placeholder="例如 someone@example.com">
          </div>

          <div class="input-group">
            <label class="input-label">投递地址</label>
            <input class="input-field" id="letter-address" placeholder="例如 北京市朝阳区 XX 路 XX 号">
            <div style="font-size:11px;color:var(--text-tertiary);margin-top:6px;">💡 实际投递时按"电话 → 邮箱 → 地址"顺序联系；如收件人当时已搬迁，由执行人协助查找。</div>
          </div>

          <div class="input-group">
            <label class="input-label">什么时候送达</label>
            <div class="pill-group">
              ${[
                { v: 'immediate', l: '即刻' },
                { v: '1', l: '身后 1 年' },
                { v: '3', l: '身后 3 年' },
                { v: '5', l: '身后 5 年' },
                { v: '10', l: '身后 10 年' },
                { v: '18', l: '身后 18 年' },
              ].map(o => `<div class="pill" data-action="set-letter-time" data-value="${o.v}">${o.l}</div>`).join('')}
            </div>
            <div style="font-size:11px;color:var(--text-tertiary);margin-top:6px;" id="letter-time-display">尚未选择</div>
          </div>

          <div class="input-group">
            <label class="input-label">信的内容</label>
            <textarea class="textarea-field" id="letter-content" data-detect-crisis placeholder="给未来某天的某个人，写一封信…" style="min-height:140px;"></textarea>
          </div>

          <button class="btn btn-primary btn-block" data-action="add-letter">💾 保存这封信</button>
        </div>

        <div class="bottom-bar">
          <button class="btn btn-primary btn-block" data-nav="will-privacy">下一步：隐私销毁 + 黑名单</button>
          <button class="btn-skip" data-nav="will-privacy">跳过此步</button>
        </div>
      </div>
    `;
  };

  // 9.16 隐私销毁 + 黑名单（合页）
  pages['will-privacy'] = () => {
    const pv = state.will.privacy;
    const bl = state.will.blacklist || [];
    return `
      <div class="page">
        ${willStepHeader(6, '意志表达 · 4/4 隐私 / 黑名单')}
        <div class="page-title" style="margin-top:14px;">不希望被翻看的</div>
        <div class="page-desc">
          有些秘密是你一个人的事。下面这些选项可以在身后被自动执行。
        </div>

        <div class="section-title">销毁清单</div>
        <div class="card">
          <div class="toggle-row">
            <div class="toggle-label">销毁手机里的聊天记录</div>
            <div class="toggle ${pv.destroyChats ? 'on' : ''}" data-action="toggle-bool" data-path="will.privacy.destroyChats"></div>
          </div>
          <div class="toggle-row">
            <div class="toggle-label">销毁相册中的私人照片</div>
            <div class="toggle ${pv.destroyPhotos ? 'on' : ''}" data-action="toggle-bool" data-path="will.privacy.destroyPhotos"></div>
          </div>
          <div class="toggle-row">
            <div class="toggle-label">回收 / 销毁电子设备</div>
            <div class="toggle ${pv.destroyDevices ? 'on' : ''}" data-action="toggle-bool" data-path="will.privacy.destroyDevices"></div>
          </div>
          <div class="toggle-row">
            <div class="toggle-label">删除浏览历史与小号记录</div>
            <div class="toggle ${pv.destroyBrowsing ? 'on' : ''}" data-action="toggle-bool" data-path="will.privacy.destroyBrowsing"></div>
          </div>
        </div>

        <div class="section-title">社交账号去向</div>
        <div class="card">
          <div class="choice-grid">
            ${[
              { v: 'memorial', icon: '🕯️', t: '改为纪念账号', d: '保留发布过的内容，禁止登录' },
              { v: 'delete',   icon: '🗑️', t: '永久注销',     d: '一切清空' },
              { v: 'keep',     icon: '📁', t: '完整保留',     d: '转交给指定人' },
            ].map(o => `
              <div class="choice-card ${pv.socialAccounts === o.v ? 'selected' : ''}" data-action="select-pill" data-path="will.privacy.socialAccounts" data-value="${o.v}" style="grid-column:span ${o.v === 'keep' ? '2' : '1'};">
                <div class="choice-card-icon">${o.icon}</div>
                <div class="choice-card-title">${o.t}</div>
                <div class="choice-card-desc">${o.d}</div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="section-title">不希望被通知 / 出席葬礼的人</div>
        <div class="card">
          ${bl.length > 0 ? bl.map((name, i) => `
            <div class="card-row">
              <div class="card-row-label">🚫 ${name}</div>
              <button class="btn btn-ghost btn-sm" data-action="remove-blacklist" data-idx="${i}">移除</button>
            </div>
          `).join('') : '<div style="font-size:13px;color:var(--text-tertiary);text-align:center;padding:8px 0;">（暂无）</div>'}
          <div style="display:flex;gap:8px;margin-top:12px;">
            <input class="input-field" id="blacklist-input" placeholder="姓名或别称" style="flex:1;">
            <button class="btn btn-secondary" data-action="add-blacklist">+ 添加</button>
          </div>
        </div>

        <div class="warn-box">
          ⚖️ 销毁与黑名单仅作为<strong>遗愿建议</strong>。具体执行需由你指定的"执行人"配合完成。
        </div>

        <div class="bottom-bar">
          <button class="btn btn-primary btn-block" data-nav="will-afterlife-method">下一步：身后处理方式</button>
          <button class="btn-skip" data-nav="will-afterlife-method">跳过此步</button>
        </div>
      </div>
    `;
  };

  // 9.17 身后处理方式
  pages['will-afterlife-method'] = () => {
    const al = state.will.afterLife;
    return `
      <div class="page">
        ${willStepHeader(7, '身后安排 · 1/4 处理方式')}
        <div class="page-title" style="margin-top:14px;">你希望以什么方式离开</div>
        <div class="page-desc">下面三种方式都受国家认可，你可以从容选择。</div>

        <div class="choice-grid" style="grid-template-columns: 1fr;">
          ${[
            { v: 'cremation', icon: '🔥', t: '火葬', d: '主流方式 · 配合骨灰盒与墓地 / 海葬等' },
            { v: 'burial',    icon: '🌳', t: '土葬', d: '部分省份允许 · 需符合当地殡葬条例' },
            { v: 'donation',  icon: '🫀', t: '遗体捐赠', d: '完整遗体捐给医学研究 · 大爱无私' },
            { v: 'no-plan',   icon: '🤝', t: '暂无规划', d: '由第一受益人决定（费用按基础标准从遗产扣除）' },
          ].map(o => `
            <div class="choice-card ${al.method === o.v ? 'selected' : ''}" data-action="select-pill" data-path="will.afterLife.method" data-value="${o.v}" style="flex-direction:row;text-align:left;gap:14px;padding:18px;">
              <div style="font-size:36px;">${o.icon}</div>
              <div style="flex:1;">
                <div style="font-size:16px;font-weight:600;">${o.t}</div>
                <div style="font-size:12px;color:var(--text-tertiary);margin-top:4px;">${o.d}</div>
              </div>
              <div style="font-size:20px;color:var(--primary);${al.method === o.v ? '' : 'opacity:0;'}">✓</div>
            </div>
          `).join('')}
        </div>

        ${al.method === 'donation' ? `
          <div class="info-box" style="margin-top:14px;">
            遗体捐献已与上方「器官捐献」联动。会自动跳过棺材 / 墓地选购步骤。
          </div>
        ` : ''}

        <div class="bottom-bar">
          <button class="btn btn-primary btn-block" data-nav="${al.method === 'donation' ? 'will-afterlife-sweep' : 'will-afterlife-coffin'}">下一步：${al.method === 'donation' ? '扫墓订阅' : '骨灰盒选购'}</button>
          <button class="btn-skip" data-nav="will-afterlife-sweep">跳过身后所有定制</button>
        </div>
      </div>
    `;
  };

  // 9.18 棺材 / 骨灰盒商城
  const COFFIN_PRODUCTS = [
    { id: 'bamboo',   name: '环保竹纤维', price: 1200,  brand: '青归',     tag: '环保', icon: '🪴' },
    { id: 'simple',   name: '简素瓷盒',   price: 3800,  brand: '青归',     tag: '素雅', icon: '🏺' },
    { id: 'gold',     name: '玫瑰金属',   price: 8800,  brand: 'Lumina',   tag: '热销', icon: '🎁' },
    { id: 'wood',     name: '楠木手雕',   price: 12800, brand: '黔山木作', tag: '手工', icon: '🪵' },
    { id: 'biodegradable', name: '海葬可降解', price: 2200, brand: '归海', tag: '海葬', icon: '🌊' },
    { id: 'jade',     name: '玉石礼盒',   price: 36000, brand: '宝玉堂',   tag: '高端', icon: '💎' },
  ];

  pages['will-afterlife-coffin'] = () => {
    const sel = state.will.afterLife.coffin;
    return `
      <div class="page">
        ${willStepHeader(7, '身后安排 · 2/4 骨灰盒')}
        <div class="page-title" style="margin-top:14px;">骨灰盒 / 棺木</div>
        <div class="page-desc">立了吗精选 · 6 款不同价位 · 全部支持后扣预算</div>

        <div class="shop-banner">
          <div style="font-size:30px;">🛒</div>
          <div class="shop-banner-text">
            <div class="shop-banner-title">现在选 = 锁定价格</div>
            <div class="shop-banner-desc">实际从你的遗产中扣除 · 不需要预付</div>
          </div>
        </div>

        <div class="product-grid">
          ${COFFIN_PRODUCTS.map(p => `
            <div class="product-card ${sel === p.id ? 'selected' : ''}" data-action="select-pill" data-path="will.afterLife.coffin" data-value="${p.id}">
              <div class="product-img">${p.icon}</div>
              <div class="product-info">
                <div class="product-name">${p.name}</div>
                <div class="product-meta">${p.brand} · <span class="tag">${p.tag}</span></div>
                <div class="product-price">¥ ${p.price.toLocaleString()}</div>
              </div>
            </div>
          `).join('')}
        </div>

        ${sel ? `
          <div class="card" style="margin-top:14px;background:var(--primary-soft);">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <div>
                <div style="font-size:13px;color:var(--text-secondary);">已选</div>
                <div style="font-size:15px;font-weight:600;">${COFFIN_PRODUCTS.find(p => p.id === sel)?.name} · ¥ ${COFFIN_PRODUCTS.find(p => p.id === sel)?.price.toLocaleString()}</div>
              </div>
              <button class="btn btn-ghost btn-sm" data-action="select-pill" data-path="will.afterLife.coffin" data-value="">取消</button>
            </div>
          </div>
        ` : ''}

        <div class="bottom-bar">
          <button class="btn btn-primary btn-block" data-nav="will-afterlife-cemetery">下一步：墓地选购</button>
          <button class="btn-skip" data-nav="will-afterlife-cemetery">跳过此步</button>
        </div>
      </div>
    `;
  };

  // 9.19 墓地选购 + 墓志铭 + 续费
  const CEMETERY_PRODUCTS = [
    { id: 'sz-dapeng',  city: '深圳', name: '大鹏湾海景陵园', price: 98000,  type: '艺术墓 · 海景位', icon: '🏖️' },
    { id: 'bj-babao',   city: '北京', name: '八宝山公墓 · 远郊区', price: 168000, type: '传统墓位',     icon: '🏯' },
    { id: 'sh-binhai',  city: '上海', name: '滨海古园',           price: 128000, type: '园林式',       icon: '🌸' },
    { id: 'hometown',   city: '老家', name: '市政公墓',           price: 38000,  type: '基础墓位',     icon: '🪨' },
    { id: 'tree',       city: '各地', name: '树葬纪念林',         price: 12000,  type: '环保 · 树下安置', icon: '🌳' },
    { id: 'sea',        city: '海上', name: '海葬纪念',           price: 6800,   type: '撒入大海',     icon: '🌊' },
    { id: 'cloud',      city: '云端', name: '网络纪念馆',         price: 2880,   type: '永久虚拟空间', icon: '☁️' },
  ];

  pages['will-afterlife-cemetery'] = () => {
    const al = state.will.afterLife;
    const sel = al.cemetery;
    const product = CEMETERY_PRODUCTS.find(p => p.id === sel);
    return `
      <div class="page">
        ${willStepHeader(7, '身后安排 · 3/4 墓地 / 墓志铭')}
        <div class="page-title" style="margin-top:14px;">最后栖身之地</div>

        <div class="section-title">挑选墓地</div>
        ${CEMETERY_PRODUCTS.map(p => `
          <div class="list-row" data-action="select-pill" data-path="will.afterLife.cemetery" data-value="${p.id}" style="${sel === p.id ? 'background:var(--primary-soft);' : ''}">
            <div class="list-row-icon" style="background:transparent;font-size:24px;">${p.icon}</div>
            <div class="list-row-content">
              <div class="list-row-title">${p.name}</div>
              <div class="list-row-desc">${p.city} · ${p.type}</div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:13px;font-weight:600;color:var(--accent);">¥ ${p.price.toLocaleString()}</div>
              ${sel === p.id ? '<div style="font-size:11px;color:var(--primary);">已选</div>' : ''}
            </div>
          </div>
        `).join('')}

        ${product && product.id !== 'sea' && product.id !== 'cloud' ? `
          <div class="section-title">墓志铭定制</div>
          <div class="card">
            <div class="input-group">
              <label class="input-label">墓志铭文字（建议 16 字以内）</label>
              <input class="input-field" data-bind="will.afterLife.epitaph" value="${al.epitaph || ''}" placeholder="例如：来过 · 爱过 · 笑过" maxlength="40">
            </div>
            <div class="input-group">
              <label class="input-label">字体</label>
              <div class="pill-group">
                ${['楷书', '行书', '隶书', '宋体', '英文衬线'].map(f => `
                  <div class="pill ${al.epitaphFont === f ? 'selected' : ''}" data-action="select-pill" data-path="will.afterLife.epitaphFont" data-value="${f}">${f}</div>
                `).join('')}
              </div>
            </div>
            ${al.epitaph ? `
              <div style="background:linear-gradient(180deg,#fefcf6,#f7f1e3);border:1px solid var(--border);border-radius:8px;padding:24px 16px;margin-top:12px;text-align:center;">
                <div style="font-family:STKaiti, KaiTi, serif;font-size:18px;letter-spacing:4px;color:#2c2520;line-height:1.7;">
                  ${al.epitaph}
                </div>
              </div>
            ` : ''}
          </div>

          <div class="section-title">使用年限</div>
          <div class="card">
            <div class="pill-group">
              ${[
                { v: '20', l: '20 年' },
                { v: '50', l: '50 年' },
                { v: 'permanent', l: '永久（贵）' },
              ].map(o => `
                <div class="pill ${al.renewal === o.v ? 'selected' : ''}" data-action="select-pill" data-path="will.afterLife.renewal" data-value="${o.v}">${o.l}</div>
              `).join('')}
            </div>
            <div class="info-box" style="margin-top:12px;">
              ⚠️ 国内多数公墓使用权 20 年。到期未续费的墓位会被回收。
            </div>
          </div>
        ` : ''}

        <div class="bottom-bar">
          <button class="btn btn-primary btn-block" data-nav="will-afterlife-sweep">下一步：扫墓订阅</button>
          <button class="btn-skip" data-nav="will-afterlife-sweep">跳过此步</button>
        </div>
      </div>
    `;
  };

  // 9.20 扫墓订阅 + 死后愿望
  pages['will-afterlife-sweep'] = () => {
    const al = state.will.afterLife;
    const wish = al.finalWish || {};
    return `
      <div class="page">
        ${willStepHeader(7, '身后安排 · 4/4 扫墓 + 死后愿望')}
        <div class="page-title" style="margin-top:14px;">你希望被怎样记起</div>

        <div class="section-title">扫墓订阅</div>
        <div class="card">
          <div class="input-group">
            <label class="input-label">扫墓频率</label>
            <div class="pill-group">
              ${[
                { v: 'yearly', l: '每年一次' },
                { v: 'biyearly', l: '每两年一次' },
                { v: 'festivals', l: '清明 + 忌日' },
                { v: 'none', l: '无需扫墓' },
              ].map(o => `
                <div class="pill ${al.sweepFreq === o.v ? 'selected' : ''}" data-action="select-pill" data-path="will.afterLife.sweepFreq" data-value="${o.v}">${o.l}</div>
              `).join('')}
            </div>
          </div>

          ${al.sweepFreq && al.sweepFreq !== 'none' ? `
            <div class="input-group">
              <label class="input-label">风格</label>
              <div class="pill-group">
                ${[
                  { v: 'chinese', l: '🕯️ 中式（烧纸 / 烧香）' },
                  { v: 'western', l: '💐 西式（鲜花）' },
                  { v: 'mixed',   l: '⛅ 混合' },
                ].map(o => `
                  <div class="pill ${al.sweepStyle === o.v ? 'selected' : ''}" data-action="select-pill" data-path="will.afterLife.sweepStyle" data-value="${o.v}">${o.l}</div>
                `).join('')}
              </div>
            </div>

            <div class="input-group">
              <label class="input-label">每次祭扫物品（多选）</label>
              <div class="pill-group">
                ${[
                  '一束白菊', '一束玫瑰', '应季水果',
                  '糕点 / 茶点', '生前喜欢的酒',
                  '一炷香', '少量纸钱', '亲友手写卡片',
                  '播放一首他喜欢的歌',
                ].map(item => {
                  const sel = (al.sweepItems || []).includes(item);
                  return `<div class="pill ${sel ? 'selected' : ''}" data-action="toggle-list-item" data-path="will.afterLife.sweepItems" data-value="${item}">${item}</div>`;
                }).join('')}
              </div>
            </div>

            <div class="input-group">
              <label class="input-label">每次预算</label>
              <div class="pill-group">
                ${['¥200', '¥500', '¥1000', '¥2000+'].map(p => `
                  <div class="pill ${al.sweepBudget === p ? 'selected' : ''}" data-action="select-pill" data-path="will.afterLife.sweepBudget" data-value="${p}">${p}</div>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>

        <div class="section-title">死后愿望（可选）</div>
        <div class="card">
          <div class="input-group">
            <label class="input-label">特别想完成的事</label>
            <div class="pill-group">
              ${[
                { v: 'travel-world',    l: '🌏 骨灰随行 · 环游世界' },
                { v: 'scatter-sea',     l: '🌊 骨灰撒海' },
                { v: 'scatter-mountain',l: '⛰️ 骨灰归山' },
                { v: 'plant-tree',      l: '🌳 种一棵树' },
                { v: 'donate-science',  l: '🔬 捐给科研 / 基金' },
                { v: 'documentary',     l: '🎬 拍一部纪录片' },
                { v: 'scholarship',     l: '🎓 设立奖学金' },
                { v: 'no-plan',         l: '暂无规划，由第一受益人决定' },
              ].map(o => `
                <div class="pill ${wish.type === o.v ? 'selected' : ''}" data-action="select-pill" data-path="will.afterLife.finalWish.type" data-value="${o.v}">${o.l}</div>
              `).join('')}
            </div>
          </div>

          ${wish.type && wish.type !== 'no-plan' ? `
            <div class="input-group" style="margin-top:14px;">
              <label class="input-label">补充说明（执行人 / 预算 / 时间）</label>
              <textarea class="textarea-field" data-bind="will.afterLife.finalWish.note" placeholder="例如：希望挚友陈知然带骨灰去日本东京 · 预算 3 万 …">${wish.note || ''}</textarea>
            </div>
            <div class="info-box">
              💡 该愿望由信托基金 / 指定执行人完成，费用从遗产中按比例扣除。<br>
              如总费用超过你的遗产，由第一受益人决定是否承担。
            </div>
          ` : ''}
        </div>

        <div class="bottom-bar">
          <button class="btn btn-primary btn-block" data-nav="will-beneficiary">下一步：受益人分配</button>
          <button class="btn-skip" data-nav="will-beneficiary">跳过此步</button>
        </div>
      </div>
    `;
  };

  // ===== 阶段 5 ：分配 + AI 生成 + 公证 + 完成 + 我的遗嘱 =====

  // 9.21 受益人分配
  pages['will-beneficiary'] = () => {
    const list = state.will.beneficiaries || [];
    const total = list.reduce((s, b) => s + (Number(b.percentage) || 0), 0);
    return `
      <div class="page">
        ${willStepHeader(8, '分配 · 1/4 受益人')}
        <div class="page-title" style="margin-top:14px;">遗产分配</div>
        <div class="page-desc">
          按你希望的比例分配。系统会自动校验百分比合计 100%。
        </div>

        <div class="card" style="background:${total === 100 ? 'var(--primary-soft)' : '#fbe9e8'};margin-bottom:16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div>
              <div style="font-size:13px;color:var(--text-secondary);">合计</div>
              <div style="font-size:32px;font-weight:700;color:${total === 100 ? 'var(--primary)' : 'var(--danger)'};line-height:1;margin-top:2px;">${total}%</div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:11px;color:var(--text-tertiary);">${total === 100 ? '✓ 已校验' : total < 100 ? `还差 ${100 - total}%` : `超出 ${total - 100}%`}</div>
              <div style="font-size:11px;color:var(--text-tertiary);margin-top:2px;">${list.length} 位受益人</div>
            </div>
          </div>
        </div>

        ${list.length > 0 ? list.map((b, i) => `
          <div class="beneficiary-slider">
            <div class="bs-header">
              <div>
                <span class="bs-name">${b.name || '未命名'}</span>
                <span class="bs-rel">${b.relation || ''}</span>
              </div>
              <div>
                <span class="bs-percent">${b.percentage || 0}</span>
                <button class="btn btn-ghost btn-sm" data-action="remove-beneficiary" data-idx="${i}" style="margin-left:8px;">删除</button>
              </div>
            </div>
            <input class="slider" type="range" min="0" max="100" value="${b.percentage || 0}" data-action="set-beneficiary-percent" data-idx="${i}">
          </div>
        `).join('') : `
          <div class="info-box">还没有添加受益人。下方添加，或从亲属里一键填入。</div>
        `}

        <div class="card">
          <div class="section-title" style="margin-top:0;">添加受益人</div>
          <div style="display:flex;gap:8px;margin-bottom:8px;">
            <input class="input-field" id="bf-name" placeholder="姓名" style="flex:1;">
            <input class="input-field" id="bf-relation" placeholder="关系（如挚友）" style="flex:1;">
          </div>
          <button class="btn btn-secondary btn-block" data-action="add-beneficiary">+ 添加</button>

          ${(state.will.family.directMembers || []).length > 0 || (state.will.family.closeFriends || []).length > 0 ? `
            <div style="margin-top:12px;padding-top:12px;border-top:0.5px solid var(--divider);">
              <div style="font-size:12px;color:var(--text-tertiary);margin-bottom:8px;">从亲属里一键导入：</div>
              <div class="pill-group">
                ${(state.will.family.directMembers || []).filter(m => m.name).map(m => `
                  <div class="pill" data-action="import-beneficiary" data-name="${m.name}" data-relation="${m.relation || '直系'}">+ ${m.name}</div>
                `).join('')}
                ${(state.will.family.closeFriends || []).filter(m => m.name).map(m => `
                  <div class="pill" data-action="import-beneficiary" data-name="${m.name}" data-relation="${m.relation || '挚友'}">+ ${m.name}</div>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>

        <div class="info-box">
          💡 <strong>负债同样按比例分担</strong>。受益人可在继承时依法放弃继承。<br>
          平台手续费按遗产拍卖总额的 5%（封顶 ¥50 万）。
        </div>

        <div class="bottom-bar">
          <button class="btn btn-primary btn-block" ${total === 100 ? '' : 'disabled'} data-nav="will-executor">
            ${total === 100 ? '下一步：执行方' : '请先调整为 100%'}
          </button>
          <button class="btn-skip" data-nav="will-executor">跳过此步（用 mock 数据）</button>
        </div>
      </div>
    `;
  };

  // 9.22 执行方选择
  pages['will-executor'] = () => {
    const e = state.will.executor || {};
    const choices = [
      { v: 'trust',    icon: '🏦', t: '立了吗信托基金', d: '受持牌信托公司监管，专业执行' },
      { v: 'lawyer',   icon: '⚖️', t: '指定律师',       d: '由你指定的执业律师独立执行' },
      { v: 'family',   icon: '🤝', t: '指定亲友',       d: '由第一受益人或挚友执行' },
      { v: 'multi',    icon: '🛡️', t: '多方联合（推荐）', d: '信托 + 律师 + 亲友三方监督' },
      { v: 'no-plan',  icon: '⚪', t: '暂无规划',       d: '由第一受益人决定，平台协助匹配' },
    ];
    return `
      <div class="page">
        ${willStepHeader(8, '分配 · 2/4 执行方')}
        <div class="page-title" style="margin-top:14px;">谁来执行</div>
        <div class="page-desc">执行人负责拍卖资产、清偿债务、分配遗产 —— 选你最信得过的方式。</div>

        <div class="choice-grid" style="grid-template-columns:1fr;">
          ${choices.map(c => `
            <div class="choice-card ${e.type === c.v ? 'selected' : ''}" data-action="select-pill" data-path="will.executor.type" data-value="${c.v}" style="flex-direction:row;text-align:left;gap:14px;padding:16px;">
              <div style="font-size:30px;">${c.icon}</div>
              <div style="flex:1;">
                <div style="font-size:15px;font-weight:600;">${c.t}</div>
                <div style="font-size:12px;color:var(--text-tertiary);margin-top:4px;">${c.d}</div>
              </div>
              <div style="font-size:18px;color:var(--primary);${e.type === c.v ? '' : 'opacity:0;'}">✓</div>
            </div>
          `).join('')}
        </div>

        ${e.type === 'lawyer' || e.type === 'family' ? `
          <div class="card" style="margin-top:14px;">
            <div class="input-group">
              <label class="input-label">${e.type === 'lawyer' ? '律师' : '执行人'}姓名</label>
              <input class="input-field" data-bind="will.executor.name" value="${e.name || ''}" placeholder="${e.type === 'lawyer' ? '例如 王律师' : '例如 陈知然'}">
            </div>
            <div class="input-group">
              <label class="input-label">联系方式</label>
              <input class="input-field" data-bind="will.executor.contact" value="${e.contact || ''}" placeholder="电话 / 邮箱">
            </div>
          </div>
        ` : ''}

        ${e.type ? `
          <div class="card">
            <div class="section-title" style="margin-top:0;">执行人报酬</div>
            <div class="pill-group">
              ${[
                { v: '3', l: '3%（标准）' },
                { v: '5', l: '5%（推荐）' },
                { v: '8', l: '8%（高复杂度）' },
                { v: '0', l: '不收报酬' },
              ].map(o => `
                <div class="pill ${e.feePercent === o.v ? 'selected' : ''}" data-action="select-pill" data-path="will.executor.feePercent" data-value="${o.v}">${o.l}</div>
              `).join('')}
            </div>
            <div class="info-box" style="margin-top:10px;font-size:11px;">
              报酬从遗产拍卖总额扣除，与平台手续费、执行人费用合计建议不超过 15%。
            </div>
          </div>
        ` : ''}

        <div class="bottom-bar">
          <button class="btn btn-primary btn-block" data-nav="will-expiry">下一步：遗嘱时效</button>
          <button class="btn-skip" data-nav="will-expiry">跳过此步</button>
        </div>
      </div>
    `;
  };

  // 9.23 遗嘱时效
  pages['will-expiry'] = () => {
    const ex = state.will.expiry || 'permanent';
    return `
      <div class="page">
        ${willStepHeader(8, '分配 · 3/4 时效')}
        <div class="page-title" style="margin-top:14px;">这份遗嘱什么时候到期</div>
        <div class="page-desc">默认永久有效。也可以为短期高危活动设置定时失效。</div>

        <div class="choice-grid" style="grid-template-columns:1fr 1fr;">
          ${[
            { v: 'permanent', icon: '♾️', t: '永久有效', d: '推荐 · 适合长期规划' },
            { v: '1y',  icon: '🗓️', t: '1 年到期',  d: '高危活动期间用' },
            { v: '2y',  icon: '📅', t: '2 年到期',  d: '中期规划' },
            { v: 'custom', icon: '✏️', t: '自定义日期', d: '指定到期日' },
          ].map(o => `
            <div class="choice-card ${ex === o.v ? 'selected' : ''}" data-action="select-pill" data-path="will.expiry" data-value="${o.v}">
              <div class="choice-card-icon">${o.icon}</div>
              <div class="choice-card-title">${o.t}</div>
              <div class="choice-card-desc">${o.d}</div>
            </div>
          `).join('')}
        </div>

        ${ex === 'custom' ? `
          <div class="input-group" style="margin-top:14px;">
            <label class="input-label">到期日</label>
            <input class="input-field" type="date" data-bind="will.customExpiry" value="${state.will.customExpiry || ''}">
          </div>
        ` : ''}

        <div class="info-box">
          📜 <strong>修改限制</strong>：每月仅可修改 1 次。<br>
          🔁 <strong>撤销规则</strong>：可生前撤销，但若撤销后立即死亡，<u>撤销前最后版本仍生效</u>。<br>
          📂 历史版本永久留存。
        </div>

        <div class="bottom-bar">
          <button class="btn btn-primary btn-block" data-action="start-ai-generate">生成遗嘱正本 🤖</button>
          <button class="btn-skip" data-action="start-ai-generate">跳过校验，立即生成</button>
        </div>
      </div>
    `;
  };

  // 9.24 AI 生成中
  pages['will-ai-generating'] = () => {
    const steps = [
      '正在整合你填写的所有信息…',
      '正在套用《民法典》遗嘱标准语言…',
      '正在生成楷书排版的遗嘱正本…',
      '正在做最终合规校验…',
      '✓ 完成',
    ];
    return `
      <div class="ai-generating">
        <div style="font-size:13px;color:var(--text-tertiary);letter-spacing:1px;">AI 正在为你生成正本</div>
        <div class="ai-orb">
          <div class="ai-orb-icon">🤖</div>
        </div>
        <div class="ai-status" id="ai-status">${steps[0]}</div>
        <div class="ai-substatus">大概需要 4-5 秒…</div>

        <div style="margin-top:24px;display:flex;flex-direction:column;gap:6px;width:100%;max-width:240px;" id="ai-step-list">
          ${steps.map((s, i) => `
            <div class="ai-step-line" data-step="${i}" style="font-size:12px;color:var(--text-tertiary);display:flex;align-items:center;gap:8px;">
              <span class="ai-step-mark" style="width:14px;display:inline-block;">⋯</span>
              <span>${s}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  };

  // 9.25 AI 生成结果（楷书正本）—— 把 state 数据全部带入
  // 楷书遗嘱正本渲染（可复用：will-ai-result + will-history-view）
  function renderWillDocument(will, userName, opts = {}) {
    const b = will.basic || {};
    const f = will.family || {};
    const a = will.assets || {};
    const li = will.liabilities || {};
    const p = will.pet || {};
    const lw = will.livingWill || {};
    const pv = will.privacy || {};
    const bf = will.beneficiaries || [];
    const al = will.afterLife || {};
    const ex = will.expiry;
    const today = opts.dateLabel || new Date().toLocaleDateString('zh-CN');
    const sex = b.gender || '—';
    const fmt = (n) => (n && !isNaN(+n) && +n > 0) ? '约 ¥' + Number(n).toLocaleString() : '—';
    const list = (arr) => (arr && arr.length) ? arr.join(' / ') : '—';
    return `
        <div class="will-document">
          <div class="will-doc-title">遗 嘱</div>

          <div style="margin-bottom:14px;line-height:1.9;">
            立遗嘱人 <strong>${b.name || state.user.name}</strong>（${sex}），${b.birthYear ? b.birthYear + ' 年生 · ' : ''}${b.occupation || ''}，现居 ${b.address || '—'}。<br>
            本人神志清醒，出于完全自愿、未受任何胁迫，<br>
            就个人全部财产做如下处分：
          </div>

          <div class="will-doc-section">
            <div class="will-doc-section-title">一、个人财产</div>
            ${a.hasRealEstate ? `<div>（一）不动产：${a.realEstate?.[0]?.city || ''}${a.realEstate?.[0]?.area ? ` ${a.realEstate[0].area} 平米` : ''}${a.realEstate?.[0]?.type ? ` · ${a.realEstate[0].type}` : ''}。</div>` : ''}
            ${a.hasVehicle ? `<div>（二）车辆：${a.vehicle?.model || '一辆'}${a.vehicle?.value ? `，预估 ¥${Number(a.vehicle.value).toLocaleString()}` : ''}。</div>` : ''}
            ${(a.cash || a.financial || a.gold || a.equity) ? `<div>（三）金融资产：现金存款 ${fmt(a.cash)}；理财 ${fmt(a.financial)}；黄金 ${fmt(a.gold)}；股票 ${fmt(a.equity)}。</div>` : ''}
            ${(a.digitalCategories || []).length ? `<div>（四）数字遗产：持有 ${list(a.digitalCategories)} 等账户，预估总值 ${fmt(a.digitalEstimate)}。具体清单及继承指引见附件。</div>` : ''}
            ${(a.insuranceTypes || []).length ? `<div>（五）保险与社保：${list(a.insuranceTypes)}（受益人已另行指定者，按保单约定执行）。</div>` : ''}
          </div>

          ${(li.mortgage || li.carLoan || li.creditCard || li.onlineLoan || li.hasPrivate) ? `
            <div class="will-doc-section">
              <div class="will-doc-section-title">二、负债声明</div>
              ${li.mortgage ? `<div>房贷剩余 ${fmt(li.mortgage)}。</div>` : ''}
              ${li.carLoan ? `<div>车贷 ${fmt(li.carLoan)}。</div>` : ''}
              ${li.creditCard ? `<div>信用卡 ${fmt(li.creditCard)}。</div>` : ''}
              ${li.onlineLoan ? `<div>网贷 ${fmt(li.onlineLoan)}。</div>` : ''}
              <div style="font-size:12px;color:var(--text-tertiary);margin-top:4px;">继承人可在继承遗产范围内承担债务，或依法选择放弃继承。</div>
            </div>
          ` : ''}

          <div class="will-doc-section">
            <div class="will-doc-section-title">三、继承人与分配</div>
            ${bf.length ? bf.map((x, i) => `
              <div>${['第一', '第二', '第三', '第四', '第五'][i] || '第 ' + (i+1)} 受益人：<strong>${x.name}</strong>（${x.relation || '—'}）—— ${x.percentage}%</div>
            `).join('') : '<div>—</div>'}
          </div>

          ${p.hasPet ? `
            <div class="will-doc-section">
              <div class="will-doc-section-title">四、宠物安排</div>
              <div>名下宠物（${p.petType || '—'}${p.petName ? ' · ' + p.petName : ''}），希望由 ${p.adopter || '指定亲友'} 领养。${p.trustAmount ? `预留 ${fmt(p.trustAmount)} 作为照顾基金。` : ''}</div>
            </div>
          ` : ''}

          ${(lw.cpr || lw.intubation || lw.donate) ? `
            <div class="will-doc-section">
              <div class="will-doc-section-title">五、生前预嘱</div>
              ${lw.cpr ? `<div>CPR：${{yes:'愿意',no:'不愿意',family:'由家人决定'}[lw.cpr]}</div>` : ''}
              ${lw.intubation ? `<div>气管插管：${{yes:'愿意',no:'不愿意',family:'由家人决定'}[lw.intubation]}</div>` : ''}
              ${lw.lifeSupport ? `<div>长期生命维持：${{yes:'愿意',no:'不愿意',family:'由家人决定'}[lw.lifeSupport]}</div>` : ''}
              ${lw.donate ? `<div>愿意捐献：${list(lw.donateParts)}</div>` : ''}
            </div>
          ` : ''}

          ${(pv.destroyChats || pv.destroyPhotos || pv.destroyDevices || pv.socialAccounts) ? `
            <div class="will-doc-section">
              <div class="will-doc-section-title">六、个人意志与隐私</div>
              ${pv.destroyChats ? '<div>销毁手机内聊天记录。</div>' : ''}
              ${pv.destroyPhotos ? '<div>销毁相册中私人照片。</div>' : ''}
              ${pv.destroyDevices ? '<div>回收 / 销毁电子设备。</div>' : ''}
              ${pv.socialAccounts ? `<div>社交账号：${{memorial:'改为纪念账号',delete:'永久注销',keep:'完整保留转交'}[pv.socialAccounts]}</div>` : ''}
            </div>
          ` : ''}

          ${al.method ? `
            <div class="will-doc-section">
              <div class="will-doc-section-title">七、身后安排</div>
              <div>处理方式：${{cremation:'火葬',burial:'土葬',donation:'遗体捐赠'}[al.method]}。</div>
              ${al.coffin ? `<div>骨灰盒：${COFFIN_PRODUCTS.find(c=>c.id===al.coffin)?.name || ''}（¥${(COFFIN_PRODUCTS.find(c=>c.id===al.coffin)?.price || 0).toLocaleString()}）</div>` : ''}
              ${al.cemetery ? `<div>墓地：${CEMETERY_PRODUCTS.find(c=>c.id===al.cemetery)?.name || ''}（¥${(CEMETERY_PRODUCTS.find(c=>c.id===al.cemetery)?.price || 0).toLocaleString()}${al.renewal ? '，使用年限 ' + (al.renewal === 'permanent' ? '永久' : al.renewal + ' 年') : ''}）</div>` : ''}
              ${al.epitaph ? `<div>墓志铭：「${al.epitaph}」</div>` : ''}
              ${al.sweepFreq && al.sweepFreq !== 'none' ? `<div>扫墓：${{yearly:'每年',biyearly:'每两年',festivals:'清明 + 忌日'}[al.sweepFreq]}一次，${{chinese:'中式',western:'西式',mixed:'中西混合'}[al.sweepStyle] || ''}风格${(al.sweepItems || []).length ? '，含 ' + list(al.sweepItems) : ''}${al.sweepBudget ? '，每次预算 ' + al.sweepBudget : ''}。` : ''}</div>
              ${al.finalWish?.type && al.finalWish.type !== 'no-plan' ? `<div>死后愿望：${({'travel-world':'骨灰随行环游世界','scatter-sea':'骨灰撒入大海','scatter-mountain':'骨灰归山','plant-tree':'种一棵树','donate-science':'捐给科研','documentary':'拍一部纪录片','scholarship':'设立奖学金'})[al.finalWish.type] || ''}${al.finalWish.note ? '（' + al.finalWish.note + '）' : ''}。</div>` : ''}
            </div>
          ` : ''}

          <div class="will-doc-section">
            <div class="will-doc-section-title">八、执行人与时效</div>
            <div>本遗嘱由 ${({trust:'立了吗信托基金',lawyer:'指定律师 ' + (will.executor?.name || ''),family:'指定亲友 ' + (will.executor?.name || ''),multi:'信托基金 + 律师 + 亲友三方'})[will.executor?.type] || '指定执行人'} 执行。</div>
            <div>本遗嘱 ${({permanent:'永久有效',['1y']:'自立嘱日起 1 年内有效',['2y']:'自立嘱日起 2 年内有效',custom:'有效至 ' + (will.customExpiry || '指定日期')})[ex] || '永久有效'}。</div>
            <div style="font-size:12px;color:var(--text-tertiary);margin-top:4px;">未撤销前以最新版本为准。平台手续费按拍卖总额 5%（封顶 50 万元）。</div>
          </div>

          <div class="will-doc-signature">
            立遗嘱人：${b.name || userName}（${opts.signLabel || '待签'}）<br>
            日期：${today}<br>
            公证机构：${opts.notaryLabel || '（待对接）'}
          </div>
        </div>
    `;
  }

  pages['will-ai-result'] = () => `
    <div class="page">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <div style="font-size:11px;color:var(--text-tertiary);">由 AI 根据你的填写自动生成</div>
        <button class="btn btn-ghost btn-sm" data-action="regenerate-ai">🔄 重新生成</button>
      </div>
      ${renderWillDocument(state.will, state.user.name)}
      <div class="bottom-bar">
        <button class="btn btn-primary btn-block" data-nav="will-final-record">确认并继续：意愿录音</button>
        <button class="btn btn-ghost btn-block" data-action="back-edit">返回修改任意一项</button>
      </div>
    </div>
  `;

  // 9.30b 历史版本查看（只读楷书正本）
  pages['will-history-view'] = () => {
    const v = state.ui.viewingVersion;
    if (!v || !v.snapshot) {
      return `
        <div class="page" style="padding-top:60px;text-align:center;">
          <div style="font-size:48px;opacity:0.4;margin-bottom:16px;">📄</div>
          <div class="page-title" style="text-align:center;">未找到此版本</div>
          <button class="btn btn-secondary" data-nav="my-will" style="margin-top:24px;">返回我的遗嘱</button>
        </div>
      `;
    }
    return `
      <div class="page">
        <div class="card" style="background:var(--accent-soft);margin-bottom:10px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div>
              <div style="font-size:11px;color:var(--text-tertiary);letter-spacing:1px;">📌 历史版本（只读）</div>
              <div style="font-size:16px;font-weight:600;margin-top:2px;">v${v.v} · ${v.label}</div>
              <div style="font-size:12px;color:var(--text-secondary);margin-top:2px;">${v.date}${v.notaryId ? ' · 公证编号 ' + v.notaryId : ''}</div>
            </div>
            <div style="font-size:11px;padding:4px 10px;border-radius:10px;background:${v.active ? 'var(--success)' : 'var(--text-tertiary)'};color:#fff;">${v.active ? '🟢 当前生效' : '已归档'}</div>
          </div>
        </div>
        ${renderWillDocument(v.snapshot, state.user.name, { signLabel: '已签字', notaryLabel: v.notaryId || '已公证', dateLabel: v.date })}
        <div class="bottom-bar">
          <button class="btn btn-secondary btn-block" data-nav="my-will">返回我的遗嘱</button>
        </div>
      </div>
    `;
  };

  // 9.26 最终意愿录音
  pages['will-final-record'] = () => `
    <div class="page auth-step">
      <div class="auth-progress">
        ${[0,1,2,3].map(i => `<div class="auth-progress-dot ${i <= 1 ? 'active' : ''}"></div>`).join('')}
      </div>
      <div class="auth-title">最终意愿录音</div>
      <div class="auth-desc">
        请对镜头说出以下声明：<br>
        <span style="color:var(--primary);font-weight:600;">"本人 ${state.user.name}，神志清醒，自愿订立本遗嘱，未受任何人胁迫。"</span>
      </div>

      <div style="position:relative;width:240px;height:300px;border-radius:16px;background:#1a1a1a;display:flex;align-items:center;justify-content:center;overflow:hidden;margin:12px 0 16px;">
        <div style="position:absolute;top:12px;left:12px;display:flex;align-items:center;gap:6px;background:rgba(255,0,0,0.85);color:#fff;padding:4px 10px;border-radius:12px;font-size:11px;font-weight:600;">
          <div style="width:8px;height:8px;background:#fff;border-radius:50%;animation:pulse 1s infinite;"></div>
          REC 00:08
        </div>
        <div style="font-size:80px;opacity:0.5;">🎤</div>
        <div class="voice-bar-container" style="position:absolute;bottom:16px;height:40px;left:16px;right:16px;">
          ${'<div class="voice-bar"></div>'.repeat(12)}
        </div>
      </div>

      <button class="btn btn-primary btn-block" data-nav="will-sign" style="margin-top:8px;">✅ 完成录制</button>
      <button class="btn-skip" data-nav="will-sign">跳过此步（演示用）</button>

      <div class="info-box" style="margin-top:24px;font-size:11px;">
        💡 这段录音会与遗嘱正本一同存档，作为「未受胁迫」的直接证据。
      </div>
    </div>
  `;

  // 9.27 电子签名
  pages['will-sign'] = () => `
    <div class="page">
      <div class="page-title">电子签名</div>
      <div class="page-desc">
        请在下方虚线框内签名。<br>
        签名与公证机构同步存档，具备法律效力。
      </div>

      <div style="background:#fff;border:1.5px dashed var(--primary);border-radius:12px;height:200px;display:flex;align-items:center;justify-content:center;position:relative;margin:16px 0;" id="sign-area">
        <div style="font-family:STKaiti,KaiTi,serif;font-size:48px;color:var(--primary-dark);opacity:0.15;letter-spacing:6px;" id="sign-preview">
          ${state.user.name}
        </div>
        <div style="position:absolute;bottom:8px;right:12px;font-size:10px;color:var(--text-tertiary);">用手指在此处签名</div>
      </div>

      <div style="display:flex;gap:8px;">
        <button class="btn btn-ghost" style="flex:1;" data-action="toast" data-msg="（演示）已清除">🗑️ 清除</button>
        <button class="btn btn-secondary" style="flex:1;" data-action="mock-sign">✍️ 模拟签字</button>
      </div>

      <div class="info-box" style="margin-top:14px;">
        🔒 你的签名是法律效力的最后一环。完成后会自动跳转到 <strong>线上公证</strong>。
      </div>

      <div class="bottom-bar">
        <button class="btn btn-primary btn-block" data-nav="will-notary">完成签名，去公证</button>
        <button class="btn-skip" data-nav="will-notary">跳过此步</button>
      </div>
    </div>
  `;

  // 9.28 公证视频
  pages['will-notary'] = () => `
    <div class="page" style="padding-top:8px;">
      <div style="background:linear-gradient(135deg, #c8d8d0 0%, #e7ede9 100%);border-radius:18px;padding:20px;text-align:center;margin-bottom:14px;">
        <div style="font-size:11px;color:#3d5950;letter-spacing:2px;margin-bottom:6px;">已对接</div>
        <div style="font-size:18px;font-weight:700;color:#324f43;letter-spacing:1px;">中国公证网 · 深圳分处</div>
        <div style="font-size:12px;color:#5a7a6e;margin-top:4px;">视频公证服务 · 司法部备案</div>
      </div>

      <div style="position:relative;background:#1a1a1a;border-radius:14px;aspect-ratio:4/3;display:flex;align-items:center;justify-content:center;overflow:hidden;color:#aaa;font-size:13px;">
        <div style="position:absolute;top:10px;left:10px;display:flex;align-items:center;gap:6px;background:rgba(0,180,0,0.85);color:#fff;padding:4px 10px;border-radius:12px;font-size:11px;font-weight:600;">
          <div style="width:8px;height:8px;background:#fff;border-radius:50%;animation:pulse 1.5s infinite;"></div>
          LIVE · 00:24
        </div>
        <div style="text-align:center;">
          <div style="font-size:50px;opacity:0.7;">👨‍⚖️</div>
          <div style="margin-top:8px;">公证员 王志远 · 编号 SZ-2026-0427</div>
          <div style="font-size:11px;opacity:0.6;margin-top:4px;">正在审核您的遗嘱…</div>
        </div>
      </div>

      <div class="card" style="margin-top:14px;">
        <div class="card-row">
          <div class="card-row-label">身份核验</div>
          <div class="card-row-value" style="color:var(--success);">✓ 已通过</div>
        </div>
        <div class="card-row">
          <div class="card-row-label">意愿录音</div>
          <div class="card-row-value" style="color:var(--success);">✓ 已通过</div>
        </div>
        <div class="card-row">
          <div class="card-row-label">电子签名</div>
          <div class="card-row-value" style="color:var(--success);">✓ 已通过</div>
        </div>
        <div class="card-row">
          <div class="card-row-label">遗嘱正文合规</div>
          <div class="card-row-value" style="color:var(--success);">✓ 已通过</div>
        </div>
        <div class="card-row">
          <div class="card-row-label">公证编号</div>
          <div class="card-row-value">SZ-2026-${Math.floor(10000 + Math.random() * 90000)}</div>
        </div>
      </div>

      <div class="bottom-bar">
        <button class="btn btn-primary btn-block" data-action="complete-notary">完成公证</button>
        <button class="btn-skip" data-action="complete-notary">跳过此步</button>
      </div>
    </div>
  `;

  // 9.29 完成页
  pages['will-complete'] = () => {
    const notaryId = state.will.notaryId || ('SZ-2026-' + Math.floor(10000 + Math.random() * 90000));
    return `
      <div class="complete-hero">
        <div class="complete-icon">✓</div>
        <div class="complete-title">遗嘱已生效</div>
        <div class="complete-sub">
          ${state.user.name} · 你的遗嘱已通过公证<br>
          它会一直在那里，希望你永远用不到
        </div>
      </div>

      <div class="page" style="padding-top:8px;">
        <div class="card">
          <div class="card-row">
            <div class="card-row-label">公证编号</div>
            <div class="card-row-value">${notaryId}</div>
          </div>
          <div class="card-row">
            <div class="card-row-label">公证机构</div>
            <div class="card-row-value">中国公证网 · 深圳分处</div>
          </div>
          <div class="card-row">
            <div class="card-row-label">受益人</div>
            <div class="card-row-value">${(state.will.beneficiaries || []).length} 位</div>
          </div>
          <div class="card-row">
            <div class="card-row-label">执行方</div>
            <div class="card-row-value">${({trust:'立了吗信托',lawyer:'指定律师',family:'指定亲友',multi:'多方联合'})[state.will.executor?.type] || '—'}</div>
          </div>
          <div class="card-row">
            <div class="card-row-label">时效</div>
            <div class="card-row-value">${({permanent:'永久',['1y']:'1 年',['2y']:'2 年',custom:'自定义'})[state.will.expiry] || '永久'}</div>
          </div>
        </div>

        <div style="display:flex;gap:8px;margin-top:14px;">
          <button class="btn btn-secondary" style="flex:1;" data-action="toast" data-msg="📄 PDF 已生成（演示）">📄 下载 PDF</button>
          <button class="btn btn-secondary" style="flex:1;" data-action="toast" data-msg="✉️ 已通知（演示）">✉️ 通知执行人</button>
        </div>

        <div class="info-box" style="margin-top:14px;">
          🛡️ <strong>你的隐私是受保护的</strong>。<br>
          公证机构、立了吗平台、任何第三方在你<u>未发生死亡触发</u>前，都无法查阅遗嘱内容。<br>
          <button class="btn btn-ghost btn-sm" style="padding:0;margin-top:4px;color:var(--primary);font-weight:600;" data-nav="will-disclaimer">⚖️ 查看免责声明 ›</button>
        </div>

        <div class="bottom-bar">
          <button class="btn btn-primary btn-block" data-nav="my-will">查看我的遗嘱</button>
          <button class="btn btn-ghost btn-block" data-nav="home">回首页</button>
        </div>
      </div>
    `;
  };

  // ===== 阶段 6.2 多份遗嘱工具函数 =====
  function genWillId() {
    return 'will-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
  }

  function syncWillBack() {
    // 把 state.will 写回 state.wills（如果有 currentWillId）
    if (!state.currentWillId) return;
    const idx = state.wills.findIndex(w => w.id === state.currentWillId);
    if (idx >= 0) {
      state.wills[idx] = { ...state.will, id: state.currentWillId, updatedAt: new Date().toISOString() };
    }
  }

  function openWill(id) {
    const w = state.wills.find(w => w.id === id);
    if (!w) return false;
    state.currentWillId = id;
    state.will = JSON.parse(JSON.stringify(w));
    return true;
  }

  function createNewWill(title = '新遗嘱') {
    const id = genWillId();
    const blank = buildInitialState().will;
    const will = {
      ...blank,
      id,
      title,
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    state.wills.push(will);
    state.currentWillId = id;
    state.will = JSON.parse(JSON.stringify(will));
    return id;
  }

  function willStatusLabel(w) {
    if (w.invalidated) return { label: '⏸️ 已失效', color: '#8c8475' };
    if (w.completed) return { label: '✓ 已生效', color: 'var(--success)' };
    return { label: '📝 草稿', color: 'var(--accent)' };
  }

  // 9.30 我的遗嘱（多份列表）
  pages['my-will'] = () => {
    const list = state.wills || [];
    if (list.length === 0) {
      return `
        <div class="page">
          <div style="text-align:center;padding:48px 20px;">
            <div style="font-size:64px;opacity:0.4;margin-bottom:16px;">📑</div>
            <div class="page-title" style="text-align:center;">还没立过遗嘱</div>
            <div class="page-desc" style="text-align:center;">完成一次完整流程后，你的遗嘱会显示在这里。</div>
            <button class="btn btn-primary" style="margin-top:24px;" data-action="start-new-will">+ 立刻去立遗嘱</button>
          </div>
        </div>
      `;
    }
    const active = list.filter(w => w.completed && !w.invalidated);
    const drafts = list.filter(w => !w.completed);
    const inv = list.filter(w => w.invalidated);
    return `
      <div class="page">
        <div class="page-title">我的遗嘱</div>
        <div class="page-desc">
          ${list.length} 份 · ${active.length === 1 ? '<strong style="color:var(--success);">1 份生效中</strong>' : '<strong style="color:var(--text-tertiary);">无生效</strong>'}${drafts.length ? '，' + drafts.length + ' 份草稿' : ''}${inv.length ? '，' + inv.length + ' 份失效' : ''}<br>
          <span style="font-size:11px;color:var(--text-tertiary);">⚖️ 同一时刻仅 1 份生效。公证新遗嘱时，旧的会自动降为草稿。</span>
        </div>

        ${list.map((w, i) => {
          const s = willStatusLabel(w);
          const ver = (w.versions || []).length || 1;
          return `
            <div class="card" style="cursor:pointer;" data-action="open-will" data-wid="${w.id}">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:10px;">
                <div>
                  <div style="font-size:16px;font-weight:600;">${w.title || '未命名遗嘱'}</div>
                  <div style="font-size:11px;color:var(--text-tertiary);margin-top:2px;">
                    ${w.notaryId ? '公证 ' + w.notaryId : '尚未公证'} · v${ver}
                  </div>
                </div>
                <div style="font-size:11px;padding:3px 8px;border-radius:8px;background:${s.color}20;color:${s.color};font-weight:600;">${s.label}</div>
              </div>
              <div style="display:flex;gap:12px;font-size:11px;color:var(--text-secondary);">
                <span>受益人 ${(w.beneficiaries || []).length} 位</span>
                <span>·</span>
                <span>${({permanent:'永久有效',['1y']:'1 年',['2y']:'2 年',custom:'自定义'})[w.expiry] || '永久有效'}</span>
                <span>·</span>
                <span>${w.updatedAt ? '更新 ' + new Date(w.updatedAt).toLocaleDateString('zh-CN') : ''}</span>
              </div>
            </div>
          `;
        }).join('')}

        <button class="btn btn-secondary btn-block" style="margin-top:12px;" data-action="start-new-will">+ 新建一份遗嘱</button>

        <div class="info-box" style="margin-top:14px;font-size:11px;">
          💡 不同遗嘱适用不同场景：例如「主遗嘱」长期有效，「探险临时遗嘱」短期有效。生效中的多份遗嘱按时间最新版执行。<br>
          <button class="btn btn-ghost btn-sm" style="padding:0;color:var(--primary);font-weight:600;" data-nav="will-disclaimer">⚖️ 查看免责声明与兜底执行规则 ›</button>
        </div>
      </div>
    `;
  };

  // 9.30c 单份遗嘱详情（之前 my-will 的详情视图）
  pages['will-detail'] = () => {
    if (!state.currentWillId) {
      return `
        <div class="page" style="padding-top:60px;text-align:center;">
          <div style="font-size:48px;opacity:0.4;margin-bottom:16px;">📑</div>
          <div class="page-title" style="text-align:center;">未选择遗嘱</div>
          <button class="btn btn-secondary" data-nav="my-will" style="margin-top:24px;">返回列表</button>
        </div>
      `;
    }
    const hasWill = state.will.completed;
    const notaryId = state.will.notaryId || '—';
    if (!hasWill) {
      // 草稿状态
      return `
        <div class="page">
          <div class="card" style="background:linear-gradient(135deg, #b59661 0%, #d4b988 100%);color:#fff;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;">
              <div>
                <div style="font-size:12px;opacity:0.8;letter-spacing:1px;">📝 草稿</div>
                <div style="font-size:22px;font-weight:700;margin-top:6px;">${state.will.title || '新遗嘱'}</div>
                <div style="font-size:12px;opacity:0.85;margin-top:4px;">尚未公证生效</div>
              </div>
            </div>
          </div>

          <div class="info-box" style="margin-top:14px;">
            💡 这份遗嘱还是草稿状态。完成所有填写并通过公证后才会正式生效。
          </div>

          <div class="bottom-bar">
            <button class="btn btn-primary btn-block" data-nav="will-intro">继续填写</button>
            <button class="btn btn-ghost btn-block" data-nav="my-will">返回列表</button>
          </div>
        </div>
      `;
    }
    const versions = state.will.versions || [{ v: 1, date: new Date().toLocaleDateString('zh-CN'), label: '初版' }];
    const canEditThisMonth = !state.will.editedThisMonth;
    const invalidated = state.will.invalidated;
    return `
      <div class="page">
        <div class="card" style="background:${invalidated ? 'linear-gradient(135deg, #8c8475 0%, #b0a895 100%)' : 'linear-gradient(135deg, var(--primary) 0%, var(--primary-light) 100%)'};color:#fff;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;">
            <div>
              <div style="font-size:12px;opacity:0.8;letter-spacing:1px;">${invalidated ? '⏸️ 暂时失效' : '✓ 已生效'}</div>
              <div style="font-size:22px;font-weight:700;margin-top:6px;">${state.will.title || state.user.name + ' 的遗嘱'}</div>
              <div style="font-size:12px;opacity:0.85;margin-top:4px;">公证编号 ${notaryId}</div>
            </div>
            <div style="background:rgba(255,255,255,0.2);padding:4px 8px;border-radius:8px;font-size:11px;">v${versions.length}</div>
          </div>
        </div>

        <div class="section-title">关键信息</div>
        <div class="card">
          <div class="card-row">
            <div class="card-row-label">受益人</div>
            <div class="card-row-value">${(state.will.beneficiaries || []).length} 位</div>
          </div>
          <div class="card-row">
            <div class="card-row-label">资产清单</div>
            <div class="card-row-value">已登记</div>
          </div>
          <div class="card-row">
            <div class="card-row-label">身后安排</div>
            <div class="card-row-value">${state.will.afterLife.method ? '✓ 已定制' : '—'}</div>
          </div>
          <div class="card-row">
            <div class="card-row-label">时效</div>
            <div class="card-row-value">${({permanent:'永久',['1y']:'1 年',['2y']:'2 年',custom:'自定义'})[state.will.expiry] || '永久'}</div>
          </div>
        </div>

        <button class="btn btn-secondary btn-block" data-nav="will-ai-result" style="margin-top:12px;">📖 查看完整遗嘱正本</button>

        <div class="section-title">历史版本（点击查看）</div>
        <div class="card" style="padding:8px 4px;">
          ${versions.map((v, i) => `
            <div class="list-row" data-action="view-version" data-idx="${i}" style="background:transparent;">
              <div class="list-row-icon" style="background:${v.active ? 'var(--primary-soft)' : 'var(--bg-input)'};color:${v.active ? 'var(--primary-dark)' : 'var(--text-tertiary)'};">v${v.v}</div>
              <div class="list-row-content">
                <div class="list-row-title">${v.label}</div>
                <div class="list-row-desc">${v.date}${v.notaryId ? ' · ' + v.notaryId : ''}</div>
              </div>
              <div class="card-row-value">
                ${v.active ? '<span style="color:var(--success);">🟢 当前生效</span>' : '已归档'}
                <span class="list-row-arrow" style="margin-left:6px;">›</span>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="section-title">修改与状态</div>
        <div class="card">
          ${invalidated ? `
            <button class="btn btn-primary btn-block" data-action="resume-will">▶️ 恢复生效</button>
            <div class="warn-box" style="margin-top:10px;font-size:11px;">
              ⏸️ 本遗嘱当前处于失效状态，不会被执行。点击上方按钮可立即恢复。
            </div>
          ` : `
            ${canEditThisMonth ? `
              <button class="btn btn-secondary btn-block" data-action="confirm-edit">✏️ 修改遗嘱（本月还剩 1 次）</button>
            ` : `
              <button class="btn btn-secondary btn-block" data-action="confirm-edit-draft">✏️ 修改为草稿（本月配额已用，次月提交）</button>
              <div class="warn-box" style="margin:10px 0 0;font-size:11px;">
                ⏳ 本月已修改 1 次，下次可正式提交时间：${new Date(Date.now() + 30 * 86400000).toLocaleDateString('zh-CN')}<br>
                （但你仍可在本月修改草稿，待次月一键提交）
              </div>
            `}
            <button class="btn btn-ghost btn-block" style="margin-top:8px;background:#f4ebd6;color:#7e5a30;" data-action="confirm-invalidate">⏸️ 置为失效（保留可恢复）</button>
            <button class="btn btn-danger btn-block" style="margin-top:8px;" data-action="confirm-revoke">🗑️ 撤销遗嘱（不可恢复）</button>
          `}
        </div>
      </div>
    `;
  };

  // ===== 阶段 6.3 模块化修改 =====
  const EDIT_MODULES = [
    { group: '主体信息', items: [
      { id: 'will-basic',         icon: '🪪', label: '基础信息' },
      { id: 'will-family',        icon: '👨‍👩‍👧', label: '亲属关系' },
      { id: 'will-assets',        icon: '💼', label: '资产清单' },
      { id: 'will-liabilities',   icon: '💳', label: '负债清单' },
      { id: 'will-pet',           icon: '🐾', label: '宠物安排' },
    ]},
    { group: '意志表达', items: [
      { id: 'will-living-will',   icon: '🩺', label: '生前预嘱' },
      { id: 'will-legacy',        icon: '💌', label: '个性化遗书' },
      { id: 'will-letter',        icon: '📮', label: '信件定时投递' },
      { id: 'will-privacy',       icon: '🔒', label: '隐私 / 黑名单' },
    ]},
    { group: '身后安排', items: [
      { id: 'will-afterlife-method',    icon: '🕯️', label: '处理方式' },
      { id: 'will-afterlife-coffin',    icon: '🏺', label: '骨灰盒' },
      { id: 'will-afterlife-cemetery',  icon: '⛰️', label: '墓地 / 墓志铭' },
      { id: 'will-afterlife-sweep',     icon: '🌸', label: '扫墓 / 死后愿望' },
    ]},
    { group: '分配与时效', items: [
      { id: 'will-beneficiary',   icon: '👥', label: '受益人分配' },
      { id: 'will-executor',      icon: '⚖️', label: '执行方' },
      { id: 'will-expiry',        icon: '⏳', label: '遗嘱时效' },
    ]},
  ];

  pages['will-edit-modules'] = () => {
    const flow = state.editFlow || { modified: [] };
    const total = EDIT_MODULES.reduce((s, g) => s + g.items.length, 0);
    const modifiedCount = flow.modified.length;
    return `
      <div class="page">
        <div class="page-title">选择修改类目</div>
        <div class="page-desc">
          可单独修改任意一项。每改完一项，会回到这里继续。<br>
          ${flow.draftMode ? '<strong style="color:var(--accent);">📝 草稿模式</strong>：本月配额已用，改完次月才能正式提交。' : '<strong style="color:var(--primary);">✏️ 正式修改</strong>：完成后走一次电子签 + 公证。'}
        </div>

        <div class="card" style="background:var(--primary-soft);margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div>
              <div style="font-size:12px;color:var(--text-secondary);">已改</div>
              <div style="font-size:28px;font-weight:700;color:var(--primary);line-height:1;margin-top:2px;">${modifiedCount} <span style="font-size:14px;color:var(--text-tertiary);">/ ${total} 项</span></div>
            </div>
            <button class="btn btn-primary btn-sm" ${modifiedCount === 0 ? 'disabled' : ''} data-action="finish-edit-modules">
              ${flow.draftMode ? '💾 保存为草稿' : '✓ 完成 → 预览'}
            </button>
          </div>
        </div>

        ${EDIT_MODULES.map(grp => `
          <div class="section-title">${grp.group}</div>
          <div style="margin-bottom:14px;">
            ${grp.items.map(it => {
              const modified = flow.modified.includes(it.id);
              return `
                <div class="edit-module-row ${modified ? 'modified' : ''}" data-action="edit-module" data-target="${it.id}">
                  <div class="edit-module-icon">${it.icon}</div>
                  <div class="edit-module-text">
                    <div class="edit-module-title">${it.label}</div>
                    <div class="edit-module-status">${modified ? '✓ 已修改' : '点击进入'}</div>
                  </div>
                  <div class="list-row-arrow">›</div>
                </div>
              `;
            }).join('')}
          </div>
        `).join('')}

        <div class="bottom-bar">
          <button class="btn btn-ghost btn-block" data-action="cancel-edit-flow">取消修改，返回详情</button>
        </div>
      </div>
    `;
  };

  // ===== 阶段 6.4 身后商城 =====

  const SHOP_CATEGORIES = [
    { id: 'shroud',     icon: '🪡', name: '寿衣',         tagline: '体面的最后告别', products: [
      { id: 's-silk',    name: '丝绸正装寿衣',     price: 2800,  brand: '京同款',   tag: '热销', icon: '👔' },
      { id: 's-cotton',  name: '纯棉素雅寿服',     price: 980,   brand: '青归',     tag: '实惠', icon: '👘' },
      { id: 's-modern',  name: '现代时装款',       price: 4800,  brand: 'Lumina',   tag: '新派', icon: '🤵' },
      { id: 's-custom',  name: '定制高定款',       price: 12800, brand: '高定堂',   tag: '专属', icon: '💎' },
    ]},
    { id: 'coffin',     icon: '🏺', name: '骨灰盒',       tagline: '6 款 ¥1,200 起', products: [
      { id: 'bamboo',        name: '环保竹纤维',  price: 1200,  brand: '青归',     tag: '环保', icon: '🪴' },
      { id: 'simple',        name: '简素瓷盒',    price: 3800,  brand: '青归',     tag: '素雅', icon: '🏺' },
      { id: 'gold',          name: '玫瑰金属',    price: 8800,  brand: 'Lumina',   tag: '热销', icon: '🎁' },
      { id: 'wood',          name: '楠木手雕',    price: 12800, brand: '黔山木作', tag: '手工', icon: '🪵' },
      { id: 'biodegradable', name: '海葬可降解',  price: 2200,  brand: '归海',     tag: '海葬', icon: '🌊' },
      { id: 'jade',          name: '玉石礼盒',    price: 36000, brand: '宝玉堂',   tag: '高端', icon: '💎' },
    ]},
    { id: 'cemetery',   icon: '⛰️', name: '墓地',         tagline: '7 处选址', products: [
      { id: 'sz-dapeng',  name: '大鹏湾海景陵园 · 深圳',  price: 98000,  brand: '一线·艺术墓', tag: '海景', icon: '🏖️' },
      { id: 'bj-babao',   name: '八宝山公墓 · 北京远郊',  price: 168000, brand: '一线·传统',   tag: '传统', icon: '🏯' },
      { id: 'sh-binhai',  name: '滨海古园 · 上海',        price: 128000, brand: '一线·园林',   tag: '园林', icon: '🌸' },
      { id: 'hometown',   name: '市政公墓 · 老家',        price: 38000,  brand: '基础位',      tag: '亲民', icon: '🪨' },
      { id: 'tree',       name: '树葬纪念林',             price: 12000,  brand: '环保',        tag: '环保', icon: '🌳' },
      { id: 'sea',        name: '海葬纪念',               price: 6800,   brand: '撒入大海',    tag: '极简', icon: '🌊' },
      { id: 'cloud',      name: '网络纪念馆',             price: 2880,   brand: '虚拟空间',    tag: '数字', icon: '☁️' },
    ]},
    { id: 'tombstone',  icon: '🪨', name: '墓碑',         tagline: '汉白玉 / 花岗岩 / 黑金沙', products: [
      { id: 't-marble', name: '汉白玉立碑',     price: 18800, brand: '玉石坊', tag: '经典', icon: '⬜' },
      { id: 't-granite',name: '花岗岩双联碑',   price: 9800,  brand: '青石阁', tag: '实用', icon: '🗿' },
      { id: 't-blacksand', name: '黑金沙艺术碑', price: 32000, brand: 'Lumina', tag: '艺术', icon: '🌑' },
      { id: 't-simple', name: '极简横式卧碑',   price: 4800,  brand: '青归',   tag: '简约', icon: '▬' },
    ]},
    { id: 'epitaph',    icon: '✒️', name: '墓志铭定制',   tagline: '楷书 · 行书 · 隶书', products: [
      { id: 'ep-poet',   name: '一首小诗（约 28 字）', price: 1200, brand: '诗匠工坊', tag: '推荐', icon: '🪶' },
      { id: 'ep-quote',  name: '一句箴言（约 12 字）', price: 600,  brand: '青归',     tag: '简约', icon: '✒️' },
      { id: 'ep-name',   name: '生卒纪念格式',         price: 280,  brand: '标准',     tag: '基础', icon: '📜' },
      { id: 'ep-custom', name: '专家定制 · 含书法',    price: 4800,  brand: '名家',    tag: '艺术', icon: '🎨' },
    ]},
    { id: 'sweep',      icon: '🌸', name: '扫墓订阅',     tagline: '清明 / 忌日 / 定期', products: [
      { id: 'sw-basic',  name: '基础包 · 年扫 1 次',  price: 800,   brand: '青归服务', tag: '入门', icon: '💐' },
      { id: 'sw-standard', name: '标准包 · 清明+忌日', price: 1800, brand: '青归服务', tag: '推荐', icon: '🪷' },
      { id: 'sw-premium', name: '尊享包 · 含影像回传', price: 4800, brand: '青归服务', tag: '高端', icon: '📹' },
      { id: 'sw-overseas', name: '海外华人专享',       price: 6800,  brand: '海外', tag: '跨境', icon: '✈️' },
    ]},
    { id: 'ceremony',   icon: '🕊️', name: '出殡仪式',     tagline: '中式 / 西式 / 简办', products: [
      { id: 'cr-chinese', name: '中式传统三天礼',     price: 28000, brand: '礼仪堂', tag: '完整', icon: '🏮' },
      { id: 'cr-western', name: '西式追思礼',         price: 18800, brand: '青归礼仪', tag: '简约', icon: '✝️' },
      { id: 'cr-simple',  name: '简办 · 仅家属',      price: 6800,  brand: '青归礼仪', tag: '低调', icon: '🕯️' },
      { id: 'cr-modern',  name: '现代音乐会式',       price: 48000, brand: 'Lumina', tag: '艺术', icon: '🎼' },
    ]},
    { id: 'ceremony-spec', icon: '👔', name: '出殡规格',  tagline: '规模 / 流程 / 司仪', products: [
      { id: 'sp-small',   name: '小型 · 30 人内',     price: 8800,  brand: '青归',   tag: '亲属', icon: '👥' },
      { id: 'sp-medium',  name: '中型 · 80 人内',     price: 22000, brand: '青归',   tag: '常规', icon: '🎤' },
      { id: 'sp-large',   name: '大型 · 200 人',      price: 58000, brand: '高定',   tag: '正式', icon: '🎭' },
      { id: 'sp-vip',     name: '名流规格 · 含媒体',  price: 188000, brand: '高定',  tag: '尊享', icon: '⭐' },
    ]},
    { id: 'farewell',   icon: '🤝', name: '遗体告别会',   tagline: '告别厅预约', products: [
      { id: 'fw-half',  name: '半厅 · 2 小时',  price: 3800,  brand: '殡仪馆', tag: '基础', icon: '🪟' },
      { id: 'fw-full',  name: '全厅 · 4 小时',  price: 8800,  brand: '殡仪馆', tag: '常规', icon: '🏛️' },
      { id: 'fw-vip',   name: 'VIP 厅 · 含休息', price: 22000, brand: '殡仪馆', tag: 'VIP', icon: '🛋️' },
    ]},
    { id: 'freezing',   icon: '❄️', name: '尸体冷藏',     tagline: '按天计费', products: [
      { id: 'fr-3day',  name: '3 天',   price: 1500, brand: '殡仪馆', tag: '常规', icon: '🧊' },
      { id: 'fr-7day',  name: '7 天',   price: 3200, brand: '殡仪馆', tag: '充裕', icon: '❄️' },
      { id: 'fr-15day', name: '15 天',  price: 6400, brand: '殡仪馆', tag: '海外亲属', icon: '🌏' },
      { id: 'fr-30day', name: '30 天',  price: 12000, brand: '殡仪馆', tag: '特殊', icon: '⏳' },
    ]},
    { id: 'custom-wish', icon: '💝', name: '定制遗愿',    tagline: '骨灰环游 / 撒海 / 种树', products: [
      { id: 'cw-travel', name: '骨灰环游 5 国 / 90 天', price: 88000, brand: '环游', tag: '高端', icon: '🌏' },
      { id: 'cw-sea',    name: '深远海撒海仪式',        price: 12800, brand: '归海', tag: '简洁', icon: '🌊' },
      { id: 'cw-tree',   name: '挪威森林 · 1 棵纪念树', price: 6800,  brand: '生态', tag: '环保', icon: '🌲' },
      { id: 'cw-space',  name: '骨灰发射近地轨道',      price: 380000, brand: '极限', tag: '未来', icon: '🚀' },
    ]},
    { id: 'expert',     icon: '👨‍💼', name: '专人评估',     tagline: '律师 / 公证员上门', products: [
      { id: 'ex-lawyer', name: '律师 1 对 1 评估',     price: 1980, brand: '北合伙', tag: '推荐', icon: '⚖️' },
      { id: 'ex-notary', name: '公证员上门 / 视频',    price: 980,  brand: '中公证', tag: '必备', icon: '📜' },
      { id: 'ex-full',   name: '全套咨询包（4 次）',   price: 6800, brand: '北合伙', tag: '全包', icon: '🎯' },
    ]},
  ];

  function shopFindProduct(catId, prodId) {
    const cat = SHOP_CATEGORIES.find(c => c.id === catId);
    return cat?.products.find(p => p.id === prodId);
  }

  function shopCartTotal() {
    return (state.shopOrders || []).reduce((s, o) => s + (o.price || 0), 0);
  }

  // 9.40 商城首页
  pages.shop = () => {
    const orderCount = (state.shopOrders || []).length;
    return `
      <div class="page">
        <div class="page-title">身后商城</div>
        <div class="page-desc">挑选的所有项目，会在下次遗嘱修改时一并提交生效。</div>

        <!-- 顶部增值服务条 -->
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px;">
          <div class="card" style="background:linear-gradient(135deg, #fdf0e6, #fae0c6);cursor:pointer;padding:14px;" data-nav="shop-ai-evaluate">
            <div style="font-size:24px;margin-bottom:4px;">🤖</div>
            <div style="font-size:14px;font-weight:600;color:#7e5a30;">AI 资产评估</div>
            <div style="font-size:11px;color:#a8814a;margin-top:2px;">看看遗产够不够执行</div>
          </div>
          <div class="card" style="background:linear-gradient(135deg, var(--primary-soft), #d8e7df);cursor:pointer;padding:14px;" data-nav="shop-intimate-pay">
            <div style="font-size:24px;margin-bottom:4px;">💳</div>
            <div style="font-size:14px;font-weight:600;color:var(--primary-dark);">亲密付</div>
            <div style="font-size:11px;color:var(--primary);margin-top:2px;">受益人可代付</div>
          </div>
        </div>

        <!-- 购物车入口 -->
        ${orderCount > 0 ? `
          <div class="card" style="background:var(--accent-soft);cursor:pointer;display:flex;align-items:center;gap:12px;" data-nav="shop-cart">
            <div style="font-size:28px;">🛒</div>
            <div style="flex:1;">
              <div style="font-size:14px;font-weight:600;">已选 ${orderCount} 项 · 待下次遗嘱修改提交</div>
              <div style="font-size:12px;color:var(--text-tertiary);margin-top:2px;">合计 ¥ ${shopCartTotal().toLocaleString()}</div>
            </div>
            <div style="font-size:18px;color:var(--accent);">›</div>
          </div>
        ` : ''}

        <div class="section-title">商品分类</div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;">
          ${SHOP_CATEGORIES.map(c => `
            <div class="card" style="padding:12px 8px;cursor:pointer;text-align:center;" data-action="open-shop-category" data-cat="${c.id}">
              <div style="font-size:28px;line-height:1;margin-bottom:4px;">${c.icon}</div>
              <div style="font-size:13px;font-weight:600;">${c.name}</div>
              <div style="font-size:10px;color:var(--text-tertiary);margin-top:2px;line-height:1.4;">${c.tagline}</div>
            </div>
          `).join('')}
        </div>

        <div class="info-box" style="margin-top:14px;">
          🛡️ <strong>免责说明</strong>：本商城提供身后服务的预先订购与价格锁定。<br>
          实际由代理律所 / 法院 / 信托机构执行；平台仅提供遗嘱设立与派发，<u>不直接执行</u>财富分配。<br>
          <button class="btn btn-ghost btn-sm" style="padding:0;margin-top:4px;color:var(--primary);font-weight:600;" data-nav="will-disclaimer">查看完整免责声明与兜底执行规则 ›</button>
        </div>
      </div>
    `;
  };

  // 9.41 通用商品分类页
  pages['shop-category'] = () => {
    const catId = state.ui.shopCategoryId;
    const cat = SHOP_CATEGORIES.find(c => c.id === catId);
    if (!cat) {
      return `
        <div class="page" style="padding-top:60px;text-align:center;">
          <div style="font-size:48px;opacity:0.4;margin-bottom:16px;">🛒</div>
          <div class="page-title" style="text-align:center;">未指定分类</div>
          <button class="btn btn-secondary" data-nav="shop" style="margin-top:24px;">返回商城</button>
        </div>
      `;
    }
    const cartIds = (state.shopOrders || []).map(o => o.productId);
    return `
      <div class="page">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;">
          <div style="font-size:36px;">${cat.icon}</div>
          <div style="flex:1;">
            <div class="page-title" style="margin:0;">${cat.name}</div>
            <div style="font-size:13px;color:var(--text-tertiary);">${cat.tagline}</div>
          </div>
        </div>

        <div class="product-grid">
          ${cat.products.map(p => {
            const added = cartIds.includes(p.id);
            return `
              <div class="product-card ${added ? 'selected' : ''}">
                <div class="product-img">${p.icon}</div>
                <div class="product-info">
                  <div class="product-name">${p.name}</div>
                  <div class="product-meta">${p.brand} · <span class="tag">${p.tag}</span></div>
                  <div class="product-price">¥ ${p.price.toLocaleString()}</div>
                  <button class="btn ${added ? 'btn-secondary' : 'btn-primary'} btn-sm btn-block" style="margin-top:6px;" data-action="${added ? 'remove-from-cart' : 'add-to-cart'}" data-cat="${cat.id}" data-pid="${p.id}">
                    ${added ? '✓ 已加入' : '+ 加入清单'}
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <div class="info-box" style="margin-top:14px;font-size:12px;">
          💡 加入清单后，在下次遗嘱修改时会作为「身后服务订单」一并提交。<br>
          实际从遗产中扣除，无需现在预付。
        </div>

        <div class="bottom-bar">
          <button class="btn btn-primary btn-block" data-nav="shop-cart">查看清单（${(state.shopOrders || []).length}）</button>
          <button class="btn btn-ghost btn-block" data-nav="shop">返回商城</button>
        </div>
      </div>
    `;
  };

  // 9.42 购物车 / 已选清单
  pages['shop-cart'] = () => {
    const orders = state.shopOrders || [];
    if (orders.length === 0) {
      return `
        <div class="page" style="padding-top:60px;text-align:center;">
          <div style="font-size:64px;opacity:0.4;margin-bottom:16px;">🛒</div>
          <div class="page-title" style="text-align:center;">还没选商品</div>
          <div class="page-desc" style="text-align:center;">在商城选好后，订单会出现在这里。</div>
          <button class="btn btn-primary" data-nav="shop" style="margin-top:24px;">去商城逛逛</button>
        </div>
      `;
    }
    const total = shopCartTotal();
    return `
      <div class="page">
        <div class="page-title">已选清单</div>
        <div class="page-desc">${orders.length} 项 · 合计 <strong style="color:var(--accent);">¥ ${total.toLocaleString()}</strong></div>

        <div class="info-box" style="margin-top:0;">
          📌 这些订单<strong>在下次遗嘱修改时</strong>提交生效。<br>
          实际从遗产中扣除，无需现在预付。
        </div>

        ${orders.map((o, i) => `
          <div class="card" style="padding:14px;">
            <div style="display:flex;align-items:center;gap:12px;">
              <div style="font-size:32px;">${o.icon || '📦'}</div>
              <div style="flex:1;min-width:0;">
                <div style="font-size:14px;font-weight:600;">${o.name}</div>
                <div style="font-size:11px;color:var(--text-tertiary);margin-top:2px;">${o.categoryName} · ${o.brand || ''}</div>
                <div style="font-size:14px;color:var(--accent);font-weight:600;margin-top:4px;">¥ ${o.price.toLocaleString()}</div>
              </div>
              <button class="btn btn-ghost btn-sm" data-action="remove-from-cart" data-cat="${o.categoryId}" data-pid="${o.productId}">移除</button>
            </div>
          </div>
        `).join('')}

        <div class="card" style="background:var(--primary-soft);margin-top:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div style="font-size:14px;color:var(--text-secondary);">合计</div>
            <div style="font-size:24px;font-weight:700;color:var(--primary);">¥ ${total.toLocaleString()}</div>
          </div>
        </div>

        <div class="bottom-bar">
          <button class="btn btn-primary btn-block" data-action="submit-orders-to-will">📝 在下次遗嘱修改中提交</button>
          <button class="btn btn-ghost btn-block" data-nav="shop">继续逛商城</button>
        </div>
      </div>
    `;
  };

  // 9.43 AI 资产评估
  pages['shop-ai-evaluate'] = () => {
    const orders = state.shopOrders || [];
    const shopCost = shopCartTotal();
    const a = state.will.assets || {};
    const estate = (a.cash || 0) + (a.financial || 0) + (a.gold || 0) + (a.equity || 0) + (a.digitalEstimate || 0) + (a.realEstate?.[0]?.area ? a.realEstate[0].area * 30000 : 0);
    const liab = state.will.liabilities || {};
    const debt = (liab.mortgage || 0) + (liab.carLoan || 0) + (liab.creditCard || 0) + (liab.onlineLoan || 0);
    const wishCost = state.will.afterLife?.finalWish?.type && state.will.afterLife.finalWish.type !== 'no-plan' ? 80000 : 0;
    const totalCost = shopCost + wishCost + 50000; // 50000 是其他基础成本估算
    const remain = estate - debt - totalCost;
    const enough = remain > 0;
    return `
      <div class="page">
        <div style="background:linear-gradient(135deg, #fdf0e6, #fae0c6);padding:18px;border-radius:18px;margin-bottom:14px;">
          <div style="font-size:11px;color:#a8814a;letter-spacing:2px;">AI 资产 · 执行可行性评估</div>
          <div style="font-size:22px;font-weight:700;color:${enough ? 'var(--success)' : 'var(--danger)'};margin-top:6px;">
            ${enough ? '✓ 可满足' : '⚠️ 可能不足'}
          </div>
          <div style="font-size:13px;color:#7e5a30;margin-top:4px;">
            ${enough ? `预估剩余 ¥${remain.toLocaleString()} 可分配给受益人` : `预估缺口 ¥${Math.abs(remain).toLocaleString()}`}
          </div>
        </div>

        <div class="section-title">收支预估</div>
        <div class="card">
          <div class="card-row">
            <div class="card-row-label">总资产（评估）</div>
            <div class="card-row-value" style="color:var(--success);font-weight:600;">+ ¥ ${estate.toLocaleString()}</div>
          </div>
          <div class="card-row">
            <div class="card-row-label">负债</div>
            <div class="card-row-value" style="color:var(--danger);">- ¥ ${debt.toLocaleString()}</div>
          </div>
          <div class="card-row">
            <div class="card-row-label">身后商城已选</div>
            <div class="card-row-value" style="color:var(--danger);">- ¥ ${shopCost.toLocaleString()}</div>
          </div>
          <div class="card-row">
            <div class="card-row-label">死后愿望（预估）</div>
            <div class="card-row-value" style="color:var(--danger);">- ¥ ${wishCost.toLocaleString()}</div>
          </div>
          <div class="card-row">
            <div class="card-row-label">其他基础执行费</div>
            <div class="card-row-value" style="color:var(--danger);">- ¥ 50,000</div>
          </div>
          <div class="card-row" style="background:${enough ? 'var(--primary-soft)' : '#fbe9e8'};margin:8px -16px -16px;padding:14px 16px;border-radius:0 0 var(--r-lg) var(--r-lg);">
            <div class="card-row-label" style="font-weight:700;">${enough ? '可分配剩余' : '执行缺口'}</div>
            <div class="card-row-value" style="color:${enough ? 'var(--success)' : 'var(--danger)'};font-weight:700;font-size:18px;">${enough ? '+' : '-'} ¥ ${Math.abs(remain).toLocaleString()}</div>
          </div>
        </div>

        ${!enough ? `
          <div class="warn-box" style="background:#fbe9e8;border-left-color:var(--danger);color:#7c302d;">
            ⚠️ <strong>预估遗产不足以覆盖你设定的所有身后服务</strong>。<br><br>
            按免责条款执行时将按以下顺序：<br>
            1. 优先满足活体（未成年子女、瘫痪父母）赡养<br>
            2. 剩余财产按社会最低殡葬标准执行<br>
            3. 超出部分由第一受益人决定是否承担<br>
            4. 无人认领时全社会公告 90 天后按基础标准执行
          </div>
        ` : `
          <div class="info-box">
            ✓ 评估通过。当前规划在你的遗产范围内。建议预留 10-20% 缓冲应对市场波动。
          </div>
        `}

        <div class="section-title">建议调整</div>
        <div class="card">
          <div class="list-row" data-nav="shop-cart" style="background:transparent;">
            <div class="list-row-icon">🛒</div>
            <div class="list-row-content">
              <div class="list-row-title">回看清单 · 调整选购</div>
              <div class="list-row-desc">删减高价商品以平衡预算</div>
            </div>
            <div class="list-row-arrow">›</div>
          </div>
          <div class="list-row" data-action="open-shop-category" data-cat="expert" style="background:transparent;">
            <div class="list-row-icon">👨‍💼</div>
            <div class="list-row-content">
              <div class="list-row-title">预约专人评估</div>
              <div class="list-row-desc">律师 1 对 1 评估 · ¥1,980 起</div>
            </div>
            <div class="list-row-arrow">›</div>
          </div>
        </div>

        <div class="bottom-bar">
          <button class="btn btn-primary btn-block" data-nav="shop">返回商城</button>
        </div>
      </div>
    `;
  };

  // 9.44 亲密付
  pages['shop-intimate-pay'] = () => {
    const ip = state.intimatePay || {};
    return `
      <div class="page">
        <div style="background:linear-gradient(135deg, var(--primary) 0%, var(--primary-light) 100%);color:#fff;padding:20px;border-radius:18px;margin-bottom:14px;">
          <div style="font-size:11px;opacity:0.85;letter-spacing:2px;">立了吗 · 亲密付</div>
          <div style="font-size:24px;font-weight:700;margin-top:6px;">受益人可代付</div>
          <div style="font-size:13px;opacity:0.9;margin-top:6px;line-height:1.6;">
            开通后，当你不在时，第一受益人可凭身份直接为身后服务付费，<br>无需先走继承公证程序。
          </div>
        </div>

        ${ip.opened ? `
          <div class="card" style="background:var(--primary-soft);">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <div>
                <div style="font-size:12px;color:var(--text-secondary);">✓ 已开通</div>
                <div style="font-size:18px;font-weight:700;color:var(--primary);margin-top:4px;">单次额度 ¥ ${(ip.limit || 50000).toLocaleString()}</div>
                <div style="font-size:11px;color:var(--text-tertiary);margin-top:4px;">授权给 ${ip.beneficiary || '第一受益人'}</div>
              </div>
              <button class="btn btn-ghost btn-sm" data-action="cancel-intimate-pay">关闭</button>
            </div>
          </div>
        ` : `
          <div class="card">
            <div class="section-title" style="margin-top:0;">单次代付额度</div>
            <div class="pill-group">
              ${[10000, 30000, 50000, 100000, 200000].map(v => `
                <div class="pill ${state.ui.intimatePayLimit === v ? 'selected' : ''}" data-action="select-pill" data-path="ui.intimatePayLimit" data-value="${v}">¥${(v/10000).toFixed(0)} 万</div>
              `).join('')}
            </div>
            <div class="info-box" style="margin-top:12px;font-size:12px;">
              💡 <strong>什么是亲密付？</strong><br>
              你预先授权"立了吗信托基金"，在你不在时，第一受益人无需走继承公证就能直接为身后服务付费（如棺材、墓地、扫墓订单）。所有支出有平台 + 信托双重监管，对超额支付自动驳回。
            </div>
            <button class="btn btn-primary btn-block" style="margin-top:14px;" data-action="open-intimate-pay">开通亲密付</button>
          </div>
        `}

        <div class="section-title">规则说明</div>
        <div class="card" style="font-size:12px;color:var(--text-secondary);line-height:1.8;">
          • 仅可用于身后商城内的服务订单<br>
          • 受益人无法将亲密付转为现金<br>
          • 单笔超额自动驳回，须走继承公证<br>
          • 你可随时关闭亲密付<br>
          • 若你健在期间被检测到使用，自动暂停 + 通知本人
        </div>

        <div class="bottom-bar">
          <button class="btn btn-ghost btn-block" data-nav="shop">返回商城</button>
        </div>
      </div>
    `;
  };

  // ===== 阶段 6.5 免责声明 + 兜底执行规则 =====
  pages['will-disclaimer'] = () => `
    <div class="page">
      <div style="text-align:center;padding:24px 0 8px;">
        <div style="font-size:48px;margin-bottom:8px;">⚖️</div>
        <div style="font-size:13px;color:var(--text-tertiary);letter-spacing:2px;">立 了 吗 · 法 律 声 明</div>
        <div class="page-title" style="text-align:center;margin-top:4px;">服务边界与兜底执行</div>
        <div class="page-desc" style="text-align:center;">下面这些规则在你立遗嘱时已默认同意。请认真阅读。</div>
      </div>

      <div class="section-title">① 平台职责边界</div>
      <div class="card" style="line-height:1.9;font-size:13px;color:var(--text-secondary);">
        立了吗（以下简称"本平台"）<strong style="color:var(--text-primary);">仅提供以下服务</strong>：<br>
        · 遗嘱信息收集与结构化<br>
        · AI 辅助生成法律文本草稿<br>
        · 实名认证与意愿录像存证<br>
        · 引导至持牌公证机构办理公证<br>
        · 死亡触发后将遗嘱派发至执行方<br><br>
        本平台<strong style="color:var(--danger);">不直接执行</strong>财富分配、不持有委托人资产、不参与遗产拍卖。
      </div>

      <div class="section-title">② 执行链路</div>
      <div class="card">
        ${[
          { n: '①', t: '公证机构', d: '完成视频公证 / 出具公证书' },
          { n: '②', t: '代理律所', d: '处理遗嘱条款解释、纠纷代理' },
          { n: '③', t: '法院', d: '涉诉时裁定继承顺序与份额' },
          { n: '④', t: '持牌信托', d: '托管资产、按比例分配给受益人' },
          { n: '⑤', t: '指定执行人', d: '亲友或律师，按遗嘱执行具体事务' },
        ].map(s => `
          <div class="card-row">
            <div style="display:flex;align-items:center;gap:12px;">
              <div style="width:28px;height:28px;border-radius:50%;background:var(--primary-soft);color:var(--primary-dark);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;">${s.n}</div>
              <div>
                <div style="font-size:14px;font-weight:600;">${s.t}</div>
                <div style="font-size:11px;color:var(--text-tertiary);">${s.d}</div>
              </div>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="section-title">③ 财产不足时的兜底规则</div>
      <div class="warn-box" style="background:#fdf0e6;border-left-color:var(--warning);color:#7e5a30;">
        若委托人去世后<strong>遗产不足以执行全部条款</strong>，或<strong>相关亲属拒绝承担费用</strong>，按以下顺序执行：<br><br>

        <strong>1. 活体满足优先</strong><br>
        优先保障未成年子女抚养、瘫痪父母赡养、长期患病家属医疗。<br><br>

        <strong>2. 第一责任人意愿</strong><br>
        其余事项以你指定的"第一受益人"意愿为准（含执行方式与规模）。<br><br>

        <strong>3. 社会最低标准执行</strong><br>
        身后服务（火化、骨灰寄存、基础殡葬）按当地最低殡葬补助标准执行。<br><br>

        <strong>4. 超额部分由第一受益人承担</strong><br>
        墓地、墓碑、扫墓订阅等可选项，若第一受益人愿意自费补足，按你的原意愿执行；否则按基础标准。
      </div>

      <div class="section-title">④ 无人认领规则</div>
      <div class="warn-box" style="background:#fbe9e8;border-left-color:var(--danger);color:#7c302d;">
        若委托人去世后 <strong>无任何亲属 / 受益人主动认领</strong>：<br><br>

        <strong>第 1-90 天</strong>：通过国家政务平台 + 立了吗在册渠道<u>全社会公告</u>，征集潜在受益人。<br><br>

        <strong>第 90 天后</strong>：仍无人认领的，依据民法典第 1160 条由<u>遗产所在地民政部门</u>或村集体接管，按下列规则执行：<br>
        · 优先支付死亡相关基础费用（火化、骨灰寄存 1 年）<br>
        · 剩余资金按法定程序转入<u>福利公益基金</u><br>
        · 数字遗产由对应平台依法注销 / 转为纪念账号<br>
        · 立了吗不收取任何手续费<br>
      </div>

      <div class="section-title">⑤ 个人信息保护</div>
      <div class="card" style="font-size:12px;line-height:1.9;color:var(--text-secondary);">
        · 你填写的内容<strong>加密存储于国密 SM4 算法 + 蚂蚁链存证</strong><br>
        · 平台员工、AI 系统、第三方机构在<u>未发生死亡触发</u>前无法查阅<br>
        · 遗嘱触发后仅向公证认定的合法继承人 / 执行人开放<br>
        · 你随时可申请数据彻底删除（合规要求外的副本除外）<br>
        · 受《中华人民共和国个人信息保护法》《数据安全法》监管
      </div>

      <div class="section-title">⑥ 争议解决</div>
      <div class="card" style="font-size:12px;line-height:1.9;color:var(--text-secondary);">
        本服务因履行产生的争议，由<strong>深圳市南山区人民法院</strong>管辖。<br>
        本声明的最终解释权归立了吗运营主体所有。
      </div>

      <div class="info-box" style="margin-top:14px;">
        💡 立遗嘱即视为同意以上全部条款。如有疑问，请先<button class="btn btn-ghost btn-sm" style="padding:0 4px;color:var(--primary);" data-action="open-shop-category" data-cat="expert">预约专人评估</button>。
      </div>

      <div class="bottom-bar">
        <button class="btn btn-primary btn-block" data-action="back-after-read">我已知悉</button>
      </div>
    </div>
  `;

  // 9.99 占位页
  pages.placeholder = () => `
    <div class="page" style="padding-top:60px;text-align:center;">
      <div style="font-size:64px;margin-bottom:16px;opacity:0.4;">🚧</div>
      <div class="page-title" style="text-align:center;">该模块在后续阶段</div>
      <div class="page-desc" style="text-align:center;">
        当前 demo 完成至「阶段 2：自评 + 实名认证」<br>
        其余页面会在阶段 3-5 依次交付。
      </div>
      <button class="btn btn-secondary" data-nav="home" style="margin-top:24px;">返回首页</button>
    </div>
  `;

  // 阶段 6.4 已实现身后商城

  // ---------- 10. 暴露给 HTML 的 API ----------
  window.LiLeMa = {
    navigate,
    goBack,
    reset: resetDemo,
    fillMock,
    toggleDevTab: toggleDevPanel,
    closeCrisis,
    openCrisis,
    toast,
    _state: () => state, // 调试用
  };

  // ---------- 11. 启动 ----------
  document.addEventListener('DOMContentLoaded', () => {
    render();
    // DevPanel 点击委托
    document.getElementById('devPanelList')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-nav]');
      if (btn) {
        navigate(btn.dataset.nav);
        toggleDevPanel();
      }
    });
    // tab-bar 在壳层，事件只绑一次
    document.getElementById('appTabBar')?.querySelectorAll('[data-nav]').forEach(el => {
      el.addEventListener('click', () => navigate(el.dataset.nav));
    });
  });
})();
