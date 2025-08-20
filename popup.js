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

function generateQR() {
    const text = document.getElementById('textInput').value.trim();
    if (!text) {
        alert('请输入要生成二维码的文本');
        return;
    }
    console.log('准备生成二维码:', text);
    const url = chrome.runtime.getURL("qr-generator.html") + "?data=" + encodeURIComponent(text)
    createCenteredPopup(url, 340, 420);
}

function parseQR() {
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
        if (tabs[0]) {
            chrome.tabs.sendMessage(tabs[0].id, {
                action: "parseQR"
            }, function (response) {
                if (chrome.runtime.lastError) {
                    console.log('消息发送失败:', chrome.runtime.lastError.message);
                }
            });
        }

        window.close();
    });
}


const textInput = document.getElementById('textInput');
if (textInput) {
    textInput.focus();

    // 监听回车键
    textInput.addEventListener('keypress', function (e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            generateQR();
        }
    });
}


const generateBtn = document.getElementById('generateBtn');
if (generateBtn) {
    generateBtn.addEventListener('click', generateQR);
}

const parseBtn = document.getElementById('parseBtn');
if (parseBtn) {
    parseBtn.addEventListener('click', parseQR);
}