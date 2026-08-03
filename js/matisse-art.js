/**
 * Matisse Dynamic Art & Cutout Decoration Generator
 * 動態產生馬諦斯剪紙風格 (Organic Paper Cutouts) SVG 圖騰與背景飾件
 * 包含內聯防破圖寬高與顏色彩繪保護
 */

class MatisseArt {
  static init() {
    this.injectBackgroundShapes();
  }

  static injectBackgroundShapes() {
    // Prevent duplicate injection
    if (document.getElementById('matisse-bg-container')) return;

    const bgContainer = document.createElement('div');
    bgContainer.id = 'matisse-bg-container';
    bgContainer.style.position = 'fixed';
    bgContainer.style.top = '0';
    bgContainer.style.left = '0';
    bgContainer.style.width = '100vw';
    bgContainer.style.height = '100vh';
    bgContainer.style.pointerEvents = 'none';
    bgContainer.style.zIndex = '0';
    bgContainer.style.overflow = 'hidden';

    bgContainer.innerHTML = `
      <!-- Matisse Organic Cutout Shape 1 (Blue Leaf) -->
      <svg class="matisse-bg-shape matisse-bg-1" width="180" height="180" viewBox="0 0 200 200" style="position: fixed; top: -30px; left: -30px; width: 180px; height: 180px; fill: #1446A0; opacity: 0.7; pointer-events: none; z-index: 0;">
        <path d="M45,20 Q70,40 60,70 Q90,60 110,85 Q80,105 100,140 Q60,130 50,170 Q40,120 10,100 Q40,80 20,40 Z" />
      </svg>
      
      <!-- Matisse Organic Cutout Shape 2 (Coral Fern) -->
      <svg class="matisse-bg-shape matisse-bg-2" width="160" height="200" viewBox="0 0 200 200" style="position: fixed; top: 12%; right: -40px; width: 160px; height: 200px; fill: #EE4266; opacity: 0.7; pointer-events: none; z-index: 0;">
        <path d="M120,10 C160,30 180,80 150,120 C120,160 60,170 30,130 C10,90 40,40 80,30 C100,25 110,50 90,60 C70,70 60,90 80,100 C100,110 130,90 120,70 Z" />
      </svg>
      
      <!-- Matisse Cutout Shape 3 (Yellow Star) -->
      <svg class="matisse-bg-shape matisse-bg-3" width="160" height="160" viewBox="0 0 200 200" style="position: fixed; bottom: 8%; left: -30px; width: 160px; height: 160px; fill: #FFD166; opacity: 0.75; pointer-events: none; z-index: 0;">
        <path d="M100,15 L115,70 L170,45 L135,95 L190,115 L135,130 L160,185 L110,150 L80,195 L75,140 L20,155 L55,110 L10,80 L65,70 Z" />
      </svg>
      
      <!-- Matisse Cutout Shape 4 (Green Leaf) -->
      <svg class="matisse-bg-shape matisse-bg-4" width="150" height="150" viewBox="0 0 200 200" style="position: fixed; bottom: -20px; right: 8%; width: 150px; height: 150px; fill: #06D6A0; opacity: 0.7; pointer-events: none; z-index: 0;">
        <path d="M100,10 Q140,50 120,90 Q160,110 130,160 Q90,140 70,180 Q50,130 20,110 Q60,80 40,40 Z" />
      </svg>
    `;
    document.body.prepend(bgContainer);
  }
}

// Auto init on DOM ready
document.addEventListener('DOMContentLoaded', () => MatisseArt.init());
