# LostCoder Lab

一个 Markdown 博客与浏览器 Linux 实验环境组成的 GitHub Pages 站点。

- `/`：博客首页
- `/post.html?slug=...`：文章页
- `/archives.html`：归档
- `/linux/`：运行在浏览器内的 WebAssembly Linux

## 本地启动

```sh
./scripts/serve.sh
```

访问 `http://localhost:8080`。Linux 首次打开可能自动刷新一次，用于通过
service worker 启用 WebAssembly 线程所需的跨源隔离。

## 发布文章

运行：

```sh
npm run new:post -- my-first-post "我的第一篇文章"
```

它会创建 Markdown，并同步更新网页和终端使用的文章索引。接着编辑
`posts/my-first-post.md`，并在 `posts.json` 中完善摘要、标签和阅读时间：

```json
{
  "slug": "my-first-post",
  "title": "我的第一篇文章",
  "date": "2026-07-28",
  "summary": "文章摘要",
  "tags": ["笔记"],
  "readingTime": "3 分钟"
}
```

最后提交并推送：

```sh
git add posts posts.json posts.txt
git commit -m "Publish my first post"
git push origin HEAD:main
```

GitHub Pages 会自动更新。博客支持标题、段落、列表、引用、链接、粗体、
斜体、行内代码和代码块。

## 个性化

编辑 `site-config.js` 修改博客名称、作者、标语和简介。网站视觉样式集中在
`styles.css`。

Linux 页面配置位于 `linux/config.js`：

- `dohWire`：DNS-over-HTTPS wire-format 端点。
- `corsProxy`：默认关闭；如需使用，必须指向自己部署并做好限制的代理。
- `enableJsExec`：默认关闭，避免 guest 进程执行宿主页 JavaScript。

终端内可使用：

```sh
blog
posts
show 1
open 1
```

## 修改 Linux 根文件系统

根文件系统源码在 `rootfs/`。修改后运行：

```sh
./scripts/build-initramfs.sh
```

脚本会重新生成 `linux/initramfs.cpio`。

## 来源与许可证

WebAssembly Linux 部分基于
[tombl/linux](https://github.com/tombl/linux) 和
[Mabbs/linux](https://github.com/Mabbs/linux)。

TypeScript/JavaScript 部分使用 MIT 许可证。`linux/vmlinux.wasm` 保持
`GPL-2.0-only WITH Linux-syscall-note`；重新分发时请保留许可证与来源。
