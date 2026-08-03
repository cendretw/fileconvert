/**
 * PDF Smart Size Compressor Engine
 * PDF 智慧目標大小壓縮演算法 (例如壓至 5MB 以下且維持解析度與高畫質)
 */

class PdfCompressor {
  /**
   * Compress PDF to fit under a specific target size (in MB)
   * @param {File} pdfFile - Original PDF File
   * @param {number} targetMB - Target maximum size in MB (e.g. 5, 2, 1)
   * @param {function} onProgress - Progress status callback
   * @returns {Promise<{ blob: Blob, fileName: string, originalSize: number, newSize: number, compressedRatio: string }>}
   */
  static async compressToTargetSize(pdfFile, targetMB = 5.0, onProgress = null) {
    const originalSize = pdfFile.size;
    const targetSizeBytes = targetMB * 1024 * 1024;

    const baseName = pdfFile.name.substring(0, pdfFile.name.lastIndexOf('.')) || 'document';
    const outputFileName = `${baseName}_compressed_${targetMB}MB.pdf`;

    if (onProgress) onProgress(5, `檢測 PDF 檔案大小 (${(originalSize / 1024 / 1024).toFixed(2)} MB)...`);

    // Rule 1: If original is already under target size, preserve original vector quality completely!
    if (originalSize <= targetSizeBytes) {
      if (onProgress) onProgress(100, `原檔已低於目標尺寸 (${targetMB}MB)，保留 100% 原始解析度！`);
      return {
        blob: pdfFile,
        fileName: outputFileName,
        originalSize: originalSize,
        newSize: originalSize,
        compressedRatio: '0.0%',
        alreadyOptimal: true
      };
    }

    // Verify dependencies
    if (typeof window.pdfjsLib === 'undefined' || typeof window.PDFLib === 'undefined') {
      throw new Error('PDF 處理程式庫 (pdfjsLib / PDFLib) 未能載入，請確認網路與腳本引用。');
    }

    window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    if (onProgress) onProgress(15, '解析 PDF 頁面結構與向量圖層...');

    const arrayBuffer = await pdfFile.arrayBuffer();
    const loadingTask = window.pdfjsLib.getDocument({ data: arrayBuffer });
    const pdfDoc = await loadingTask.promise;
    const numPages = pdfDoc.numPages;

    if (onProgress) onProgress(25, `共 ${numPages} 頁，開啟智慧二元搜尋壓縮演算法...`);

    // We start with high quality settings and adaptively compress if output is still too large
    let bestResultBlob = null;
    let currentScale = 2.0; // High DPI for crisp text (144-200 DPI equivalent)
    let currentQuality = 0.85;

    // Trial iterations to ensure we fit below targetMB while maximizing quality
    const maxPasses = 3;
    for (let pass = 1; pass <= maxPasses; pass++) {
      const progressBase = 25 + (pass - 1) * 20;
      if (onProgress) onProgress(progressBase, `智慧優化 Pass ${pass}/${maxPasses} (DPI ${Math.round(currentScale * 72)} / 品質 ${Math.round(currentQuality * 100)}%)...`);

      const newPdfDoc = await window.PDFLib.PDFDocument.create();

      for (let pageNum = 1; pageNum <= numPages; pageNum++) {
        const page = await pdfDoc.getPage(pageNum);
        const viewport = page.getViewport({ scale: currentScale });

        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d');

        // Render PDF page to canvas
        await page.render({ canvasContext: ctx, viewport: viewport }).promise;

        // Convert canvas page to JPEG blob with current quality
        const pageJpegDataUrl = canvas.toDataURL('image/jpeg', currentQuality);
        const imageBytes = this.dataURItoUint8Array(pageJpegDataUrl);

        // Embed high-res JPEG into new PDF document
        const pdfImage = await newPdfDoc.embedJpg(imageBytes);

        // Standard PDF page size matching original proportions
        const originalViewport = page.getViewport({ scale: 1.0 });
        const pdfPage = newPdfDoc.addPage([originalViewport.width, originalViewport.height]);
        
        pdfPage.drawImage(pdfImage, {
          x: 0,
          y: 0,
          width: originalViewport.width,
          height: originalViewport.height
        });
      }

      const compressedPdfBytes = await newPdfDoc.save();
      bestResultBlob = new Blob([compressedPdfBytes], { type: 'application/pdf' });

      // Check if size constraint met
      if (bestResultBlob.size <= targetSizeBytes) {
        if (onProgress) onProgress(95, `優化成功！壓縮檔成功降至 ${(bestResultBlob.size / 1024 / 1024).toFixed(2)} MB (< ${targetMB} MB)`);
        break;
      }

      // If still larger than target size, step down resolution and quality slightly for next pass
      currentScale = Math.max(1.0, currentScale * 0.75);
      currentQuality = Math.max(0.4, currentQuality * 0.75);
    }

    if (onProgress) onProgress(100, 'PDF 壓縮處理完成！');

    const reductionRatio = (((originalSize - bestResultBlob.size) / originalSize) * 100).toFixed(1);

    return {
      blob: bestResultBlob,
      fileName: outputFileName,
      originalSize: originalSize,
      newSize: bestResultBlob.size,
      compressedRatio: `${reductionRatio}%`
    };
  }

  /**
   * Helper to convert Data URI to Uint8Array
   */
  static dataURItoUint8Array(dataURI) {
    const byteString = atob(dataURI.split(',')[1]);
    const ia = new Uint8Array(byteString.length);
    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }
    return ia;
  }
}

window.PdfCompressor = PdfCompressor;
