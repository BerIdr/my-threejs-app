import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

let scene, camera, renderer, controls;

// --- Scene & Camera ---
scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0f1a);

camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  200
);
camera.position.set(4, 2.2, 6);

// --- Renderer ---
renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// --- Axes helper (X=red, Y=green, Z=blue) ---
const axesHelper = new THREE.AxesHelper(2);
scene.add(axesHelper);

// --- Lights (needs for Standard/Phong materials) ---
const hemi = new THREE.HemisphereLight(0xbddcff, 0x222222, 0.8);
scene.add(hemi);

const dir = new THREE.DirectionalLight(0xffffff, 1.1);
dir.position.set(5, 8, 3);
dir.castShadow = true;
dir.shadow.mapSize.set(1024, 1024);
scene.add(dir);

const ambient = new THREE.AmbientLight(0xffffff, 0.2);
scene.add(ambient);

// --- Ground (helps shadows) ---
const ground = new THREE.Mesh(
  new THREE.CircleGeometry(30, 64),
  new THREE.MeshStandardMaterial({ color: 0xf3f7ff, roughness: 0.95 })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// --- Materials that USE LIGHT ---
const snowMat   = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, metalness: 0.0 });
const coalMat   = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.6 });
const carrotMat = new THREE.MeshStandardMaterial({ color: 0xff7f2a, roughness: 0.7 });
const woodMat   = new THREE.MeshStandardMaterial({ color: 0x5b3a1a, roughness: 0.9 });

// --- Geometries (at least 3 different): Sphere, Cone, Cylinder ---
// Snowman spheres
const base = new THREE.Mesh(new THREE.SphereGeometry(1.0, 32, 32), snowMat);
base.position.set(0, 1.0, 0);
base.castShadow = base.receiveShadow = true;

const mid  = new THREE.Mesh(new THREE.SphereGeometry(0.7, 32, 32), snowMat);
mid.position.set(0, 1.0 + 0.7 + 0.05, 0);
mid.castShadow = mid.receiveShadow = true;

const head = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 32), snowMat);
head.position.set(0, 1.0 + 0.7 + 0.5 + 0.15, 0);
head.castShadow = head.receiveShadow = true;

scene.add(base, mid, head);

// Eyes (small spheres)
const eyeGeo = new THREE.SphereGeometry(0.06, 16, 16);
const leftEye = new THREE.Mesh(eyeGeo, coalMat);
const rightEye = new THREE.Mesh(eyeGeo, coalMat);
leftEye.position.set(-0.14, head.position.y + 0.1, 0.45);
rightEye.position.set(0.14, head.position.y + 0.1, 0.45);
leftEye.castShadow = rightEye.castShadow = true;
scene.add(leftEye, rightEye);

// Nose (cone)
const nose = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.45, 20), carrotMat);
nose.rotation.x = Math.PI / 2;
nose.position.set(0, head.position.y, 0.5);
nose.castShadow = true;
scene.add(nose);

// Buttons (small spheres)
const buttonGeo = new THREE.SphereGeometry(0.07, 16, 16);
for (let i = 0; i < 3; i++) {
  const b = new THREE.Mesh(buttonGeo, coalMat);
  b.position.set(0, mid.position.y + 0.1 - i * 0.25, 0.5);
  b.castShadow = true;
  scene.add(b);
}

// Arms (cylinders)
const armGeo = new THREE.CylinderGeometry(0.04, 0.04, 1.2, 8);
const leftArm = new THREE.Mesh(armGeo, woodMat);
const rightArm = new THREE.Mesh(armGeo, woodMat);
leftArm.position.set(-0.85, mid.position.y, 0);
leftArm.rotation.z = Math.PI / 3;
rightArm.position.set(0.85, mid.position.y, 0);
rightArm.rotation.z = -Math.PI / 3;
leftArm.castShadow = rightArm.castShadow = true;
scene.add(leftArm, rightArm);

// --- OrbitControls ---
controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0, mid.position.y, 0);

// --- Resize ---
window.addEventListener('resize', () => {
  const w = window.innerWidth, h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
});

// --- Camera framing ---
camera.lookAt(0, mid.position.y, 0);

// --- Animate ---
let autoRotate = true;
window.addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() === 'r') autoRotate = !autoRotate;
});

function animate() {
  requestAnimationFrame(animate);

  if (autoRotate) {
    base.rotation.y += 0.0025;
    mid.rotation.y += 0.0025;
    head.rotation.y += 0.0025;
  }

  controls.update();
  renderer.render(scene, camera);
}
animate();
