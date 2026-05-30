---
title: Rendering_a_Cube
date: 2024-08-06
创建时间: 2024-08-06
categories:
  - DX
  - DirectX11Tech
tags:
  - DX11
math: true
mermaid: true
---

# 03 Rendering a Cube - 深度学习总结

> **新增内容：** 深入的技术解析、详细的PlantUML图表、GPU工作原理、性能分析、常见陷阱  

## 目录

1. [项目概述](#1-项目概述)
2. [架构分析](#2-架构分析)
3. [核心概念深入](#3-核心概念深入)
4. [初始化流程详解](#4-初始化流程详解)
5. [索引缓冲区深度解析](#5-索引缓冲区深度解析)
6. [常量缓冲区深度解析](#6-常量缓冲区深度解析)
7. [坐标变换完整流程](#7-坐标变换完整流程)
8. [动态更新与同步机制](#8-动态更新与同步机制)
9. [GPU渲染管线详解](#9-gpu渲染管线详解)
10. [内存布局与对齐](#10-内存布局与对齐)
11. [性能优化指南](#11-性能优化指南)
12. [常见问题与陷阱](#12-常见问题与陷阱)
13. [调试技巧](#13-调试技巧)
14. [学习心得与进阶方向](#14-学习心得与进阶方向)

---

## 1. 项目概述
### 1.1 项目目标与定位
**Project 03: Rendering a Cube** 是 DirectX11 图形编程学习的重要里程碑，标志着从2D平面到3D空间的跨越。本章在前两章基础上，系统性地引入了现代图形API的核心技术：
#### 新增核心技术栈
✅ **索引缓冲区（Index Buffer）**  
   - 解决顶点数据重复问题
   - 实现63.5%的内存优化
   - 为复杂模型渲染奠定基础
✅ **常量缓冲区（Constant Buffer）**  
   - CPU到GPU的高效数据传输通道
   - 支持每帧动态更新
   - 实现变换矩阵传递
✅ **3D坐标变换系统**  
   - World/View/Projection三级变换
   - 齐次坐标与透视除法
   - 列主矩阵与行主矩阵转换
✅ **动态更新机制**  
   - Map/Unmap双缓冲机制
   - CPU-GPU异步并行
   - 基于时间的动画系统
### 1.2 运行效果详解
程序启动后展示一个持续旋转的彩色立方体，具有以下特点：
#### 几何特性
- **顶点数量：** 8个独立顶点（立方体的8个角）
- **面数量：** 6个面（前后左右上下）
- **三角形：** 12个三角形（每个面2个）
- **索引总数：** 36个索引（12个三角形 × 3个顶点）
#### 视觉效果
- **颜色系统：** 8种不同颜色（黑、红、黄、绿、蓝、品红、白、青）
- **颜色插值：** GPU在三角形内部自动进行线性插值
- **动画效果：** 同时绕X轴和Y轴旋转，速度不同产生复杂运动
- **深度测试：** 正确处理前后遮挡关系
- **背面剔除：** 看不见的背面不会被渲染
#### 摄像机设置
```cpp
// 摄像机位于(0, 0, -5)，观察原点(0, 0, 0)
// 视野角度90度，透视投影
// 可视范围：nearZ=1.0 到 farZ=1000.0
```

### 1.3 核心技术对比表

| 技术点 | 说明 | 新增/改进 | 技术难度 | 重要性 |
|--------|------|-----------|----------|--------|
| **索引缓冲区** | 顶点复用，内存优化 | ✨ 新增 | ★★★☆☆ | ★★★★★ |
| **常量缓冲区** | CPU→GPU数据传输 | ✨ 新增 | ★★★★☆ | ★★★★★ |
| **D3D11_USAGE_DYNAMIC** | 动态资源更新 | ✨ 新增 | ★★★☆☆ | ★★★★☆ |
| **DrawIndexed** | 基于索引的绘制 | ✨ 新增 | ★★☆☆☆ | ★★★★★ |
| **World变换** | 物体自身变换 | ✨ 新增 | ★★★☆☆ | ★★★★★ |
| **View变换** | 摄像机视角 | ✨ 新增 | ★★★★☆ | ★★★★★ |
| **Projection变换** | 透视投影 | ✨ 新增 | ★★★★☆ | ★★★★★ |
| **矩阵转置** | 列主/行主转换 | ✨ 新增 | ★★★★★ | ★★★★☆ |
| **Map/Unmap机制** | 内存映射 | ✨ 新增 | ★★★★☆ | ★★★★☆ |
| **深度测试** | 前后遮挡判断 | 继续使用 | ★★☆☆☆ | ★★★★★ |
| **背面剔除** | 性能优化 | 继续使用 | ★★☆☆☆ | ★★★★☆ |

### 1.4 学习价值
本章是从入门到精通的关键节点，掌握后您将能够：

1. **理解现代GPU工作原理**
   - 掌握渲染管线各阶段
   - 理解CPU-GPU通信机制
   - 认识内存对齐的重要性

2. **建立3D图形思维**
   - 坐标系统转换
   - 透视与投影
   - 几何变换矩阵

3. **为后续学习铺路**
   - 第4章：摄像机类封装
   - 第7章：光照系统
   - 第19章：模型加载
   - 第20章：实例化渲染

### 1.5 技术路线图
```
Project 01: 初始化
    ↓
Project 02: 三角形 (顶点缓冲区)
    ↓
Project 03: 立方体 ← 【当前章节】
    ├─ 索引缓冲区
    ├─ 常量缓冲区
    └─ 坐标变换
    ↓
Project 04: 摄像机
    ↓
Project 07: 光照系统
    ↓
Project 09: 纹理映射
    ↓
后续高级章节...
```

---

## 2. 架构分析
### 2.1 类图结构
**完整的类结构图：**

![](./01-%E7%B1%BB%E5%9B%BE%E7%BB%93%E6%9E%84.png)

> 📊 **图表说明：** 上图展示了GameApp类的完整结构，包括继承关系、成员变量、方法以及与DirectX11接口的关联关系。彩色标注突出了新增的关键功能。

**GameApp** 继承自 **D3DApp**，管理渲染所需的所有资源：
#### 资源管理层次

```
D3DApp (基类)
├── D3D设备管理
│   ├── m_pd3dDevice (创建资源)
│   ├── m_pd3dImmediateContext (执行命令)
│   ├── m_pSwapChain (交换链)
│   ├── m_pRenderTargetView (颜色缓冲)
│   └── m_pDepthStencilView (深度缓冲)
└── 窗口管理
    ├── m_ClientWidth, m_ClientHeight
    └── AspectRatio()

GameApp (派生类)
├── 几何资源
│   ├── m_pVertexBuffer (8个顶点)
│   ├── m_pIndexBuffer (36个索引) ✨
│   └── m_pVertexLayout (输入布局)
├── 着色器资源
│   ├── m_pVertexShader (顶点着色器)
│   └── m_pPixelShader (像素着色器)
└── 常量数据 ✨
    ├── m_pConstantBuffer (GPU端)
    └── m_CBuffer (CPU端副本)
```

#### 数据结构详解
**VertexPosColor 结构：**
```cpp
struct VertexPosColor
{
    DirectX::XMFLOAT3 pos;      // 位置：12 bytes (3×4)
    DirectX::XMFLOAT4 color;    // 颜色：16 bytes (4×4)
    // 总大小：28 bytes
    
    static const D3D11_INPUT_ELEMENT_DESC inputLayout[2];
    // [0]: "POSITION", DXGI_FORMAT_R32G32B32_FLOAT, 偏移0
    // [1]: "COLOR", DXGI_FORMAT_R32G32B32A32_FLOAT, 偏移12
};
```

**内存布局可视化：**
```
偏移:  0  1  2  3  4  5  6  7  8  9  10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27
      [pos.x    ] [pos.y    ] [pos.z    ]  [color.r  ] [color.g  ] [color.b  ] [color.a  ]
类型:  float      float      float      float      float      float      float
```

**ConstantBuffer 结构：**
```cpp
struct ConstantBuffer
{
    DirectX::XMMATRIX world;    // 世界矩阵：64 bytes (4×4×4)
    DirectX::XMMATRIX view;     // 观察矩阵：64 bytes
    DirectX::XMMATRIX proj;     // 投影矩阵：64 bytes
    // 总大小：192 bytes = 16×12 (符合16字节对齐)
};
```

**矩阵内存布局：**
```
XMMATRIX (4×4 float):
[m00 m01 m02 m03]  ← 第一行，16 bytes
[m10 m11 m12 m13]  ← 第二行，16 bytes
[m20 m21 m22 m23]  ← 第三行，16 bytes
[m30 m31 m32 m33]  ← 第四行，16 bytes
总共：64 bytes

ConstantBuffer布局:
[0-63]:    world矩阵
[64-127]:  view矩阵
[128-191]: proj矩阵
```

### 2.2 渲染管线配置图
**DirectX11完整渲染管线：**

![](./02-GPU%E6%B8%B2%E6%9F%93%E7%AE%A1%E7%BA%BF.png)

> 📊 **图表说明：** 此图展示了DirectX11渲染管线的7个阶段，从输入装配器到输出合并器的完整数据流。紫色方框代表可编程阶段，蓝色代表固定功能阶段。

#### 管线各阶段详解

| 阶段 | 功能 | 输入 | 输出 | 可编程 |
|------|------|------|------|--------|
| **输入装配器(IA)** | 读取顶点和索引数据 | 缓冲区 | 顶点 | 否 |
| **顶点着色器(VS)** | 坐标变换、顶点计算 | 顶点 | 变换后顶点 | ✓是 |
| **几何着色器(GS)** | 生成/销毁图元 | 图元 | 图元 | 是(未用) |
| **流输出(SO)** | 输出到缓冲区 | 图元 | 缓冲区 | 否(未用) |
| **光栅化器(RS)** | 转换为像素、插值 | 图元 | 像素片段 | 否 |
| **像素着色器(PS)** | 计算像素颜色 | 片段 | 颜色 | ✓是 |
| **输出合并器(OM)** | 深度测试、混合 | 颜色+深度 | 帧缓冲 | 否 |

#### 本项目使用的管线阶段
```
[顶点缓冲区:8个顶点] ──┐
                         ├──> [输入装配器IA]
[索引缓冲区:36个索引] ──┘      ↓ 组装三角形
[输入布局:POSITION+COLOR] ────>  ↓
                                 ↓
                          [顶点着色器VS] <─── [常量缓冲区:W,V,P]
                                 ↓ 坐标变换
                                 ↓
                          [光栅化器RS]
                                 ↓ 插值颜色
                                 ↓
                          [像素着色器PS]
                                 ↓ 输出颜色
                                 ↓
                          [输出合并器OM] <─── [深度缓冲区]
                                 ↓ 深度测试
                                 ↓
                          [渲染目标RTV] ──> 屏幕显示
```

### 2.3 主要执行流程

**完整的初始化流程图：**

![](./03-%E5%88%9D%E5%A7%8B%E5%8C%96%E6%B5%81%E7%A8%8B.png)

> 📊 **图表说明：** 此活动图详细描述了从程序启动到资源绑定的完整初始化过程。蓝色分区表示基础初始化，紫色分区表示着色器加载，绿色分区表示资源创建（包括新增的索引缓冲区、常量缓冲区）。

#### 初始化阶段详细步骤
**1. D3DApp::Init() - 设备初始化**
```cpp
// 步骤1.1: 创建D3D11设备和设备上下文
D3D11CreateDeviceAndSwapChain(
    nullptr,                    // 使用默认适配器
    D3D_DRIVER_TYPE_HARDWARE,   // 硬件加速
    nullptr,                    // 软件光栅化器(不使用)
    createDeviceFlags,          // 调试标志
    featureLevels,              // 支持的特性级别
    &m_pd3dDevice,              // 输出: 设备
    &m_pd3dImmediateContext,    // 输出: 设备上下文
    &m_pSwapChain              // 输出: 交换链
);

// 步骤1.2: 创建渲染目标视图
m_pSwapChain->GetBuffer(0, &backBuffer);
m_pd3dDevice->CreateRenderTargetView(backBuffer, nullptr, &m_pRenderTargetView);

// 步骤1.3: 创建深度模板缓冲区
D3D11_TEXTURE2D_DESC depthStencilDesc;
depthStencilDesc.Format = DXGI_FORMAT_D24_UNORM_S8_UINT;  // 24位深度+8位模板
m_pd3dDevice->CreateTexture2D(&depthStencilDesc, nullptr, &depthStencilBuffer);
m_pd3dDevice->CreateDepthStencilView(depthStencilBuffer, nullptr, &m_pDepthStencilView);

// 步骤1.4: 绑定渲染目标
m_pd3dImmediateContext->OMSetRenderTargets(1, &m_pRenderTargetView, m_pDepthStencilView);

// 步骤1.5: 设置视口
D3D11_VIEWPORT vp;
vp.TopLeftX = 0; vp.TopLeftY = 0;
vp.Width = m_ClientWidth; vp.Height = m_ClientHeight;
vp.MinDepth = 0.0f; vp.MaxDepth = 1.0f;
m_pd3dImmediateContext->RSSetViewports(1, &vp);
```

**2. GameApp::InitEffect() - 着色器加载**
```cpp
// 步骤2.1: 加载顶点着色器
ComPtr<ID3DBlob> vsBlob;
CreateShaderFromFile(L"HLSL\\Cube_VS.cso", L"HLSL\\Cube_VS.hlsl", 
    "VS", "vs_5_0", vsBlob.GetAddressOf());
m_pd3dDevice->CreateVertexShader(
    vsBlob->GetBufferPointer(),  // 字节码
    vsBlob->GetBufferSize(),     // 大小
    nullptr,                     // 类链接器(不使用)
    m_pVertexShader.GetAddressOf()
);

// 步骤2.2: 创建输入布局(必须使用VS字节码!)
m_pd3dDevice->CreateInputLayout(
    VertexPosColor::inputLayout,        // 布局描述
    ARRAYSIZE(VertexPosColor::inputLayout), // 元素数量
    vsBlob->GetBufferPointer(),         // VS字节码(验证兼容性)
    vsBlob->GetBufferSize(),
    m_pVertexLayout.GetAddressOf()
);

// 步骤2.3: 加载像素着色器
ComPtr<ID3DBlob> psBlob;
CreateShaderFromFile(L"HLSL\\Cube_PS.cso", L"HLSL\\Cube_PS.hlsl",
    "PS", "ps_5_0", psBlob.GetAddressOf());
m_pd3dDevice->CreatePixelShader(
    psBlob->GetBufferPointer(),
    psBlob->GetBufferSize(),
    nullptr,
    m_pPixelShader.GetAddressOf()
);
```

**3. GameApp::InitResource() - 资源创建**

详见第4章详细说明。

#### 更新阶段（每帧）

**每帧的渲染循环时序：**

![](./04-%E6%B8%B2%E6%9F%93%E5%BE%AA%E7%8E%AF%E6%97%B6%E5%BA%8F%E5%9B%BE.png)

> 📊 **图表说明：** 时序图展示了CPU和GPU在每一帧中的交互过程，包括常量缓冲区的Map/Unmap操作、渲染命令的提交以及双缓冲机制的工作原理。彩色的参与者区分了不同的组件（CPU、API、GPU），黄色背景的注释框提供了关键性能数据。

**UpdateScene(float dt):**
```cpp
void GameApp::UpdateScene(float dt)
{
    // 1. 累加旋转角度(基于时间)
    static float phi = 0.0f, theta = 0.0f;
    phi += 0.3f * dt;      // X轴旋转: 约17.2度/秒
    theta += 0.37f * dt;   // Y轴旋转: 约21.2度/秒
    
    // 2. 计算新的世界矩阵
    m_CBuffer.world = XMMatrixTranspose(
        XMMatrixRotationX(phi) * XMMatrixRotationY(theta)
    );
    
    // 3. 映射GPU内存
    D3D11_MAPPED_SUBRESOURCE mappedData;
    m_pd3dImmediateContext->Map(
        m_pConstantBuffer.Get(),      // 要映射的资源
        0,                             // 子资源索引
        D3D11_MAP_WRITE_DISCARD,      // 丢弃旧数据
        0,                             // 标志
        &mappedData                    // 返回的指针
    );
    
    // 4. 拷贝数据到GPU
    memcpy_s(
        mappedData.pData,              // 目标: GPU内存
        sizeof(m_CBuffer),             // 192 bytes
        &m_CBuffer,                    // 源: CPU内存
        sizeof(m_CBuffer)
    );
    
    // 5. 解除映射
    m_pd3dImmediateContext->Unmap(m_pConstantBuffer.Get(), 0);
}
```

#### 绘制阶段（每帧）
**DrawScene():**
```cpp
void GameApp::DrawScene()
{
    // 1. 清空颜色缓冲区
    float black[4] = { 0.0f, 0.0f, 0.0f, 1.0f };
    m_pd3dImmediateContext->ClearRenderTargetView(
        m_pRenderTargetView.Get(), black
    );
    
    // 2. 清空深度模板缓冲区
    m_pd3dImmediateContext->ClearDepthStencilView(
        m_pDepthStencilView.Get(),
        D3D11_CLEAR_DEPTH | D3D11_CLEAR_STENCIL,
        1.0f,  // 深度清除值(最远)
        0      // 模板清除值
    );
    
    // 3. 绘制立方体
    m_pd3dImmediateContext->DrawIndexed(
        36,    // IndexCount: 绘制36个索引(12个三角形)
        0,     // StartIndexLocation: 从索引0开始
        0      // BaseVertexLocation: 顶点偏移
    );
    
    // 4. 呈现到屏幕
    m_pSwapChain->Present(
        0,     // SyncInterval: 0=立即呈现, 1=垂直同步
        0      // Flags
    );
}
```

### 2.4 数据流向图
```
CPU端                           GPU端
┌──────────────────┐           ┌──────────────────┐
│  vertices[8]     │ ─创建───> │ m_pVertexBuffer  │
│  (224 bytes)     │           │ (IMMUTABLE)      │
└──────────────────┘           └─────────┬────────┘
                                         │
┌──────────────────┐           ┌─────────▼────────┐
│  indices[36]     │ ─创建───> │ m_pIndexBuffer   │
│  (144 bytes)     │           │ (IMMUTABLE)      │
└──────────────────┘           └─────────┬────────┘
                                        │
┌──────────────────┐                     │
│  m_CBuffer       │                     │
│  (CPU副本)       │                     │
│  ├─ world        │                     │
│  ├─ view         │                     │
│  └─ proj         │                     ▼
│  (192 bytes)     │           ┌──────────────────┐
└────────┬─────────┘           │  输入装配器(IA)   │
         │                     └─────────┬────────┘
         │ 每帧Map/Unmap                  │
         ▼                               ▼
┌──────────────────┐           ┌──────────────────┐
│ GPU内存块A/B     │            │  顶点着色器(VS)  │
│ (双缓冲)         │ ─读取───>  │  ├─ 变换坐标     │
│ m_pConstantBuffer│           │  └─ 传递颜色     │
│ (DYNAMIC)        │           └─────────┬────────┘
└──────────────────┘                     │
                                        ▼
                               ┌──────────────────┐
                               │  光栅化器(RS)    │
                               │  ├─ 透视除法     │
                               │  ├─ 裁剪         │
                               │  ├─ 背面剔除     │
                               │  └─ 颜色插值     │
                               └─────────┬────────┘
                                         │
                                         ▼
                               ┌──────────────────┐
                               │  像素着色器(PS)  │
                               │  └─ 输出颜色     │
                               └─────────┬────────┘
                                         │
                                         ▼
                               ┌──────────────────┐
                               │  输出合并器(OM)  │
                               │  ├─ 深度测试     │
                               │  └─ 写入帧缓冲   │
                               └─────────┬────────┘
                                         │
                                         ▼
                               ┌──────────────────┐
                               │  屏幕显示        │
                               └──────────────────┘
```

---

## 3. 核心概念深入
### 3.1 索引缓冲区 (Index Buffer) 完全指南
**索引缓冲区与顶点缓冲区的关系：**

![](./05-%E7%B4%A2%E5%BC%95%E7%BC%93%E5%86%B2%E5%8C%BA%E5%86%85%E5%AD%98%E5%B8%83%E5%B1%80.png)

> 📊 **图表说明：** 此图展示了8个顶点和36个索引的完整内存布局，每个顶点都用其对应的真实RGB颜色标识（黑/红/黄/绿/蓝/品红/白/青）。立方体3D示意图帮助理解顶点在空间中的位置，分析框展示了内存优化的具体数据和索引绘制流程的伪代码。

#### 3.1.1 为什么需要索引缓冲区？
**问题分析：**
绘制立方体需要：
- **6个面** × **2个三角形/面** × **3个顶点/三角形** = **36个顶点**

但立方体实际只有 **8个不同的顶点**！
**数据重复度计算：**
```
平均每个顶点被使用次数 = 36 / 8 = 4.5 次
数据冗余率 = (36 - 8) / 36 = 77.8%
```
**示例：顶点0被4个三角形共享**
```
顶点0 (-1, -1, -1) 被使用在:
├─ 正面三角形1: (0, 1, 2)
├─ 正面三角形2: (2, 3, 0)
├─ 左面三角形2: (1, 0, 4)
└─ 底面三角形1: (4, 0, 3)
```

#### 3.1.2 索引缓冲区解决方案
**方案对比：**

| 对比项         | 无索引方案(Draw)          | 索引方案(DrawIndexed) |
| ----------- | -------------------- | ----------------- |
| **顶点数据量**   | 36个顶点 × 28B = 1,008B | 8个顶点 × 28B = 224B |
| **索引数据量**   | 0                    | 36个索引 × 4B = 144B |
| **总内存**     | 1,008 bytes          | 368 bytes         |
| **节省**      | -                    | **63.5%** ✓       |
| **顶点缓存命中率** | 低(0%)                | 高(约77%) ✓         |
| **适用场景**    | 简单图形、粒子              | 复杂模型 ✓            |

**实际代码对比：**
```cpp
// ❌ 方案1: 不使用索引(低效)
VertexPosColor vertices[36] = {
    // 正面三角形1
    {(-1,-1,-1), 黑色},  // 顶点0
    {(-1,+1,-1), 红色},  // 顶点1
    {(+1,+1,-1), 黄色},  // 顶点2
    // 正面三角形2
    {(+1,+1,-1), 黄色},  // 顶点2 重复!
    {(+1,-1,-1), 绿色},  // 顶点3
    {(-1,-1,-1), 黑色},  // 顶点0 重复!
    // ... 其他30个顶点,大量重复
};
m_pd3dImmediateContext->Draw(36, 0);

// ✓ 方案2: 使用索引(高效)
VertexPosColor vertices[8] = {
    {(-1,-1,-1), 黑色},  // 0
    {(-1,+1,-1), 红色},  // 1
    {(+1,+1,-1), 黄色},  // 2
    {(+1,-1,-1), 绿色},  // 3
    {(-1,-1,+1), 蓝色},  // 4
    {(-1,+1,+1), 品红},  // 5
    {(+1,+1,+1), 白色},  // 6
    {(+1,-1,+1), 青色}   // 7
};
DWORD indices[36] = {
    0,1,2, 2,3,0,  // 正面: 复用顶点0,1,2,3
    4,5,1, 1,0,4,  // 左面: 复用顶点0,1,4,5
    // ... 其他24个索引
};
m_pd3dImmediateContext->DrawIndexed(36, 0, 0);
```

#### 3.1.3 立方体拓扑结构详解
**3D空间中的顶点位置：**
```
      +Y(上)
    ^
    |    /+Z(远 / 屏幕内)
    |   /
    |  /
    | /
    |/
    +------------ > +X(右)
    (近 / 屏幕外)
  
          (1, 1, 1)
      5 ________ 6
      /|       /|
     / |      / |
     1/__|_____/2 | 
    | 4|_____|__| 7  (1, -1, 1)
    |  /     |  /
    | /      | /
    |/_______|/
    0        3
  (-1,-1,-1)  (1,-1,-1)


坐标系：右手坐标系
X轴：左(-1) → 右(+1)
Y轴：下(-1) → 上(+1)
Z轴：前(-1) → 后(+1)
```

**顶点定义（代码中的顺序）：**
```cpp
顶点索引  坐标(X,Y,Z)        颜色(RGBA)      位置描述
   0    (-1,-1,-1)      (0,0,0,1) 黑     左下前
   1    (-1,+1,-1)      (1,0,0,1) 红     左上前
   2    (+1,+1,-1)      (1,1,0,1) 黄     右上前
   3    (+1,-1,-1)      (0,1,0,1) 绿     右下前
   4    (-1,-1,+1)      (0,0,1,1) 蓝     左下后
   5    (-1,+1,+1)      (1,0,1,1) 品红   左上后
   6    (+1,+1,+1)      (1,1,1,1) 白     右上后
   7    (+1,-1,+1)      (0,1,1,1) 青     右下后
```

#### 3.1.4 索引组织与绘制顺序
**完整索引表：**
```cpp
DWORD indices[36] = {
    // 正面 (Z = -1)：看向-Z方向
    0, 1, 2,  // 三角形1: 左下 → 左上 → 右上 (顺时针✓)
    2, 3, 0,  // 三角形2: 右上 → 右下 → 左下 (顺时针✓)
    
    // 左面 (X = -1)：看向-X方向
    4, 5, 1,  // 三角形1
    1, 0, 4,  // 三角形2
    
    // 顶面 (Y = +1)：看向+Y方向
    1, 5, 6,  // 三角形1
    6, 2, 1,  // 三角形2
    
    // 背面 (Z = +1)：看向+Z方向
    7, 6, 5,  // 三角形1
    5, 4, 7,  // 三角形2
    
    // 右面 (X = +1)：看向+X方向
    3, 2, 6,  // 三角形1
    6, 7, 3,  // 三角形2
    
    // 底面 (Y = -1)：看向-Y方向
    4, 0, 3,  // 三角形1
    3, 7, 4   // 三角形2
};
```

**为什么必须顺时针？**

```
从正面看：
      1______2
      |    / |
      |  /   |
      |/_____|
      0      3

三角形1: 0→1→2 (顺时针) ✓ 正面，渲染
三角形2: 2→3→0 (顺时针) ✓ 正面，渲染

从背面看（假设透视）：
同样的三角形现在是逆时针排列
→ 被判定为背面
→ 背面剔除(Backface Culling)丢弃
→ 节省50%像素处理！
```

#### 3.1.5 DrawIndexed 执行流程详解
**DrawIndexed调用：**
```cpp
m_pd3dImmediateContext->DrawIndexed(
    36,    // IndexCount: 要绘制的索引数量
    0,     // StartIndexLocation: 从哪个索引开始
    0      // BaseVertexLocation: 顶点索引的基础偏移
);
```

**GPU执行过程（伪代码）：**
```cpp
void DrawIndexed(uint indexCount, uint startIndex, int baseVertex)
{
    for (uint i = startIndex; i < startIndex + indexCount; i += 3)
    {
        // 步骤1: 获取3个索引
        uint idx0 = indexBuffer[i + 0] + baseVertex;
        uint idx1 = indexBuffer[i + 1] + baseVertex;
        uint idx2 = indexBuffer[i + 2] + baseVertex;
        
        // 步骤2: 通过索引获取顶点数据
        Vertex v0 = vertexBuffer[idx0];
        Vertex v1 = vertexBuffer[idx1];
        Vertex v2 = vertexBuffer[idx2];
        
        // 步骤3: 执行顶点着色器
        VSOutput out0 = VertexShader(v0);
        VSOutput out1 = VertexShader(v1);
        VSOutput out2 = VertexShader(v2);
        
        // 步骤4: 背面剔除测试
        if (IsFrontFacing(out0, out1, out2))
        {
            // 步骤5: 光栅化
            RasterizeTriangle(out0, out1, out2);
        }
    }
}
```

#### 3.1.6 顶点缓存优化原理

**现代GPU的顶点缓存：**
GPU维护一个最近访问顶点的缓存（通常16-32个顶点）
**缓存命中示例：**
```
绘制三角形序列：
T0: (0, 1, 2)  → 缓存: [0, 1, 2]        缓存未命中:3次
T1: (2, 3, 0)  → 缓存: [0, 1, 2, 3]    缓存命中:2次 (0,2)
T2: (4, 5, 1)  → 缓存: [0, 1, 2, 3, 4, 5]  缓存命中:1次 (1)
...

总缓存命中率 ≈ 70-80%
→ 减少显存读取
→ 提升性能约2-3倍！
```

**优化建议：**
1. **相邻三角形共享顶点**
2. **使用mesh优化工具** (如DirectX Mesh Optimizer)
3. **索引顺序很重要！**

**不好的索引顺序（随机）：**
```cpp
// 糟糕的顺序：相邻三角形不共享顶点
indices[] = {
    0,1,2,   // 面1
    10,11,12,  // 面6 (跳跃)
    3,4,5,   // 面2
    13,14,15,  // 面5 (跳跃)
    // 缓存命中率低!
};
```

**好的索引顺序（本项目）：**
```cpp
// 优秀的顺序：同一面的三角形相邻
indices[] = {
    0,1,2, 2,3,0,  // 正面完整
    4,5,1, 1,0,4,  // 左面完整，共享顶点0,1
    1,5,6, 6,2,1,  // 顶面完整，共享顶点1,2
    // 缓存命中率高!
};
```

#### 3.1.7 索引格式选择
**可用格式：**

| 格式 | 大小 | 最大索引值 | 使用场景 |
|------|------|------------|----------|
| **DXGI_FORMAT_R16_UINT** | 2 bytes | 65,535 | 小型模型 (推荐) |
| **DXGI_FORMAT_R32_UINT** | 4 bytes | 4,294,967,295 | 大型模型 |

**本项目使用R32_UINT：**
```cpp
m_pd3dImmediateContext->IASetIndexBuffer(
    m_pIndexBuffer.Get(),
    DXGI_FORMAT_R32_UINT,  // 32位索引
    0                       // 偏移量
);
```

**选择建议：**
```
顶点数 < 65,536:
  使用 R16_UINT
  ├─ 节省50%索引缓冲区内存
  ├─ 减少内存带宽占用
  └─ 性能略优

顶点数 ≥ 65,536:
  必须使用 R32_UINT
  └─ 唯一选择
```

**内存对比（1000个三角形 = 3000个索引）：**
```
R16_UINT: 3000 × 2 = 6,000 bytes (5.86 KB)
R32_UINT: 3000 × 4 = 12,000 bytes (11.72 KB)
节省: 50%
```

### 3.2 常量缓冲区 (Constant Buffer) 深度解析
**Map/Unmap双缓冲更新机制：**

![](./06-%E5%B8%B8%E9%87%8F%E7%BC%93%E5%86%B2%E5%8C%BA%E6%9B%B4%E6%96%B0%E6%9C%BA%E5%88%B6.png)

> 📊 **图表说明：** 这个详细的时序图展示了常量缓冲区的Map/Unmap双缓冲机制。绿色代表CPU，黄色代表Map API，紫色代表GPU。注意观察Block A和Block B的切换过程，以及CPU和GPU如何并行工作而无需等待同步。底部的内存布局说明了为什么需要矩阵转置。

#### 3.2.1 什么是常量缓冲区？
**定义：**
常量缓冲区是一种特殊的GPU资源，用于存储**在一次绘制调用中保持不变**但**在不同绘制间可能改变**的数据。
**"常量"的含义：**
```
对于单次DrawCall而言:
├─ 所有顶点看到相同的world/view/proj矩阵
└─ 因此称为"常量"

对于不同帧而言:
├─ world矩阵每帧都在改变(旋转动画)
└─ 因此需要动态更新
```

#### 3.2.2 常量缓冲区 vs 其他数据传递方式

| 方式 | 更新频率 | 数据大小 | 性能 | 使用场景 |
|------|----------|----------|------|----------|
| **常量缓冲区** | 每帧/每物体 | 64KB以内 | ★★★★★ | 变换矩阵、光照参数 |
| **顶点属性** | 静态 | 任意 | ★★★★☆ | 位置、颜色、UV |
| **纹理采样** | 静态 | 任意 | ★★★☆☆ | 大量查找表数据 |
| **StructuredBuffer** | 任意 | 任意 | ★★★★☆ | 大量对象数据 |
| **根常量(DX12)** | 每DrawCall | 64 bytes | ★★★★★ | 极少量数据 |

#### 3.2.3 Usage类型详解

**D3D11_USAGE枚举：**

| Usage | CPU读 | CPU写 | GPU读 | GPU写 | 更新方式 | 典型用途 |
|-------|-------|-------|-------|-------|----------|----------|
| **IMMUTABLE** | ✗ | ✗ | ✓ | ✗ | 创建时一次 | 静态网格 |
| **DEFAULT** | ✗ | ✗ | ✓ | ✓ | UpdateSubresource | 偶尔更新 |
| **DYNAMIC** | ✗ | ✓ | ✓ | ✗ | Map/Unmap | 每帧更新 ✓ |
| **STAGING** | ✓ | ✓ | ✓ | ✓ | Map/Unmap | CPU-GPU传输 |

**本项目选择DYNAMIC的原因：**
```cpp
D3D11_BUFFER_DESC cbd;
cbd.Usage = D3D11_USAGE_DYNAMIC;        // 允许CPU频繁写入
cbd.CPUAccessFlags = D3D11_CPU_ACCESS_WRITE;  // CPU只写
cbd.BindFlags = D3D11_BIND_CONSTANT_BUFFER;

// 优势:
// 1. 每帧更新world矩阵 → DYNAMIC最优
// 2. Map/Unmap高效，无需同步等待
// 3. GPU自动管理双缓冲
```

**性能对比测试：**
```
测试：每帧更新192字节常量缓冲区

DYNAMIC + Map(WRITE_DISCARD):
  CPU耗时: ~0.01ms
  GPU等待: 0ms (无阻塞)
  ★★★★★ 推荐

DEFAULT + UpdateSubresource:
  CPU耗时: ~0.05ms
  GPU等待: ~0.1ms (可能阻塞)
  ★★★☆☆ 不推荐用于高频更新

重建缓冲区(CreateBuffer):
  CPU耗时: ~0.5ms
  GPU等待: ~1ms
  ★☆☆☆☆ 绝对不要这么做!
```

#### 3.2.4 Map/Unmap机制深入

**Map的4种模式：**
```cpp
enum D3D11_MAP {
    D3D11_MAP_READ,                // CPU读GPU数据
    D3D11_MAP_WRITE,               // CPU写,保留旧数据
    D3D11_MAP_READ_WRITE,          // CPU读写
    D3D11_MAP_WRITE_DISCARD,       // CPU写,丢弃旧数据 ✓
    D3D11_MAP_WRITE_NO_OVERWRITE   // CPU写,不覆盖正在使用的部分
};
```

**WRITE_DISCARD详解：**
```
时间线：
帧N:   [GPU使用Block A渲染]
         ↓
帧N+1:  CPU: Map(WRITE_DISCARD)
         ├─> GPU返回Block B (新内存)
         ├─> CPU写入新数据到Block B
         └─> Unmap()
         ↓
        [GPU使用Block B渲染]
        [Block A现在空闲,可复用]

关键点：
• CPU永远不会等待GPU
• GPU永远不会等待CPU
• 自动管理的双缓冲机制
```

**完整Map/Unmap示例：**
```cpp
// 1. 准备要更新的数据
m_CBuffer.world = XMMatrixTranspose(newWorldMatrix);

// 2. Map - 获取GPU内存指针
D3D11_MAPPED_SUBRESOURCE mappedData;
HRESULT hr = m_pd3dImmediateContext->Map(
    m_pConstantBuffer.Get(),     // 资源
    0,                            // 子资源索引
    D3D11_MAP_WRITE_DISCARD,     // 模式
    0,                            // MapFlags(通常为0)
    &mappedData                   // 输出:内存指针
);

if (SUCCEEDED(hr))
{
    // 3. 拷贝数据
    //    注意：mappedData.pData可能未对齐，使用memcpy_s更安全
    memcpy_s(
        mappedData.pData,         // 目标
        sizeof(ConstantBuffer),   // 目标大小
        &m_CBuffer,               // 源
        sizeof(ConstantBuffer)    // 源大小
    );
    
    // 4. Unmap - 提交更改
    m_pd3dImmediateContext->Unmap(
        m_pConstantBuffer.Get(),
        0
    );
}
```

**常见错误：**
```cpp
// ❌ 错误1: 忘记Unmap
Map(...);
memcpy(...);
// 忘记Unmap! → 资源永久锁定,后续Map会失败!

// ❌ 错误2: Unmap后继续访问
Map(..., &mappedData);
memcpy(...);
Unmap(...);
mappedData.pData[0] = 1.0f;  // 错误!已经Unmap,指针无效!

// ❌ 错误3: 跨帧保持Map
Map(..., &mappedData);  // 帧N
// ... 渲染 ...
// 帧N+1
memcpy(...);  // 错误!不能跨帧保持Map状态
Unmap(...);

// ✓ 正确: 每次更新都Map-修改-Unmap
void UpdateConstantBuffer()
{
    Map(..., &mappedData);
    memcpy(...);
    Unmap(...);
}  // 在同一作用域内完成
```

#### 3.2.5 HLSL端的常量缓冲区

**C++端定义：**
```cpp
struct ConstantBuffer {
    XMMATRIX world;  // 偏移0,  大小64
    XMMATRIX view;   // 偏移64, 大小64
    XMMATRIX proj;   // 偏移128,大小64
};  // 总大小192字节
```

**HLSL端定义：**
```hlsl
cbuffer ConstantBuffer : register(b0)
{
    matrix g_World;  // 对应 C++的world
    matrix g_View;   // 对应 C++的view
    matrix g_Proj;   // 对应 C++的proj
}
```

**register说明：**
```
register(b0):
  ├─ 'b' = constant Buffer
  ├─ '0' = slot 0
  └─ 对应C++的 VSSetConstantBuffers(0, ...)

其他类型:
  • register(t0) = Texture/StructuredBuffer
  • register(s0) = Sampler
  • register(u0) = UAV (Unordered Access View)
```

**多个常量缓冲区：**
```hlsl
// HLSL
cbuffer PerFrame : register(b0) {
    matrix g_View;
    matrix g_Proj;
}

cbuffer PerObject : register(b1) {
    matrix g_World;
}

// C++
m_pd3dImmediateContext->VSSetConstantBuffers(0, 1, &m_pPerFrameCB);
m_pd3dImmediateContext->VSSetConstantBuffers(1, 1, &m_pPerObjectCB);
```

### 3.3 DrawIndexed vs Draw

**API对比：**

```cpp
// Draw - 直接绘制顶点
void Draw(
    UINT VertexCount,          // 顶点数量
    UINT StartVertexLocation   // 起始顶点
);

// DrawIndexed - 基于索引绘制
void DrawIndexed(
    UINT IndexCount,           // 索引数量
    UINT StartIndexLocation,   // 起始索引
    INT  BaseVertexLocation    // 顶点基础偏移
);
```

**参数详解：**

```cpp
// 示例1: 绘制整个立方体
DrawIndexed(36, 0, 0);
// IndexCount=36: 绘制36个索引(12个三角形)
// StartIndexLocation=0: 从索引数组的第0个元素开始
// BaseVertexLocation=0: 索引值不加偏移

// 示例2: 只绘制前3个面(18个索引)
DrawIndexed(18, 0, 0);

// 示例3: 绘制后3个面
DrawIndexed(18, 18, 0);
//          ↑   ↑
//          |   从第18个索引开始
//          绘制18个索引

// 示例4: 使用BaseVertexLocation
// 假设有两个立方体数据连续存储在同一个顶点缓冲区
DrawIndexed(36, 0, 0);   // 绘制第一个立方体(顶点0-7)
DrawIndexed(36, 0, 8);   // 绘制第二个立方体(顶点8-15)
//                  ↑
//                  索引值会加上8
//                  indices[i] + 8
```

**性能对比：**

| 场景 | Draw | DrawIndexed | 性能差异 |
|------|------|-------------|----------|
| 立方体(36顶点) | 1008B顶点数据 | 224B顶点+144B索引 | **DrawIndexed快2.7倍** |
| 球体(1000三角形) | 87KB | 30KB | **DrawIndexed快2.9倍** |
| 人物模型(10000三角形) | 820KB | 280KB | **DrawIndexed快2.9倍** |

**使用建议：**
```
使用Draw的场景：
✓ 粒子系统(每个粒子独立)
✓ 程序生成的几何(无顶点复用)
✓ 三角形汤(Triangle Soup)
✓ 顶点数量很少(<10个)

使用DrawIndexed的场景：
✓ 网格模型(大部分情况) ← 本项目
✓ 地形
✓ UI矩形(可复用4个顶点)
✓ 任何有顶点共享的几何
```

---

## 4. 初始化流程
### 4.1 InitEffect() - 着色器初始化
```cpp
bool GameApp::InitEffect()
{
    ComPtr<ID3DBlob> blob;

    // 1. 创建顶点着色器
    HR(CreateShaderFromFile(L"HLSL\\Cube_VS.cso", L"HLSL\\Cube_VS.hlsl", 
        "VS", "vs_5_0", blob.ReleaseAndGetAddressOf()));
    HR(m_pd3dDevice->CreateVertexShader(blob->GetBufferPointer(), 
        blob->GetBufferSize(), nullptr, m_pVertexShader.GetAddressOf()));
    
    // 2. 创建输入布局
    HR(m_pd3dDevice->CreateInputLayout(VertexPosColor::inputLayout, 
        ARRAYSIZE(VertexPosColor::inputLayout),
        blob->GetBufferPointer(), blob->GetBufferSize(), 
        m_pVertexLayout.GetAddressOf()));

    // 3. 创建像素着色器
    HR(CreateShaderFromFile(L"HLSL\\Cube_PS.cso", L"HLSL\\Cube_PS.hlsl", 
        "PS", "ps_5_0", blob.ReleaseAndGetAddressOf()));
    HR(m_pd3dDevice->CreatePixelShader(blob->GetBufferPointer(), 
        blob->GetBufferSize(), nullptr, m_pPixelShader.GetAddressOf()));

    return true;
}
```

**与第2章的区别：** 无，流程完全相同。

### 4.2 InitResource() - 资源初始化
#### 步骤1：创建顶点缓冲区
```cpp
// 立方体8个顶点（仅定义一次）
VertexPosColor vertices[] =
{
    { XMFLOAT3(-1.0f, -1.0f, -1.0f), XMFLOAT4(0.0f, 0.0f, 0.0f, 1.0f) },  // 0: 黑色
    { XMFLOAT3(-1.0f,  1.0f, -1.0f), XMFLOAT4(1.0f, 0.0f, 0.0f, 1.0f) },  // 1: 红色
    { XMFLOAT3( 1.0f,  1.0f, -1.0f), XMFLOAT4(1.0f, 1.0f, 0.0f, 1.0f) },  // 2: 黄色
    { XMFLOAT3( 1.0f, -1.0f, -1.0f), XMFLOAT4(0.0f, 1.0f, 0.0f, 1.0f) },  // 3: 绿色
    { XMFLOAT3(-1.0f, -1.0f,  1.0f), XMFLOAT4(0.0f, 0.0f, 1.0f, 1.0f) },  // 4: 蓝色
    { XMFLOAT3(-1.0f,  1.0f,  1.0f), XMFLOAT4(1.0f, 0.0f, 1.0f, 1.0f) },  // 5: 品红
    { XMFLOAT3( 1.0f,  1.0f,  1.0f), XMFLOAT4(1.0f, 1.0f, 1.0f, 1.0f) },  // 6: 白色
    { XMFLOAT3( 1.0f, -1.0f,  1.0f), XMFLOAT4(0.0f, 1.0f, 1.0f, 1.0f) }   // 7: 青色
};

D3D11_BUFFER_DESC vbd;
ZeroMemory(&vbd, sizeof(vbd));
vbd.Usage = D3D11_USAGE_IMMUTABLE;      // 静态数据，不会改变
vbd.ByteWidth = sizeof(vertices);       // 8 × 28 = 224 bytes
vbd.BindFlags = D3D11_BIND_VERTEX_BUFFER;
vbd.CPUAccessFlags = 0;

D3D11_SUBRESOURCE_DATA InitData;
ZeroMemory(&InitData, sizeof(InitData));
InitData.pSysMem = vertices;
HR(m_pd3dDevice->CreateBuffer(&vbd, &InitData, m_pVertexBuffer.GetAddressOf()));
```

#### 步骤2：创建索引缓冲区 ✨ 新增
```cpp
// 36个索引定义6个面
DWORD indices[] = {
    // 正面 (Z = -1)
    0, 1, 2,  2, 3, 0,
    // 左面 (X = -1)
    4, 5, 1,  1, 0, 4,
    // 顶面 (Y = 1)
    1, 5, 6,  6, 2, 1,
    // 背面 (Z = 1)
    7, 6, 5,  5, 4, 7,
    // 右面 (X = 1)
    3, 2, 6,  6, 7, 3,
    // 底面 (Y = -1)
    4, 0, 3,  3, 7, 4
};

D3D11_BUFFER_DESC ibd;
ZeroMemory(&ibd, sizeof(ibd));
ibd.Usage = D3D11_USAGE_IMMUTABLE;      // 索引不会改变
ibd.ByteWidth = sizeof(indices);        // 36 × 4 = 144 bytes
ibd.BindFlags = D3D11_BIND_INDEX_BUFFER;
ibd.CPUAccessFlags = 0;

InitData.pSysMem = indices;
HR(m_pd3dDevice->CreateBuffer(&ibd, &InitData, m_pIndexBuffer.GetAddressOf()));

// 绑定索引缓冲区
m_pd3dImmediateContext->IASetIndexBuffer(
    m_pIndexBuffer.Get(), 
    DXGI_FORMAT_R32_UINT,  // 每个索引32位
    0                       // 偏移量
);
```

#### 步骤3：创建常量缓冲区 ✨ 新增
```cpp
D3D11_BUFFER_DESC cbd;
ZeroMemory(&cbd, sizeof(cbd));
cbd.Usage = D3D11_USAGE_DYNAMIC;            // 允许CPU写入
cbd.ByteWidth = sizeof(ConstantBuffer);     // 192 bytes
cbd.BindFlags = D3D11_BIND_CONSTANT_BUFFER;
cbd.CPUAccessFlags = D3D11_CPU_ACCESS_WRITE; // CPU可写

// 创建时不提供初始数据
HR(m_pd3dDevice->CreateBuffer(&cbd, nullptr, m_pConstantBuffer.GetAddressOf()));
```

#### 步骤4：初始化常量缓冲区数据
```cpp
// 世界矩阵：单位矩阵（无变换）
m_CBuffer.world = XMMatrixIdentity();

// 观察矩阵：摄像机设置
m_CBuffer.view = XMMatrixTranspose(XMMatrixLookAtLH(
    XMVectorSet(0.0f, 0.0f, -5.0f, 0.0f),  // 摄像机位置：Z = -5
    XMVectorSet(0.0f, 0.0f, 0.0f, 0.0f),   // 观察目标：原点
    XMVectorSet(0.0f, 1.0f, 0.0f, 0.0f)    // 上方向：Y轴
));

// 投影矩阵：透视投影
m_CBuffer.proj = XMMatrixTranspose(XMMatrixPerspectiveFovLH(
    XM_PIDIV2,      // FOV = 90度
    AspectRatio(),  // 宽高比
    1.0f,           // 近裁剪面
    1000.0f         // 远裁剪面
));
```

**⚠️ 重要：为什么要转置？**
- **DirectXMath** 使用**行主矩阵** (row-major)
- **HLSL** 默认使用**列主矩阵** (column-major)
- 需要在 C++ 端调用 `XMMatrixTranspose()` 转置后再传递

#### 步骤5：绑定到渲染管线
```cpp
// 输入装配器
UINT stride = sizeof(VertexPosColor);
UINT offset = 0;
m_pd3dImmediateContext->IASetVertexBuffers(0, 1, 
    m_pVertexBuffer.GetAddressOf(), &stride, &offset);
m_pd3dImmediateContext->IASetPrimitiveTopology(D3D11_PRIMITIVE_TOPOLOGY_TRIANGLELIST);
m_pd3dImmediateContext->IASetInputLayout(m_pVertexLayout.Get());

// 顶点着色器
m_pd3dImmediateContext->VSSetShader(m_pVertexShader.Get(), nullptr, 0);
m_pd3dImmediateContext->VSSetConstantBuffers(0, 1, 
    m_pConstantBuffer.GetAddressOf());  // 绑定常量缓冲区到slot 0

// 像素着色器
m_pd3dImmediateContext->PSSetShader(m_pPixelShader.Get(), nullptr, 0);
```

---

## 5. 索引缓冲区详解
### 5.1 立方体顶点拓扑

```
      +Y(上)
    ^
    |    /+Z(远 / 屏幕内)
    |   /
    |  /
    | /
    |/
    +------------ > +X(右)
    (近 / 屏幕外)
  
          (1, 1, 1)
      5 ________ 6
      /|       /|
     / |      / |
     1/__|_____/2 | 
    | 4|_____|__| 7  (1, -1, 1)
    |  /     |  /
    | /      | /
    |/_______|/
    0        3
  (-1,-1,-1)  (1,-1,-1)
```

### 5.2 索引组织
每个面由 **2 个三角形** 组成，每个三角形需要 **3 个索引**：

| 面 | 三角形1 | 三角形2 | 法线方向 |
|----|---------|---------|----------|
| **正面** | 0, 1, 2 | 2, 3, 0 | -Z |
| **左面** | 4, 5, 1 | 1, 0, 4 | -X |
| **顶面** | 1, 5, 6 | 6, 2, 1 | +Y |
| **背面** | 7, 6, 5 | 5, 4, 7 | +Z |
| **右面** | 3, 2, 6 | 6, 7, 3 | +X |
| **底面** | 4, 0, 3 | 3, 7, 4 | -Y |

### 5.3 顶点顺序规则
**顺时针顶点顺序** 定义面的**正面**：

```cpp
// 正面三角形（从外部看是顺时针）
0 → 1 → 2  // 第一个三角形
2 → 3 → 0  // 第二个三角形
```

**背面剔除：**
- DirectX11 默认剔除**逆时针**顶点的三角形
- 从背面看，顺时针排列的三角形是逆时针
- 因此背面会被自动剔除，提高性能

### 5.4 DrawIndexed 执行流程

```cpp
// 绘制调用
m_pd3dImmediateContext->DrawIndexed(36, 0, 0);

// 伪代码执行过程
for (int i = 0; i < 36; i += 3)  // 每3个索引组成一个三角形
{
    // 获取索引
    int idx0 = indices[i + 0];
    int idx1 = indices[i + 1];
    int idx2 = indices[i + 2];
    
    // 获取顶点数据
    VertexPosColor v0 = vertices[idx0];
    VertexPosColor v1 = vertices[idx1];
    VertexPosColor v2 = vertices[idx2];
    
    // 发送到顶点着色器
    VertexOut out0 = VertexShader(v0);
    VertexOut out1 = VertexShader(v1);
    VertexOut out2 = VertexShader(v2);
    
    // 光栅化和像素着色
    RasterizeTriangle(out0, out1, out2);
}
```

---

## 6. 常量缓冲区详解
### 6.1 C++ 端定义
```cpp
struct ConstantBuffer
{
    DirectX::XMMATRIX world;  // 64 bytes
    DirectX::XMMATRIX view;   // 64 bytes
    DirectX::XMMATRIX proj;   // 64 bytes
};
// 总大小：192 bytes，符合16字节对齐要求
```
### 6.2 HLSL 端定义
```hlsl
cbuffer ConstantBuffer : register(b0)
{
    matrix g_World;  // 对应 C++ 的 world
    matrix g_View;   // 对应 C++ 的 view
    matrix g_Proj;   // 对应 C++ 的 proj
}
```

**`register(b0)`** 说明：
- `b` 表示 **constant buffer**
- `0` 表示绑定到 **slot 0**
- 对应 C++ 的 `VSSetConstantBuffers(0, ...)`

### 6.3 Map/Unmap 更新机制
#### Map 操作
```cpp
D3D11_MAPPED_SUBRESOURCE mappedData;
HR(m_pd3dImmediateContext->Map(
    m_pConstantBuffer.Get(),     // 要映射的资源
    0,                            // 子资源索引
    D3D11_MAP_WRITE_DISCARD,     // 映射类型
    0,                            // 标志
    &mappedData                   // 返回的映射数据
));
```

**`D3D11_MAP_WRITE_DISCARD` 说明：**
- **丢弃旧内容**：告诉 GPU 可以丢弃缓冲区的当前内容
- **返回新内存**：GPU 可能返回一个新的内存块
- **避免阻塞**：不需要等待 GPU 完成对旧数据的读取
- **最佳性能**：适用于每帧完全重写的缓冲区

#### 拷贝数据
```cpp
memcpy_s(
    mappedData.pData,      // 目标：GPU内存
    sizeof(m_CBuffer),     // 目标大小
    &m_CBuffer,            // 源：CPU内存
    sizeof(m_CBuffer)      // 源大小
);
```

#### Unmap 操作

```cpp
m_pd3dImmediateContext->Unmap(m_pConstantBuffer.Get(), 0);
// 解除映射，GPU可以访问新数据
```

### 6.4 其他 Map 类型

| Map 类型 | 说明 | 使用场景 |
|----------|------|----------|
| **MAP_READ** | CPU 读取 GPU 数据 | 从 GPU 读取计算结果 |
| **MAP_WRITE** | CPU 写入，不丢弃旧数据 | 更新部分数据 |
| **MAP_WRITE_DISCARD** | CPU 写入，丢弃旧数据 | 每帧完全重写 ✨ |
| **MAP_WRITE_NO_OVERWRITE** | CPU 写入，不覆盖正在使用的部分 | 追加数据 |
| **MAP_READ_WRITE** | CPU 读写 | 读-修改-写操作 |

---

## 7. 坐标变换完整流程

**从局部空间到屏幕空间的完整变换链：**

![](./07-%E5%9D%90%E6%A0%87%E5%8F%98%E6%8D%A2%E6%B5%81%E7%A8%8B.png)

> 📊 **图表说明：** 这个活动图详细展示了顶点从局部空间（Local Space）经过世界空间、观察空间、裁剪空间、NDC空间，最终到达屏幕空间的完整6空间变换过程。彩色分区区分了不同的空间和变换阶段，每个空间都有详细的数学公式、参数说明和性能数据。绿色表示物体空间，蓝色表示世界/观察空间，黄色表示投影/裁剪空间，紫色表示NDC/屏幕空间。

### 7.1 四大坐标空间

| 坐标空间 | 说明 | 原点位置 | 用途 |
|----------|------|----------|------|
| **局部空间** (Local) | 模型自己的坐标系 | 模型中心 | 建模 |
| **世界空间** (World) | 场景统一坐标系 | 场景中心 | 场景布置 |
| **观察空间** (View) | 摄像机坐标系 | 摄像机位置 | 视图变换 |
| **裁剪空间** (Clip) | 投影后的齐次坐标 | 屏幕中心 | 光栅化 |

### 7.2 变换矩阵详解
#### World 矩阵 - 世界变换
**作用：** 将模型从局部空间变换到世界空间
**本例中的实现：**
```cpp
// 绕X轴和Y轴旋转
m_CBuffer.world = XMMatrixTranspose(
    XMMatrixRotationX(phi) *     // 绕X轴旋转 phi 弧度
    XMMatrixRotationY(theta)     // 绕Y轴旋转 theta 弧度
);
```

**常用变换：**
```cpp
// 平移
XMMatrixTranslation(x, y, z)

// 缩放
XMMatrixScaling(sx, sy, sz)

// 旋转（绕任意轴）
XMMatrixRotationAxis(axis, angle)

// 组合变换（注意顺序）
World = Scale * RotateX * RotateY * RotateZ * Translate
```

#### View 矩阵 - 观察变换

**作用：** 将世界空间变换到观察空间（以摄像机为原点）

**本例中的实现：**
```cpp
m_CBuffer.view = XMMatrixTranspose(XMMatrixLookAtLH(
    XMVectorSet(0.0f, 0.0f, -5.0f, 0.0f),  // eye: 摄像机位置
    XMVectorSet(0.0f, 0.0f, 0.0f, 0.0f),   // at: 观察目标点
    XMVectorSet(0.0f, 1.0f, 0.0f, 0.0f)    // up: 上方向
));
```

**参数说明：**
- **eye**：摄像机在世界空间中的位置（本例在 Z = -5 处）
- **at**：摄像机观察的目标点（本例是原点）
- **up**：定义摄像机的上方向（通常是 Y 轴正方向）

**观察空间特点：**
- 摄像机位于原点 (0, 0, 0)
- 摄像机朝向 -Z 方向
- Y 轴向上，X 轴向右

#### Proj 矩阵 - 投影变换

**作用：** 将观察空间变换到裁剪空间（实现透视效果）

**本例中的实现：**
```cpp
m_CBuffer.proj = XMMatrixTranspose(XMMatrixPerspectiveFovLH(
    XM_PIDIV2,      // fovAngleY: 视野角度 (90度)
    AspectRatio(),  // aspectRatio: 宽高比
    1.0f,           // nearZ: 近裁剪面距离
    1000.0f         // farZ: 远裁剪面距离
));
```

**参数说明：**
- **fovAngleY**：垂直视野角度（FOV）
  - 本例使用 90 度 (π/2)
  - 值越大，视野越宽，物体看起来越小
  
- **aspectRatio**：宽高比
  - 通常是 `窗口宽度 / 窗口高度`
  - 防止图像被拉伸变形
  
- **nearZ**：近裁剪面
  - 比这个距离更近的物体会被裁剪
  - 不能设为 0
  
- **farZ**：远裁剪面
  - 比这个距离更远的物体会被裁剪

**透视投影特点：**
- 近大远小（符合真实视觉）
- 平行线在远处汇聚
- 深度信息非线性分布

### 7.3 HLSL 顶点着色器实现

```hlsl
VertexOut VS(VertexIn vIn)
{
    VertexOut vOut;
    
    // 步骤1：局部空间  世界空间
    vOut.posH = mul(float4(vIn.posL, 1.0f), g_World);
    
    // 步骤2：世界空间  观察空间
    vOut.posH = mul(vOut.posH, g_View);
    
    // 步骤3：观察空间  裁剪空间
    vOut.posH = mul(vOut.posH, g_Proj);
    
    // 颜色直接传递
    vOut.color = vIn.color;
    
    return vOut;
}
```

**⚠️ 注意：**
- 位置需要转换为 `float4`，第4个分量设为 `1.0f`（表示点）
- 方向向量的第4个分量应设为 `0.0f`（表示向量）

### 7.4 齐次坐标与透视除法

**齐次坐标：**
```cpp
float4 posH = (x, y, z, w);
```

**顶点着色器输出后：**
- 硬件自动执行**透视除法**：`posH.xyz /= posH.w`
- 结果映射到 NDC 空间：[-1, 1]

**透视除法的意义：**
- 实现透视效果（近大远小）
- w 值表示深度信息
- w 越大（越远），除法后坐标越小

### 7.5 矩阵乘法顺序

#### DirectXMath (C++ 端)

**行向量  矩阵：**
```cpp
// 向量是 1x4 行向量
XMVECTOR v = XMVectorSet(x, y, z, w);  // [x y z w]

// 矩阵乘法（从左到右）
v' = v * World * View * Proj;
```

#### HLSL (GPU 端)

**矩阵  列向量：**
```hlsl
// 向量是 4x1 列向量
float4 v = float4(x, y, z, w);

// 矩阵乘法（从右到左）
v' = Proj * View * World * v;
```

#### 为什么要转置？

**问题根源：**
- C++ 使用**行主矩阵** (row-major)：矩阵按行存储
- HLSL 默认使用**列主矩阵** (column-major)：矩阵按列存储

**解决方案：**
```cpp
// 在 C++ 端转置后再传递
m_CBuffer.world = XMMatrixTranspose(worldMatrix);
```

**或者在 HLSL 中声明行主矩阵：**
```hlsl
// 方法2：HLSL端声明row_major（不常用）
cbuffer ConstantBuffer : register(b0)
{
    row_major matrix g_World;
    row_major matrix g_View;
    row_major matrix g_Proj;
}
```

---

## 8. 动态更新机制
### 8.1 UpdateScene 函数

```cpp
void GameApp::UpdateScene(float dt)
{
    // 累加旋转角度
    static float phi = 0.0f, theta = 0.0f;
    phi += 0.3f * dt;      // X轴旋转速度
    theta += 0.37f * dt;   // Y轴旋转速度
    
    // 计算新的世界矩阵
    m_CBuffer.world = XMMatrixTranspose(
        XMMatrixRotationX(phi) * XMMatrixRotationY(theta)
    );
    
    // 更新GPU常量缓冲区
    D3D11_MAPPED_SUBRESOURCE mappedData;
    HR(m_pd3dImmediateContext->Map(m_pConstantBuffer.Get(), 0, 
        D3D11_MAP_WRITE_DISCARD, 0, &mappedData));
    memcpy_s(mappedData.pData, sizeof(m_CBuffer), &m_CBuffer, sizeof(m_CBuffer));
    m_pd3dImmediateContext->Unmap(m_pConstantBuffer.Get(), 0);
}
```

### 8.2 时间步长 (dt)
**作用：** 确保动画速度与帧率无关

```cpp
// 假设两种不同帧率
// 60 FPS: dt = 1/60 = 0.0167 秒
// 30 FPS: dt = 1/30 = 0.0333 秒

// 旋转速度
phi += 0.3f * dt;

// 60 FPS 时每帧旋转：0.3 * 0.0167 = 0.005 弧度
// 30 FPS 时每帧旋转：0.3 * 0.0333 = 0.01 弧度

// 1秒后的总旋转：都约为 0.3 弧度
```

**结论：** 使用 `dt` 确保在不同帧率下，动画速度保持一致。

### 8.3 双缓冲机制

**问题：** 如果 GPU 正在使用常量缓冲区，CPU 更新会导致冲突。

**解决方案：** `D3D11_MAP_WRITE_DISCARD`

```
帧 N:
  CPU: 计算新矩阵  Map(WRITE_DISCARD)  获取新内存块A  写入
  GPU: 使用旧内存块B渲染

帧 N+1:
  CPU: 计算新矩阵  Map(WRITE_DISCARD)  获取新内存块B  写入
  GPU: 使用新内存块A渲染
```

**优势：**
- CPU 和 GPU 并行工作
- 无需等待同步
- 性能最优

---

## 9. 关键技术点

### 9.1 16 字节对齐规则
**HLSL 常量缓冲区规则：**
- 每个变量必须 **16 字节对齐**
- `float4`、`matrix` 等已经满足要求

**示例：**

```cpp
// ❌ 错误：未对齐
struct BadConstantBuffer
{
    float value1;        // 0-3 bytes
    XMFLOAT3 value2;     // 4-15 bytes
    XMMATRIX matrix;     // 16-79 bytes
};  // GPU读取会错位！

// ✅ 正确：手动填充对齐
struct GoodConstantBuffer
{
    float value1;        // 0-3 bytes
    float padding[3];    // 4-15 bytes (填充)
    XMFLOAT3 value2;     // 16-27 bytes
    float padding2;      // 28-31 bytes (填充)
    XMMATRIX matrix;     // 32-95 bytes
};

// ✅ 最佳：使用XMFLOAT4避免对齐问题
struct BestConstantBuffer
{
    XMFLOAT4 value1;     // 自动16字节对齐
    XMFLOAT4 value2;     // 自动16字节对齐
    XMMATRIX matrix;     // 自动16字节对齐
};
```

### 9.2 索引格式选择

| 格式 | 大小 | 最大索引值 | 使用场景 |
|------|------|------------|----------|
| **DXGI_FORMAT_R16_UINT** | 2 bytes | 65,535 | 小型模型（推荐） |
| **DXGI_FORMAT_R32_UINT** | 4 bytes | 4,294,967,295 | 大型模型 ✨ |

**本章使用 `DXGI_FORMAT_R32_UINT`：**
```cpp
m_pd3dImmediateContext->IASetIndexBuffer(
    m_pIndexBuffer.Get(), 
    DXGI_FORMAT_R32_UINT,  // 32位索引
    0
);
```

**选择建议：**
- 顶点数 < 65536：使用 `R16_UINT` 节省内存
- 顶点数  65536：必须使用 `R32_UINT`

### 9.3 深度测试
**问题：** 不进行深度测试会导致后绘制的面覆盖先绘制的面，无论远近。
**解决：** 启用深度测试（第1章已启用）

```cpp
// 清除深度缓冲区
m_pd3dImmediateContext->ClearDepthStencilView(
    m_pDepthStencilView.Get(), 
    D3D11_CLEAR_DEPTH | D3D11_CLEAR_STENCIL, 
    1.0f,  // 深度清除值（最远）
    0      // 模板清除值
);

// 深度测试规则：默认LESS
// 如果 新像素深度 < 当前深度缓冲区值，则通过测试并写入
```

### 9.4 背面剔除
**默认设置：** 剔除逆时针顶点的三角形

```cpp
// 从正面看：顺时针顶点  渲染
// 从背面看：顺时针变成逆时针  剔除
```

**优势：**
- 减少一半的像素着色器调用
- 提升性能约 50%

**调试时临时禁用：**
```cpp
// 创建光栅化状态（禁用背面剔除）
D3D11_RASTERIZER_DESC rastDesc;
rastDesc.CullMode = D3D11_CULL_NONE;  // 不剔除任何面
// ... 其他设置
```

### 9.5 视锥体裁剪
**裁剪条件：**

在裁剪空间中，只有满足以下条件的顶点才会被渲染：
```
-w <= x <= w
-w <= y <= w
 0 <= z <= w  (DirectX使用[0,1]深度范围)
```

**裁剪效果：**
```
Near plane (nearZ = 1.0)
   
      [可见区域]
       \       /
        \     /
         \   /
          \ /
  * (摄像机)
   
Far plane (farZ = 1000.0)
```

**超出范围的物体会被自动裁剪。**

---

## 10. 学习心得
### 10.1 核心要点总结
#### ✅ 必须掌握的概念

1. **索引缓冲区**
   - 减少顶点重复，节省内存
   - 使用 `DrawIndexed` 而不是 `Draw`
   - 注意顶点顺序（顺时针为正面）

2. **常量缓冲区**
   - 使用 `D3D11_USAGE_DYNAMIC` 允许每帧更新
   - 通过 `Map/Unmap` 传递数据到 GPU
   - 注意 16 字节对齐规则

3. **坐标变换**
   - 理解四大坐标空间
   - World/View/Proj 三大矩阵
   - 矩阵乘法顺序

4. **矩阵转置**
   - C++ 行主矩阵 vs HLSL 列主矩阵
   - 必须在 C++ 端调用 `XMMatrixTranspose()`

5. **动态更新**
   - 使用时间步长 `dt` 确保动画速度一致
   - `D3D11_MAP_WRITE_DISCARD` 避免 CPU-GPU 同步

### 10.2 常见问题与解决方案
#### 问题1：立方体不显示或显示不正确
**症状：** 黑屏、部分面缺失、闪烁
**可能原因：**
- 摄像机位置不对（太近或太远）
- View/Proj 矩阵设置错误
- 近远裁剪面设置不当
- 索引顺序错误

**解决方案：**
```cpp
// 1. 检查摄像机距离
// 立方体边长为2，摄像机至少距离3以上
XMMatrixLookAtLH(
    XMVectorSet(0, 0, -5, 0),  // 距离5单位（推荐）
    ...
);

// 2. 检查投影矩阵
XMMatrixPerspectiveFovLH(
    XM_PIDIV2,  // 90度FOV
    aspectRatio,
    1.0f,       // nearZ不能为0，且要小于摄像机到模型的距离
    1000.0f     // farZ要大于摄像机到模型的距离
);

// 3. 检查索引顺序
// 确保每个三角形的顶点是顺时针排列
```

#### 问题2：立方体不旋转
**症状：** 程序运行但立方体静止不动
**可能原因：**
- `UpdateScene` 未调用
- 忘记更新常量缓冲区
- Map/Unmap 调用错误

**解决方案：**
```cpp
// 1. 确保UpdateScene被调用
void GameApp::UpdateScene(float dt)
{
    // 2. 确保计算新矩阵
    m_CBuffer.world = XMMatrixTranspose(...);
    
    // 3. 确保Map/Unmap正确
    D3D11_MAPPED_SUBRESOURCE mappedData;
    HR(m_pd3dImmediateContext->Map(...));
    memcpy_s(mappedData.pData, ...);
    m_pd3dImmediateContext->Unmap(...);  // 不要忘记Unmap！
}
```

#### 问题3：旋转速度与帧率相关
**症状：** 高帧率下旋转过快，低帧率下旋转过慢
**原因：** 没有使用时间步长 `dt`

**解决方案：**
```cpp
// ❌ 错误：固定增量
phi += 0.01f;  // 每帧固定增加，与帧率相关

// ✅ 正确：基于时间
phi += 0.3f * dt;  // 每秒增加0.3弧度，与帧率无关
```

#### 问题4：变换矩阵不起作用
**症状：** 修改 World/View/Proj 矩阵，但没有效果
**可能原因：**
- 忘记转置矩阵
- 常量缓冲区未绑定到正确的 slot
- 着色器中 register 不匹配

**解决方案：**
```cpp
// 1. 确保转置
m_CBuffer.world = XMMatrixTranspose(worldMatrix);

// 2. 确保绑定到slot 0
m_pd3dImmediateContext->VSSetConstantBuffers(
    0,  // slot 0
    1, 
    m_pConstantBuffer.GetAddressOf()
);

// 3. 确保HLSL中register匹配
// cbuffer ConstantBuffer : register(b0)  // 必须是b0
```

### 10.3 性能优化建议
#### 索引缓冲区优化
1. **使用合适的索引格式**
   ```cpp
   // 小模型：使用16位索引
   DXGI_FORMAT_R16_UINT  // 节省50%内存
   
   // 大模型：使用32位索引
   DXGI_FORMAT_R32_UINT
   ```

2. **顶点缓存优化**
   - GPU 有顶点缓存，最近处理的顶点可能被缓存
   - 优化索引顺序，让相邻三角形共享顶点
   - 使用工具（如 DirectX Mesh Optimizer）优化

#### 常量缓冲区优化
1. **减少更新频率**
   ```cpp
   // ❌ 不好：每帧更新不变的数据
   UpdateScene() {
       m_CBuffer.world = ...;
       m_CBuffer.view = ...;   // view和proj很少改变
       m_CBuffer.proj = ...;
       UpdateConstantBuffer();
   }
   
   // ✅ 更好：分离频繁更新的数据
   struct PerFrameCB { XMMATRIX world; };        // 每帧更新
   struct PerCameraCB { XMMATRIX view, proj; };  // 摄像机移动时更新
   ```

2. **使用多个常量缓冲区**
   ```hlsl
   cbuffer PerFrame : register(b0) { matrix g_World; }
   cbuffer PerCamera : register(b1) { matrix g_View, g_Proj; }
   ```

#### 绘制调用优化
1. **批量绘制**
   - 减少 DrawIndexed 调用次数
   - 合并相同材质的物体
   - 使用实例化（后续章节）

2. **状态分组**
   - 按相同的着色器分组
   - 按相同的纹理分组
   - 减少状态切换

### 10.4 调试技巧

#### Visual Studio 图形调试器

1. **捕获帧**
   - 调试  图形  开始诊断
   - 运行程序，按 Print Screen 捕获帧

2. **检查常量缓冲区**
   - 选择 DrawIndexed 调用
   - 查看 "顶点着色器" 选项卡
   - 展开 "常量缓冲区"
   - 查看 World/View/Proj 矩阵的值

3. **检查变换结果**
   - 在 "管线阶段" 中查看顶点着色器输出
   - 验证 posH 是否在合理范围

#### PIX (Performance Investigator for Xbox)

- 更强大的 DirectX 分析工具
- 支持性能分析和调试
- 下载：https://devblogs.microsoft.com/pix/

### 10.5 后续学习方向

完成本章后，已经掌握了：
- ✅ 索引缓冲区
- ✅ 常量缓冲区
- ✅ 坐标变换
- ✅ 动态更新

**第4章预告：** 摄像机类
- 封装 View 矩阵计算
- 支持摄像机移动和旋转
- FPS 风格控制

**第7章预告：** 光照
- Phong 光照模型
- 环境光、漫反射、镜面反射
- 法线向量变换

---

## 附录：完整代码清单

### A.1 GameApp.h

```cpp
struct VertexPosColor
{
    DirectX::XMFLOAT3 pos;
    DirectX::XMFLOAT4 color;
    static const D3D11_INPUT_ELEMENT_DESC inputLayout[2];
};

struct ConstantBuffer
{
    DirectX::XMMATRIX world;
    DirectX::XMMATRIX view;
    DirectX::XMMATRIX proj;
};

class GameApp : public D3DApp
{
private:
    ComPtr<ID3D11InputLayout> m_pVertexLayout;
    ComPtr<ID3D11Buffer> m_pVertexBuffer;
    ComPtr<ID3D11Buffer> m_pIndexBuffer;           // ✨ 新增
    ComPtr<ID3D11Buffer> m_pConstantBuffer;        // ✨ 新增
    ComPtr<ID3D11VertexShader> m_pVertexShader;
    ComPtr<ID3D11PixelShader> m_pPixelShader;
    ConstantBuffer m_CBuffer;                      // ✨ 新增
    
    bool InitEffect();
    bool InitResource();
};
```

### A.2 顶点和索引数据

```cpp
// 8个顶点
VertexPosColor vertices[8] = {
    { XMFLOAT3(-1, -1, -1), XMFLOAT4(0, 0, 0, 1) },  // 0: 黑
    { XMFLOAT3(-1,  1, -1), XMFLOAT4(1, 0, 0, 1) },  // 1: 红
    { XMFLOAT3( 1,  1, -1), XMFLOAT4(1, 1, 0, 1) },  // 2: 黄
    { XMFLOAT3( 1, -1, -1), XMFLOAT4(0, 1, 0, 1) },  // 3: 绿
    { XMFLOAT3(-1, -1,  1), XMFLOAT4(0, 0, 1, 1) },  // 4: 蓝
    { XMFLOAT3(-1,  1,  1), XMFLOAT4(1, 0, 1, 1) },  // 5: 品红
    { XMFLOAT3( 1,  1,  1), XMFLOAT4(1, 1, 1, 1) },  // 6: 白
    { XMFLOAT3( 1, -1,  1), XMFLOAT4(0, 1, 1, 1) }   // 7: 青
};

// 36个索引（12个三角形）
DWORD indices[36] = {
    0,1,2, 2,3,0,  // 正面
    4,5,1, 1,0,4,  // 左面
    1,5,6, 6,2,1,  // 顶面
    7,6,5, 5,4,7,  // 背面
    3,2,6, 6,7,3,  // 右面
    4,0,3, 3,7,4   // 底面
};
```

### A.3 HLSL 着色器

```cpp
// Cube.hlsli
cbuffer ConstantBuffer : register(b0)
{
    matrix g_World;
    matrix g_View;
    matrix g_Proj;
}

struct VertexIn
{
    float3 posL : POSITION;
    float4 color : COLOR;
};

struct VertexOut
{
    float4 posH : SV_POSITION;
    float4 color : COLOR;
};

// Cube_VS.hlsl
VertexOut VS(VertexIn vIn)
{
    VertexOut vOut;
    vOut.posH = mul(float4(vIn.posL, 1.0f), g_World);
    vOut.posH = mul(vOut.posH, g_View);
    vOut.posH = mul(vOut.posH, g_Proj);
    vOut.color = vIn.color;
    return vOut;
}

// Cube_PS.hlsl
float4 PS(VertexOut pIn) : SV_Target
{
    return pIn.color;
}
```

### A.4 更新和绘制

```cpp
void GameApp::UpdateScene(float dt)
{
    static float phi = 0.0f, theta = 0.0f;
    phi += 0.3f * dt;
    theta += 0.37f * dt;
    
    m_CBuffer.world = XMMatrixTranspose(
        XMMatrixRotationX(phi) * XMMatrixRotationY(theta)
    );
    
    D3D11_MAPPED_SUBRESOURCE mappedData;
    HR(m_pd3dImmediateContext->Map(m_pConstantBuffer.Get(), 0, 
        D3D11_MAP_WRITE_DISCARD, 0, &mappedData));
    memcpy_s(mappedData.pData, sizeof(m_CBuffer), &m_CBuffer, sizeof(m_CBuffer));
    m_pd3dImmediateContext->Unmap(m_pConstantBuffer.Get(), 0);
}

void GameApp::DrawScene()
{
    float black[4] = { 0.0f, 0.0f, 0.0f, 1.0f };
    m_pd3dImmediateContext->ClearRenderTargetView(m_pRenderTargetView.Get(), black);
    m_pd3dImmediateContext->ClearDepthStencilView(m_pDepthStencilView.Get(), 
        D3D11_CLEAR_DEPTH | D3D11_CLEAR_STENCIL, 1.0f, 0);
    
    m_pd3dImmediateContext->DrawIndexed(36, 0, 0);
    HR(m_pSwapChain->Present(0, 0));
}
```

---

## 📊 图表总览

本学习总结配备了 **8 张精美的彩色 PlantUML 图表**，全方位展示 DirectX11 立方体渲染的技术细节：

### 架构与设计图表
1. 
   - 展示 GameApp 类的完整结构
   - 包含继承关系、成员变量、方法定义
   - 标注了新增功能和关键接口

2. 
   - 详细的初始化活动图
   - 从设备创建到资源绑定的完整过程
   - 蓝色/绿色分区标注新增功能

### 运行时流程图表
3. 
   - CPU-GPU 交互的详细时序
   - Map/Unmap 机制的可视化
   - 展示双缓冲工作原理

4. 
   - DirectX11 管线的 7 个阶段
   - 每个阶段的输入输出
   - 性能数据和优化建议

### 数据结构图表
5. 
   - 8 个顶点的彩色标识
   - 36 个索引的组织方式
   - 内存优化对比（63.5%）

6.
   - Map/Unmap 的详细时序
   - Block A/B 双缓冲切换
   - 矩阵转置原理说明

### 技术原理图表
7.
   - 7 个空间的完整变换链
   - 每个变换矩阵的详细说明
   - 透视除法和插值原理

8.
   - 正确和错误的对齐示例
   - 16 字节对齐规则详解
   - 最佳实践和常见陷阱

> 💡 **使用提示：** 所有图表都采用统一的配色方案和字体，支持中文显示，并包含详细的注释说明。建议结合图表和文字说明一起学习，效果最佳！

---

## 结语

通过本章学习，实现了：

✅ 使用索引缓冲区高效存储立方体几何数据  
✅ 通过常量缓冲区向着色器传递变换矩阵  
✅ 理解 World/View/Proj 三大坐标变换  
✅ 实现动态旋转动画  
✅ 掌握 Map/Unmap 机制更新 GPU 数据

这是从 2D 到 3D 的重要跨越。理解了坐标变换和常量缓冲区后，后续可以实现：
- 复杂的摄像机控制
- 多个物体的场景管理
- 光照和材质系统
- 骨骼动画

**下一章预告：** 摄像机类 - 封装视图矩阵计算，支持交互式控制。


© 2024 学习总结 | 基于 MKXJun 的 DirectX11 With Windows SDK 教程


