# Campus Compass（v0.1 草稿）

UIUC 本科生校园资源导航。按专业、年级、目标推荐资源，每条附官方链接、核实日期和下一步行动。
纯静态网站：无账号、无服务器、无 AI；个人数据只存在用户浏览器里。

## 本地运行

需要 Node.js 22+。

```bash
npm install
npm run dev      # 开发模式，浏览器打开终端里显示的地址
npm test         # 运行规则引擎测试 + 资源数据校验
npm run build    # 生成可发布的静态文件到 dist/
```

## 最常做的事：改资源内容

所有资源都在 `src/data/resources.json`，一条资源就是一个 `{ ... }`。

举个简单例子：想把 Writers Workshop 的说明改一下，只需找到 `"id": "writers-workshop"` 那一段，改 `summary` 的文字，保存，运行 `npm test`。测试通过就说明格式没问题。

字段说明：

| 字段 | 含义 |
|---|---|
| `id` | 永久编号，改标题也不要改它 |
| `category` | academics / research / career / support / dates |
| `summary` `who` `cost_note` `timing_note` | 详情页显示的文字 |
| `action_steps` | 1–3 个具体下一步 |
| `risk_level` | low / medium / high（high = 签证、学分、财务等，会显示“请向官方确认”） |
| `status` | 只有 `published` 会显示；改成 `archived` 即可立刻下架 |
| `audience.majors` | 专业组，`["*"]` 表示所有人；专业组见 `src/data/majors.ts` |
| `audience.stages` | incoming / first-year / second-year / upper-year / transfer，或 `["*"]` |
| `audience.goals` | research / flexibility / career / support |
| `sources` | 至少一个官方 https 链接 + 核实日期 `checked_at` |
| `windows` | 具体日期。只有 `verified: true` 且精确到天的日期才会给推荐加分、能导出日历 |
| `review_due` | 下次需要复查的日期 |

## 推荐规则（不用 AI）

代码在 `src/core/ruleEngine.ts`，按方案第 12 节实现：

- 先过滤：非 UIUC、未发布、已过期、明确不适用的专业
- 再打分（0–100）：专业 0/15/30、年级 0/10/20、目标 0/10/25、时间 0/10/15（只有已核实日期才加分）、来源 5/10
- 低于 35 分不推荐；首屏 3 条，同类别最多 2 条；总共最多 8 条
- 每条结果都显示“为什么推荐给你”

想调分数，直接改这个文件里的数字，然后 `npm test`。

## 配置（`src/config.ts`）

- `FEEDBACK_FORM_URL`：填 Google 表单的分享链接，反馈页和纠错框会出现按钮
- `GOATCOUNTER_CODE`：填 GoatCounter 站点代码即开启匿名统计（无 cookie）；留空则完全关闭
- `FEEDBACK_EMAIL`：可选的备用联系邮箱

## 统计的事件（只在配置了 GoatCounter 后发送，均匿名）

page views, onboarding_start, profile_complete, onboarding_skip, resource_view/<id>, source_click/<id>,
save/<id>, mark_complete/<id>, novelty_vote/<id>/<known|new>, useful_vote/<id>/<useful|not-useful>,
report_issue/<id>/<reason>, calendar_export, return_visit

## 网站发布

- 正式网址：https://campus-compass-uiuc.pages.dev （Cloudflare Pages，连接本仓库 main 分支，构建命令 `npm run build`，输出目录 `dist`）
- 备用网址：GitHub Pages（`.github/workflows/deploy.yml`）
- 推送到 main 后两边都会自动更新，一般 1 分钟内生效

## 目录

```
src/core/      规则引擎、本地存储、日历导出、统计
src/data/      resources.json（资源库）、resource.schema.json（格式校验）、majors.ts
src/pages/     各页面
src/components/ 卡片、反馈、纠错等组件
tests/         单元测试和数据校验
```
