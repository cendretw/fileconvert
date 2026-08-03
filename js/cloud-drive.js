/**
 * Cloud Drive Integration & Export Helper Module
 * 處理 Google Drive 雲端硬碟備份上傳與行動裝置 Web Share 整合
 */

class CloudDriveManager {
  constructor() {
    this.clientId = localStorage.getItem('fileconvert_gdrive_client_id') || '';
    this.accessToken = null;
  }

  /**
   * Set Google Drive OAuth Client ID
   */
  setClientId(clientId) {
    this.clientId = clientId.trim();
    localStorage.setItem('fileconvert_gdrive_client_id', this.clientId);
  }

  /**
   * Save file using Native Web Share API (Mobile / Tablet native save to Google Drive / Files / iCloud)
   */
  static async shareToCloudNative(fileBlob, fileName) {
    const file = new File([fileBlob], fileName, { type: fileBlob.type });

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: 'FileConvert 轉檔結果',
          text: `由 FileConvert 轉檔完成的檔案：${fileName}`
        });
        return { success: true, mode: 'share' };
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Web Share Error:', err);
        }
        return { success: false, aborted: err.name === 'AbortError' };
      }
    }
    return { success: false, unsupported: true };
  }

  /**
   * Direct Upload to Google Drive API (v3 Multipart Upload)
   */
  async uploadToGoogleDrive(fileBlob, fileName, onProgress = null) {
    if (onProgress) onProgress(10, '準備儲存至 Google Drive 雲端硬碟...');

    // If client ID is present, try OAuth Token Request
    if (this.clientId) {
      try {
        if (onProgress) onProgress(30, '要求 Google 帳號授權...');
        const token = await this.getOAuthToken();
        
        if (onProgress) onProgress(60, '正在上傳檔案至 Google Drive...');
        const result = await this.performDriveUpload(fileBlob, fileName, token);
        
        if (onProgress) onProgress(100, '成功上傳至 Google Drive 雲端硬碟！');
        return { success: true, fileId: result.id, driveUrl: result.webViewLink };
      } catch (err) {
        console.warn('Google Drive OAuth 失敗，切換至直接引導模式:', err);
      }
    }

    // Default User-Friendly Direct Download & Drive Guide Fallback
    if (onProgress) onProgress(80, '已產生相容雲端硬碟備份檔...');
    
    // Trigger direct local download first
    const link = document.createElement('a');
    link.href = URL.createObjectURL(fileBlob);
    link.download = fileName;
    link.click();

    if (onProgress) onProgress(100, '檔案已存至本機，可直接拖入 Google Drive 雲端硬碟！');

    return {
      success: true,
      mode: 'direct_download',
      message: '檔案已自動下載到本機，您可直接上傳至 Google Drive。'
    };
  }

  /**
   * Google OAuth2 Token request helper
   */
  getOAuthToken() {
    return new Promise((resolve, reject) => {
      if (typeof google === 'undefined' || !google.accounts || !google.accounts.oauth2) {
        reject(new Error('Google Accounts SDK 未就緒'));
        return;
      }

      const client = google.accounts.oauth2.initTokenClient({
        client_id: this.clientId,
        scope: 'https://www.googleapis.com/auth/drive.file',
        callback: (response) => {
          if (response.error) reject(response);
          else resolve(response.access_token);
        }
      });

      client.requestAccessToken();
    });
  }

  /**
   * Multipart Upload to Google Drive API v3
   */
  async performDriveUpload(fileBlob, fileName, accessToken) {
    const metadata = {
      name: fileName,
      mimeType: fileBlob.type
    };

    const form = new FormData();
    form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
    form.append('file', fileBlob);

    const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,webViewLink', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`
      },
      body: form
    });

    if (!response.ok) {
      throw new Error(`Google Drive API 錯誤: ${response.statusText}`);
    }

    return await response.json();
  }
}

window.CloudDriveManager = CloudDriveManager;
