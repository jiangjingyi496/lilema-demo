# Changelog

本文档记录立了吗（LiLeMa）项目从原型构思到完整 demo 的完整开发历程。
作为创作时间证据链的一部分。

---

## v0.2 — 深度迭代版（2026-05）

### Stage 6.5 — 免责声明与兜底执行规则

新增页面：
- `will-disclaimer` — 6 章节正式法律声明

6 个章节：
1. 平台职责边界（仅提供 5 类服务，不直接执行）
2. 执行链路（公证 → 律所 → 法院 → 信托 → 执行人 5 步）
3. 财产不足兜底（4 级：活体满足优先 / 第一受益人意愿 / 社会最低标准 / 超额由第一受益人承担）
4. 无人认领规则（民法典 1160 条 / 90 天全社会公告）
5. 个人信息保护（国密 SM4 + 蚂蚁链存证）
6. 争议解决（深圳南山区法院管辖）

入口：will-intro / my-will / shop / will-complete 4 处加链接

新增 action：back-after-read

### Stage 6.4 — 身后商城完整

新增页面：
- `shop` — 商城首页（12 个分类入口 + AI 评估 + 亲密付）
- `shop-category` — 通用商品分类页（44+ 商品 + 加入清单）
- `shop-cart` — 购物车 / 已选清单
- `shop-ai-evaluate` — AI 资产可行性评估
- `shop-intimate-pay` — 亲密付开通

12 个商城分类：
- 寿衣 / 骨灰盒 / 墓地 / 墓碑 / 墓志铭定制
- 扫墓订阅 / 出殡仪式 / 出殡规格
- 遗体告别会 / 尸体冷藏 / 定制遗愿 / 专人评估

每类 3-7 个商品，价格区间 ¥280 - ¥380,000

设计原则：
- 所有订单待下次遗嘱修改时合并提交生效
- AI 资产评估：总资产 - 负债 - 服务订单 = 可分配剩余
- 亲密付：受益人代付，单笔超额自动驳回

### Stage 6.3 — 模块化修改

新增页面：
- `will-edit-modules` — 16 类目修改入口

16 类目分 4 组：
- 主体（5）：基础 / 亲属 / 资产 / 负债 / 宠物
- 意志（4）：生前预嘱 / 遗书 / 信件 / 隐私
- 身后（4）：处理方式 / 骨灰盒 / 墓地 / 扫墓
- 分配（3）：受益人 / 执行方 / 时效

新增机制：
- state.editFlow 标记修改模式
- 修改模式 sticky banner（任意填写页可一键回清单）
- 草稿模式 vs 正式模式（月度配额用完仍可改草稿）
- finish-edit-modules：正式 → 预览楷书正本；草稿 → 直接保存

新增 actions：confirm-edit / confirm-edit-draft / edit-module / back-to-modules / finish-edit-modules / cancel-edit-flow

### Stage 6.2 — 多份遗嘱

数据模型重构：
- state.wills[] 数组
- state.currentWillId 指向当前编辑遗嘱
- 5 个工具函数：genWillId / syncWillBack / openWill / createNewWill / willStatusLabel

新增页面：
- `will-detail` — 单份遗嘱详情（替代旧的 my-will 详情视图）

my-will 改造：
- 列表形态显示所有 wills
- 状态徽章区分 ✓ 已生效 / 📝 草稿 / ⏸️ 已失效
- 任何时刻仅 1 份生效（公证新版自动降级旧版）

home 文案适配：
- "当前已有 1 份生效遗嘱 / 共 X 份（草稿 X 份）"

### Stage 6.1 — 历史版本 / 修改提醒 / 撤销-失效双按钮

核心重构：
- renderWillDocument(will, userName, opts) 函数抽出，可复用
- complete-notary 时存完整快照到 versions[]

新增页面：
- `will-history-view` — 只读楷书版本浏览

my-will 增强：
- 历史版本可点击查看
- 修改前 confirm() 提醒月度限制
- 撤销 vs 置为失效双按钮 + 失效状态恢复

新增 actions：view-version / confirm-edit / confirm-invalidate / resume-will

---

## v0.1 — 主流程版（2026-05）

### Stage 5 — 受益人 + AI 生成 + 公证 + 完成 + 我的遗嘱

