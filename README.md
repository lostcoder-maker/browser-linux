# Browser Linux Lab

在浏览器标签页里运行的 Linux。Linux 内核和 BusyBox 均编译为
WebAssembly，终端、虚拟网卡和内存文件系统完全运行在访客设备上。

## 快速启动

```sh
./scripts/serve.sh
```

然后访问 `http://localhost:8080`。首次打开可能自动刷新一次，用于通过
service worker 启用 WebAssembly 线程所需的跨源隔离。

## 部署

整个仓库都是静态文件，可以直接发布到 GitHub Pages：

1. 推送到自己的公开 GitHub 仓库。
2. 打开 `Settings → Pages`。
3. 选择 `Deploy from a branch`、`main` 和 `/ (root)`。

也可以放到任意 HTTPS 静态服务器。能够设置响应头时，建议由服务器发送：

```text
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```

## 配置

编辑 `config.js`：

- `brand`、`title`：页面品牌。
- `dohWire`：DNS-over-HTTPS wire-format 端点。
- `corsProxy`：默认关闭。需要访问未开放 CORS 的网站时，应填写自己部署且
  做过来源限制、目标限制、内网地址阻断和限流的代理。
- `enableJsExec`：默认关闭。开启后，guest 内进程可以执行宿主页 JavaScript。

## 修改根文件系统

可编辑的根文件系统在 `rootfs/`。修改后运行：

```sh
./scripts/build-initramfs.sh
```

脚本会重新生成 `initramfs.cpio`。启动入口是 `rootfs/init`，内置网页位于
`rootfs/var/www/html/`。

## 架构与限制

- 页面通过 xterm.js 提供终端。
- `vmlinux.wasm` 是 Linux WebAssembly 内核。
- `initramfs.cpio` 包含 WebAssembly BusyBox 和内存文件系统。
- 网络包进入浏览器内的 TCP/IP 栈，HTTP(S) 最终转换为浏览器 `fetch()`。
- `http/<port>/` 通过 service worker 反向访问 guest 内的 HTTP 服务。
- 文件系统是临时的，刷新标签页后重置。
- 浏览器的 CORS、安全策略和内存上限仍然适用。

## 来源与许可证

本项目基于 [tombl/linux](https://github.com/tombl/linux) 的 WebAssembly
Linux 端口以及 [Mabbs/linux](https://github.com/Mabbs/linux) 的浏览器网络
和终端集成。

TypeScript/JavaScript 部分使用 MIT 许可证。`vmlinux.wasm` 保持
`GPL-2.0-only WITH Linux-syscall-note`；重新分发时请保留相应许可证与来源。
