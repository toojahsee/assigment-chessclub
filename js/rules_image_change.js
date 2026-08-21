document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('model-container');
  const btn2DToggle = document.getElementById('btn-2d-toggle');
  const piece2DImg = document.getElementById('piece-2d-img');
  const loadingText = document.getElementById('loading-text');
  const pieceButtons = document.querySelectorAll('.piece-selector .piece-btn');

  let is2DMode = false;

  // 1. 点击第一个按钮：切换 2D 图片 / 3D Canvas
  if (btn2DToggle && piece2DImg && container) {
    btn2DToggle.addEventListener('click', () => {
      is2DMode = !is2DMode;

      // 动态获取 Three.js 渲染出的 canvas 画布
      const canvas3D = container.querySelector('canvas');

      if (is2DMode) {
        // 隐藏 3D Canvas，展示 2D 图片
        if (canvas3D) canvas3D.style.display = 'none';
        if (loadingText) loadingText.style.display = 'none';
        piece2DImg.style.display = 'block';

        btn2DToggle.querySelector('span').textContent = '3D View';
      } else {
        // 隐藏 2D 图片，恢复 3D Canvas
        if (canvas3D) canvas3D.style.display = 'block';
        piece2DImg.style.display = 'none';

        btn2DToggle.querySelector('span').textContent = '2D View';
      }
    });
  }

  // 2. 监听 6 个棋子按钮点击：实时同步更新 2D 图片的 src 路径
  pieceButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const imgPath = btn.getAttribute('data-img');
      if (imgPath && piece2DImg) {
        piece2DImg.src = imgPath;
      }
    });
  });
});