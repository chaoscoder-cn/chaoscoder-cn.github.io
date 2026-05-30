---
title: 极空间Docker部署Quartz4终极排坑指南
date: 2026-05-22
创建时间: 2026-05-22
categories:
  - 极空间
  - quartz4
tags:
  - 私有云
math: true
mermaid: true
---

# 极空间 Docker 部署 Quartz 4 终极指南（纯本地离线单体架构）

在极空间（尤其是基于 ZFS 底层文件系统的 NAS）中部署 Quartz 4 时，常规的线上初始化流派会遭遇网络超时、Alpine 内核不兼容、以及 ZFS 目录挂载锁死（`EBUSY: resource busy or locked`）三大天坑。本方案通过“纯本地源码+抛弃 Nginx 双容器架构”实现 100% 稳定运行。

## 核心痛点与解决思路
* **网络超时：** `npx quartz create` 会无视环境变量直连海外，导致死循环。**解法：** 直接下载官方源码解压。
* **引擎不兼容 (`EBADENGINE`)：** 新版 Quartz 4 要求 Node 22+。**解法：** 升级镜像为 `node:22-alpine`。
* **执行器报错 (`unrecognized option: S`)：** Alpine 的 BusyBox 无法解析 `-S node`。**解法：** 绕过外壳脚本，直接用 `node` 执行核心 mjs 文件。
* **文件锁死 (`EBUSY`)：** ZFS 系统下 Nginx 和 Quartz 同时操作 `public` 文件夹会导致进程崩盘。**解法：** 舍弃 Nginx，直接使用 Quartz 内置的超快 Web 服务器。

## 部署步骤

### 1. 准备纯净源码
1. 在 PC 上前往 GitHub，下载 Quartz 4 的官方源码包（`v4.zip`）。
2. 在极空间中建立项目目录：`/Quartz_Wiki/src` 和 `/Quartz_Wiki/vault`。
3. 将解压后的核心文件（包含 `package.json` 等）直接上传至极空间的 `src` 目录下。
4. **关键前置：** 在 `vault` 目录中手动新建一个名为 `index.md` 的文件，随便写一行内容（否则服务器启动后首页会报 404）。

### 2. 编写 Docker Compose (YAML)
在极空间 Docker 的“自定义编排”中，新建项目并填入以下代码。注意修改为你自己的绝对路径和代理 IP：

```yaml
version: '3.8'

services:
  quartz:
    image: node:22-alpine
    container_name: quartz_wiki_server
    working_dir: /app
    ports:
      # 👇 核心改动：直接把极空间的 8099 端口交给 Quartz 的内置服务器
  - "8099:8080" 
    volumes:
    #userName需要替换为自己的用户名
  - /tmp/zfsv3/nvme12/userName/data/Files/Docker/Quartz_Wiki/src:/app
  - /tmp/zfsv3/nvme12/userName/data/Files/Docker/Quartz_Wiki/vault:/app/content
      # 移除了 www 挂载，彻底杜绝文件锁死！
    environment:
  - NODE_ENV=production
  - HTTP_PROXY=http://192.168.31.140:7897
  - HTTPS_PROXY=http://192.168.31.140:7897
    command: >
      sh -c "
      npm install --registry=https://registry.npmmirror.com &&
      echo '🚀 启动 Quartz 独立服务器...' &&
      node quartz/bootstrap-cli.mjs build --serve --port 8080
      "
    restart: unless-stopped