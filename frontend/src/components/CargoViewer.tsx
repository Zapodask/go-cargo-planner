import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

import type { Vec3 } from "../types/vec";

export interface CargoBoxDTO {
  name: string;
  x: number;
  y: number;
  z: number;
  w: number;
  d: number;
  h: number;
  color?: string;
}

export interface CargoResult {
  container: Vec3;
  boxes: CargoBoxDTO[];
}

interface Props {
  data: CargoResult | null;
}

export const CargoViewer: React.FC<Props> = ({ data }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xeeeeee);

    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 100000);
    camera.position.set(800, 700, 900);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    containerRef.current.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    const ambient = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambient);
    const dir = new THREE.DirectionalLight(0xffffff, 0.8);
    dir.position.set(400, 800, 600);
    scene.add(dir);

    sceneRef.current = scene;
    cameraRef.current = camera;
    rendererRef.current = renderer;
    controlsRef.current = controls;

    const handleResize = () => {
      if (!containerRef.current || !cameraRef.current || !rendererRef.current)
        return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };

    window.addEventListener("resize", handleResize);

    let frameId: number;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", handleResize);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentElement) {
        renderer.domElement.parentElement.removeChild(renderer.domElement);
      }
    };
  }, []);

  useEffect(() => {
    if (!data) return;
    const scene = sceneRef.current;
    const renderer = rendererRef.current;
    if (!scene || !renderer) return;

    while (scene.children.length > 0) {
      const obj = scene.children[0];
      scene.remove(obj);
    }

    const ambient = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambient);
    const dir = new THREE.DirectionalLight(0xffffff, 0.8);
    dir.position.set(400, 800, 600);
    scene.add(dir);

    drawContainer(scene, data.container);
    data.boxes.forEach((b, i) => {
      const mesh = createLabeledBox(renderer, b, i);
      scene.add(mesh);
    });
  }, [data]);

  return <div ref={containerRef} style={{ width: "100%", height: "100%" }} />;
};

function makeTextTexture(
  renderer: THREE.WebGLRenderer,
  text: string,
  bg: string,
  fg: string,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    const tex = new THREE.Texture();
    return tex;
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = fg;
  ctx.font = "bold 72px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.fillText(text, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy());
  tex.needsUpdate = true;
  return tex;
}

function createLabeledBox(
  renderer: THREE.WebGLRenderer,
  box: CargoBoxDTO,
  index: number,
) {
  const color = box.color || defaultColor(index);
  const geom = new THREE.BoxGeometry(box.w, box.h, box.d);

  const baseMat = new THREE.MeshLambertMaterial({ color });
  const textTexSide = makeTextTexture(renderer, box.name, "#ffffff", "#111111");
  const textTexFront = makeTextTexture(
    renderer,
    box.name,
    "#ffffff",
    "#111111",
  );

  const mats = [
    new THREE.MeshLambertMaterial({ map: textTexSide }),
    new THREE.MeshLambertMaterial({ map: textTexSide }),
    baseMat,
    baseMat,
    new THREE.MeshLambertMaterial({ map: textTexFront }),
    new THREE.MeshLambertMaterial({ map: textTexFront }),
  ];

  const mesh = new THREE.Mesh(geom, mats);
  mesh.position.set(box.x + box.w / 2, box.z + box.h / 2, box.y + box.d / 2);
  return mesh;
}

function drawContainer(scene: THREE.Scene, size: Vec3) {
  const geom = new THREE.BoxGeometry(size.x, size.z, size.y);
  const edges = new THREE.EdgesGeometry(geom);
  const line = new THREE.LineSegments(
    edges,
    new THREE.LineBasicMaterial({ color: 0x333333 }),
  );
  line.position.set(size.x / 2, size.z / 2, size.y / 2);
  scene.add(line);
}

function defaultColor(i: number) {
  const colors = [0xe57373, 0x81c784, 0x64b5f6, 0xffb74d, 0xba68c8, 0x4db6ac];
  return colors[i % colors.length];
}
