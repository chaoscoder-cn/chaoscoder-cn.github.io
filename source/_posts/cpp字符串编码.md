---
title: C++字符串编码
date: 2022-02-17
创建时间: 2022-02-17
categories:
  - CPP
tags:
  - CPP
math: true
mermaid: true
---

# string wstring 多字节字符集，unicode字符集区别
这里有一个核心的比喻：
- **容器**是盒子（`string` 是小盒子，`wstring` 是大盒子）。
- **字符集**是放进盒子里的规则（怎么把“字”变成“0和1”）。

### 1. 容器的区别：string和wstring区别
|**特性**|**std::string**|**std::wstring**|
|---|---|---|
|**基础类型**|`char` (8-bit / 1字节)|`wchar_t` (宽字符)|
|**Windows大小**|1 字节|**2 字节** (16-bit)|
|**Linux/Mac大小**|1 字节|**4 字节** (32-bit)|
|**主要用途**|存储 ASCII、ANSI (GBK)、UTF-8|存储 Unicode (Windows下通常是 UTF-16)|
|**常用字面量**|`"Hello"`|**`L`**`"Hello"`|
**注意：** `std::string` 并不代表它只能存英文，它只是一个字节序列。它完全可以存中文（GBK）或者 UTF-8 编码的 Unicode。

### 2. 字符集的区别：多字节 (MBCS) vs Unicode
这是**编码方式**的区别，也就是“计算机怎么理解字符”。
#### A. 多字节字符集 (Multi-Byte Character Set / MBCS) - **旧时代的遗产**
- **逻辑：** 英文用 1 个字节，中文（如 GBK 编码）用 2 个字节。字符宽度不固定，所以叫“多字节”。
- **容器：** 必须放在 `std::string` (`char*`) 中。
- **缺点：** **严重依赖系统区域设置 (Locale)**。
  - 同样的一串二进制代码，在中文 Windows 上显示“你好”，拿到日文 Windows 上可能就是乱码。
  - 解析困难：要遍历字符串，必须逐个字节判断“这是英文字符还是半个中文字符？”

#### B. Unicode 字符集 - **现代标准**
Unicode 的目标是给世界上所有字符一个唯一的 ID。但在 C++ 中，我们主要讨论它的两种实现（编码）：
1. **UTF-16 (Windows 的 Unicode):**
  - **容器：** `std::wstring` (`wchar_t*`)。
  - **逻辑：** 绝大多数常用字符（英文、中文）都固定用 **2 个字节**。
  - **优点：** Windows 系统的内核（Kernel）原生就是用这个。如果你调用 Windows API（如 `CreateWindow`），系统内部其实都是 UTF-16。
2. **UTF-8 (互联网与跨平台的 Unicode):**
  - **容器：** `std::string` (`char*`) —— **注意！这里容易混淆。**
  - **逻辑：** 英文 1 字节，中文通常 3 字节。
  - **优点：** 节省空间（如果全是英文），且兼容 ASCII。是 Linux、Web、JSON、XML 的标准。

### 3. Visual Studio 中的“项目属性”开关
在 VS 项目属性中看到的 **“字符集”** 设置（Character Set），实际上是在控制预处理宏，从而决定代码编译时选择哪套 API。
- **选项 1：使用多字节字符集 (Use Multi-Byte Character Set)**
  - 定义宏：`_MBCS`
  - TCHAR 映射为：`char`
  - API 映射：`MessageBox` 自动变成 `MessageBoxA` (ANSI 版本)
  - **场景：** 维护 20 年前的老代码。
- **选项 2：使用 Unicode 字符集 (Use Unicode Character Set) —— 推荐默认**
  - 定义宏：`_UNICODE`
  - TCHAR 映射为：`wchar_t`
  - API 映射：`MessageBox` 自动变成 `MessageBoxW` (Wide 版本)
  - **场景：** 所有现代 Windows 开发。

#### 什么 Windows API 有两个版本？
Windows 为了兼容，每个 API 都有两套。例如 `SetWindowText`：
- `SetWindowTextA` (接收 `char*`)：系统收到后，内部**转换**为 Unicode，再交给内核。
- `SetWindowTextW` (接收 `wchar_t*`)：**直接**交给内核，效率更高。

