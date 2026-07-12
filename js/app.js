/**
 * PDF文档查看器 - 应用逻辑
 * 使用PDF.js进行文档渲染
 */

// 配置PDF.js worker路径
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// 应用状态管理
const AppState = {
    pdfDoc: null,           // PDF文档对象
    currentPage: 1,         // 当前页码
    totalPages: 0,          // 总页数
    scale: 1.0,             // 缩放比例
    defaultScale: 1.0,      // 默认缩放比例
    minScale: 0.25,         // 最小缩放比例
    maxScale: 4.0,          // 最大缩放比例
    scaleStep: 0.25,        // 缩放步长
    isLoading: true,        // 加载状态
    pdfUrl: null,           // PDF文档URL
    renderedPages: new Map(), // 已渲染页面缓存
    isFullscreen: false     // 全屏状态
};

// DOM元素引用
const Elements = {
    canvas: document.getElementById('pdf-canvas'),
    loadingOverlay: document.getElementById('loading-overlay'),
    loadingText: document.querySelector('.loading-text'),
    docTitle: document.getElementById('doc-title'),
    docPages: document.getElementById('doc-pages'),
    totalPages: document.getElementById('total-pages'),
    pageInput: document.getElementById('page-input'),
    prevBtn: document.getElementById('prev-page'),
    nextBtn: document.getElementById('next-page'),
    zoomOutBtn: document.getElementById('zoom-out'),
    zoomInBtn: document.getElementById('zoom-in'),
    zoomLevel: document.getElementById('zoom-level'),
    downloadBtn: document.getElementById('download-btn'),
    printBtn: document.getElementById('print-btn'),
    fullscreenBtn: document.getElementById('fullscreen-btn'),
    errorModal: document.getElementById('error-modal'),
    errorMessage: document.getElementById('error-message'),
    errorClose: document.getElementById('error-close')
};

// 初始化应用
function initApp() {
    // 获取PDF路径（支持URL参数）
    const urlParams = new URLSearchParams(window.location.search);
    const customFile = urlParams.get('file');
    
    // 默认PDF路径 - 使用外部可靠PDF源
    AppState.pdfUrl = customFile || 'https://mozilla.github.io/pdf.js/web/compressed.tracemonkey-pldi-09.pdf';
    
    // 绑定事件
    bindEvents();
    
    // 加载PDF文档
    loadPDF(AppState.pdfUrl);
}

// 绑定事件处理器
function bindEvents() {
    // 翻页按钮
    Elements.prevBtn.addEventListener('click', () => goToPage(AppState.currentPage - 1));
    Elements.nextBtn.addEventListener('click', () => goToPage(AppState.currentPage + 1));
    
    // 页码输入
    Elements.pageInput.addEventListener('change', (e) => {
        const pageNum = parseInt(e.target.value, 10);
        if (pageNum >= 1 && pageNum <= AppState.totalPages) {
            goToPage(pageNum);
        } else {
            e.target.value = AppState.currentPage;
        }
    });
    
    // 缩放按钮
    Elements.zoomOutBtn.addEventListener('click', () => setScale(AppState.scale - AppState.scaleStep));
    Elements.zoomInBtn.addEventListener('click', () => setScale(AppState.scale + AppState.scaleStep));
    
    // 工具按钮
    Elements.downloadBtn.addEventListener('click', downloadPDF);
    Elements.printBtn.addEventListener('click', printPDF);
    Elements.fullscreenBtn.addEventListener('click', toggleFullscreen);
    
    // 错误模态框关闭
    Elements.errorClose.addEventListener('click', () => {
        Elements.errorModal.classList.add('hidden');
    });
    
    // 键盘快捷键
    document.addEventListener('keydown', handleKeyboard);
    
    // 全屏状态变化监听
    document.addEventListener('fullscreenchange', handleFullscreenChange);
}

