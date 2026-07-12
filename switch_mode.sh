#!/bin/bash
# PDF展示方式切换工具

echo "========================================"
echo "PDF展示方式切换工具"
echo "========================================"
echo ""

echo "当前配置："
grep "AppState.pdfUrl" js/app.js | grep -v "customFile"
echo ""

echo "请选择："
echo "[1] 本地文件展示 (assets/demo.pdf)"
echo "[2] 服务器/外部URL展示 (Mozilla示例PDF)"
echo "[3] 自定义URL"
echo "[4] 退出"
echo ""

read -p "请输入选项 (1-4): " choice

case $choice in
    1)
        sed -i "s|AppState.pdfUrl = customFile || '[^']*';|AppState.pdfUrl = customFile || 'assets/demo.pdf';|" js/app.js
        echo ""
        echo "✓ 已切换为本地文件展示模式"
        echo "请确保 assets/demo.pdf 文件存在"
        ;;
    2)
        sed -i "s|AppState.pdfUrl = customFile || '[^']*';|AppState.pdfUrl = customFile || 'https://mozilla.github.io/pdf.js/web/compressed.tracemonkey-pldi-09.pdf';|" js/app.js
        echo ""
        echo "✓ 已切换为服务器展示模式"
        ;;
    3)
        read -p "请输入PDF的URL地址: " url
        sed -i "s|AppState.pdfUrl = customFile || '[^']*';|AppState.pdfUrl = customFile || '$url';|" js/app.js
        echo ""
        echo "✓ 已设置自定义URL"
        ;;
    4)
        exit 0
        ;;
    *)
        echo "无效选项"
        exit 1
        ;;
esac

echo ""
echo "当前配置："
grep "AppState.pdfUrl" js/app.js | grep -v "customFile"
echo ""
echo "请重启HTTP服务器使更改生效"