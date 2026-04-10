# CodeSnap Tools

基于 Electron + React 19 + TypeScript + Vite + Yarn 构建的轻量级本地代码片段管理桌面应用

## 功能特性

- 快速保存常用代码片段
- 代码片段分类管理
- 全文搜索功能
- 语法高亮显示
- 快捷插入到编辑器

## 技术栈

- **Electron** - 跨平台桌面应用框架
- **React 19** - 用户界面构建
- **TypeScript** - 类型安全
- **Vite** - 极速构建工具
- **Yarn** - 包管理器

## 开发环境

```bash
# 安装依赖
yarn install

# 启动开发模式
yarn dev

# 构建应用
yarn build
```

## 项目结构

```
├── src/
│   ├── main/       # Electron 主进程
│   └── renderer/   # React 渲染进程
├── package.json
├── vite.config.ts
└── tsconfig.json
```

## License

MIT