// 加载PDF文档
async function loadPDF(url) {
    try {
        showLoading('正在加载PDF文档...');
        
        // 加载PDF文档 - 使用withCredentials和cMapUrl配置
        const loadingTask = pdfjsLib.getDocument({
            url: url,
            withCredentials: false,
            cMapUrl: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/cmaps/',
            cMapPacked: true
        });
        
        // 监听加载进度
        loadingTask.onProgress = (progress) => {
            if (progress.total) {
                const percent = Math.round((progress.loaded / progress.total) * 100);
                showLoading(`正在加载PDF文档... ${percent}%`);
            }
        };
        
        AppState.pdfDoc = await loadingTask.promise;
        AppState.totalPages = AppState.pdfDoc.numPages;
        
        // 更新UI信息
        updateDocumentInfo();
        
        // 计算默认缩放比例（适应屏幕宽度）
        await calculateDefaultScale();
        
        // 渲染第一页
        await renderPage(AppState.currentPage);
        
        hideLoading();
        
    } catch (error) {
        console.error('PDF加载失败:', error);
        showError(`无法加载PDF文档: ${error.message || '文件不存在或格式不支持'}`);
        hideLoading();
    }
}

// 计算默认缩放比例
async function calculateDefaultScale() {
    try {
        const page = await AppState.pdfDoc.getPage(1);
        const viewport = page.getViewport({ scale: 1.0 });
        
        // 获取容器宽度（减去padding）
        const containerWidth = window.innerWidth - 80;
        
        // 计算适应屏幕宽度的缩放比例
        AppState.defaultScale = Math.min(containerWidth / viewport.width, 1.5);
        AppState.scale = AppState.defaultScale;
        
        updateZoomLevel();
        
    } catch (error) {
        console.error('计算缩放比例失败:', error);
        AppState.defaultScale = 1.0;
        AppState.scale = 1.0;
    }
}

// 渲染指定页面
async function renderPage(pageNum) {
    try {
        // 获取页面对象
        const page = await AppState.pdfDoc.getPage(pageNum);
        const viewport = page.getViewport({ scale: AppState.scale });
        
        // 设置Canvas尺寸
        Elements.canvas.width = viewport.width;
        Elements.canvas.height = viewport.height;
        
        // 渲染上下文
        const ctx = Elements.canvas.getContext('2d');
        
        // 渲染参数
        const renderContext = {
            canvasContext: ctx,
            viewport: viewport
        };
        
        // 渲染页面
        await page.render(renderContext).promise;
        
        // 缓存已渲染页面（可选：用于性能优化）
        AppState.renderedPages.set(pageNum, true);
        
        // 更新状态
        AppState.currentPage = pageNum;
        updateNavigationButtons();
        updatePageInput();
        
    } catch (error) {
        console.error('页面渲染失败:', error);
        showError(`渲染页面失败: ${error.message}`);
    }
}

// 跳转到指定页面
function goToPage(pageNum) {
    if (pageNum < 1 || pageNum > AppState.totalPages || pageNum === AppState.currentPage) {
        return;
    }
    
    renderPage(pageNum);
}

// 设置缩放比例
function setScale(newScale) {
    // 限制缩放范围
    newScale = Math.max(AppState.minScale, Math.min(AppState.maxScale, newScale));
    
    if (newScale === AppState.scale) {
        return;
    }
    
    AppState.scale = newScale;
    updateZoomLevel();
    
    // 重新渲染当前页面
    renderPage(AppState.currentPage);
}

// 更新缩放显示
function updateZoomLevel() {
    Elements.zoomLevel.textContent = `${Math.round(AppState.scale * 100)}%`;
}

// 更新文档信息
function updateDocumentInfo() {
    Elements.docTitle.textContent = getDocumentTitle();
    Elements.docPages.textContent = `${AppState.totalPages} 页`;
    Elements.totalPages.textContent = AppState.totalPages;
}

// 获取文档标题
function getDocumentTitle() {
    // 尝试从PDF元数据获取标题
    if (AppState.pdfDoc && AppState.pdfDoc._pdfInfo && AppState.pdfDoc._pdfInfo.Title) {
        return AppState.pdfDoc._pdfInfo.Title;
    }
    
    // 从URL提取文件名
    const url = AppState.pdfUrl;
    const filename = url.substring(url.lastIndexOf('/') + 1);
    return filename.replace('.pdf', '');
}