### 4. 常见使用场景与最佳实践
#### 场景一：Windows 桌面开发 / DirectX / 这里的原生 API
- **推荐：** `std::wstring` + Unicode 字符集设置。
- **原因：** 避免系统内部进行 ANSI 到 Unicode 的转换损耗；防止文件名包含生僻字或外文时在中文系统下打不开（乱码）。
- **代码示例：**
    C++
```cpp
    std::wstring path = L"C:\\MyGame\\素材.png";
    LoadImageW(..., path.c_str(), ...); // 调用宽字符API
```

#### 场景二：跨平台游戏引擎 (Cocos, Custom Engine) / 网络传输
- **推荐：** `std::string` (存储 **UTF-8**)。
- **原因：** 
  1. GPU 显存、Shader、Lua/Python 脚本通常更喜欢 UTF-8。 
  2. Linux 和 Mac 下 `wchar_t` 是 4 字节，与 Windows 的 2 字节不兼容，导致 `wstring` 无法跨平台传输二进制。
- **做法：** 程序内部逻辑全用 UTF-8 (`std::string`)，只在调用 Windows API 甚至显示文字的那一瞬间，转成 UTF-16 (`std::wstring`)。

#### 场景三：读取配置文件 (XML, JSON)
- **现状：** 几乎所有 JSON 库 (RapidJSON, nlohmann/json) 都输出 `std::string` (UTF-8)。
- **处理：** 读取后直接用 `std::string` 处理逻辑。

### 5. 总结：我该怎么选？
|**需求**|**选择**|**解释**|
|---|---|---|
|**纯 Windows 开发**|`std::wstring` (UTF-16)|配合 `L"..."`，符合 Windows API 原生习惯，效率高。|
|**跨平台 / 网络 / 存盘**|`std::string` (**UTF-8**)|也是 Unicode，但是用 `char` 存。兼容性无敌。|
|**老旧代码维护**|`std::string` (MBCS)|配合 ANSI 编码，仅仅为了不改动老逻辑。|
#### 必须要会的转换（UTF-8 <-> UTF-16）
在现代 C++ (C++17/20) 或 Windows 开发中，你经常需要在“内部逻辑(UTF-8)”和“系统API(UTF-16)”之间转换。
**最稳健的 Windows 转换方法（使用 Windows API）：** 不要用 `std::codecvt` (已被 C++17 弃用)，直接用：
1. `MultiByteToWideChar`：把 `char*` (UTF-8) 转为 `wchar_t*` (UTF-16)。
2. `WideCharToMultiByte`：把 `wchar_t*` (UTF-16) 转为 `char*` (UTF-8)。

## Windows下做开发，默认使用多字节字符+std::string，为什么似乎没问题
简单来说，**只要你的程序跑在和你的开发环境（中文 Windows）设置相同的电脑上，就不会有问题。**
但是，一旦你的程序走出了这个“舒适区”，就会遇到以下**4种“必死”的场景**：

---
### 1. “乱码之灾”：跨语言环境运行
这是 MBCS (多字节/ANSI) 最大的硬伤。 **MBCS 的本质是**：`std::string` 里的二进制数据到底代表什么字，**取决于当前电脑的控制面板设置（System Locale）**。
- **场景：** 你写了一个程序，里面有一行代码 `string s = "你好";` (GBK编码)。
- **在中文 Windows 上跑：** 系统知道这是 GBK，显示“你好”。
- **在美国/英文 Windows 上跑：** 英文系统的默认编码是 Windows-1252（西欧语言）。
  - 它会把“你好”的 GBK 二进制强行按照西欧字符解释。
  - **结果：** 显示出来是一串诡异的符号（如 `ä½ å¥½`），甚至导致程序崩溃。
  - **后果：** 你的游戏或软件如果卖给海外用户，或者用户为了玩其他游戏把系统改成了英文/日文区，你的界面就全乱了。

### 2. “文件读写失败”：路径中包含外文
这是很多国产软件在海外水土不服的主要原因。
- **场景：** 你的代码用 `fopen` 或者 `fstream` 打开一个文件，传入的是 `std::string` 路径。
- **用户情况：** 一个俄罗斯用户，他的用户名叫 `Иван` (伊万)。他的存档路径是 `C:\Users\Иван\Documents\MyGame\save.dat`。
- **问题：**
  - 你的程序是 MBCS 编译的，在中文系统下运行。
  - 中文的编码表（GBK）里根本没有俄语字符 `И`。
  - 当你试图把这个路径存入 `std::string` 时，这些俄文字符会因为无法映射而变成问号 `?`。
  - **结果：** 程序试图打开 `C:\Users\????\Documents...`，**直接报错“文件找不到”**。用户明明看到了文件，你的程序就是读不到。
        
