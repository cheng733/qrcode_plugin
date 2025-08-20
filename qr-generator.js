(function() {
    let currentText = '';

    function showStatus(message, type) {
        const status = document.getElementById('status');
        status.textContent = message;
        status.className = 'status ' + (type || 'success');
        status.style.display = 'block';
        
        setTimeout(function() {
            status.style.display = 'none';
        }, 3000);
    }
    
    function getTextFromURL() {
        try {
            const urlParams = new URLSearchParams(window.location.search);
            const data = urlParams.get('data');
            return data ? decodeURIComponent(data) : '';
        } catch (error) {
            console.error('URL parameter parsing error:', error);
            return '';
        }
    }
    
    function generateQRCode(text) {
        if (!text || text.trim() === '') {
            showStatus('没有文本内容可生成', 'error');
            return;
        }
        
        const qrcodeDiv = document.getElementById('qrcode');
        qrcodeDiv.innerHTML = '';

        try {
            new QRCode(qrcodeDiv, {
                text: text,
                width: 200,
                height: 200,
                colorDark : "#000000",
                colorLight : "#ffffff",
                correctLevel : QRCode.CorrectLevel.H
            });
            showStatus('二维码生成成功！', 'success');
        } catch (error) {
            console.error('二维码生成失败:', error);
            showStatus('生成失败: ' + error.message, 'error');
            qrcodeDiv.innerHTML = '<div style="color: red;">生成失败<br>' + error.message + '</div>';
        }
    }
    
    function downloadQR() {
        const canvas = document.querySelector('#qrcode canvas');
        if (!canvas) {
            showStatus('没有可下载的二维码', 'error');
            return;
        }
        
        try {
            const link = document.createElement('a');
            link.download = 'qrcode.png';
            link.href = canvas.toDataURL('image/png');
            link.click();
            showStatus('下载成功！', 'success');
        } catch (error) {
            showStatus('下载失败: ' + error.message, 'error');
        }
    }
    
    function init() {
        currentText = getTextFromURL();
      
        const textInfo = document.getElementById('textInfo');
        if (currentText) {
            textInfo.textContent = '内容: ' + currentText;
        } else {
            textInfo.textContent = '未接收到内容';
            textInfo.style.background = '#f8d7da';
        }
        
        document.getElementById('downloadBtn').addEventListener('click', downloadQR);
        
        if (currentText) {
            generateQRCode(currentText);
        }
    }
    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();