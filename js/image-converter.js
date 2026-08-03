/**
 * Image Converter Module (HEIC / PNG -> JPG)
 * 處理 HEIC 照片與 PNG 圖片轉換成 JPG 格式
 */

class ImageConverter {
  /**
   * Convert HEIC or PNG file to JPG Blob
   * @param {File} file - Source file (.heic, .heif, .png, etc.)
   * @param {number} quality - Quality level (0.1 to 1.0)
   * @param {function} onProgress - Progress callback
   * @returns {Promise<{ blob: Blob, fileName: string, originalSize: number, newSize: number }>}
   */
  static async convertToJpg(file, quality = 0.9, onProgress = null) {
    const originalSize = file.size;
    const extension = file.name.split('.').pop().toLowerCase();
    const baseName = file.name.substring(0, file.name.lastIndexOf('.'));
    const outputFileName = `${baseName}_converted.jpg`;

    if (onProgress) onProgress(15, '開始讀取圖片檔案...');

    let jpgBlob = null;

    if (extension === 'heic' || extension === 'heif') {
      if (onProgress) onProgress(35, '正在解碼 Apple HEIC 格式 (請稍候)...');
      
      // Check if heic2any is loaded
      if (typeof window.heic2any !== 'function') {
        throw new Error('HEIC 轉檔引擎 (heic2any) 未就緒，請檢查網路連線。');
      }

      try {
        const conversionResult = await window.heic2any({
          blob: file,
          toType: 'image/jpeg',
          quality: quality
        });
        
        jpgBlob = Array.isArray(conversionResult) ? conversionResult[0] : conversionResult;
      } catch (err) {
        console.error('HEIC 轉換失敗:', err);
        throw new Error('HEIC 檔案解碼失敗，請確認檔案未損毀。');
      }
    } else {
      // PNG or other standard formats via HTML5 Canvas
      if (onProgress) onProgress(40, '處理圖片像素與去透明背景...');
      jpgBlob = await this.convertImageViaCanvas(file, quality);
    }

    if (onProgress) onProgress(100, '圖片轉檔完成！');

    return {
      blob: jpgBlob,
      fileName: outputFileName,
      originalSize: originalSize,
      newSize: jpgBlob.size,
      objectUrl: URL.createObjectURL(jpgBlob)
    };
  }

  /**
   * Convert image via HTML5 Canvas (Handles PNG alpha transparency smoothly)
   */
  static convertImageViaCanvas(file, quality) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);

      img.onload = () => {
        URL.revokeObjectURL(url);
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;

        const ctx = canvas.getContext('2d');
        
        // Fill white background for PNG transparency
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);

        canvas.toBlob(
          (blob) => {
            if (blob) resolve(blob);
            else reject(new Error('Canvas 轉檔成 JPG 失敗'));
          },
          'image/jpeg',
          quality
        );
      };

      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('圖片載入失敗，格式可能不受支援'));
      };

      img.src = url;
    });
  }
}

window.ImageConverter = ImageConverter;