### 3. “不支持 Emoji 和生僻字”
MBCS (特别是中文 GBK) 是 20 年前的标准，它包含的汉字数量是有限的（大约 2 万多字）。
- **场景：** 现在的用户很喜欢用 Emoji（😂、🔥）或者你的程序需要处理一些生僻字（如人名）。
- **问题：** `std::string` (MBCS 模式) 根本存不下 Emoji。GBK 编码表中没有这些位置。
- **结果：** 变成 `??` 或者被截断，导致数据丢失。而 Unicode (`wstring` 或 UTF-8) 可以轻松容纳地球上所有的符号。

### 4. 性能损耗（虽然微小，但在频繁调用时存在）
正如上一条回答提到的，Windows 内核**只认识** Unicode (UTF-16)。
- **现状：** 当你在 MBCS 模式下调用 `SetWindowTextA` (传入 `std::string`)。
- **系统内部操作：**
  1. Windows 申请一块内存。
  2. 根据当前系统语言设置，把你传进来的 MBCS 字符串转换成 Unicode 字符串。
  3. 调用 `SetWindowTextW`。
  4. 释放内存。
- **结论：** 你每一次调用 Windows API，系统都在背后偷偷做了一次“分配内存 -> 转换 -> 释放内存”的操作。如果是在高频循环中（比如游戏每帧更新 UI），这是一种无谓的浪费。
---

### 总结：什么时候会有问题？

| **你的应用场景**            | **MBCS + std::string 会有问题吗？** | **建议**                   |
| --------------------- | ----------------------------- | ------------------------ |
| **自用工具 / 只给公司同事用**    | **没问题** 🟢                    | 大家都用中文系统，放心用，开发快最重要。     |
| **只在中国大陆发行**          | **基本没问题** 🟡                  | 除非遇到生僻字人名，或者用户喜欢用 Emoji。 |
| **想上 Steam / 卖给海外用户** | **必死无疑** 🔴                   | 只要用户的系统不是中文，你的程序就是乱码或闪退。 |
| **处理用户上传的文件/路径**      | **高风险** 🟠                    | 只要路径里带个非中文字符，文件操作就挂了。    |

---

## 我该怎么做？
如果你不想把现有的 `std::string` 全部改成 `std::wstring`，有一个**现代且折中**的方案（也是目前最流行的方案）：
**“UTF-8 Everywhere” (全链路 UTF-8)**
1. **代码里：** 依然使用 `std::string`，但是**规定** .h、.cpp的文件编码必须是 **UTF-8** 编码（而不是默认的 GBK/ANSI）。
2. **存盘/网络：** UTF-8 本来就是国际标准，完美兼容。
3. **调 Windows API 时：** 写一个辅助函数，在调用 API 的**那一瞬间**，把 UTF-8 的 `string` 转成 `wstring` 传给 Windows。

这样做既保留了 `std::string` 的方便，又解决了国际化和乱码问题。

代码设置：
![](./Pasted%20image%2020260107002431.png)
![](./Pasted%20image%2020260107002435.png)

**辅助函数**
```cpp
#include <string>
#include <windows.h>
#include <stdexcept>

// 1. 把 UTF-8 (std::string) 转为 UTF-16 (std::wstring)
// 用途：用于传给 Windows API，例如 SetWindowTextW
inline std::wstring ToWide(const std::string& utf8Str) {
    if (utf8Str.empty()) return std::wstring();
    
    // 计算需要的长度
    int size_needed = MultiByteToWideChar(CP_UTF8, 0, &utf8Str[0], (int)utf8Str.size(), NULL, 0);
    std::wstring wstrTo(size_needed, 0);
    
    // 执行转换
    MultiByteToWideChar(CP_UTF8, 0, &utf8Str[0], (int)utf8Str.size(), &wstrTo[0], size_needed);
    return wstrTo;
}

// 2. 把 UTF-16 (std::wstring) 转为 UTF-8 (std::string)
// 用途：从 Windows API 拿到数据后，转回 std::string 给核心逻辑用
inline std::string ToUtf8(const std::wstring& wideStr) {
    if (wideStr.empty()) return std::string();
    
    int size_needed = WideCharToMultiByte(CP_UTF8, 0, &wideStr[0], (int)wideStr.size(), NULL, 0, NULL, NULL);
    std::string strTo(size_needed, 0);
    
    WideCharToMultiByte(CP_UTF8, 0, &wideStr[0], (int)wideStr.size(), &strTo[0], size_needed, NULL, NULL);
    return strTo;
}
```


