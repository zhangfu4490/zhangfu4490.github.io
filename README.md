# 座舱手记

[打开博客](https://zhangfu4490.github.io/) · [文章归档](https://zhangfu4490.github.io/archive.html) · [订阅 RSS](https://zhangfu4490.github.io/feed.xml)

个人技术博客，记录智能座舱、车载音频、图像采集与系统调试。默认采用深色主题，点击顶部太阳图标可切换到浅色主题。按 `/` 搜索标题、正文和标签。

## 写一篇文章

本地使用 Node.js 22 或更高版本。首次克隆仓库后运行 `npm ci` 安装 Markdown 解析器。用 UTF-8 编码新建 `posts/my-first-note.md`，文件名使用英文小写、数字和短横线。可按下方格式写作。

```markdown
---
title: 第一篇调试笔记
date: 2026-12-24
category: 车载音频
cover: audio
tags: Linux, ALSA
summary: 用一句话说明这篇文章解决的问题。
---

先介绍遇到的现象。

## 如何复现

记录条件、数据和步骤。

## 结论

说明验证结果及适用范围。
```

- `date` 填实际发布日期，格式为 `YYYY-MM-DD`。所有 `posts/` 下的 Markdown 文件都会发布，未来日期也会立刻显示。未完成的草稿请放入已忽略的 `drafts/`。
- `cover` 可填 `audio`、`camera` 或 `system`。栏目由 `category` 自动生成。二级标题会进入文章目录。
- 在正文单独一行写 `<!-- calc:audio -->` 或 `<!-- calc:camera -->` 可以插入相应的计算器。仅发布自己检查过的 Markdown，正文支持内嵌 HTML。
- 如需修改站名、署名、GitHub 用户名、简介和网址，请编辑 `site.json`。深浅主题样式在 `src/style.css`，页面模板在 `build.mjs`。

## 预览和发布

```sh
npm run build
npm test
npm run preview
```

浏览器打开 [本地预览](http://127.0.0.1:4173/)。修改后重新构建并刷新页面。按 Ctrl+C 结束预览。

确认待发布内容可以公开后，在已配置 GitHub 推送权限的本地仓库执行以下命令。

```sh
npm run deploy
```

该命令构建页面，检查内部链接、搜索索引、RSS 和站点地图，然后把文章、模板、配置、说明和生成文件提交并推送到 `origin/main`。工作区若有已暂存的更改，命令会停止以免混入提交。也可以自行构建并通过 Git 提交。

GitHub Pages 从 `main` 分支的 `/docs` 目录发布。在 GitHub 网页上单独编辑 `posts/` 中的 Markdown 后，需要拉取到本地重新构建并推送。直接修改 `docs/` 中生成的 HTML 会在下次构建时被覆盖。

[查看 Pages 发布记录](https://github.com/zhangfu4490/zhangfu4490.github.io/actions)
