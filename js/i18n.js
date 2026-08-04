/**
 * FileConvert Internationalization (i18n) Module
 * 支援 繁體中文 (zh-TW) 與 English (en) 國際學生交流雙語切換
 */

const i18nTranslations = {
  'zh-TW': {
    langName: '繁體中文',
    badgeStyle: 'Henri Matisse Cut-Out Style',
    titleMain: '轉檔與壓縮中心',
    headerDesc: '極速處理 <strong>PDF 智慧目標大小壓縮</strong>（如 5MB 以下維持畫質）、<strong>HEIC / PNG 轉 JPG</strong> 與 <strong>WebM 轉 MP4</strong>。支援一鍵快速下載至電腦桌面！',
    
    tabPdf: '1. PDF 智慧目標壓縮',
    tabImage: '2. HEIC / PNG 轉 JPG',
    tabVideo: '3. WebM 轉 MP4 視訊',

    pdfTitle: 'PDF 智慧目標大小壓縮',
    pdfDesc: '請選擇期望壓到的目標檔案大小 (例如 5MB 以下)，系統自動演算最佳畫質與解析度。',
    pdfLabel: '目標檔案大小上限 (MB)：',
    pdfPreset5: '5 MB (常用)',
    pdfPreset2: '2 MB',
    pdfPreset1: '1 MB',
    pdfPreset10: '10 MB',
    pdfInfo: '✨ 畫質保護說明：若原檔已低於目標 Size，系統將保留 100% 原始品質；若超過則採用二元 High-DPI 演算法，文字圖片依然清晰！',
    pdfDropTitle: '點擊選擇或拖放 PDF 檔案至此',
    pdfDropSub: '支援單檔或多檔批次壓縮 (PDF)',

    imgTitle: 'HEIC / PNG 轉 JPG',
    imgDesc: '將 iPhone HEIC 照片或 PNG 圖片轉為高畫質 JPG，智慧補全透明通道背景。',
    imgLabel: '輸出 JPG 品質：',
    imgPreset90: '90% 高畫質',
    imgPreset80: '80% 標準',
    imgPreset100: '100% 無失真',
    imgDropTitle: '點擊選擇或拖放 HEIC / PNG 圖片至此',
    imgDropSub: '支援批次選擇多張照片',

    vidTitle: 'WebM 轉 MP4',
    vidDesc: '完全在您的瀏覽器端進行轉碼，隱私無虞，轉出相容性極高之 H.264 MP4 影片。',
    vidDropTitle: '點擊選擇或拖放 WebM 影片至此',
    vidDropSub: '支援 .webm 檔案轉碼成相容之 MP4',

    batchCompleted: '已完成 {count} 個轉換項目',
    batchZipBtn: '一鍵打包 ZIP 下載到桌面',

    btnDownload: '快速下載',
    originalSize: '原檔',
    convertedSize: '轉換後',
    statusPreparing: '準備中...',
    statusProcessing: '處理中...',
    statusConvertingImg: '開始轉換圖片...',
    statusInitVideo: '初始化影片解碼器...',
    
    toastSelectPdf: '請選擇 .pdf 格式檔案！',
    toastSelectImg: '請選擇 HEIC 或 PNG 圖片檔案！',
    toastSelectVid: '請選擇 .webm 影音檔案！',
    toastPdfSuccess: 'PDF 智慧壓縮成功：{name}',
    toastImgSuccess: '圖片成功轉為 JPG：{name}',
    toastVidSuccess: 'WebM 成功轉碼為 MP4：{name}',
    toastZipSuccess: '打包下載成功完成！',
    toastFailed: '處理失敗：{name}'
  },

  'en': {
    langName: 'English',
    badgeStyle: 'Henri Matisse Cut-Out Style',
    titleMain: 'Converter & Compressor Hub',
    headerDesc: 'Compress <strong>PDFs to target size</strong> (e.g. < 5MB with high fidelity), convert <strong>HEIC / PNG to JPG</strong>, and <strong>WebM to MP4</strong>. 1-click desktop download!',
    
    tabPdf: '1. PDF Smart Compress',
    tabImage: '2. HEIC / PNG to JPG',
    tabVideo: '3. WebM to MP4 Video',

    pdfTitle: 'PDF Smart Target Size Compressor',
    pdfDesc: 'Set target file size (e.g. < 5MB). Binary high-DPI algorithm preserves clear text & sharp images.',
    pdfLabel: 'Target Max Size (MB):',
    pdfPreset5: '5 MB (Default)',
    pdfPreset2: '2 MB',
    pdfPreset1: '1 MB',
    pdfPreset10: '10 MB',
    pdfInfo: '✨ Quality Protection: If file is already below target, 100% original quality is kept. Otherwise, high-DPI resampling preserves clarity!',
    pdfDropTitle: 'Click or Drag & Drop PDF files here',
    pdfDropSub: 'Supports single or batch PDF compression',

    imgTitle: 'HEIC / PNG to JPG Converter',
    imgDesc: 'Convert iPhone HEIC photos or PNG graphics into high-quality JPEGs with transparent background auto-fill.',
    imgLabel: 'Output JPG Quality:',
    imgPreset90: '90% High',
    imgPreset80: '80% Standard',
    imgPreset100: '100% Lossless',
    imgDropTitle: 'Click or Drag & Drop HEIC / PNG images here',
    imgDropSub: 'Supports selecting multiple images at once',

    vidTitle: 'WebM to MP4 Converter',
    vidDesc: 'Transcode WebM videos directly in your browser with 100% privacy and high-compatibility MP4 output.',
    vidDropTitle: 'Click or Drag & Drop WebM videos here',
    vidDropSub: 'Supports converting .webm files to compatible MP4',

    batchCompleted: '{count} item(s) completed',
    batchZipBtn: 'Download All as ZIP to Desktop',

    btnDownload: 'Quick Download',
    originalSize: 'Original',
    convertedSize: 'Converted',
    statusPreparing: 'Preparing...',
    statusProcessing: 'Processing...',
    statusConvertingImg: 'Converting image...',
    statusInitVideo: 'Initializing video decoder...',
    
    toastSelectPdf: 'Please select .pdf files!',
    toastSelectImg: 'Please select HEIC or PNG images!',
    toastSelectVid: 'Please select .webm video files!',
    toastPdfSuccess: 'PDF compressed successfully: {name}',
    toastImgSuccess: 'Image converted to JPG: {name}',
    toastVidSuccess: 'WebM converted to MP4: {name}',
    toastZipSuccess: 'Batch ZIP downloaded successfully!',
    toastFailed: 'Processing failed: {name}'
  }
};

