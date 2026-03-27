# URL Saver (Chrome Extension)

> 一个用于测试/日常跳转的浏览器扩展：保存当前页面、按环境管理链接、批量打开、并可注入 `marty_flag` Cookie。  
> UI 为像素风 Popup，支持 Profile 化配置。

---

## 1. 功能概览

| 能力 | 说明 |
| --- | --- |
| 环境分组 | 按 `STG / PROD` 分组展示链接 |
| 快速保存 | 一键保存当前标签页 URL 到指定环境 |
| 默认种子 | 首次进入自动写入默认链接（来自 profile 配置） |
| 条目编辑/删除 | 支持单条编辑和删除 |
| 批量操作 | 勾选后可「一键打开已勾选 / 清除勾选」 |
| Profile 切换 | 通过 `profileSelect` 切换配置（当前默认 `default`） |
| Cookie 注入 | 注入 `marty_flag`（`canary / spaq-release / gp`） |
| 旧数据迁移 | 自动从 `savedUrls` 迁移到 `savedUrls::<profileId>` |

---

## 2. 快速开始

### 2.1 安装（开发模式）

1. 打开 Chrome 扩展页：`chrome://extensions/`
2. 打开右上角 `开发者模式`
3. 点击 `加载已解压的扩展程序`
4. 选择项目目录：

```text
D:\code\browser-extension
```

5. 点击扩展卡片上的 `Reload` 完成更新

### 2.2 基本使用

1. 打开任意网页
2. 点击扩展图标，选择 `STG` 或 `PROD`
3. 点击 `保存当前页面 URL(归为 other)`
4. 在列表中点击条目可打开，`Edit` 可改标题/链接，`Del` 可删除
5. 勾选多条后可批量打开
6. 需要切换实验流量时，选择 Cookie 值后点击 `Inject Cookie`

---

## 3. 存储设计

- 当前 profile：`activeProfileId`
- 每个 profile 的链接：`savedUrls::<profileId>`
- 兼容旧键：`savedUrls`（检测到后自动迁移）

示例：

```text
activeProfileId = "default"
savedUrls::default = [ ... ]
```

---

## 4. 配置与扩展

### 4.1 配置入口

- `config/default-profile.js`
- `config/profiles.js`

`default-profile.js` 里维护：
- `spaWebRoot`
- `spaWebPath`
- `regionLanguageMapper`
- `defaultEntryBlueprints`（由 `defaultEntrySeeds` 展开）

### 4.2 新增一个 Profile（建议流程）

1. 复制 `default-profile.js` 的结构，创建新的 profile 配置对象（如 `id: "qa2"`）
2. 在 `config/profiles.js` 中将该 profile 注册到 `window.URL_SAVER_PROFILES`
3. `Reload` 扩展后，在 Popup 的 `Profile` 下拉切换

---

## 5. 项目结构

```text
browser-extension/
├─ manifest.json
├─ background.js
├─ popup.html
├─ popup.js
├─ test.html
├─ icons/
└─ config/
   ├─ default-profile.js
   └─ profiles.js
```

---

## 6. 关键脚本说明

### `popup.js`

- 负责 UI 渲染、事件绑定、本地存储读写、批量打开逻辑
- 初始化流程：
  1. 解析 active profile
  2. 迁移旧存储键
  3. 读取/初始化默认条目
  4. 渲染 STG/PROD 列表

### `background.js`

- 接收 `setMartyFlag` 消息
- 调用 `chrome.cookies.set` 写入 Cookie
- 异步 `sendResponse` 返回成功/失败结果

---

## 7. 常见问题（FAQ）

### Q1: 为什么升级后看不到之前的数据？

- 先 `Reload` 扩展
- 打开 Popup DevTools，执行：

```js
chrome.storage.local.get(null, console.log)
```

检查是否存在：
- `savedUrls`
- `savedUrls::default`
- `activeProfileId`

### Q2: 出现乱码怎么办？

请确认本项目文本文件为 UTF-8 编码，并 `Reload` 扩展。

### Q3: 为什么 Cookie 注入失败？

常见原因：
- 当前标签页 URL 不是 `https://`
- path 解析不符合目标站点要求
- 目标域名策略限制了 Cookie 写入

---

## 8. 开发建议

- 小步提交，便于审查
- 涉及行为变化时，至少补 `test.html` smoke 用例
- 新增 profile 时优先改配置，不改业务逻辑

---

## 9. License

内部工具/项目代码，按团队约定使用。
