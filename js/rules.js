import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { chessPiecesData } from './chess_data.js';

const container = document.getElementById('model-container');
const loadingText = document.getElementById('loading-text');
const pieceButtons = document.querySelectorAll('.piece-btn');
const pieceTitle = document.getElementById('piece-title');
const pieceDescription = document.getElementById('piece-description');

if (container) {
  // 1. 初始化场景
  const scene = new THREE.Scene();

  // 2. 初始化相机（微调视角略微俯视，看清棋盘与棋子）
  const camera = new THREE.PerspectiveCamera(
    45, 
    container.clientWidth / container.clientHeight, 
    0.1, 
    1000
  );
  camera.position.set(0, 3.5, 7.5);

  // 3. 初始化渲染器
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; // 开启阴影支持
  container.appendChild(renderer.domElement);

  // 4. 控制器
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.maxPolarAngle = Math.PI / 2 - 0.05; // 限制视角不能钻到棋盘底部以下

  // 5. 光照设置
  const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xffffff, 2.0);
  dirLight.position.set(5, 10, 7);
  scene.add(dirLight);

  // ============================================================
  // 🌟 6. 创建 3D 棋盘底座 🌟
  // ============================================================
  function createChessboard() {
    const boardGroup = new THREE.Group();
    const boardBaseY = -1.8; // 棋子底部对齐基准线
    const squareSize = 0.8;  // 每个格子的尺寸
    const boardThickness = 0.2; // 棋盘厚度

    // 棋盘黑白格材质（胡桃木与枫木质感色泽）
    const lightMat = new THREE.MeshStandardMaterial({ color: 0xe0c49f, roughness: 0.4 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.4 });
    const squareGeo = new THREE.BoxGeometry(squareSize, boardThickness, squareSize);

    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const isLight = (row + col) % 2 === 0;
        const squareMesh = new THREE.Mesh(squareGeo, isLight ? lightMat : darkMat);
        
        // 计算居中坐标 (0 到 7 格偏移到 -3.5 到 3.5)
        squareMesh.position.x = (col - 3.5) * squareSize;
        squareMesh.position.z = (row - 3.5) * squareSize;
        squareMesh.position.y = -boardThickness / 2; // 上表面对齐 y=0
        
        boardGroup.add(squareMesh);
      }
    }

    // 棋盘外圈木质边框
    const borderMat = new THREE.MeshStandardMaterial({ color: 0x3d2314, roughness: 0.5 });
    const borderGeo = new THREE.BoxGeometry(squareSize * 8 + 0.4, boardThickness + 0.05, squareSize * 8 + 0.4);
    const borderMesh = new THREE.Mesh(borderGeo, borderMat);
    borderMesh.position.y = -(boardThickness + 0.05) / 2 - 0.02;
    boardGroup.add(borderMesh);

    // 将整个棋盘对齐到棋子底座 y = -1.8
    boardGroup.position.y = boardBaseY;
    scene.add(boardGroup);
  }
  createChessboard();

  // ============================================================
  // 7. 模型加载与替换
  // ============================================================
  let currentModel = null;
  const loader = new GLTFLoader();

  const pieceHeightMap = {
    'pawn': 2.5,
    'rook': 3.0,
    'knight': 3.2,
    'bishop': 3.5,
    'queen': 4.0,
    'king': 4.5
  };

  function switchPiece(pieceKey) {
    const data = chessPiecesData[pieceKey];
    if (!data || !data.model) return;

    const modelPath = data.model;

    if (loadingText) {
      loadingText.style.display = 'block';
      loadingText.innerText = 'Loading 3D Model...';
    }

    loader.load(
      modelPath,
      (gltf) => {
        if (loadingText) loadingText.style.display = 'none';

        // 仅移除旧棋子，不影响底下的棋盘
        if (currentModel) {
          scene.remove(currentModel);
          currentModel.traverse((child) => {
            if (child.isMesh) {
              child.geometry.dispose();
              if (Array.isArray(child.material)) {
                child.material.forEach((mat) => mat.dispose());
              } else if (child.material) {
                child.material.dispose();
              }
            }
          });
        }

        currentModel = gltf.scene;

        currentModel.position.set(0, 0, 0);
        currentModel.rotation.set(0, 0, 0);
        currentModel.scale.set(1, 1, 1);
        currentModel.updateMatrixWorld(true);

        const initialBox = new THREE.Box3().setFromObject(currentModel);
        const originalSize = initialBox.getSize(new THREE.Vector3());

        const targetHeight = pieceHeightMap[pieceKey.toLowerCase()] || 3.5;
        const scaleFactor = originalSize.y > 0 ? targetHeight / originalSize.y : 1;
        currentModel.scale.set(scaleFactor, scaleFactor, scaleFactor);
        currentModel.updateMatrixWorld(true);

        const finalBox = new THREE.Box3().setFromObject(currentModel);
        const finalCenter = finalBox.getCenter(new THREE.Vector3());

        // 居中并让底座稳稳踩在棋盘表面 (y = -1.8)
        currentModel.position.x = -finalCenter.x;
        currentModel.position.z = -finalCenter.z;
        currentModel.position.y = -finalBox.min.y - 1.8;

        controls.target.set(0, 0, 0);
        controls.update();

        scene.add(currentModel);
      },
      undefined,
      (error) => {
        console.error(`Error loading model at path: "${modelPath}"`, error);
        if (loadingText) {
          loadingText.style.display = 'block';
          loadingText.innerText = `Failed to load: ${modelPath}`;
        }
      }
    );
  }

  function updateTextInfo(pieceKey) {
    const data = chessPiecesData[pieceKey];
    if (!data) return;
    if (pieceTitle) pieceTitle.textContent = data.name;
    if (pieceDescription) pieceDescription.textContent = data.desc;
  }

  const defaultBtn = document.querySelector('.piece-btn.active');
  if (defaultBtn) {
    const defaultPieceKey = defaultBtn.getAttribute('data-piece') || 'pawn';
    updateTextInfo(defaultPieceKey);
    switchPiece(defaultPieceKey);
  }

  pieceButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      pieceButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const pieceKey = btn.getAttribute('data-piece');
      if (pieceKey) {
        updateTextInfo(pieceKey);
        switchPiece(pieceKey);
      }
    });
  });

  // 8. 动画循环
  function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  // 9. 窗口自适应
  window.addEventListener('resize', () => {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  });
}