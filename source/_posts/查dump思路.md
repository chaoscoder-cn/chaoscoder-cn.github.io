---
title: 查dump思路
date: 2023-02-17
创建时间: 2023-02-17
categories:
  - windbg查dump
tags:
  - CPP
math: true
mermaid: true
---


## 异常参考
参考链接：https://blog.csdn.net/dangwei_90/article/details/129557183
![](./Pasted%20image%2020250908153005.png)
## 符号路径设置
这里从G:\tmpDir\dump\2025.09.05\Dump\58.0.2加载pdb
```bat
srv*D:\software\pdbCache*https://msdl.microsoft.com/download/symbols;G:\tmpDir\dump\2025.09.05\Dump\57.8.3

```
## 关键字段含义
- **FAULTING_IP**
  - 出错的指令地址，指出发生错误时所执行的指令，这的IP值EIP
  - ![](./Pasted%20image%2020250908153426.png)
- **EXCEPTION_RECORD**
  - **异常记录的地址**，即该地址是PEXCEPTION_RECORD类型，并且这里给出了分析异常的命令(`.exr 0x2afaec`)这个很重要
- **DEFAULT_BUCKET_ID**
  - 指出错误的类型（比如NULL_POINTER_READ、DRIVER_FAULT、NULL_CLASS_PTR_DEREFERENCE   ）
- **ERROR_CODE**
- **EXCEPTION_CODE**
  - 异常的错误码
- **EXCEPTION_PARAMETER1**
- **EXCEPTION_PARAMETER2**
- **WRITE_ADDRESS**
- **FOLLOWUP_IP**
- **FAILED_INSTRUCTION_ADDRESS**
- **FAULTING_THREAD**
  - 发生错误的线程ID
- **LAST_CONTROL_TRANSFER**

## 命令行
-  **!analyze -v**
  - 分析
- **.ecxr**
  - 查看当前异常的上下文信息、和部分寄存器信息
- **kb**
  - 显示堆栈崩溃，具体到行
- **kp**
  - 显示当前堆栈，显示传递给堆栈回溯中的每个函数的所有参数

