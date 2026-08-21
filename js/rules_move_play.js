import { chessPiecesData } from './chess_data.js';

document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('model-container');
  const btnMoveToggle = document.getElementById('btn-move-toggle');
  const moveVideo = document.getElementById('piece-move-video');
  const piece2DImg = document.getElementById('piece-2d-img');
  const pieceButtons = document.querySelectorAll('.piece-selector .piece-btn');
  const loadingText = document.getElementById('loading-text');

  let isMoveDemoActive = false;
  let currentPieceKey = 'pawn';

  // 获取当前激活的棋子 key
  function getActivePieceKey() {
    const activeBtn = document.querySelector('.piece-selector .piece-btn.active');
    return activeBtn ? activeBtn.getAttribute('data-piece') : 'pawn';
  }

  // 1. 点击 Move Demo 按钮：切换走法视频与当前视图
  if (btnMoveToggle && moveVideo && container) {
    btnMoveToggle.addEventListener('click', () => {
      isMoveDemoActive = !isMoveDemoActive;
      const canvas3D = container.querySelector('canvas');

      if (isMoveDemoActive) {
        // 进入走法演示模式：隐藏 3D / 2D
        if (canvas3D) canvas3D.style.display = 'none';
        if (piece2DImg) piece2DImg.style.display = 'none';
        if (loadingText) loadingText.style.display = 'none';

        // 加载并播放当前选中棋子的走法视频
        currentPieceKey = getActivePieceKey();
        const mediaSrc = chessPiecesData[currentPieceKey]?.moveMedia;
        if (mediaSrc) {
          moveVideo.src = mediaSrc;
          moveVideo.load();  // 必须 load() 后才能 play()
          moveVideo.style.display = 'block';
          moveVideo.play().catch(e => console.error('视频播放失败:', e));
        }

        btnMoveToggle.querySelector('span').textContent = 'Stop';
      } else {
        // 退出走法演示模式：暂停视频并恢复 3D Canvas
        moveVideo.pause();
        moveVideo.style.display = 'none';
        if (canvas3D) canvas3D.style.display = 'block';

        btnMoveToggle.querySelector('span').textContent = 'Move';
      }
    });
  }

  // 2. 切换棋子时，若当前正处于 Move Demo 模式，实时切换对应的走法视频
  pieceButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentPieceKey = btn.getAttribute('data-piece');

      if (isMoveDemoActive && moveVideo) {
        const mediaSrc = chessPiecesData[currentPieceKey]?.moveMedia;
        if (mediaSrc) {
          moveVideo.src = mediaSrc;
          moveVideo.load();  // 必须 load() 后才能 play()
          moveVideo.play().catch(e => console.error('视频播放失败:', e));
        }
      }
    });
  });
});