## 疑问解答
### 1. vs设置项目属性 选择多字节字符集和Unicode字符集，区别在于什么
在 Visual Studio 的项目属性中，这两个选项的根本区别在于：**宏定义不同**，从而导致**基本字符类型**和**API 指向**发生了变化。
这里的“Unicode 字符集”，在 Windows/VS 的语境下，特指 **UTF-16**（宽字符）。
#### 1. 内存存储方式的区别
假设我们要存字符串：`"A中"` (一个英文字母 + 一个汉字)。
##### 选项 A：多字节字符集 (MBCS)
- **对应类型：** `char`
- **编码逻辑：** 英文 1 字节，中文 2 字节（GBK编码）。
- **内存样子：**
```cpp
    |  41  |  D6  D0  |  00  |
     'A'     '中'     结束符
    (1字节)  (2字节)
```
-  **总长度：** 3 字节 + \0
- **特点：** 也就是你理解的“变长”。处理起来很麻烦，必须检查字节头来判断这是个字母还是半个汉字。

#### 选项 B：Unicode 字符集 (VS 里的含义)
- **对应类型：** `wchar_t` (宽字符)
- **编码逻辑：** **统统 2 字节**（UTF-16 编码）。
- **内存样子：
```cpp
    |  41 00  |  2D 4E  |  00 00  |
      'A'       '中'      结束符
     (2字节)    (2字节)
```
- **总长度：** 4 字节 + \0\0
- **特点：** 1. **英文变胖了：** 哪怕是 'A'，也要占用 2 个字节（高位补0）。 2. **规整：** 绝大多数常用字都是 2 字节，不管你是英文还是中文，索引计算非常快（`str[i]` 就能直接定位到第 i 个字，而 MBCS 做不到）。
        
---

#### 2. 对代码的影响（宏魔法）
当你切换这个选项时，Visual Studio 实际上只是在后台帮你定义了一个宏，然后偷梁换柱：

|**你的代码写了什么**|**选“多字节”时 (定义 _MBCS)**|**选“Unicode”时 (定义 _UNICODE)**|
|---|---|---|
|字符类型 `TCHAR`|变成了 `char`|变成了 `wchar_t`|
|字符串宏 `TEXT("Hi")`|变成了 `"Hi"`|变成了 `L"Hi"`|
|系统 API `MessageBox`|编译成 `MessageBoxA` (ANSI版)|编译成 `MessageBoxW` (宽字符版)|
|窗口类结构体 `WNDCLASS`|变成了 `WNDCLASSA`|变成了 `WNDCLASSW`|

#### 3. 为什么我们要选“Unicode”？
即使我们采用了 **“UTF-8 Everywhere”** (主要逻辑用 `std::string`) 策略，我们在项目属性里**依然强烈建议**选择 **“使用 Unicode 字符集”**。
原因如下：
1. **对齐 Windows 内核：** Windows 内核只认 `wchar_t`。如果你选“多字节”，当你调用 `MessageBox` 时，编译器会给你指向 `MessageBoxA`。 `MessageBoxA` 在内部干了什么？它会把你的字符串转成 `wchar_t`，然后去调 `MessageBoxW`。 **选 Unicode，就是为了让所有系统结构体（如窗口信息、文件句柄）默认都使用宽字符版本，避免系统内部多做一次无用的转换。**
2. **避免隐式 Bug：** 如果我们显式地使用宽字符 API（如我们之前的计划，在边界处转成 `wstring`），我们需要所有的 Windows 结构体（比如 `WNDCLASS`）也是宽字符版本的，这样才能匹配上。
#### 总结
- **多字节 (MBCS)：** 英文1字节，中文2字节。**省空间，但处理复杂，国际化差。**
- **Unicode (Windows):** 英文2字节，中文2字节。**稍微浪费空间（对纯英文来说），但格式统一，是 Windows 的原生形态。**

