---
title: Shader
date: 2024-03-31
创建时间: 2024-03-31
categories:
  - 软光栅
  - tinyrenderer学习
tags:
math: true
mermaid: true
---

# 学习内容
- 将代码格式整理为应用Shader的格式
- 了解GouraudShader（高洛德着色）、ToonShader（卡通着色）、FlatShader（平面着色）、PhongShader（冯氏着色）的计算方式。

## GouraudShader
### vs计算
- vs中对于给定面的给定顶点
  - 通过MVPS变换得到屏幕上的像素位置
  - 获取uv贴图中对应的顶点位置
  - 获取世界空间顶点的光照强度（顶点法线和光照方向的点积）。
### 实现代码
```cpp
Vec3f GouraudShader::vertex(int iface, int nthvert)
{
  Vec3f gl_vertex = model->vert(iface, nthvert);
  gl_vertex = ((*mViewMatrix) * (*mProjectionMatrix) * (*mModelMatrix) * Matrix(gl_vertex)).GetM2V();
  uv[nthvert] = model->uv(iface, nthvert);
  intensity[nthvert] = model->normal(iface, nthvert) * light_dir;
  return gl_vertex;
}
```
### ps计算
- 遍历vs中得到的三角形像素点组成面内的点
  - 通过计算得到的质心值，计算面上三个顶点uv的插值得到的uv，来得到贴图颜色。
  - 通过质心值，计算得到面上三个顶点的光照强度插值得到的光照强度。
  - 通过贴图颜色和光照强度的乘积得到最终的渲染像素色。
### 实现代码
```cpp
bool GouraudShader::fragment(Vec3f bar, TGAColor& color)
{
  int uv_x = std::floor(uv[0].x * bar.x + uv[1].x * bar.y + uv[2].x * bar.z);
  int uv_y = std::floor(uv[0].y * bar.x + uv[1].y * bar.y + uv[2].y * bar.z);
  Vec2i uvi(uv_x, uv_y);
  TGAColor c = model->diffuse(uvi);

  float intensityf =  intensity[0] * bar.x + intensity[1] * bar.y + intensity[2] * bar.z;
  intensityf = std::max(0.f, std::min(1.f, intensityf));

  color = TGAColor(c.r * intensityf, c.g * intensityf, c.b * intensityf, 255);
  return false;
}
```
### 绘制结果
![](./obj_gouraud-1.png)

## ToonShader
### vs计算
- vs中对于给定面的给定顶点
  - 通过MVPS变换得到屏幕上的像素位置
  - 获取世界空间顶点的光照强度（顶点法线和光照方向的点积）。
### 实现代码
```cpp
Vec3f ToonShader::vertex(int iface, int nthvert)
{
  Vec3f gl_vertex = model->vert(iface, nthvert);
  gl_vertex = ((*mViewMatrix) * (*mProjectionMatrix) * (*mModelMatrix) * Matrix(gl_vertex)).GetM2V();
  intensity[nthvert] = model->normal(iface, nthvert) * light_dir;
  return gl_vertex;
}
```
### ps计算
- 遍历vs中得到的三角形像素点组成面内的点
  - 通过质心值，计算得到面上三个顶点的光照强度插值得到的光照强度。
  - 根据不同的光照强度范围值给像素设置不同的颜色。
### 实现代码
```cpp
bool ToonShader::fragment(Vec3f bar, TGAColor& color)
{
  float intensityf = intensity[0] * bar.x + intensity[1] * bar.y + intensity[2] * bar.z;
  intensityf = std::max(0.f, std::min(1.f, intensityf));
  if (intensityf > 0.85)
    color = TGAColor(255, 255, 255, 255);
  else if (intensityf > 0.60)
    color = TGAColor(192, 192, 192, 255);
  else if (intensityf > 0.45)
    color = TGAColor(128, 128, 128, 255);
  else if (intensityf > 0.30)
    color = TGAColor(64, 64, 64, 255);
  else
    color = TGAColor(0, 0, 0, 255);
  return false;
}
```
### 绘制结果
![](./obj_toon.png)
## FlatShader
### vs计算
- vs中对于给定面的给定顶点
  - 通过MVPS变换得到屏幕上的像素位置
  - 通过MVP变换得到透视空间的坐标
### 实现代码
```cpp
Vec3f FlatShader::vertex(int iface, int nthvert)
{
  Vec3f gl_vertex = model->vert(iface, nthvert);
  gl_vertex = ((*mProjectionMatrix) * (*mModelMatrix) * Matrix(gl_vertex)).GetM2V();
  faceVertex[nthvert] = gl_vertex;
  gl_vertex = ((*mViewMatrix) * Matrix(gl_vertex)).GetM2V();
  return gl_vertex;
}

```
### ps计算
- 遍历vs中得到的三角形像素点组成面内的点
  - 计算在透视空间的面的法线向量，并将法线向量乘上光照方向得到光照强度。
  - 根据光照强度进行着色
```cpp
bool FlatShader::fragment(Vec3f bar, TGAColor& color)
{
  Vec3f n = (faceVertex[1] - faceVertex[0]) ^ (faceVertex[2] - faceVertex[0]);
  n.normalize();
  float intensityf = n * light_dir;
  intensityf = std::max(0.f, std::min(1.f, intensityf));
  color = TGAColor(255 * intensityf, 255 * intensityf, 255 * intensityf, 255);
  return false;
}
```
### 绘制结果
![](./obj_flat.png)
## PhongShader
### vs计算
- vs中对于给定面的给定顶点
  - 通过MVPS变换得到屏幕上的像素位置
  - 获取uv贴图中对应的顶点位置
