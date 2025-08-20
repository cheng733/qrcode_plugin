
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: "generateQR",
      title: "生成二维码",
      contexts: ["selection"]
    });
    chrome.contextMenus.create({
      id: "parseQR",
      title: "识别二维码",
      contexts: ["image", "page", "all"]
    });
  });
});

function createCenteredPopup(url, width, height) {
    chrome.windows.getLastFocused((lastFocusedWindow) => {
        const screen = {
            width: lastFocusedWindow.width,
            height: lastFocusedWindow.height,
            left: lastFocusedWindow.left,
            top: lastFocusedWindow.top,
        };

        const left = Math.round(screen.left + (screen.width - width) / 2);
        const top = Math.round(screen.top + (screen.height - height) / 2);

        chrome.windows.create({
            url: url,
            type: "popup",
            width: width,
            height: height,
            left: left,
            top: top
        });
    });
}

chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === "generateQR") {
        const text = info.selectionText || '';
        if (text.trim()) {
            const url = chrome.runtime.getURL("qr-generator.html") + "?data=" + encodeURIComponent(text);
            createCenteredPopup(url, 340, 420);
        }
    } else if (info.menuItemId === "parseQR") {
        if (info.srcUrl) {
            const url = chrome.runtime.getURL("qr-scanner.html") + "?img=" + encodeURIComponent(info.srcUrl);
            createCenteredPopup(url, 550, 650);
        } else {
            chrome.tabs.sendMessage(tab.id, { action: "scanPageForQR" }, (response) => {
                let url = chrome.runtime.getURL("qr-scanner.html");
                if (chrome.runtime.lastError) {
                    console.log("无法连接到content script，直接打开扫描器。");
                } else if (response && response.found) {
                    url += "?img=" + encodeURIComponent(response.dataUrl);
                }
                createCenteredPopup(url, 550, 650);
            });
        }
    }
});
