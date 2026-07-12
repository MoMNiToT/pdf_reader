# PDF文档查看器

一个简洁优雅的PDF文档在线查看器静态网页，支持本地和云端部署。

## 功能特性

- 📄 **PDF在线浏览** - 使用PDF.js渲染，无需下载即可查看
- 🔍 **缩放控制** - 支持25%~400%缩放范围
- 📖 **翻页导航** - 支持键盘快捷键和按钮翻页
- ⬇️ **下载功能** - 一键下载PDF文档
- 🖨️ **打印支持** - 支持浏览器打印功能
- 🖥️ **全屏模式** - 专注阅读体验
- 📱 **响应式设计** - 自动适配桌面和移动设备
- ⌨️ **键盘快捷键** - 提升操作效率

---

## PDF展示方式详解

本项目支持两种PDF展示方式：**本地文件展示** 和 **服务器/外部URL展示**。

### 📁 方式一：本地文件展示

将PDF文件放在项目目录中，通过本地HTTP服务器访问。

#### 优点
- ✅ 无需依赖外部网络
- ✅ 文件安全，不暴露在公网
- ✅ 加载速度快（局域网内）
- ✅ 适合内部文档、敏感资料

#### 缺点
- ⚠️ 需要启动HTTP服务器
- ⚠️ 部分HTTP服务器对大文件支持不佳
- ⚠️ 可能遇到CORS或流式传输问题

#### 配置步骤

**步骤1：准备PDF文件**

将PDF文件放入 `assets/` 目录：
```
pdf-viewer/
├── assets/
│   └── demo.pdf  ← 您的PDF文件
```

**步骤2：修改配置文件**

编辑 `js/app.js` 第54行，改为本地路径：
```javascript
// 使用本地PDF文件
AppState.pdfUrl = customFile || 'assets/demo.pdf';
```

**步骤3：启动本地服务器**

推荐使用Node.js服务器（对大文件支持更好）：
```bash
# 方式1：npx serve（推荐）
cd pdf-viewer
npx serve

# 方式2：Python HTTP服务器
python -m http.server 8080
```

**步骤4：访问页面**

```
http://localhost:3000  # npx serve默认端口
http://localhost:8080  # Python HTTP服务器
```

---

### 🌐 方式二：服务器/外部URL展示

使用托管在服务器上的PDF文件或外部URL。

#### 优点
- ✅ 无需本地文件，部署简单
- ✅ 支持CDN加速，全球访问快
- ✅ 适合公开文档、演示资料
- ✅ 不受本地服务器限制

#### 缺点
- ⚠️ 依赖网络连接
- ⚠️ 外部URL需支持HTTPS和CORS
- ⚠️ 文件公开可访问

#### 配置步骤

**方式A：使用外部URL（当前默认）**

编辑 `js/app.js` 第54行：
```javascript
// 使用外部PDF URL
AppState.pdfUrl = customFile || 'https://mozilla.github.io/pdf.js/web/compressed.tracemonkey-pldi-09.pdf';
```

支持的外部URL示例：
```javascript
// Mozilla官方示例PDF
'https://mozilla.github.io/pdf.js/web/compressed.tracemonkey-pldi-09.pdf'

// 您自己的服务器URL（需支持HTTPS和CORS）
'https://your-server.com/documents/sample.pdf'

// GitHub Pages托管的PDF
'https://username.github.io/repo/assets/document.pdf'
```

**方式B：部署到云端服务器**

1. **GitHub Pages**
   ```bash
   # 将项目推送到GitHub仓库
   git add .
   git commit -m "Add PDF viewer"
   git push
   
   # 启用Pages：Settings → Pages → Source: main branch
   # 访问：https://username.github.io/pdf-viewer
   ```

2. **Vercel**
   ```bash
   npm install -g vercel
   vercel --prod
   ```

