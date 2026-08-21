import { chessPiecesData } from './chess_data.js';

document.addEventListener('DOMContentLoaded', () => {
  const pieceButtons = document.querySelectorAll('.piece-selector .piece-btn');
  const titleEl = document.getElementById('piece-title');
  const descEl = document.getElementById('piece-description');
  const piece2DImg = document.getElementById('piece-2d-img');

  // 更新界面的函数
  function updatePieceDisplay(pieceKey) {
    const data = chessPiecesData[pieceKey];
    if (!data) return;

    // 更新文字信息
    if (titleEl) titleEl.textContent = data.name;
    if (descEl) descEl.textContent = data.desc;

    // 同步更新 2D 图片
    if (piece2DImg) piece2DImg.src = data.img;
  }

  // 绑定按钮点击事件
  pieceButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      pieceButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const pieceKey = btn.getAttribute('data-piece');
      updatePieceDisplay(pieceKey);
    });
  });

  // 页面初次加载时默认初始化第一个
  const defaultBtn = document.querySelector('.piece-selector .piece-btn.active');
  if (defaultBtn) {
    updatePieceDisplay(defaultBtn.getAttribute('data-piece'));
  }
});