新增页面（10 个）：
- `will-beneficiary` — 滑块分配 + 100% 自动校验 + 一键导入亲属
- `will-executor` — 4 选项 + 报酬比例
- `will-expiry` — 永久/1年/2年/自定义 + 修改撤销规则
- `will-ai-generating` — 旋转球 + 5 步骤逐项点亮（4.5s）
- `will-ai-result` — 楷书遗嘱正本（8 章节动态拼接 state 数据）
- `will-final-record` — 最终意愿录音（黑底框 + REC + 波形）
- `will-sign` — 电子签名（虚线框 + 楷书名占位 + 模拟签字）
- `will-notary` — 公证视频（中国公证网 hero + LIVE 视频框 + 4 项核验）
- `will-complete` — 完成页（绿勾 + 5 项关键信息）
- `my-will` — 我的遗嘱（hero 卡 + 关键信息 + 历史版本 + 撤销）

新增 actions：start-ai-generate / regenerate-ai / mock-sign / complete-notary 等

### Stage 4 — 意志表达 + 身后商城基础

新增页面（8 个）：
- `will-living-will` — 生前预嘱（4 项医疗抢救 + 器官捐赠 8 部位）
- `will-legacy` — 个性化遗书（录音 + 文字 + 收件人 + 加密提示）
- `will-letter` — 信件定时投递（即刻 / 1/3/5/10/18 年 + 4 联系字段）
- `will-privacy` — 隐私 / 黑名单（4 销毁 toggle + 社交账号 3 选 + 黑名单 add/remove）
- `will-afterlife-method` — 火葬 / 土葬 / 遗体捐赠 + 联动跳过
- `will-afterlife-coffin` — 6 件骨灰盒商品（¥1,200 - ¥36,000）
- `will-afterlife-cemetery` — 7 处墓地 + 墓志铭实时楷书预览 + 续费
- `will-afterlife-sweep` — 扫墓 4 频率 + 3 风格 + 9 物品 + 8 死后愿望

### Stage 3 — 主表单

新增页面（5 个）：
- `will-basic` — 姓名（带入降景怡）+ 性别 + 出生年 + 地址 + 职业 + 留言
- `will-family` — 阶梯式：直系 → 旁系 → 挚友（无亲友显示公益提示）
- `will-assets` — 5 tab：不动产/车 · 金融 · 实物 · **数字遗产** · 其他
- `will-liabilities` — 房贷 / 车贷 / 信用卡 / 网贷 / 私人借款
- `will-pet` — 4 choice card（领养/送养/信托/人道）+ "暂无规划"

新增机制：
- 路径化双向绑定 data-bind="will.assets.realEstate.0.city"
- 8 个关键词危机检测（轻生/自杀/不想活/想死/解脱/撑不下去/活着没意思/结束生命）

### Stage 2 — 自评 + 实名认证

新增页面（8 个）：
- `survey` — 5 题单选 + 进度条
- `survey-result` — 三档（绿 / 黄 / 红）
- `will-intro` — 7 步流程预览 + 风险告知
- `auth-id-front` / `auth-id-back` — 身份证拍摄（带跳过）
- `auth-face` — 人脸识别（扫描线动画）
- `auth-video` — 5 秒视频核身
- `auth-done` — 4 项核验通过 + 区块链存证哈希

每个认证步骤底部都有「跳过此步（演示用）」灰色链接

### Stage 1 — 地基与入口

新增页面（4 个）：
- `splash` — logo + slogan + 进入按钮
- `home` — hero 卡 + 4 入口 tile + 心理援助 banner + tab bar
- `help` — 3 个 24h 热线 + 2 个在线咨询
- 危机干预弹窗 — 60 秒强制冷静期 + 热线推送

桌面端工具：
- 重置 demo
- 一键填充示例数据
- 显示页面跳转面板（4 组 + 40+ 页面）

---

## 创作环境与归属声明

- 所有 commit 由作者降景怡（Juniper Jing）使用个人 GitHub 账号提交
- 全程在私人 MacBook 上完成，未使用任何雇主资源
- 仅在工作时间之外进行（晚上、周末）
- 完整 git commit 历史 + GitHub 公开发布时间共同构成创作时间证据链

详见 [LICENSE](./LICENSE)。