// 更新导航按钮状态
function updateNavigationButtons() {
    Elements.prevBtn.disabled = AppState.currentPage <= 1;
    Elements.nextBtn.disabled = AppState.currentPage >= AppState.totalPages;
}

// 更新页码输入框
function updatePageInput() {
    Elements.pageInput.value = AppState.currentPage;
}

// 显示加载状态
function showLoading(text) {
    AppState.isLoading = true;
    Elements.loadingText.textContent = text;
    Elements.loadingOverlay.classList.remove('hidden');
}

// 隐藏加载状态
function hideLoading() {
    AppState.isLoading = false;
    Elements.loadingOverlay.classList.add('hidden');
}

// 显示错误提示
function showError(message) {
    Elements.errorMessage.textContent = message;
    Elements.errorModal.classList.remove('hidden');
}

// 下载PDF文档
function downloadPDF() {
    if (!AppState.pdfUrl) {
        showError('无法下载：文档路径未知');
        return;
    }
    
    // 创建下载链接
    const link = document.createElement('a');
    link.href = AppState.pdfUrl;
    link.download = getDocumentTitle() + '.pdf';
    link.target = '_blank';
    
    // 触发下载
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// 打印PDF文档
function printPDF() {
    window.print();
}

// 切换全屏模式
function toggleFullscreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch((error) => {
            console.error('全屏请求失败:', error);
            showError('无法进入全屏模式');
        });
    } else {
        document.exitFullscreen();
    }
}

// 处理全屏状态变化
function handleFullscreenChange() {
    AppState.isFullscreen = !!document.fullscreenElement;
    
    // 更新全屏按钮图标（可选：切换不同图标）
    const fullscreenIcon = Elements.fullscreenBtn.querySelector('svg');
    if (AppState.isFullscreen) {
        fullscreenIcon.innerHTML = `
            <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"></path>
        `;
    } else {
        fullscreenIcon.innerHTML = `
            <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"></path>
        `;
    }
}

// 键盘快捷键处理
function handleKeyboard(event) {
    // 避免在输入框中触发快捷键
    if (event.target.tagName === 'INPUT') {
        return;
    }
    
    switch (event.key) {
        case 'ArrowLeft':
        case 'ArrowUp':
            // 上一页
            if (AppState.currentPage > 1) {
                goToPage(AppState.currentPage - 1);
            }
            break;
            
        case 'ArrowRight':
        case 'ArrowDown':
            // 下一页
            if (AppState.currentPage < AppState.totalPages) {
                goToPage(AppState.currentPage + 1);
            }
            break;
            
        case 'Home':
            // 第一页
            goToPage(1);
            break;
            
        case 'End':
            // 最后页
            goToPage(AppState.totalPages);
            break;
            
        case '+':
        case '=':
            // 放大（Ctrl/cmd +）
            if (event.ctrlKey || event.metaKey) {
                event.preventDefault();
                setScale(AppState.scale + AppState.scaleStep);
            }
            break;
            
        case '-':
            // 缩小（Ctrl/cmd -）
            if (event.ctrlKey || event.metaKey) {
                event.preventDefault();
                setScale(AppState.scale - AppState.scaleStep);
            }
            break;
            
        case '0':
            // 重置缩放（Ctrl/cmd 0）
            if (event.ctrlKey || event.metaKey) {
                event.preventDefault();
                setScale(AppState.defaultScale);
            }
            break;
            
        case 'f':
        case 'F':
            // 全屏切换（Ctrl/cmd F）
            if (event.ctrlKey || event.metaKey) {
                event.preventDefault();
                toggleFullscreen();
            }
            break;
            
        case 'Escape':
            // 退出全屏
            if (AppState.isFullscreen) {
                document.exitFullscreen();
            }
            break;
    }
}

// 窗口大小变化时重新计算缩放
window.addEventListener('resize', async () => {
    if (!AppState.isLoading && AppState.pdfDoc) {
        await calculateDefaultScale();
        renderPage(AppState.currentPage);
    }
});

// 启动应用
document.addEventListener('DOMContentLoaded', initApp);