import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const box = document.getElementById('app');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xffffff); // 背景色

const camera = new THREE.PerspectiveCamera(45, 1, 0.01, 1000);
camera.position.set(0, 0, -3);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
box.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; // 動きを滑らかに（慣性）
controls.dampingFactor = 0.06;

// ライト（全体の明るさ＝環境光、当てたい面＝平行光の位置）
scene.add(new THREE.AmbientLight(0xffffff, 6));
const light = new THREE.DirectionalLight(0xffffff, 5);
light.position.set(0, 0, -100);
scene.add(light);

// 表示エリアの大きさに合わせる（最初の1回と画面サイズ変更時）
// ※ 画面が非表示（別のステップ）のときは大きさが0になるので何もしない
new ResizeObserver(() => {
  if (!box.clientWidth || !box.clientHeight) return;
  camera.aspect = box.clientWidth / box.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(box.clientWidth, box.clientHeight);
}).observe(box);

// モデル読み込み → 中央に移動 → 全体が入る距離にカメラを置く
new GLTFLoader().load(
  'mokkan.glb',
  ({ scene: model }) => {
    model.traverse((o) => { if (o.isMesh) o.material.side = THREE.DoubleSide; });

    const bbox = new THREE.Box3().setFromObject(model);
    const size = bbox.getSize(new THREE.Vector3());
    model.position.sub(bbox.getCenter(new THREE.Vector3()));
    scene.add(model);

    const fov = THREE.MathUtils.degToRad(camera.fov);
    const dist = (Math.max(size.x, size.y, size.z) / 2 / Math.tan(fov / 2)) * 1.5; // 1.5＝余白
    camera.position.set(0, 0, -dist); // 反対側から見る（元の面にするなら -dist を dist に）
    controls.update();
  },
  undefined,
  (err) => {
    console.error(err);
    box.textContent = '3Dモデルを読み込めませんでした';
  }
);

renderer.setAnimationLoop(() => {
  if (!box.clientWidth) return; // 非表示の間は描画しない
  controls.update();
  renderer.render(scene, camera);
});