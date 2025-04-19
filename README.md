# 笔记本应用

一个基于Electron和React的桌面端笔记本应用，支持Markdown格式和时间线展示。

## 功能

- 笔记的创建、编辑、删除、标签管理
- 时间线模式和复习模式切换
- 支持Markdown格式的文本和图片
- 支持笔记评论
- 支持导入导出Markdown文件
- 本地存储，无需注册登录

## 安装

1. 确保已安装Node.js和npm
2. 克隆项目
3. 安装依赖：
```
npm install
```
4. 启动应用：
```
npm start
```

## 构建

```
npm run make
```

## 技术栈

- Electron
- React
- electron-store (本地数据存储)
- react-markdown (Markdown渲染)

## 开发

项目结构:
- `src/`: 源代码目录
  - `components/`: React组件
  - `models/`: 数据模型
  - `utils/`: 工具函数
  - `main.js`: Electron主进程
  - `preload.js`: 预加载脚本
- `public/`: 静态资源目录 