### 实现代码
```cpp
Vec3f PhongShader::vertex(int iface, int nthvert)
{
  Vec3f gl_vertex = model->vert(iface, nthvert);
  gl_vertex = ((*mViewMatrix) * (*mProjectionMatrix) * (*mModelMatrix) * Matrix(gl_vertex)).GetM2V();
  uv[nthvert] = model->uv(iface, nthvert);
  return gl_vertex;
}
```
### ps计算
- 遍历vs中得到的三角形像素点组成面内的点
  - 通过计算得到的质心值，计算面上三个顶点uv的插值得到的uv
  - 通过uv得到贴图颜色
  - 通过uv得到法线贴图颜色
  - 通过法线贴图颜色得到相机视图空间的法线
  - ${N}_{\text{world}} = \text{normalize} \left( \left( \mathbf{M}^{-1} \right)^{\top} \cdot \mathbf{N}_{\text{model}} \right)$
  - 通过法线贴图的法线值、光照方向得到镜面反射光照值${R} = \text{normalize} \left( 2(\mathbf{N} \cdot \mathbf{L})\mathbf{N} - \mathbf{L} \right)$
  - 通过镜面反射光照值得到高光值${specular} = \max(0, \mathbf{R.z} )^{\alpha}$
  - 通过法线贴图的法线值、光照方向得到漫反射
  - 根据贴图颜色、漫反射、环境光、高光得到最终值${color}_i = \min \left( 5 + c_i \cdot (\text{diffuse} + 0.6 \cdot \text{specular}),\ 255 \right)$

![](./output%20_1_.png)
### 实现代码
```cpp
bool PhongShader::fragment(Vec3f bar, TGAColor& color)
{
  int uv_x = std::floor(uv[0].x * bar.x + uv[1].x * bar.y + uv[2].x * bar.z);
  int uv_y = std::floor(uv[0].y * bar.x + uv[1].y * bar.y + uv[2].y * bar.z);
  Vec2i uvi(uv_x, uv_y);
  TGAColor c = model->diffuse(uvi);
  Vec3f normalLine = model->normal(uvi);
  //法线
  normalLine = (mModelMatrix->inverse().transpose() * normalLine).GetM2V().normalize();
  //平行光
  Vec3f lightDir = (*mModelMatrix * light_dir).GetM2V().normalize();
  //镜面反射光照
  Vec3f reflectedLight = (normalLine * (normalLine * lightDir) * 2.f - lightDir).normalize();
  //高光
  float spec = pow(std::max(reflectedLight.z, 0.f), model->specular(uvi));
  //漫反射
  float diffuse = std::max(0.f, normalLine * lightDir);
  for(int i=0;i<3;i++)
    color.raw[i] = std::min<float>(5 + c.raw[i] * (diffuse + 0.6 * spec), 255);
  color.raw[3] = 255;

  return false;
}
```
### 绘制结果
![](./obj_phong.png)
# 代码提交
[修改绘制框架，并演示4种着色](https://github.com/chaoscoder-cn/my-tinyrenderer/tree/Chapter_6)
# 关键代码

### vs、ps的调用
```cpp
  for (int i = 0; i < model.nfaces(); i++)
  {
    Vec3f v[3];
    for(int j=0;j<3;j++)
      v[j] = shader->vertex(i, j);

    triangle(v, *shader, tgaImage, zbufferImage);
  }
```
### 关键的triangle
```cpp
void triangle(Vec3f* pts,IShader& shader,TGAImage&image, TGAImage& zbuffer)
{
  Point leftTop, rightBottom;
  GetTriangleBound(pts[0], pts[1], pts[2], leftTop, rightBottom);
  TGAColor color;
  for (int x = leftTop.x; x <= rightBottom.x; x++)
  {
    for (int y = leftTop.y; y <= rightBottom.y; y++)
    {
      Vec3f p(x, y, 0);
      Vec3f baryCoord = Barycentric(pts, p);
      if (baryCoord.x < -1e-2 || baryCoord.y < -1e-2 || baryCoord.z < -1e-2)
        continue;

      float z = pts[0].z * baryCoord.x + pts[1].z * baryCoord.y + pts[2].z * baryCoord.z;

      int frag_depth = static_cast<int>(std::max(0.f, std::ceil(z)));
      if (zbuffer.get(x,y).val <= frag_depth)
      {
        bool discard = shader.fragment(baryCoord, color);
        if(!discard)
        {
          zbuffer.set(x, y, TGAColor(frag_depth));
          image.set(x, y, color);
        }
      }
    }
  }
}
```


## 疑问
1. 为什么上面矩阵的程序是下面这样的？看上去似乎是反着的，理想是顶点 * M * V * P * S变换，但是下面是 S * P * V * M？（这里MV都统一到了ModelMatrix里面了）
```cpp
((*mViewMatrix) * (*mProjectionMatrix) * (*mModelMatrix) * Matrix(gl_vertex)).GetM2V()
```
- 上面Matrix(gl_vertex)是把顶点位置变换到了列向量里面了，对于列向量，应该使用左乘的方式，即ColumnVec * Matrix，又因为矩阵支持结合律，所以可以看为从右向左乘的。![](./Pasted%20image%2020250426175934.png)
  - DX是矩阵右乘体系（从左往右），OPENGL是矩阵左乘体型（从右往左）