3. **Netlify**
   - 登录 [Netlify](https://www.netlify.com/)
   - 拖拽 `pdf-viewer` 目录到部署区域
   - 或连接GitHub仓库自动部署

---

## 两种方式对比

| 特性 | 本地文件展示 | 外部URL展示 |
|-----|------------|------------|
| 网络依赖 | 无需网络 | 需要网络 |
| 文件安全 | 高（本地存储） | 低（公网可访问） |
| 部署复杂度 | 中（需HTTP服务器） | 低（直接访问） |
| 大文件支持 | 取决于服务器 | 好（CDN支持） |
| 适用场景 | 内部文档、敏感资料 | 公开文档、演示 |

---

## 切换展示方式

本项目提供三种方式切换本地展示和服务器展示模式：

### 方式1：使用切换脚本（推荐）

**Windows系统**：双击运行 `switch_mode.bat`

**Linux/Mac系统**：
```bash
chmod +x switch_mode.sh
./switch_mode.sh
```

脚本会显示交互菜单：
```
[1] 本地文件展示 (assets/demo.pdf)
[2] 服务器/外部URL展示 (Mozilla示例PDF)
[3] 自定义URL
[4] 退出
```

选择后自动修改配置文件，重启服务器即可生效。

---

### 方式2：手动修改配置

编辑 `js/app.js` 第54行：

**本地展示**：
```javascript
AppState.pdfUrl = customFile || 'assets/demo.pdf';
```

**服务器展示**：
```javascript
AppState.pdfUrl = customFile || 'https://mozilla.github.io/pdf.js/web/compressed.tracemonkey-pldi-09.pdf';
```

**自定义URL**：
```javascript
AppState.pdfUrl = customFile || 'https://your-server.com/your-doc.pdf';
```

---

### 方式3：URL参数临时指定

访问时添加 `?file=` 参数，不修改配置文件：

**本地文件**：
```
http://localhost:8080/?file=assets/your-doc.pdf
```

**外部URL**：
```
http://localhost:8080/?file=https://example.com/sample.pdf
```

---

### 切换方式对比

| 方式 | 适用场景 | 持久性 | 操作难度 |
|-----|---------|--------|---------|
| 切换脚本 | 经常切换模式 | 永久修改 | 简单 |
| 手动修改 | 一次性配置 | 永久修改 | 中等 |
| URL参数 | 临时测试不同文档 | 不修改配置 | 最简单 |

---

## 自定义PDF文档

### 方式1：替换默认文件

将您的PDF放入 `assets/` 目录，重命名为 `demo.pdf`。

### 方式2：URL参数指定

访问时添加 `?file=` 参数：
```
# 本地文件
http://localhost:8080/?file=assets/your-doc.pdf

# 外部URL
http://localhost:8080/?file=https://example.com/sample.pdf
```

### 方式3：修改配置文件

编辑 `js/app.js` 第54行：
```javascript
// 本地文件
AppState.pdfUrl = customFile || 'assets/your-doc.pdf';

// 或外部URL
AppState.pdfUrl = customFile || 'https://your-server.com/doc.pdf';
```

---

## 常见问题

### Q1: 本地PDF加载失败，显示ERR_ABORTED

**原因**: Python HTTP服务器对大文件（>1MB）的流式传输可能不兼容PDF.js。

**解决方案**:
```bash
# 使用Node.js服务器替代Python
npx serve

# 或使用外部URL方式
# 修改app.js第54行为外部URL
```

### Q2: 外部PDF无法加载

**原因**: 外部URL需满足以下条件：
- 使用HTTPS协议
- 服务器支持CORS（跨域访问）
- 文件可公开访问

**解决方案**:
- 使用支持CORS的CDN托管PDF
- 或将PDF放在自己的服务器上并配置CORS头

### Q3: 如何判断当前使用哪种方式？

检查 `js/app.js` 第54行：
```javascript
// 本地文件：路径以 'assets/' 开头
AppState.pdfUrl = customFile || 'assets/demo.pdf';

// 外部URL：路径以 'https://' 开头
AppState.pdfUrl = customFile || 'https://mozilla.github.io/...';
```

### Q4: 删除本地demo.pdf后，网页仍显示PDF？

**原因**: 当前配置使用的是外部URL，不依赖本地文件。

**解决**: 如需使用本地文件，修改配置：
```javascript
AppState.pdfUrl = customFile || 'assets/demo.pdf';
```

---

## 快速开始

### 本地部署

```bash
# 进入项目目录
cd pdf-viewer

# 方式1：Node.js服务器（推荐）
npx serve

# 方式2：Python HTTP服务器
python -m http.server 8080

# 访问 http://localhost:3000（Node.js）
# 或 http://localhost:8080（Python）
```

### 云端部署

**GitHub Pages**
1. 推送项目到GitHub仓库
2. Settings → Pages → Source: main branch
3. 访问 `https://username.github.io/pdf-viewer`

**Vercel**
```bash
vercel --prod
```

**Netlify**
- 拖拽项目目录到Netlify部署区域

---

## 键盘快捷键

| 快捷键 | 功能 |
|-------|------|
| `←` / `↑` | 上一页 |
| `→` / `↓` | 下一页 |
| `Home` | 第一页 |
| `End` | 最后页 |
| `Ctrl` + `+` | 放大 |
| `Ctrl` + `-` | 缩小 |
| `Ctrl` + `0` | 重置缩放 |
| `Ctrl` + `F` | 全屏模式 |
| `Esc` | 退出全屏 |

---

## 目录结构

```
pdf-viewer/
├── index.html          # 主页面
├── css/
│   └── style.css       # 样式文件
├── js/
│   └── app.js          # 应用逻辑（包含PDF路径配置）
├── assets/
│   └── demo.pdf        # 本地PDF文档（可选）
├── test.html           # 测试页面
└── README.md           # 本文档
```

---

## 技术架构

- **前端框架**: 纯HTML + CSS + JavaScript（无框架依赖）
- **PDF渲染**: [PDF.js](https://mozilla.github.io/pdf.js/) v3.11.174 (Mozilla开源库)
- **样式方案**: CSS3 + CSS Variables
- **部署方式**: 纯静态文件，无需构建

---

## 浏览器兼容性

| 浏览器 | 最低版本 |
|-------|---------|
| Chrome | 60+ |
| Firefox | 55+ |
| Safari | 11+ |
| Edge | 79+ (Chromium版) |

---

## 注意事项

### CORS限制
- 本地文件访问需使用HTTP服务器
- 外部PDF URL需支持HTTPS和CORS
- 不支持HTTP协议的URL（仅HTTPS）

### 性能建议
- 单个PDF文档建议<10MB
- 大文档可能需要较长加载时间
- 高分辨率屏幕可能影响渲染性能

### 安全性
- 纯前端静态网页，无用户数据存储
- 本地文件仅在内网可访问
- 外部URL文件公开可访问

---

## 许可证

本项目采用 MIT 许可证。

---

## 更新日志

### v1.0.0 (2026-07-10)

- ✅ 初始版本发布
- ✅ PDF.js集成与渲染
- ✅ 支持本地文件和外部URL两种展示方式
- ✅ 翻页、缩放、下载、打印、全屏功能
- ✅ 响应式设计与移动适配
- ✅ 键盘快捷键支持
- ✅ 本地与云端部署支持