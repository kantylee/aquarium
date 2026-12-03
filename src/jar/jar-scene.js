// Three.js 3D 流光玻璃魚食罐舞台：
// 透光玻璃瓶身、流光燈環、翻蓋機構、InstancedMesh 發光顆粒、曲面全息標籤、賽博網格與 UnrealBloom 泛光

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { FOOD_TYPES, JAR_CONFIG } from '../shared/config.js';
import { translateText } from '../shared/i18n.js';
import { jarRadiusAt } from './jar-physics.js';

export class JarScene {
  constructor(container) {
    this.container = container;
    this.currentFood = FOOD_TYPES.pellet;
    this.labelStatus = '連線中…';
    this.labelSub = '歪斜或拖曳即可倒食';

    // Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    container.appendChild(this.renderer.domElement);

    // Scene & Camera
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x030710);
    this.scene.fog = new THREE.FogExp2(0x030710, 0.085);

    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);
    this.camera.position.set(0, 0.35, 5.4);
    this.camera.lookAt(0, -0.05, 0);

    // Post-processing Bloom
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(300, 300), 0.72, 0.55, 0.25);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());

    // Lights
    this.scene.add(new THREE.AmbientLight(0x4b7ea8, 0.9));
    const keyLight = new THREE.DirectionalLight(0x9be8ff, 2.0);
    keyLight.position.set(3, 5, 4);
    this.scene.add(keyLight);

    this.rimLight = new THREE.PointLight(0xffb84d, 4.0, 12);
    this.rimLight.position.set(-2.4, 1.5, 2.2);
    this.scene.add(this.rimLight);

    const underLight = new THREE.PointLight(0x00e5ff, 3.2, 8);
    underLight.position.set(0, -1.7, 0.8);
    this.scene.add(underLight);

    // 賽博網格與全息底座
    this._buildCyberStage();

    // 魚食罐群組（會跟隨傾斜角度旋轉）
    this.jarGroup = new THREE.Group();
    this.jarGroup.position.set(0, 0.05, 0);
    this.scene.add(this.jarGroup);

    this._buildJarMesh();
    this._buildLabel();
    this._buildPelletInstances();

    this.resize();
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('i18n:change', () => this.redrawLabel());
  }

  _buildCyberStage() {
    // 賽博地面網格
    const grid = new THREE.GridHelper(24, 28, 0x00d9ff, 0x09243a);
    grid.position.y = -1.68;
    grid.material.transparent = true;
    grid.material.opacity = 0.45;
    this.scene.add(grid);

    // 全息發光旋轉底座
    this.baseGroup = new THREE.Group();
    this.baseGroup.position.set(0, -1.55, 0);
    this.scene.add(this.baseGroup);

    const ringGeo1 = new THREE.TorusGeometry(1.18, 0.018, 12, 64);
    const ringMat1 = new THREE.MeshBasicMaterial({ color: 0x3ef5ff });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.x = Math.PI / 2;
    this.baseGroup.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(1.48, 0.01, 8, 48);
    const ringMat2 = new THREE.MeshBasicMaterial({ color: 0x0b7ea8, transparent: true, opacity: 0.7 });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.x = Math.PI / 2;
    this.baseGroup.add(ring2);

    // 底座刻度線
    const tickGeo = new THREE.BufferGeometry();
    const tickPts = [];
    for (let i = 0; i < 16; i++) {
      const a = (Math.PI * 2 * i) / 16;
      tickPts.push(Math.cos(a) * 1.24, 0, Math.sin(a) * 1.24);
      tickPts.push(Math.cos(a) * 1.42, 0, Math.sin(a) * 1.42);
    }
    tickGeo.setAttribute('position', new THREE.Float32BufferAttribute(tickPts, 3));
    const ticks = new THREE.LineSegments(
      tickGeo,
      new THREE.LineBasicMaterial({ color: 0x3ef5ff, transparent: true, opacity: 0.65 })
    );
    this.baseGroup.add(ticks);
  }

  _buildJarMesh() {
    // 依據 jarRadiusAt 建出平滑玻璃罐剖面
    const profile = [
      new THREE.Vector2(0.0, -1.16),
      new THREE.Vector2(0.68, -1.16),
      new THREE.Vector2(0.82, -1.06),
      new THREE.Vector2(0.84, 0.54),
      new THREE.Vector2(0.76, 0.68),
      new THREE.Vector2(0.50, 0.88),
      new THREE.Vector2(0.49, 1.12),
      new THREE.Vector2(0.54, 1.14),
      new THREE.Vector2(0.54, 1.18),
      new THREE.Vector2(0.46, 1.18),
    ];

    const glassGeo = new THREE.LatheGeometry(profile, 44);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xb7f4ff,
      metalness: 0.05,
      roughness: 0.08,
      transmission: 0.78,
      thickness: 0.35,
      transparent: true,
      opacity: 0.42,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const glassMesh = new THREE.Mesh(glassGeo, glassMat);
    glassMesh.renderOrder = 3;
    this.jarGroup.add(glassMesh);

    // 流光雙燈環（瓶底＋瓶頸，隨飼料類型變色）
    this.glowRingMat = new THREE.MeshBasicMaterial({ color: this.currentFood.hex });
    const neckRing = new THREE.Mesh(new THREE.TorusGeometry(0.51, 0.022, 12, 48), this.glowRingMat);
    neckRing.rotation.x = Math.PI / 2;
    neckRing.position.y = 0.96;
    this.jarGroup.add(neckRing);

    const shoulderRing = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.015, 10, 48), this.glowRingMat);
    shoulderRing.rotation.x = Math.PI / 2;
    shoulderRing.position.y = 0.54;
    this.jarGroup.add(shoulderRing);

    const bottomRing = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.022, 12, 48), this.glowRingMat);
    bottomRing.rotation.x = Math.PI / 2;
    bottomRing.position.y = -1.07;
    this.jarGroup.add(bottomRing);

    // 翻蓋機構（以側邊絞鍊旋轉翻開）
    this.lidPivot = new THREE.Group();
    this.lidPivot.position.set(-0.50, 1.19, 0);
    this.jarGroup.add(this.lidPivot);

    const lidCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.53, 0.55, 0.13, 36),
      new THREE.MeshStandardMaterial({
        color: 0x0d1b2e,
        metalness: 0.65,
        roughness: 0.25,
      })
    );
    lidCap.position.set(0.50, 0.06, 0);
    this.lidPivot.add(lidCap);

    const lidRim = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.018, 10, 40), this.glowRingMat);
    lidRim.rotation.x = Math.PI / 2;
    lidRim.position.set(0.50, 0.12, 0);
    this.lidPivot.add(lidRim);
  }

  _buildLabel() {
    this.labelCanvas = document.createElement('canvas');
    this.labelCanvas.width = 512;
    this.labelCanvas.height = 256;
    this.labelTex = new THREE.CanvasTexture(this.labelCanvas);
    this.labelTex.colorSpace = THREE.SRGBColorSpace;

    // 貼合瓶身前側的圓弧標籤
    const geo = new THREE.CylinderGeometry(0.858, 0.858, 0.82, 32, 1, true, -0.78, 1.56);
    const mat = new THREE.MeshBasicMaterial({
      map: this.labelTex,
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide,
    });
    const labelMesh = new THREE.Mesh(geo, mat);
    labelMesh.position.y = -0.15;
    labelMesh.renderOrder = 4;
    this.jarGroup.add(labelMesh);
    this.redrawLabel();
  }

  redrawLabel() {
    const c = this.labelCanvas.getContext('2d');
    const w = this.labelCanvas.width;
    const h = this.labelCanvas.height;
    c.clearRect(0, 0, w, h);

    const accent = this.currentFood.core;

    // 半透明流光框
    c.fillStyle = 'rgba(3, 12, 24, 0.62)';
    c.strokeStyle = accent;
    c.lineWidth = 4;
    c.beginPath();
    c.roundRect(20, 20, w - 40, h - 40, 22);
    c.fill();
    c.stroke();

    // 大標題
    c.fillStyle = accent;
    c.font = '700 66px "PingFang TC", "Noto Sans TC", sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.shadowColor = accent;
    c.shadowBlur = 16;
    c.fillText(translateText(this.currentFood.shortName), w / 2, 92);

    // 連線狀態行
    c.shadowBlur = 8;
    c.fillStyle = '#d9f8ff';
    c.font = '600 26px "PingFang TC", "Noto Sans TC", sans-serif';
    c.fillText(translateText(this.labelStatus), w / 2, 162);

    // 底部動態回饋行
    c.shadowBlur = 0;
    c.fillStyle = 'rgba(180, 232, 255, 0.85)';
    c.font = '500 22px "PingFang TC", "Noto Sans TC", sans-serif';
    c.fillText(translateText(this.labelSub), w / 2, 204);

    this.labelTex.needsUpdate = true;
  }

  setFoodType(food) {
    this.currentFood = food;
    this.glowRingMat.color.setHex(food.hex);
    this.pelletMat.color.setHex(food.hex);
    this.pelletMat.emissive.setHex(food.emissive);
    this.rimLight.color.setHex(food.hex);
    this.redrawLabel();
  }

  setLabelInfo(status, sub) {
    let changed = false;
    if (status != null && status !== this.labelStatus) {
      this.labelStatus = status;
      changed = true;
    }
    if (sub != null && sub !== this.labelSub) {
      this.labelSub = sub;
      changed = true;
    }
    if (changed) this.redrawLabel();
  }

  _buildPelletInstances() {
    const maxCount = JAR_CONFIG.particleCount + 64;
    const geo = new THREE.IcosahedronGeometry(1, 1);
    this.pelletMat = new THREE.MeshStandardMaterial({
      color: this.currentFood.hex,
      emissive: this.currentFood.emissive,
      emissiveIntensity: 1.35,
      roughness: 0.25,
      metalness: 0.1,
    });
    this.pelletMesh = new THREE.InstancedMesh(geo, this.pelletMat, maxCount);
    this.pelletMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.pelletMesh.renderOrder = 2;
    this.jarGroup.add(this.pelletMesh);
    this._dummy = new THREE.Object3D();
  }

  resize() {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    // 直向與橫向自適應距離，確保瓶子完整入鏡
    this.camera.position.z = w < h ? 5.9 : 4.9;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
  }

  render(physics, tiltDeg, timeSec) {
    // 旋轉玻璃罐（注意 Three.js Z 軸順時針為負值）
    this.jarGroup.rotation.z = -(tiltDeg * Math.PI) / 180;
    this.jarGroup.position.y = 0.06 + Math.sin(timeSec * 1.8) * 0.035;

    // 瓶蓋往傾斜的相反側翻開，露出瓶口
    const side = tiltDeg >= 0 ? -1 : 1;
    this.lidPivot.position.x = side * 0.50;
    const lidChild = this.lidPivot.children;
    for (const ch of lidChild) ch.position.x = -side * 0.50;
    this.lidPivot.rotation.z = -side * physics.lidAngle;

    // 幻彩超頻藥水：讓 3D 玻璃瓶流光環與藥水魔珠即時彩虹變色！
    if (this.currentFood.id === 'potion_prism') {
      const hue = (timeSec * 0.22) % 1;
      this.glowRingMat.color.setHSL(hue, 1.0, 0.62);
      this.pelletMat.color.setHSL(hue, 1.0, 0.65);
      this.pelletMat.emissive.setHSL((hue + 0.12) % 1, 1.0, 0.5);
      this.rimLight.color.setHSL(hue, 1.0, 0.6);
    }

    // 全息底座慢轉
    this.baseGroup.rotation.y = timeSec * (this.currentFood.isPotion ? 0.75 : 0.35);

    // 同步 InstancedMesh 顆粒座標
    let idx = 0;
    const dummy = this._dummy;
    const maxCount = this.pelletMesh.count;

    for (const p of physics.particles) {
      if (idx >= maxCount) break;
      dummy.position.set(p.x, p.y, p.z * 0.72);
      dummy.scale.setScalar(p.r);
      dummy.rotation.set(p.x * 5, p.y * 5, 0);
      dummy.updateMatrix();
      this.pelletMesh.setMatrixAt(idx++, dummy.matrix);
    }

    for (const f of physics.falling) {
      if (idx >= maxCount) break;
      const fade = Math.max(0.01, 1 - f.age / f.maxAge);
      dummy.position.set(f.x, f.y, f.z);
      dummy.scale.setScalar(f.r * fade);
      dummy.updateMatrix();
      this.pelletMesh.setMatrixAt(idx++, dummy.matrix);
    }

    this.pelletMesh.count = idx;
    this.pelletMesh.instanceMatrix.needsUpdate = true;

    this.composer.render();
  }
}
