# LostCoder Linux Blog

一个把真正的 WebAssembly Linux 终端直接作为博客界面的 GitHub Pages 模板。
访客打开首页后，在 Linux 中使用命令阅读 Markdown 文章：

```sh
posts
show 1
blog
```

首页不是普通博客旁边附带一个 Linux 页面；Linux 终端就是整个博客。

## 本地启动

```sh
./scripts/serve.sh
```

访问 `http://localhost:8080`。首次打开可能自动刷新一次，用于通过 service
worker 启用 WebAssembly 线程所需的跨源隔离。

## 发布文章

创建文章：

```sh
npm run new:post -- my-first-post "我的第一篇文章"
```

然后编辑 `posts/my-first-post.md`。脚本会同时更新 `posts.json` 和终端读取的
`posts.txt`。文章只使用 Markdown，不需要重新编译 Linux。

提交并推送：

```sh
git add posts posts.json posts.txt
git commit -m "Publish my first post"
git push origin HEAD:main
```

GitHub Pages 构建完成后，访客运行 `posts` 和 `show N` 就能读到新文章。

## 个性化

- `config.js`：站点名称、页面标题和网络配置
- `rootfs/etc/motd`：终端启动欢迎语
- `rootfs/bin/blog`：博客帮助命令
- `rootfs/bin/about`：博客介绍
- `posts/`：Markdown 文章
- `posts.txt`：终端文章索引

修改 `rootfs/` 后运行：

```sh
./scripts/build-initramfs.sh
```

它会重新生成根目录的 `initramfs.cpio`。

## 网络与安全

- Linux 网络通过浏览器 `fetch` 发起请求
- 默认不使用第三方 CORS 代理
- DNS 默认使用 Cloudflare DNS-over-HTTPS
- `jsexec` 默认关闭，避免 guest 进程执行宿主页 JavaScript

## 来源与许可证

WebAssembly Linux 部分基于
[tombl/linux](https://github.com/tombl/linux) 和
[Mabbs/linux](https://github.com/Mabbs/linux)。

TypeScript/JavaScript 部分使用 MIT 许可证。`vmlinux.wasm` 保持
`GPL-2.0-only WITH Linux-syscall-note`；重新分发时请保留许可证与来源。
