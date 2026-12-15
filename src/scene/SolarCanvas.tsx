import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { useApp } from '../lib/store';

interface SolarCanvasProps {
  onReady?: () => void;
}

function createSolarCellTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#07141F';
  ctx.fillRect(0, 0, 512, 512);

  const cols = 6;
  const rows = 10;
  const padX = 8;
  const padY = 8;
  const cellW = (512 - padX * 2) / cols;
  const cellH = (512 - padY * 2) / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = padX + c * cellW + 2;
      const y = padY + r * cellH + 2;
      const w = cellW - 4;
      const h = cellH - 4;

      const grad = ctx.createLinearGradient(x, y, x + w, y + h);
      grad.addColorStop(0, '#0D2636');
      grad.addColorStop(0.5, '#091B29');
      grad.addColorStop(1, '#0E2E3A');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);

      ctx.strokeStyle = 'rgba(148, 210, 189, 0.28)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.33, y);
      ctx.lineTo(x + w * 0.33, y + h);
      ctx.moveTo(x + w * 0.66, y);
      ctx.lineTo(x + w * 0.66, y + h);
      ctx.stroke();
    }
  }

  ctx.strokeStyle = '#9DB8A8';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 506, 506);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const SolarCanvas: React.FC<SolarCanvasProps> = ({ onReady }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const { deviceTier, progressRef, subscribeProgress } = useApp();
  const [contextLost, setContextLost] = useState(false);
  const [opacity, setOpacity] = useState(0);

  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  useEffect(() => {
    if (deviceTier !== 'desktop-cinematic') return;
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050c08, 0.032);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(2.5, 2.35, 6.2);
    camera.lookAt(0.15, 0.05, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvasEl = renderer.domElement;
    canvasEl.style.width = '100%';
    canvasEl.style.height = '100%';
    canvasEl.style.display = 'block';
    container.appendChild(canvasEl);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const ambientLight = new THREE.AmbientLight(0xd1fae5, 0.35);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0x5eead4, 0x050c08, 0.8);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe08a, 2.2);
    keyLight.position.set(6, 9, 5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 25;
    keyLight.shadow.camera.left = -5;
    keyLight.shadow.camera.right = 5;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -5;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xc3f238, 1.45);
    rimLight.position.set(-5, 3.5, -4);
    scene.add(rimLight);

    const rootGroup = new THREE.Group();
    rootGroup.position.set(0.35, 0.15, 0);
    scene.add(rootGroup);

    const cellTexture = createSolarCellTexture();
    cellTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const frameMat = new THREE.MeshStandardMaterial({
      color: 0xcbd8d1,
      metalness: 0.9,
      roughness: 0.22,
    });
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x111d17,
      metalness: 0.82,
      roughness: 0.28,
    });
    const panelGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: cellTexture,
      roughness: 0.08,
      metalness: 0.25,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      reflectivity: 0.9,
    });
    const emeraldAccentMat = new THREE.MeshStandardMaterial({
      color: 0xc3f238,
      emissive: 0x5eead4,
      emissiveIntensity: 0.65,
      roughness: 0.25,
      metalness: 0.4,
    });
    const inverterMat = new THREE.MeshStandardMaterial({
      color: 0x1c2b24,
      roughness: 0.3,
      metalness: 0.72,
    });
    const batteryMat = new THREE.MeshStandardMaterial({
      color: 0x101c16,
      roughness: 0.35,
      metalness: 0.65,
    });

    // 1. Mounting Structure Group
    const mountingGroup = new THREE.Group();
    const railGeo = new THREE.BoxGeometry(3.4, 0.06, 0.08);
    const legGeo = new THREE.BoxGeometry(0.08, 0.95, 0.08);
    const railTop = new THREE.Mesh(railGeo, frameMat);
    railTop.position.set(0, 0.42, -0.55);
    railTop.rotation.x = -0.35;
    const railBottom = new THREE.Mesh(railGeo, frameMat);
    railBottom.position.set(0, -0.05, 0.55);
    railBottom.rotation.x = -0.35;
    mountingGroup.add(railTop, railBottom);

    [-1.3, 1.3].forEach((x) => {
      const rearLeg = new THREE.Mesh(legGeo, darkMetalMat);
      rearLeg.position.set(x, -0.1, -0.55);
      const frontLeg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.5, 0.08), darkMetalMat);
      frontLeg.position.set(x, -0.32, 0.55);
      mountingGroup.add(rearLeg, frontLeg);
    });
    rootGroup.add(mountingGroup);

    // 2. PV Modules Group
    const pvGroup = new THREE.Group();
    const panelW = 1.04;
    const panelH = 1.65;
    const panelThickness = 0.045;
    const panelBoxGeo = new THREE.BoxGeometry(panelW, panelThickness, panelH);
    const bezelGeo = new THREE.BoxGeometry(panelW + 0.04, panelThickness + 0.01, panelH + 0.04);

    [-1.12, 0, 1.12].forEach((xOffset) => {
      const pSub = new THREE.Group();
      const bezel = new THREE.Mesh(bezelGeo, darkMetalMat);
      const cellFace = new THREE.Mesh(panelBoxGeo, panelGlassMat);
      cellFace.position.y = 0.01;
      cellFace.castShadow = !isSoftwareGl;
      cellFace.receiveShadow = !isSoftwareGl;
      pSub.add(bezel, cellFace);
      pSub.position.set(xOffset, 0.28, 0);
      pSub.rotation.x = 0.35;
      pvGroup.add(pSub);
    });
    rootGroup.add(pvGroup);

    // 3. DC Protection Group
    const dcGroup = new THREE.Group();
    const combinerBox = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.44, 0.2), darkMetalMat);
    combinerBox.position.set(-1.5, -0.45, 0.25);
    const breakerStripe = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.21), emeraldAccentMat);
    breakerStripe.position.set(-1.5, -0.35, 0.25);
    const cableCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.9, 0.1, 0),
      new THREE.Vector3(-1.35, -0.15, 0.18),
      new THREE.Vector3(-1.5, -0.35, 0.25),
    ]);
    const cableGeo = new THREE.TubeGeometry(cableCurve, 16, 0.022, 8, false);
    const cableMesh = new THREE.Mesh(cableGeo, emeraldAccentMat);
    dcGroup.add(combinerBox, breakerStripe, cableMesh);
    rootGroup.add(dcGroup);

    // 4. Inverter Group (Dark Titanium Architectural Finish)
    const inverterGroup = new THREE.Group();
    const inverterBody = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.26), inverterMat);
    inverterBody.position.set(0.0, -0.58, 0.45);
    const inverterTrim = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.04, 0.28), frameMat);
    inverterTrim.position.set(0.0, -0.22, 0.45);
    const inverterLed = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.27), emeraldAccentMat);
    inverterLed.position.set(0.0, -0.35, 0.45);
    const heatsink = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.6, 0.08), darkMetalMat);
    heatsink.position.set(0.0, -0.58, 0.31);
    inverterGroup.add(inverterBody, inverterTrim, inverterLed, heatsink);
    rootGroup.add(inverterGroup);

    // 5. Battery & Grid Connection Group
    const batteryGroup = new THREE.Group();
    const batteryUnit = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.85, 0.34), batteryMat);
    batteryUnit.position.set(1.35, -0.52, 0.35);
    const batteryRing = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.055, 0.35), emeraldAccentMat);
    batteryRing.position.set(1.35, -0.22, 0.35);
    const gridMeter = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.16), inverterMat);
    gridMeter.position.set(1.88, -0.45, 0.35);
    batteryGroup.add(batteryUnit, batteryRing, gridMeter);
    rootGroup.add(batteryGroup);

    // Soft Ground Contact Shadow
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const sCtx = shadowCanvas.getContext('2d')!;
    const rad = sCtx.createRadialGradient(64, 64, 6, 64, 64, 62);
    rad.addColorStop(0, 'rgba(3, 8, 6, 0.72)');
    rad.addColorStop(1, 'rgba(3, 8, 6, 0)');
    sCtx.fillStyle = rad;
    sCtx.fillRect(0, 0, 128, 128);
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const contactPlane = new THREE.Mesh(
      new THREE.CircleGeometry(3.2, 32),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.65 })
    );
    contactPlane.rotation.x = -Math.PI / 2;
    contactPlane.position.y = -0.96;
    rootGroup.add(contactPlane);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const animState = {
      pvY: 0,
      mountSpread: 0,
      dcOffset: 0,
      invOffset: 0,
      batOffset: 0,
      rotY: -0.28,
      scale: 0.96,
      posX: 0.35,
      posY: 0.15,
      camZ: 6.2,
      camY: 2.35,
    };

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    let lastTime = performance.now();

    function stepAndRender() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.08, (now - lastTime) / 1000);
      lastTime = now;

      const { heroScrollProgress, ecosystemProgress } = progressRef.current;

      let targetPvY = 0;
      let targetMountSpread = 0;
      let targetDcOffset = 0;
      let targetInvOffset = 0;
      let targetBatOffset = 0;
      let targetRotY = -0.28 + heroScrollProgress * 0.42;
      let targetScale = 0.96;
      let targetPosX = 0.28;
      let targetPosY = 0.15 - ecosystemProgress * 0.12;
      let targetCamZ = 6.2 - Math.sin(ecosystemProgress * Math.PI) * 0.85;
      let targetCamY = 2.35 - ecosystemProgress * 0.35;

      if (ecosystemProgress > 0.02) {
        const pvRise = THREE.MathUtils.clamp((ecosystemProgress - 0.12) / 0.18, 0, 1);
        const reassemble = THREE.MathUtils.clamp((ecosystemProgress - 0.88) / 0.12, 0, 1);
        const activeFactor = 1 - reassemble;

        targetPvY = pvRise * 0.85 * activeFactor;
        targetMountSpread = THREE.MathUtils.clamp((ecosystemProgress - 0.28) / 0.18, 0, 1) * 0.48 * activeFactor;
        targetDcOffset = THREE.MathUtils.clamp((ecosystemProgress - 0.44) / 0.16, 0, 1) * 0.55 * activeFactor;
        targetInvOffset = THREE.MathUtils.clamp((ecosystemProgress - 0.58) / 0.16, 0, 1) * 0.65 * activeFactor;
        targetBatOffset = THREE.MathUtils.clamp((ecosystemProgress - 0.72) / 0.16, 0, 1) * 0.6 * activeFactor;
        targetRotY = -0.18 + ecosystemProgress * 0.75;
        targetScale = 1.02 - reassemble * 0.06;
      }

      const lambda = isSoftwareGl ? 18 : 7.5;
      animState.pvY = THREE.MathUtils.damp(animState.pvY, targetPvY, lambda, dt);
      animState.mountSpread = THREE.MathUtils.damp(animState.mountSpread, targetMountSpread, lambda, dt);
      animState.dcOffset = THREE.MathUtils.damp(animState.dcOffset, targetDcOffset, lambda, dt);
      animState.invOffset = THREE.MathUtils.damp(animState.invOffset, targetInvOffset, lambda, dt);
      animState.batOffset = THREE.MathUtils.damp(animState.batOffset, targetBatOffset, lambda, dt);
      animState.rotY = THREE.MathUtils.damp(animState.rotY, targetRotY, lambda, dt);
      animState.scale = THREE.MathUtils.damp(animState.scale, targetScale, lambda, dt);
      animState.posX = THREE.MathUtils.damp(animState.posX, targetPosX, lambda, dt);
      animState.posY = THREE.MathUtils.damp(animState.posY, targetPosY, lambda, dt);
      animState.camZ = THREE.MathUtils.damp(animState.camZ, targetCamZ, lambda, dt);
      animState.camY = THREE.MathUtils.damp(animState.camY, targetCamY, lambda, dt);

      pvGroup.position.y = animState.pvY;
      mountingGroup.position.y = -animState.mountSpread * 0.45;
      dcGroup.position.x = -animState.dcOffset * 0.55;
      dcGroup.position.z = animState.dcOffset * 0.35;
      inverterGroup.position.z = animState.invOffset * 0.75;
      batteryGroup.position.x = animState.batOffset * 0.55;

      rootGroup.rotation.y = animState.rotY;
      rootGroup.scale.setScalar(animState.scale);
      rootGroup.position.x = animState.posX;
      rootGroup.position.y = animState.posY;

      camera.position.z = animState.camZ;
      camera.position.y = animState.camY;
      camera.lookAt(rootGroup.position.x * 0.2, 0.05, 0);

      renderer.render(scene, camera);

      const settled =
        Math.abs(animState.pvY - targetPvY) < 0.004 &&
        Math.abs(animState.rotY - targetRotY) < 0.004 &&
        Math.abs(animState.posX - targetPosX) < 0.004 &&
        Math.abs(animState.posY - targetPosY) < 0.004 &&
        Math.abs(animState.invOffset - targetInvOffset) < 0.004;

      const done = () => {
        renderBusy = false;
        if (renderDirty || !settled) {
          requestRender();
        }
      };

      if (isSoftwareGl) {
        afterDraw(done);
      } else {
        done();
      }
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        renderDirty = false;
        stepAndRender();
      });
    }

    const unsubscribe = subscribeProgress((st) => {
      setOpacity(st.canvasVisible ? 1 : 0);
      if (st.canvasVisible) {
        requestRender();
      }
    });

    const onResize = () => {
      if (disposed || !container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
      requestRender();
    };

    canvasEl.addEventListener('webglcontextlost', onContextLost);
    canvasEl.addEventListener('webglcontextrestored', onContextRestored);
    window.addEventListener('resize', onResize);

    requestRender();
    onReadyRef.current?.();

    return () => {
      disposed = true;
      unsubscribe();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      canvasEl.removeEventListener('webglcontextlost', onContextLost);
      canvasEl.removeEventListener('webglcontextrestored', onContextRestored);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material.dispose();
        }
      });
      cellTexture.dispose();
      shadowTex.dispose();
      envTex.dispose();
      renderer.dispose();
      if (canvasEl.parentElement === container) {
        container.removeChild(canvasEl);
      }
    };
  }, [deviceTier, progressRef, subscribeProgress]);

  if (deviceTier !== 'desktop-cinematic' || contextLost) {
    return null;
  }

  return (
    <div
      ref={mountRef}
      data-testid="solar-3d-canvas"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 transition-opacity duration-500"
      style={{ opacity }}
    />
  );
};
