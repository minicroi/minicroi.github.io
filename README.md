# minicroi 的笔记

## 修改内容

- 改名字、招呼语、简介或 GitHub 链接，编辑 [site.json](site.json)。保留双引号和行尾的逗号，最后一行没有逗号。
- 改文章，打开 [notes](notes) 中对应的 Markdown 文件。原来的四篇保留了各自的 `path`，请保留这行以兼容旧链接。
- 换插画，用横向图片替换 `assets/lake.jpg`。当前图片宽高比约为 3:1，左侧留给文字。颜色和排版在 `assets/style.css`。

## 写新笔记

在 GitHub 仓库选择 **Add file → Create new file**，输入文件名，例如 `notes/reading.md`，粘贴下面的内容并修改。文件名会成为网址的一部分，例如 `/notes/reading/`。标题可以改，文件名最好保持不变。

```markdown
title: 阅读时遇到的新词
date: 2026-01-15
tags: 英语, 阅读
category: 学习积累
summary: 今天读到的两个表达。

## 例句

1. **variant** 变体
    - The virus has developed a new variant.

行内公式可以写成 $x^2$。
```

标题和日期必填。日期按年、月、日填写，个位数补零。顶部信息和正文之间留一个空行。标签和分类可用中英文、数字、空格、下划线和短横线。每个标签用逗号隔开。正文支持 Markdown 表格、列表、链接和图片。仅发布可信的 Markdown，正文允许原始 HTML。

当前线上站点由 pages-static 分支发布。启用文末的自动发布配置后，提交到 main 即可更新网站。首页按日期展示最近八篇，归档显示全部。按 / 打开搜索。

## 本地预览

使用 Node.js 24 和 npm，在仓库目录运行以下命令。

```sh
npm install
npm run build
python3 -m http.server 8347 --bind 127.0.0.1 --directory dist
```

打开 <http://127.0.0.1:8347/>。修改后重新构建并刷新。也可运行 `node build.mjs --offline`，然后直接打开 `dist/index.html`。每次构建都会重新生成 dist，请把手工修改保存在源文件里。


## 发布和备份

- [线上主页](https://minicroi.github.io/) 由 [pages-static](https://github.com/minicroi/minicroi.github.io/tree/pages-static) 分支的静态文件发布。文章源文件放在 main 分支的 notes 目录。
- [原版备份](https://github.com/minicroi/minicroi.github.io/tree/archive/original-2025) 指向提交 `bc95366ba1dcc180b9a123b8e42615eb3aa7488e`。不要在这个分支上继续修改。需要恢复时，从备份创建新分支，在 Settings → Pages 中选择从新分支根目录发布。
- [自动发布配置](docs/pages.yml) 已准备好。获得工作流写入权限后，先把 Settings → Pages 的发布来源切换为 GitHub Actions，再将配置移到 `.github/workflows/pages.yml` 提交至 main。工作流会先核对远端备份，再构建和发布。