## 2. 选了多字节字符集，和Unicode字符集，用的std::string 会不一样吗？

**完全不会变**。
无论你在项目属性里选“多字节字符集”还是“Unicode 字符集”，**`std::string` 永远都是 `std::string`**。
选择多字节字符集和UNICODE字符集，对于std::string 没有变化，变化的是Windows的接口，比如MessageBox，如果多字节字符集，他会变成MessageBoxA，也就是接受char，如果UNICODE，他会变成MessageBoxW，也就是接受wchar_t。

### 那到底谁变了？
|**代码写了什么**|**选“多字节字符集” (MBCS)**|**选“Unicode 字符集”**|
|---|---|---|
|`std::string`|**没变** (char)|**没变** (char)|
|`std::wstring`|**没变** (wchar_t)|**没变** (wchar_t)|
|`char`|1 字节|1 字节|
|`wchar_t`|2 字节|2 字节|
|---|---|---|
|**`TCHAR`** (微软特供)|变成 `char`|变成 `wchar_t`|
|**`TEXT("Hi")`**|变成 `"Hi"`|变成 `L"Hi"`|
|`MessageBox`|指向 `MessageBoxA`|指向 `MessageBoxW`|

## 3. 在命令行加 /utf8，有什么用

简单来说，`/utf-8` 这个开关决定了你的**代码里的中文，最终变成了什么样子的“0和1”存进 `.exe` 文件里**。

**场景：你的代码里写了一句中文**
```cpp
// 你的源文件 main.cpp
std::string s = "你好";
```
### 情况 A：默认状态（不加 `/utf-8`）
Visual Studio 默认认为：“既然你在中文 Windows 上开发，那你代码里的字符串肯定想存成 GBK 吧。”
1. **编译时：** 编译器看到 `"你好"`。
2. **编码动作：** 它查阅 GBK 码表，找到“你好”对应的二进制是 `C4 E3 BA C3`。
3. **结果：** 在生成的 `game.exe` 数据段里，写入了 **GBK 编码** 的字节流。
4. **运行时灾难：**
  - 你调用了我给你的 `ToWide(s)` 函数。
  - 函数内部调用 `MultiByteToWideChar(CP_UTF8, ...)`。
  - **系统懵了：** 你让系统把 `C4 E3 BA C3` (GBK) 当作 UTF-8 去解析。但这两个字节在 UTF-8 规则里可能是不合法的，或者被解析成完全不相关的乱码字符。
  - **最终：** 弹窗显示一堆乱码。
        
### 情况 B：加了 `/utf-8` （推荐状态）
这个开关告诉编译器：“别自作聪明！把所有的字符串字面量都强制按 **UTF-8** 编码存进 exe 里！”

1. **编译时：** 编译器看到 `"你好"`。
2. **编码动作：** 它强制使用 UTF-8 规则，生成的二进制是 `E4 BD A0 E5 A5 BD`。
3. **结果：** 在生成的 `game.exe` 数据段里，写入了 **UTF-8 编码** 的字节流。
4. **运行时完美：**
  - 你调用 `ToWide(s)`。
  - 函数内部调用 `MultiByteToWideChar(CP_UTF8, ...)`。
  - **系统很开心：** 输入的数据正是标准的 UTF-8，转换成功。
  - **最终：** 弹窗显示“你好”。
        
---

### 为什么必须加？
因为 `std::string` 只是一个容器，它不知道自己装的是牛奶（UTF-8）还是水（GBK）。
- **你的转换函数 (`ToWide`)** 就像一个“牛奶过滤器”，它**硬性规定**输入必须是 UTF-8。
- **编译器选项 `/utf-8`** 就是为了确保你往 `std::string` 里灌进去的确确实实是“牛奶”。
如果你不加这个选项，虽然你的函数写对了，但**数据源头**（字符串字面量）被编译器偷偷换成了 GBK，整个链路自然就断了。
### 总结
- **不加 `/utf-8`：** `string s = "你好"` -> 内存里是 **GBK** -> `ToWide` 转换失败 -> **乱码**。
- **加了 `/utf-8`：** `string s = "你好"` -> 内存里是 **UTF-8** -> `ToWide` 转换成功 -> **正常**。

这也是为什么在跨平台开发中（Linux 下 GCC 默认就是 UTF-8），为了让 Windows 的行为和 Linux 统一，这个开关是现代 C++ 项目的标配。

