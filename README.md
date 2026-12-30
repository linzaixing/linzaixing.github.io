# 手边档案

个人项目与经验记录站。项目展示从想法到成果的过程；经验笔记记录复盘和方法。归档能按类别和标签筛选，填入日期后会按年份和日期倒序展示。每条记录都有独立的详情链接。

## 打开页面

用浏览器直接打开本目录的 `index.html`。也可以在本目录运行下面的命令，再访问 <http://localhost:8000/>：

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

页面、插图和脚本都随目录提供，不依赖外部脚本、字体服务或安装步骤。

## 统一更新内容

编辑 **`content.js`** 即可。首页、栏目列表、归档和详情会自动使用同一份内容。

| 想更新的内容 | 修改的位置 |
| --- | --- |
| 站名、首页标题和介绍 | `name`、`englishName`、`heroLines`、`intro` |
| 姓名、个人简介、近期关注与联系方式 | `profile`。填写 `links` 后相应链接会启用；邮件用 `mailto:` 开头 |
| 项目与经验 | `entries`。复制一条作为模板，填写标题、摘要、标签和正文；`projects` 是项目，`notes` 是经验 |
| 日期 | `date`，填 `YYYY-MM-DD`，留空则显示在“未标日期”分组 |
| 占位标记 | 替换正式资料后，把对应的 `placeholder` 改为 `false` |

`id` 是条目的唯一标识，也是分享链接的一部分（如 `entry.html?id=first-prototype`），以免已经分享的链接失效，发布后请保持 `id` 不变。

## 页面

- `index.html`：首页和最新条目
- `projects.html` / `notes.html`：项目 / 经验列表
- `archive.html`：时间归档、类别和标签筛选
- `about.html`：个人简介和联系方式
- `entry.html?id=…`：项目或经验正文

## 设计参考

参考公开站点 [n+e's blog](https://trinkle23897.github.io/) 的标题、摘要和日期层级，以及归档与标签入口。REA 在 1440×900 的桌面视口观察首页（截图证据 `ev_c5f1f4cb8ee6ae2f1bb50ddf65aea70349f0d83e7e3ae6bd40b1c9e0b53eaaa8`）。手边档案使用原创的工作笔记插图和暖纸色视觉，栏目围绕项目过程与经验笔记组织。
