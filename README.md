# chaosLi96.github.io

Personal homepage and technical blog powered by Hexo + Fluid.

## Write A Post

Create Markdown files under `source/_posts/`.

```md
---
title: 文章标题
date: 2023-05-30
创建时间: 2023-05-30
categories:
  - 图形学
  - 软光栅
tags:
  - C++
  - tinyrenderer
math: true
mermaid: true
---
```

Hexo reads `categories` and `tags` automatically and generates category/tag pages.
The local compatibility script also accepts the Obsidian-style `创建时间` field and uses it as the post creation date when `date` is omitted.

## Import An Obsidian Note

```powershell
npm run import:obsidian -- "G:\Code\forgejo\Code\obsidian\学习\软光栅\tinyrenderer学习\2_三角形光栅化.md"
```

The import script copies the note into `source/_posts/`, converts Obsidian image embeds to Markdown image syntax, and copies matching attachment files.

## Preview

```powershell
npm install
npm run server
```

Then open `http://localhost:4000/`.

## Build

```powershell
npm run build
```

GitHub Actions builds the site and deploys the generated `public/` folder to GitHub Pages on pushes to `master` or `main`.
