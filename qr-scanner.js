(function() {
    const video = document.createElement('video');
    const canvasElement = document.getElementById('canvas');
    const canvas = canvasElement.getContext('2d');
    const preview = document.getElementById('preview');
    const resultElement = document.getElementById('result');
    const statusElement = document.querySelector('.status');

    let scanning = false;
    let stream = null;

    function showStatus(message, type = 'info') {
        statusElement.textContent = message;
        statusElement.className = 'status ' + type;
    }

    function showResult(text) {
        if (text) {
            resultElement.innerHTML = `<div class="success">识别成功！</div><div style="margin-top: 10px; word-wrap: break-word;">${text}</div>`;
        } else {
            resultElement.innerHTML = `<div class="error">未识别到二维码</div>`;
        }
    }

    function scanImage(img) {
        canvasElement.width = img.width;
        canvasElement.height = img.height;
        canvas.drawImage(img, 0, 0, img.width, img.height);
        const imageData = canvas.getImageData(0, 0, img.width, img.height);
        
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: "dontInvert",
        });

        if (code) {
            showResult(code.data);
            showStatus('识别成功！', 'success');
        } else {
            showResult(null);
            showStatus('未识别到二维码', 'error');
        }
    }

    function tick() {
        if (!scanning || video.readyState !== video.HAVE_ENOUGH_DATA) {
            if (scanning) {
                requestAnimationFrame(tick);
            }
            return;
        }
        
        canvasElement.height = video.videoHeight;
        canvasElement.width = video.videoWidth;
        canvas.drawImage(video, 0, 0, canvasElement.width, canvasElement.height);
        const imageData = canvas.getImageData(0, 0, canvasElement.width, canvasElement.height);
        
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: "dontInvert",
        });

        if (code) {
            showResult(code.data);
            showStatus('识别成功！', 'success');
            stopCamera(); // 识别成功后停止
        } else {
            requestAnimationFrame(tick);
        }
    }

    function startCamera() {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            showStatus('您的浏览器不支持摄像头访问', 'error');
            return;
        }
        
        scanning = true;
        document.getElementById('cameraBtn').style.display = 'none';
        document.getElementById('stopBtn').style.display = 'inline-block';
        showStatus('正在请求摄像头权限...', 'info');

        navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })
            .then(function(s) {
                stream = s;
                video.srcObject = stream;
                video.setAttribute("playsinline", true);
                video.play();
                preview.innerHTML = '';
                preview.appendChild(video);
                showStatus('正在扫描...请将二维码对准摄像头', 'info');
                requestAnimationFrame(tick);
            })
            .catch(function(err) {
                showStatus(`摄像头访问失败: ${err.name}`, 'error');
                stopCamera();
            });
    }

    function stopCamera() {
        scanning = false;
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            stream = null;
        }
        document.getElementById('cameraBtn').style.display = 'inline-block';
        document.getElementById('stopBtn').style.display = 'none';
        preview.innerHTML = '<div class="overlay">等待输入...</div>';
        if (statusElement.textContent.includes('扫描')) {
            showStatus('扫描已停止', 'info');
        }
    }

    function init() {
        document.getElementById('cameraBtn').addEventListener('click', startCamera);
        document.getElementById('stopBtn').addEventListener('click', stopCamera);
        
        document.getElementById('fileBtn').addEventListener('click', () => {
            document.getElementById('fileInput').click();
        });

        document.getElementById('fileInput').addEventListener('change', (event) => {
            const file = event.target.files[0];
            if (!file) return;

            stopCamera();
            const reader = new FileReader();
            reader.onload = function(e) {
                const img = new Image();
                img.onload = function() {
                    preview.innerHTML = '';
                    preview.appendChild(img);
                    scanImage(img);
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });

        const urlParams = new URLSearchParams(window.location.search);
        const imageUrl = urlParams.get('img');
        if (imageUrl) {
            showStatus('正在加载图片...', 'info');
            const img = new Image();
            img.crossOrigin = "Anonymous";
            img.onload = function() {
                preview.innerHTML = '';
                preview.appendChild(img);
                scanImage(img);
            };
            img.onerror = function() {
                showStatus('图片加载失败，请检查URL或网络', 'error');
            }
            img.src = imageUrl;
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();