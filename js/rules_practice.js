document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('model-container');
  const btnPracticeToggle = document.getElementById('btn-practice-toggle');
  const practiceWrapper = document.getElementById('practice-board-wrapper');
  const miniBoard = document.getElementById('mini-chessboard');
  const pieceButtons = document.querySelectorAll('.piece-selector .piece-btn');
  const piece2DImg = document.getElementById('piece-2d-img');
  const moveVideo = document.getElementById('piece-move-video');
  const loadingText = document.getElementById('loading-text');

  let isPracticeActive = false;
  let currentPieceKey = 'pawn';
  let piecePos = { r: 6, c: 4 }; // 棋子初始位置
  let legalMoves = [];
  let isPieceSelected = false;
  let isPromoting = false; // 升变等待状态锁

  // Unicode 棋子符号映射
  const pieceSymbols = {
    pawn: '♙',
    knight: '♘',
    bishop: '♗',
    rook: '♖',
    queen: '♕',
    king: '♔'
  };

  const initialPositions = {
    pawn: { r: 6, c: 4 },
    knight: { r: 4, c: 4 },
    bishop: { r: 4, c: 4 },
    rook: { r: 4, c: 4 },
    queen: { r: 4, c: 4 },
    king: { r: 4, c: 4 }
  };

  // 1. 计算合法移动算法
  function calculateLegalMoves(type, r, c) {
    const moves = [];
    const inBounds = (nr, nc) => nr >= 0 && nr < 8 && nc >= 0 && nc < 8;

    if (type === 'pawn') {
      // 兵：向前走 1 格，初始行（第 6 行）可向前走 2 格
      if (inBounds(r - 1, c)) moves.push({ r: r - 1, c });
      if (r === 6 && inBounds(r - 2, c)) moves.push({ r: r - 2, c });
    } 
    else if (type === 'knight') {
      const offsets = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
      offsets.forEach(([dr, dc]) => {
        if (inBounds(r + dr, c + dc)) moves.push({ r: r + dr, c: c + dc });
      });
    } 
    else if (type === 'bishop') {
      const dirs = [[-1,-1], [-1,1], [1,-1], [1,1]];
      dirs.forEach(([dr, dc]) => {
        for (let step = 1; step < 8; step++) {
          const nr = r + dr * step, nc = c + dc * step;
          if (inBounds(nr, nc)) moves.push({ r: nr, c: nc });
          else break;
        }
      });
    } 
    else if (type === 'rook') {
      const dirs = [[-1,0], [1,0], [0,-1], [0,1]];
      dirs.forEach(([dr, dc]) => {
        for (let step = 1; step < 8; step++) {
          const nr = r + dr * step, nc = c + dc * step;
          if (inBounds(nr, nc)) moves.push({ r: nr, c: nc });
          else break;
        }
      });
    } 
    else if (type === 'queen') {
      const dirs = [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]];
      dirs.forEach(([dr, dc]) => {
        for (let step = 1; step < 8; step++) {
          const nr = r + dr * step, nc = c + dc * step;
          if (inBounds(nr, nc)) moves.push({ r: nr, c: nc });
          else break;
        }
      });
    } 
    else if (type === 'king') {
      const dirs = [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]];
      dirs.forEach(([dr, dc]) => {
        if (inBounds(r + dr, c + dc)) moves.push({ r: r + dr, c: c + dc });
      });
    }
    return moves;
  }

  // 2. 渲染 8x8 棋盘
  function renderBoard() {
    miniBoard.innerHTML = '';
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const sq = document.createElement('div');
        sq.className = `board-sq ${(r + c) % 2 === 0 ? 'light' : 'dark'}`;
        sq.dataset.r = r;
        sq.dataset.c = c;

        // 当前棋子位置
        if (r === piecePos.r && c === piecePos.c) {
          const p = document.createElement('span');
          p.className = 'sim-piece';
          p.textContent = pieceSymbols[currentPieceKey] || '♟';
          sq.appendChild(p);
          if (isPieceSelected) sq.classList.add('selected');
        }

        // 高亮走法
        if (isPieceSelected && legalMoves.some(m => m.r === r && m.c === c)) {
          sq.classList.add('legal-move');
        }

        sq.addEventListener('click', () => handleSquareClick(r, c));
        miniBoard.appendChild(sq);
      }
    }
  }

  // 3. 🌟 升变弹窗创建与处理 🌟
  function showPromotionModal(r, c) {
    isPromoting = true;
    const modal = document.createElement('div');
    modal.className = 'promotion-modal';
    modal.innerHTML = `
      <div class="promotion-dialog">
        <h4>Pawn Promotion</h4>
        <p>Choose a piece to promote to:</p>
        <div class="promo-options">
          <button data-type="queen"><span class="promo-icon">♕</span> Queen</button>
          <button data-type="rook"><span class="promo-icon">♖</span> Rook</button>
          <button data-type="bishop"><span class="promo-icon">♗</span> Bishop</button>
          <button data-type="knight"><span class="promo-icon">♘</span> Knight</button>
        </div>
      </div>
    `;

    modal.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const selectedType = btn.getAttribute('data-type');
        currentPieceKey = selectedType; // 兵蜕变成为新棋子
        piecePos = { r, c };
        isPromoting = false;
        modal.remove();
        renderBoard();
      });
    });

    practiceWrapper.appendChild(modal);
  }

  // 4. 点击落子与选中逻辑
  function handleSquareClick(r, c) {
    if (isPromoting) return; // 升变期间禁止走棋

    if (r === piecePos.r && c === piecePos.c) {
      isPieceSelected = !isPieceSelected;
      legalMoves = isPieceSelected ? calculateLegalMoves(currentPieceKey, r, c) : [];
      renderBoard();
      return;
    }

    if (isPieceSelected && legalMoves.some(m => m.r === r && m.c === c)) {
      // 🌟 触发兵升变检测：若是兵且到达第 0 行 🌟
      if (currentPieceKey === 'pawn' && r === 0) {
        isPieceSelected = false;
        legalMoves = [];
        renderBoard();
        showPromotionModal(r, c);
        return;
      }

      piecePos = { r, c };
      isPieceSelected = false;
      legalMoves = [];
      renderBoard();
    } else {
      isPieceSelected = false;
      legalMoves = [];
      renderBoard();
    }
  }

  // 重置棋子状态
  function resetPiece(pieceKey) {
    currentPieceKey = pieceKey;
    piecePos = { ...(initialPositions[pieceKey] || { r: 4, c: 4 }) };
    isPieceSelected = false;
    isPromoting = false;
    legalMoves = [];
    
    // 清除残留弹窗
    const oldModal = practiceWrapper.querySelector('.promotion-modal');
    if (oldModal) oldModal.remove();

    renderBoard();
  }

  // 5. 功能按钮 3 切换事件
  if (btnPracticeToggle && practiceWrapper && container) {
    btnPracticeToggle.addEventListener('click', () => {
      isPracticeActive = !isPracticeActive;
      const canvas3D = container.querySelector('canvas');

      if (isPracticeActive) {
        if (canvas3D) canvas3D.style.display = 'none';
        if (piece2DImg) piece2DImg.style.display = 'none';
        if (moveVideo) { moveVideo.pause(); moveVideo.style.display = 'none'; }
        if (loadingText) loadingText.style.display = 'none';

        const activeBtn = document.querySelector('.piece-selector .piece-btn.active');
        const activeKey = activeBtn ? activeBtn.getAttribute('data-piece') : 'pawn';
        resetPiece(activeKey);

        practiceWrapper.style.display = 'flex';
        btnPracticeToggle.querySelector('span').textContent = 'Quit';
      } else {
        practiceWrapper.style.display = 'none';
        if (canvas3D) canvas3D.style.display = 'block';
        btnPracticeToggle.querySelector('span').textContent = 'Play';
      }
    });
  }

  // 6. 顶部棋子按钮切换
  pieceButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const pieceKey = btn.getAttribute('data-piece');
      if (isPracticeActive && pieceKey) {
        resetPiece(pieceKey);
      }
    });
  });
});
