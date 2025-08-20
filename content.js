

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "scanPageForQR") {
        const canvases = document.getElementsByTagName('canvas');
        if (canvases.length > 0) {
            try {
                const dataUrl = canvases[0].toDataURL();
                sendResponse({ found: true, dataUrl: dataUrl });
            } catch (e) {
                console.error("无法读取Canvas数据:", e);
                sendResponse({ found: false, reason: "无法读取Canvas，可能是跨域问题。" });
            }
        } else {
            sendResponse({ found: false, reason: "页面上没有找到Canvas元素。" });
        }
    }
    return true;
});
