---
title: C++头文件冲突
date: 2024-02-17
创建时间: 2024-02-17
categories:
  - CPP
tags:
  - CPP
math: true
mermaid: true
---


## 禁用min、max
### 背景
- windows头文件自带max、max容易和std::min、std::max混淆，因此需要禁用windows下的min、max
### 解决方案
- 添加 NOMINMAX宏
```cpp
#define NOMINMAX
```