class I18nManager {
  constructor() {
    this.currentLang = this.detectLanguage();
  }

  detectLanguage() {
    const saved = localStorage.getItem('fileconvert_lang');
    if (saved && i18nTranslations[saved]) return saved;

    const browserLang = (navigator.language || navigator.userLanguage || '').toLowerCase();
    if (browserLang.startsWith('en')) return 'en';
    return 'zh-TW';
  }

  setLanguage(lang) {
    if (!i18nTranslations[lang]) return;
    this.currentLang = lang;
    localStorage.setItem('fileconvert_lang', lang);
    this.updateDOM();
  }

  t(key, params = {}) {
    const dict = i18nTranslations[this.currentLang] || i18nTranslations['zh-TW'];
    let text = dict[key] || i18nTranslations['zh-TW'][key] || key;

    Object.keys(params).forEach(p => {
      text = text.replace(new RegExp(`\\{${p}\\}`, 'g'), params[p]);
    });

    return text;
  }

  updateDOM() {
    document.documentElement.lang = this.currentLang === 'en' ? 'en' : 'zh-TW';

    // Language Selector active state
    document.querySelectorAll('.lang-btn').forEach(btn => {
      const l = btn.getAttribute('data-lang');
      if (l === this.currentLang) btn.classList.add('active');
      else btn.classList.remove('active');
    });

    // Translate elements with data-i18n attribute
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      const text = this.t(key);
      if (el.tagName === 'INPUT' && el.type === 'placeholder') {
        el.placeholder = text;
      } else {
        el.innerHTML = text;
      }
    });

    // Fire event for dynamic components
    window.dispatchEvent(new CustomEvent('languageChanged', { detail: { lang: this.currentLang } }));
  }
}

window.i18n = new I18nManager();
