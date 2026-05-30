---
title: ZBuffer
date: 2024-03-02
创建时间: 2024-03-02
categories:
  - 软光栅
  - tinyrenderer学习
tags:
  - 软光栅
math: true
mermaid: true
---

# 学习内容
- 学习三角形质心插值算法
- 学习zbuffer
## 三角形质心
- 待补充
## zbuffer
### 原有问题
章节2中绘制的图片，可以看到人物的眼睛和嘴巴比较奇怪：
![](./Pasted%20image%2020250302142059.png)
使用3ds max打开模型文件，可以看到眼睛和嘴巴有一层内腔，渲染的时候把内腔给渲染上了并且覆盖了原有的眼睛和嘴巴：
![](./Pasted%20image%2020250302142520.png)
### 解决方案
该怎么解决呢？
一种方式是渲染的时候，判断哪些点离相机更近，对于更近的点组成的面进行覆盖更远的面。
但是这样会有别的问题，如下图，会发现会有存在面交叉的情况：
![](./d493c52da4cabe9a057c26f696784956.png)
可以想到，既然这样不行，可以在绘制每一个面的时候，进行逐像素比较面上的像素点到相机的距离，对于更近的点覆盖更远的点。
这样虽然会耗费性能，但是能够得到正确的结果。
### 代码
```cpp
//初始化zbuffer
  zbuffer = new float[image_width * image_height];
  for (int i = 0; i < image_width * image_height; i++)
    zbuffer[i] = -std::numeric_limits<float>::max();
```

```cpp
//逐像素比较z深度，其中会通过质心差值z值
  Vec2f box_min(std::numeric_limits<float>::max(), std::numeric_limits<float>::max());
  Vec2f box_max(-std::numeric_limits<float>::max(),-std::numeric_limits<float>::max());
  Vec2f clamp(image.get_width() - 1, image.get_height() - 1);

  for(int i=0;i<3;i++)
    for(int j=0;j<2;j++)
    {
      box_min.raw[j] = std::round(std::max(0.f,std::min(box_min.raw[j],pts[i].raw[j])));
      box_max.raw[j] = std::round(std::min(clamp.raw[j], std::max(box_max.raw[j], pts[i].raw[j]))+0.5f);//最大值需要取上限
    }

  Vec3f p;
  for(p.x = box_min.x;p.x<=box_max.x;p.x++)
    for(p.y = box_min.y;p.y<=box_max.y;p.y++)
    {
      Vec3f bc_screen = barycentric(pts[0], pts[1], pts[2], p);
      if (bc_screen.x < 0 || bc_screen.y < 0 || bc_screen.z < 0)
        continue;
      p.z = 0;
      for (int i = 0; i < 3; i++) 
        p.z += pts[i].z * bc_screen.raw[i];

      if (zbuffer[static_cast<int>(p.x + p.y * image.get_width())] < p.z)
      {
        zbuffer[static_cast<int>(p.x + p.y * image.get_width())] = p.z;
        image.set(static_cast<int>(p.x),static_cast<int>(p.y), color);
      }
    }
```
#### 注意事项
- 绘制三角形会先计算三角形的包围盒的x、y的最小最大x、y值，这里需要注意最小最大x、y需要四舍五入，不然边界的点会无法绘制，导致绘制出来的面边界有黑点。如下：
![](./obj_3_1.png)
### 绘制结果
可以看到现在有正确的眼睛和嘴巴效果：
![](./obj_3..png)
## 参考链接
[从零构建光栅器，tinyrenderer笔记（上）](https://zhuanlan.zhihu.com/p/399056546)
