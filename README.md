# 手边档案

个人项目与经验记录站。首页把项目和经验笔记按时间放在同一个列表里；归档按年份分组，标签页可以筛选记录。顶部图标可以打开站内搜索或切换明暗主题。每条记录都有独立的详情链接。

## 打开页面

用浏览器直接打开本目录的 `index.html`。也可以在本目录运行下面的命令，再访问 <http://localhost:8000/>：

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

页面和脚本都随目录提供，不依赖外部脚本、字体服务或安装步骤。按 `/` 可以打开搜索，按 `Esc` 关闭。

## 统一更新内容

编辑 **`content.js`** 即可。首页、栏目列表、归档和详情会自动使用同一份内容。

| 想更新的内容 | 修改的位置 |
| --- | --- |
| 站名和站点介绍 | `name`、`intro` |
| 姓名、个人简介、照片、经历与联系方式 | `profile`。照片放在 `assets/`，并将路径填入 `portrait`；填写 `links` 后相应链接会启用，邮件用 `mailto:` 开头 |
| 项目与经验 | `entries`。复制一条作为模板，填写标题、摘要、标签和正文；`projects` 是项目，`notes` 是经验 |
| 日期 | `date`，填 `YYYY-MM-DD`，留空则显示在“日期待定”分组 |
| 占位标记 | 替换为正式记录后，把该条的 `placeholder` 改为 `false` |

`id` 是条目的唯一标识，也是分享链接的一部分（如 `entry.html?id=first-prototype`），以免已经分享的链接失效，发布后请保持 `id` 不变。

## 页面

- `index.html`：项目、经验的混合列表
- `archive/`：按年份归档
- `tags/`：按项目、经验或主题标签查看
- `cv/`：个人简介、照片和联系方式
- `entry.html?id=…`：项目或经验正文
- `projects.html`、`notes.html`、`archive.html`、`about.html`：兼容最初发布的链接

## 设计参考

布局依据 [n+e's blog](https://trinkle23897.github.io/) 公开页面实测：桌面单栏宽 672 px，移动端站名在图标导航上方。归档按年份并排放置日期与标题；标签页先展示可选标签，正文页从标题和元信息开始。

REA 截图证据：首页 `ev_c5f1f4cb8ee6ae2f1bb50ddf65aea70349f0d83e7e3ae6bd40b1c9e0b53eaaa8`；移动首页 `ev_056a3e813ae397611045a94bac8a0b62566eb571cc0e26b2771315f0b4617dd8`；归档 `ev_1f2082578cd4f659cad051af2a131397074f957477024d3c9c04a5f3fdf18149`；标签 `ev_cf10c7984e31f61063cd2478421785f1bc449adc61792d386d8464f6174b1611`；阅读页 `ev_fb4389c2f1d932b62fae8ef955dbce341155ecde068c7942f2a91de3a6c3d5ef`；搜索弹窗 `ev_cd3ed4ee534b304c82c4b3a64e86188d319921cb48f0bbe440f5ad3e81a60fb2`；个人介绍 `ev_fc304a2968d32b8d50383b1a169728f3b9bdeefa2cab2a44c2a77dd2581ca30a`。
