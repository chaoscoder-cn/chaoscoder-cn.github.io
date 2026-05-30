---
title: C++基础知识点
date: 2021-02-17
创建时间: 2021-02-17
categories:
  - CPP
tags:
  - CPP
math: true
mermaid: true
---

# 学习内容
## Union
`union`（联合体）是一种数据结构，它允许在同一内存位置上存储不同类型的数据，但同一时刻只能存储其中一种数据。
### 特点

1. **共享内存**：所有成员共享同一内存空间，这意味着你只能使用其中一个成员的数据。修改一个成员会影响到其他成员的值，因为它们位于相同的内存地址。
2. **节省内存**：联合体比结构体（`struct`）更节省内存，因为结构体每个成员都有自己的内存空间，而联合体只有一个内存空间。
### 样例
```cpp
  union
  {
    struct
    {
      unsigned char b, g, r, a;
    };
    unsigned char raw[4];
    unsigned int val;
  };
```


