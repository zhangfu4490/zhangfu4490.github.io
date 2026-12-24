# 座舱手记

[打开博客](https://zhangfu4490.github.io/) · [文章归档](https://zhangfu4490.github.io/archive.html) · [订阅 RSS](https://zhangfu4490.github.io/feed.xml)

记录智能座舱的系统设计与性能调试。首页采用黑白水墨山水，默认白底黑字，点导航栏的月亮切换到夜间主题。按 `/` 可以搜索标题、标签和正文。

## 文章与工具

[智能座舱芯片与域控联调 · 118 篇技术文章](https://zhangfu4490.github.io/posts/sa8295p-00-index.html) 按 12 个主题组织。每篇配架构图、公开案例、Python 算例和结果表。架构图保存在 `docs/assets/architecture/`。

[CPU 占用率怎么算？从单核到整机](https://zhangfu4490.github.io/posts/cpu-usage.html) 随文附带 [CPU 占用率计算器](https://zhangfu4490.github.io/posts/cpu-usage.html#cpu)。输入在浏览器本地处理，无需上传日志。计算器初始为空，点击“代入文中算例”可复算公式。

## 添加手记

本地使用 Node.js 22 或更高版本。首次克隆仓库后运行 `npm ci`。在 `posts/` 下创建 UTF-8 编码的 Markdown，文件名使用小写英文字母、数字和短横线。

- 可以沿用 [现有文章](posts/cpu-usage.md) 的文件头格式，在两行 `---` 之间填写 `title`、`date`、`category`、`tags`、`summary`。日期采用 `YYYY-MM-DD`，多个标签用逗号分隔。
- 二级标题会自动加入目录。文章按发布日期倒序排列，两个及以上分类时首页显示筛选栏。
- 在 Markdown 中单独写一行 `<!-- calc:cpu -->` 可插入计算器，每篇文章最多放一个。
- 所有 `posts/` 中的 Markdown 及其生成页面都公开可见。未发布的草稿保存在已忽略的 `drafts/`，不要在公开文章中放入原始日志或私有链接。
- 站名、简介与署名在 `site.json` 中修改。布局和样式分别在 `build.mjs` 和 `src/style.css` 中维护。

## 预览和发布

```sh
npm run build
npm test
npm run preview
```

浏览器打开 [本地预览](http://127.0.0.1:4173/)。修改后重新构建并刷新页面。按 Ctrl+C 结束预览。

确认更改可以公开后，在已配置 GitHub 推送权限的工作区执行 `npm run deploy`。这条命令会构建、检查、提交和推送。GitHub Pages 从 `main` 分支的 `/docs` 目录发布。在 GitHub 网页上单独编辑 Markdown 后，需要拉到本地重新构建并推送。直接修改生成的 HTML 会在下次构建时被覆盖。

[查看 Pages 发布记录](https://github.com/zhangfu4490/zhangfu4490.github.io/actions)

## 美术与字体

水墨山水图和书法字体子集保存在 `docs/assets/`，构建时保留。标题使用 [Ma Shan Zheng](https://github.com/googlefonts/mashanzheng)，遵循 [SIL Open Font License 1.1](docs/assets/OFL.txt)。
