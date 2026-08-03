/**
 * Batch Download & Zip Exporter Module
 * 支援多檔案打包為 ZIP 一鍵快速下載至桌面
 */

class ZipExport {
  /**
   * Zip multiple files and trigger direct browser download
   * @param {Array<{ blob: Blob, fileName: string }>} fileItems
   * @param {string} zipName - Name of the ZIP file
   * @param {function} onProgress - Progress status callback
   */
  static async exportBatchZip(fileItems, zipName = 'FileConvert_Batch.zip', onProgress = null) {
    if (!fileItems || fileItems.length === 0) {
      throw new Error('未選擇任何欲打包的檔案');
    }

    if (typeof JSZip === 'undefined') {
      throw new Error('JSZip 打包庫未就緒');
    }

    if (onProgress) onProgress(10, '初始化 ZIP 打包引擎...');

    const zip = new JSZip();

    fileItems.forEach((item, idx) => {
      zip.file(item.fileName, item.blob);
      if (onProgress) {
        const p = Math.round(10 + ((idx + 1) / fileItems.length) * 60);
        onProgress(p, `加入檔案 [${idx + 1}/${fileItems.length}]: ${item.fileName}...`);
      }
    });

    if (onProgress) onProgress(75, '壓縮打包中，請稍候...');

    const zipContentBlob = await zip.generateAsync({ type: 'blob' }, (metadata) => {
      if (onProgress) {
        const p = Math.round(75 + (metadata.percent * 0.2));
        onProgress(p, `壓縮處理中 (${metadata.percent.toFixed(0)}%)...`);
      }
    });

    if (onProgress) onProgress(100, '打包完成，啟動下載！');

    // Trigger instant download to local desktop/downloads
    const link = document.createElement('a');
    link.href = URL.createObjectURL(zipContentBlob);
    link.download = zipName;
    link.click();

    setTimeout(() => URL.revokeObjectURL(link.href), 10000);

    return zipContentBlob;
  }
}

window.ZipExport = ZipExport;
