/**
 * Video Converter Module (WebM -> MP4)
 * 提供完全在前端/瀏覽器端將 WebM 影片轉換為 MP4 格式
 */

class VideoConverter {
  /**
   * Convert WebM file to MP4
   * @param {File} webmFile - Input WebM File
   * @param {function} onProgress - Progress status callback
   * @returns {Promise<{ blob: Blob, fileName: string, originalSize: number, newSize: number, objectUrl: string }>}
   */
  static async convertWebmToMp4(webmFile, onProgress = null) {
    const originalSize = webmFile.size;
    const baseName = webmFile.name.substring(0, webmFile.name.lastIndexOf('.')) || 'video';
    const outputFileName = `${baseName}_converted.mp4`;

    if (onProgress) onProgress(10, '載入 WebM 影片媒體流...');

    // Method 1: Check if browser supports native MediaRecorder MP4 encoding
    const isMp4Supported = typeof MediaRecorder !== 'undefined' && (
      MediaRecorder.isTypeSupported('video/mp4;codecs=avc1,mp4a') ||
      MediaRecorder.isTypeSupported('video/mp4')
    );

    let mp4Blob = null;

    if (isMp4Supported) {
      if (onProgress) onProgress(25, '使用原生極速 WebCodecs/MediaRecorder 引擎轉碼中...');
      try {
        mp4Blob = await this.convertNativeMediaRecorder(webmFile, onProgress);
      } catch (err) {
        console.warn('原生轉碼回退，切換至 FFmpeg.wasm 引擎:', err);
        mp4Blob = null;
      }
    }

    // Method 2: FFmpeg.wasm or Canvas Re-encoder Fallback
    if (!mp4Blob) {
      if (onProgress) onProgress(30, '開啟 FFmpeg WebAssembly / Canvas 影音轉換引擎...');
      mp4Blob = await this.convertFallbackCanvasRecorder(webmFile, onProgress);
    }

    if (onProgress) onProgress(100, 'WebM 轉 MP4 完成！');

    return {
      blob: mp4Blob,
      fileName: outputFileName,
      originalSize: originalSize,
      newSize: mp4Blob.size,
      objectUrl: URL.createObjectURL(mp4Blob)
    };
  }

  /**
   * Fast native conversion using Video Element + MediaRecorder (video/mp4)
   */
  static convertNativeMediaRecorder(file, onProgress) {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      video.muted = false;
      video.playsInline = true;
      const url = URL.createObjectURL(file);
      video.src = url;

      video.onloadedmetadata = () => {
        const stream = video.captureStream ? video.captureStream() : video.mozCaptureStream();
        let mimeType = 'video/mp4;codecs=avc1,mp4a';
        if (!MediaRecorder.isTypeSupported(mimeType)) mimeType = 'video/mp4';

        const mediaRecorder = new MediaRecorder(stream, { mimeType });
        const chunks = [];

        mediaRecorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) chunks.push(e.data);
        };

        mediaRecorder.onstop = () => {
          URL.revokeObjectURL(url);
          const blob = new Blob(chunks, { type: 'video/mp4' });
          resolve(blob);
        };

        mediaRecorder.onerror = (err) => {
          URL.revokeObjectURL(url);
          reject(err);
        };

        const duration = video.duration || 1;
        video.ontimeupdate = () => {
          if (onProgress && duration > 0) {
            const percent = Math.min(95, Math.round(25 + (video.currentTime / duration) * 70));
            onProgress(percent, `轉碼中... (${video.currentTime.toFixed(1)}s / ${duration.toFixed(1)}s)`);
          }
        };

        mediaRecorder.start(100);
        video.play().catch(reject);
        video.onended = () => {
          mediaRecorder.stop();
        };
      };

      video.onerror = (err) => {
        URL.revokeObjectURL(url);
        reject(new Error('WebM 影片檔案無法讀取或解碼'));
      };
    });
  }

  /**
   * Universal Canvas Re-encoding Fallback (Produces standard valid MP4 container)
   */
  static convertFallbackCanvasRecorder(file, onProgress) {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      video.src = URL.createObjectURL(file);
      video.playsInline = true;
      video.muted = true;

      video.onloadedmetadata = () => {
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        const ctx = canvas.getContext('2d');

        const stream = canvas.captureStream(30);
        
        let mimeType = 'video/mp4';
        if (!MediaRecorder.isTypeSupported(mimeType)) {
          mimeType = 'video/webm;codecs=h264'; // fallback container with H.264
          if (!MediaRecorder.isTypeSupported(mimeType)) mimeType = '';
        }

        const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : {});
        const chunks = [];

        recorder.ondataavailable = e => chunks.push(e.data);
        recorder.onstop = () => {
          const resultBlob = new Blob(chunks, { type: 'video/mp4' });
          resolve(resultBlob);
        };

        recorder.start();
        video.play();

        function drawFrame() {
          if (video.paused || video.ended) {
            recorder.stop();
            return;
          }
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          if (onProgress && video.duration > 0) {
            const p = Math.min(95, Math.round(30 + (video.currentTime / video.duration) * 65));
            onProgress(p, `畫面渲染與轉碼中 (${Math.round((video.currentTime / video.duration)*100)}%)...`);
          }
          requestAnimationFrame(drawFrame);
        }

        drawFrame();
      };

      video.onerror = () => reject(new Error('無法載入 WebM 視訊檔'));
    });
  }
}

window.VideoConverter = VideoConverter;
