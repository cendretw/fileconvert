/**
 * FileConvert Application Main Controller
 * 核心介面互動、頁籤管理、佇列渲染與任務調度 (支援多國語言 i18n 繁中/英/日)
 */

class FileConvertApp {
  constructor() {
    this.completedItems = [];
    this.init();
  }

  init() {
    this.bindNavigation();
    this.bindOptionControls();
    this.bindDropzones();
    this.bindBatchActions();
    this.refreshLucideIcons();

    // Listen for language changes to update dynamic UI text
    window.addEventListener('languageChanged', () => {
      this.updateDynamicText();
    });
  }

  refreshLucideIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  /* ==========================================================================
     Navigation & Tab Switching
     ========================================================================== */
  bindNavigation() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const toolCards = document.querySelectorAll('.tool-card');

    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetTab = btn.getAttribute('data-tab');

        tabBtns.forEach(b => b.classList.remove('active'));
        toolCards.forEach(c => c.classList.remove('active'));

        btn.classList.add('active');
        const activeCard = document.getElementById(`panel-${targetTab}`);
        if (activeCard) activeCard.classList.add('active');

        this.refreshLucideIcons();
      });
    });
  }

  /* ==========================================================================
     Option Controls (PDF presets, JPG quality range, etc.)
     ========================================================================== */
  bindOptionControls() {
    // PDF Target Size Presets
    const pdfInput = document.getElementById('pdf-target-size');
    const pdfPresetBtns = document.querySelectorAll('[data-pdf-size]');

    pdfPresetBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        pdfPresetBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const sizeVal = btn.getAttribute('data-pdf-size');
        if (pdfInput) pdfInput.value = sizeVal;
      });
    });

    // JPG Quality Slider & Presets
    const rangeInput = document.getElementById('jpg-quality-range');
    const rangeVal = document.getElementById('jpg-quality-val');
    const qualityPresetBtns = document.querySelectorAll('[data-quality]');

    if (rangeInput && rangeVal) {
      rangeInput.addEventListener('input', (e) => {
        const val = e.target.value;
        rangeVal.textContent = `${val}%`;
        qualityPresetBtns.forEach(b => b.classList.remove('active'));
      });
    }

    qualityPresetBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        qualityPresetBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const qVal = btn.getAttribute('data-quality');
        if (rangeInput) rangeInput.value = qVal;
        if (rangeVal) rangeVal.textContent = `${qVal}%`;
      });
    });
  }

  /* ==========================================================================
     Dropzone Setup & Drag & Drop Handling
     ========================================================================== */
  bindDropzones() {
    this.setupDropzone('pdf', (files) => this.handlePdfFiles(files));
    this.setupDropzone('image', (files) => this.handleImageFiles(files));
    this.setupDropzone('video', (files) => this.handleVideoFiles(files));
  }

  setupDropzone(type, handler) {
    const dz = document.getElementById(`dropzone-${type}`);
    const input = document.getElementById(`input-${type}`);

    if (!dz || !input) return;

    dz.addEventListener('click', () => input.click());

    input.addEventListener('change', (e) => {
      if (e.target.files && e.target.files.length > 0) {
        handler(Array.from(e.target.files));
        input.value = '';
      }
    });

    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
      dz.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
      });
    });

    ['dragenter', 'dragover'].forEach(eventName => {
      dz.addEventListener(eventName, () => dz.classList.add('dragover'));
    });

    ['dragleave', 'drop'].forEach(eventName => {
      dz.addEventListener(eventName, () => dz.classList.remove('dragover'));
    });

    dz.addEventListener('drop', (e) => {
      const files = Array.from(e.dataTransfer.files);
      if (files.length > 0) {
        handler(files);
      }
    });
  }

  /* ==========================================================================
     PDF Smart Target Size Compression Task
     ========================================================================== */
  async handlePdfFiles(files) {
    const pdfFiles = files.filter(f => f.name.toLowerCase().endsWith('.pdf'));

    if (pdfFiles.length === 0) {
      this.showToast(window.i18n.t('toastSelectPdf'), 'error');
      return;
    }

    const targetMB = parseFloat(document.getElementById('pdf-target-size').value) || 5.0;
    const queue = document.getElementById('queue-pdf');

    for (const file of pdfFiles) {
      const cardId = `card-pdf-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
      const cardHtml = this.createFileCardHtml(cardId, file.name, this.formatBytes(file.size), 'PDF');
      queue.insertAdjacentHTML('afterbegin', cardHtml);

      this.updateStatus(cardId, window.i18n.t('statusPreparing'), 5);

      try {
        const result = await PdfCompressor.compressToTargetSize(file, targetMB, (percent, msg) => {
          this.updateStatus(cardId, msg, percent);
        });

        this.markCardComplete(cardId, result);
        this.registerCompletedItem(result);
        this.showToast(window.i18n.t('toastPdfSuccess', { name: result.fileName }), 'success');
      } catch (err) {
        console.error(err);
        this.markCardError(cardId, err.message || window.i18n.t('toastFailed', { name: file.name }));
        this.showToast(window.i18n.t('toastFailed', { name: file.name }), 'error');
      }
    }
  }

  /* ==========================================================================
     HEIC / PNG to JPG Conversion Task
     ========================================================================== */
  async handleImageFiles(files) {
    const validExtensions = ['heic', 'heif', 'png', 'jpg', 'jpeg'];
    const validFiles = files.filter(f => {
      const ext = f.name.split('.').pop().toLowerCase();
      return validExtensions.includes(ext);
    });

    if (validFiles.length === 0) {
      this.showToast(window.i18n.t('toastSelectImg'), 'error');
      return;
    }

    const qualityVal = (parseInt(document.getElementById('jpg-quality-range').value) || 90) / 100;
    const queue = document.getElementById('queue-image');

    for (const file of validFiles) {
      const ext = file.name.split('.').pop().toUpperCase();
      const cardId = `card-img-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
      const cardHtml = this.createFileCardHtml(cardId, file.name, this.formatBytes(file.size), ext);
      queue.insertAdjacentHTML('afterbegin', cardHtml);

      this.updateStatus(cardId, window.i18n.t('statusConvertingImg'), 10);

      try {
        const result = await ImageConverter.convertToJpg(file, qualityVal, (percent, msg) => {
          this.updateStatus(cardId, msg, percent);
        });

        this.markCardComplete(cardId, result);
        this.registerCompletedItem(result);
        this.showToast(window.i18n.t('toastImgSuccess', { name: result.fileName }), 'success');
      } catch (err) {
        console.error(err);
        this.markCardError(cardId, err.message || window.i18n.t('toastFailed', { name: file.name }));
        this.showToast(window.i18n.t('toastFailed', { name: file.name }), 'error');
      }
    }
  }

  /* ==========================================================================
     WebM to MP4 Conversion Task
     ========================================================================== */
  async handleVideoFiles(files) {
    const videoFiles = files.filter(f => f.name.toLowerCase().endsWith('.webm'));

    if (videoFiles.length === 0) {
      this.showToast(window.i18n.t('toastSelectVid'), 'error');
      return;
    }

    const queue = document.getElementById('queue-video');

    for (const file of videoFiles) {
      const cardId = `card-vid-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
      const cardHtml = this.createFileCardHtml(cardId, file.name, this.formatBytes(file.size), 'WEBM');
      queue.insertAdjacentHTML('afterbegin', cardHtml);

      this.updateStatus(cardId, window.i18n.t('statusInitVideo'), 10);

      try {
        const result = await VideoConverter.convertWebmToMp4(file, (percent, msg) => {
          this.updateStatus(cardId, msg, percent);
        });

        this.markCardComplete(cardId, result);
        this.registerCompletedItem(result);
        this.showToast(window.i18n.t('toastVidSuccess', { name: result.fileName }), 'success');
      } catch (err) {
        console.error(err);
        this.markCardError(cardId, err.message || window.i18n.t('toastFailed', { name: file.name }));
        this.showToast(window.i18n.t('toastFailed', { name: file.name }), 'error');
      }
    }
  }

  /* ==========================================================================
     Card UI Rendering Helpers
     ========================================================================== */
  createFileCardHtml(id, fileName, originalSizeStr, tagType) {
    const origLabel = window.i18n ? window.i18n.t('originalSize') : '原檔';
    const statusText = window.i18n ? window.i18n.t('statusProcessing') : '處理中...';

    return `
      <div id="${id}" class="file-item-card">
        <div class="file-info">
          <div class="file-type-icon">${tagType}</div>
          <div class="file-details">
            <div class="file-name">${fileName}</div>
            <div class="file-size-meta">
              <span class="size-tag">${origLabel}: ${originalSizeStr}</span>
              <span class="status-badge" style="color: var(--matisse-blue); font-weight: 700;">${statusText}</span>
            </div>
            <div class="progress-container">
              <div class="progress-bar" style="width: 0%;"></div>
            </div>
            <div class="progress-text">0%</div>
          </div>
        </div>
        <div class="btn-group action-area" style="display: none;">
          <!-- Action Buttons Injected Upon Completion -->
        </div>
      </div>
    `;
  }

  updateStatus(cardId, msg, percent) {
    const card = document.getElementById(cardId);
    if (!card) return;

    const progressBar = card.querySelector('.progress-bar');
    const progressText = card.querySelector('.progress-text');
    const statusBadge = card.querySelector('.status-badge');

    if (progressBar) progressBar.style.width = `${percent}%`;
    if (progressText) progressText.textContent = `${percent}% - ${msg}`;
    if (statusBadge) statusBadge.textContent = msg;
  }

  markCardComplete(cardId, result) {
    const card = document.getElementById(cardId);
    if (!card) return;

    const originalSizeStr = this.formatBytes(result.originalSize);
    const newSizeStr = this.formatBytes(result.newSize);
    const savedRatioStr = result.compressedRatio || (result.newSize < result.originalSize ? 
      `-${(((result.originalSize - result.newSize) / result.originalSize)*100).toFixed(1)}%` : 'OK');

    const origLabel = window.i18n.t('originalSize');
    const convLabel = window.i18n.t('convertedSize');
    const downloadLabel = window.i18n.t('btnDownload');

    const meta = card.querySelector('.file-size-meta');
    meta.innerHTML = `
      <span class="size-tag">${origLabel}: ${originalSizeStr}</span>
      <i data-lucide="arrow-right" style="width: 14px;"></i>
      <span class="size-tag compressed">${convLabel}: ${newSizeStr} (${savedRatioStr})</span>
    `;

    const progressContainer = card.querySelector('.progress-container');
    const progressText = card.querySelector('.progress-text');
    if (progressContainer) progressContainer.style.display = 'none';
    if (progressText) progressText.style.display = 'none';

    const actionArea = card.querySelector('.action-area');
    actionArea.style.display = 'flex';

    const objectUrl = result.objectUrl || URL.createObjectURL(result.blob);

    actionArea.innerHTML = `
      <a href="${objectUrl}" download="${result.fileName}" class="btn btn-secondary btn-sm">
        <i data-lucide="download"></i>
        <span>${downloadLabel}</span>
      </a>
    `;

    this.refreshLucideIcons();
  }

  markCardError(cardId, errorMsg) {
    const card = document.getElementById(cardId);
    if (!card) return;

    card.style.borderColor = 'var(--matisse-red)';
    const meta = card.querySelector('.file-size-meta');
    meta.innerHTML = `<span style="color: var(--matisse-red); font-weight: 800;">❌ ${errorMsg}</span>`;

    const progressContainer = card.querySelector('.progress-container');
    const progressText = card.querySelector('.progress-text');
    if (progressContainer) progressContainer.style.display = 'none';
    if (progressText) progressText.style.display = 'none';
  }

  registerCompletedItem(item) {
    this.completedItems.push(item);
    this.updateDynamicText();
  }

  updateDynamicText() {
    const bar = document.getElementById('global-action-bar');
    const countEl = document.getElementById('completed-count-text');
    if (countEl) {
      countEl.textContent = window.i18n.t('batchCompleted', { count: this.completedItems.length });
    }
    if (bar && this.completedItems.length > 0) {
      bar.style.display = 'flex';
    }
  }

  /* ==========================================================================
     Batch Actions
     ========================================================================== */
  bindBatchActions() {
    const zipBtn = document.getElementById('btn-download-all-zip');

    if (zipBtn) {
      zipBtn.addEventListener('click', async () => {
        if (this.completedItems.length === 0) return;
        try {
          await ZipExport.exportBatchZip(this.completedItems, 'FileConvert_Batch.zip', (p, msg) => {
            this.showToast(msg, 'info');
          });
          this.showToast(window.i18n.t('toastZipSuccess'), 'success');
        } catch (err) {
          this.showToast(`ZIP Error: ${err.message}`, 'error');
        }
      });
    }
  }

  /* ==========================================================================
     Toast Feedback Component
     ========================================================================== */
  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    let iconName = 'info';
    if (type === 'success') iconName = 'check-circle';
    if (type === 'error') iconName = 'alert-triangle';

    toast.innerHTML = `
      <i data-lucide="${iconName}"></i>
      <span>${message}</span>
    `;

    container.appendChild(toast);
    this.refreshLucideIcons();

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }

  formatBytes(bytes, decimals = 2) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  }
}

// Global App Auto Initialization
document.addEventListener('DOMContentLoaded', () => {
  window.app = new FileConvertApp();
});
