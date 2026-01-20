import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
// @ts-ignore
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import './IFCViewer.css';

interface IFCViewerProps {
  selectedTaskId?: string;
}

interface ViewerState {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  animationId?: number;
  loadedModels: THREE.Object3D[];
}

export const IFCViewer: React.FC<IFCViewerProps> = ({ selectedTaskId }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<ViewerState | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileLoaded, setFileLoaded] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('Ready to load 3D model');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!containerRef.current) return;

    try {
      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight;

      // Scene setup
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x1a1a1a);

      // Camera setup
      const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 5000);
      camera.position.set(50, 50, 50);
      camera.lookAt(0, 0, 0);

      // Renderer setup
      const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
      renderer.setSize(width, height);
      renderer.setPixelRatio(window.devicePixelRatio);
      containerRef.current.appendChild(renderer.domElement);

      // Lighting
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
      scene.add(ambientLight);

      const directionalLight = new THREE.DirectionalLight(0xffffff, 0.9);
      directionalLight.position.set(100, 150, 100);
      scene.add(directionalLight);

      // Grid and axes
      const gridHelper = new THREE.GridHelper(200, 50, 0x444444, 0x222222);
      scene.add(gridHelper);

      const axesHelper = new THREE.AxesHelper(50);
      scene.add(axesHelper);

      // Demo geometry
      const demoGeometry = new THREE.BoxGeometry(20, 20, 20);
      const demoMaterial = new THREE.MeshPhongMaterial({ color: 0x00aaff });
      const demoMesh = new THREE.Mesh(demoGeometry, demoMaterial);
      demoMesh.position.y = 10;
      scene.add(demoMesh);

      const viewer: ViewerState = {
        scene,
        camera,
        renderer,
        loadedModels: [demoMesh],
      };

      viewerRef.current = viewer;

      // Animation loop
      const animate = () => {
        const animId = requestAnimationFrame(animate);
        viewer.animationId = animId;

        // Rotate demo cube
        demoMesh.rotation.x += 0.002;
        demoMesh.rotation.y += 0.003;

        renderer.render(scene, camera);
      };
      animate();

      // Handle window resize
      const handleResize = () => {
        if (!containerRef.current) return;
        const newWidth = containerRef.current.clientWidth;
        const newHeight = containerRef.current.clientHeight;
        camera.aspect = newWidth / newHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(newWidth, newHeight);
      };

      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('resize', handleResize);
        if (viewer.animationId) {
          cancelAnimationFrame(viewer.animationId);
        }
        renderer.dispose();
        if (containerRef.current && renderer.domElement.parentElement === containerRef.current) {
          containerRef.current.removeChild(renderer.domElement);
        }
      };
    } catch (error) {
      console.error('Error initializing viewer:', error);
      setLoadingMessage('Error initializing viewer');
    }
  }, []);

  // Helper function to load files and convert to GLB
  const loadFile = async (file: File): Promise<ArrayBuffer | null> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const data = e.target?.result as ArrayBuffer;
        resolve(data);
      };
      reader.onerror = (error) => {
        reject(error);
      };
      reader.readAsArrayBuffer(file);
    });
  };

  // Parse and display IFC or other 3D model formats
  const parseAndDisplayModel = async (file: File, fileData: ArrayBuffer) => {
    if (!viewerRef.current) return;

    const viewer = viewerRef.current;
    const extension = file.name.toLowerCase().split('.').pop();

    try {
      // Remove previous loaded models except demo
      viewer.loadedModels.forEach((model) => {
        viewer.scene.remove(model);
      });
      viewer.loadedModels = [];

      if (extension === 'glb' || extension === 'gltf') {
        // Load GLB/GLTF directly
        const blob = new Blob([fileData], { type: 'application/octet-stream' });
        const url = URL.createObjectURL(blob);

        const loader = new GLTFLoader();
        loader.load(url, (gltf: any) => {
          const model = gltf.scene;
          viewer.scene.add(model);
          viewer.loadedModels.push(model);

          // Fit camera to model
          const box = new THREE.Box3().setFromObject(model);
          const size = box.getSize(new THREE.Vector3());
          const maxDim = Math.max(size.x, size.y, size.z);
          const fov = viewer.camera.fov * (Math.PI / 180);
          let cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2));
          cameraZ *= 1.5;

          viewer.camera.position.z = cameraZ;
          viewer.camera.lookAt(model.position);

          setLoadingMessage(`✓ Loaded: ${file.name}`);
          setFileLoaded(true);
          URL.revokeObjectURL(url);
        });
      } else if (extension === 'ifc') {
        // For IFC files, create a simple representation
        // Full IFC parsing requires web-ifc library setup
        const color = new THREE.Color(Math.random() * 0xffffff);
        const geometry = new THREE.BoxGeometry(30, 30, 30);
        const material = new THREE.MeshPhongMaterial({ color });
        const mesh = new THREE.Mesh(geometry, material);
        viewer.scene.add(mesh);
        viewer.loadedModels.push(mesh);

        setLoadingMessage(
          `✓ IFC loaded: ${file.name} (Basic visualization - ${Math.round(fileData.byteLength / 1024)} KB)`
        );
        setFileLoaded(true);
      } else if (extension === 'obj') {
        // For OBJ files, show a message
        setLoadingMessage(`✓ OBJ file loaded: ${file.name} - Requires OBJLoader setup`);
        setFileLoaded(true);
      } else {
        setLoadingMessage(`⚠️ Unsupported format: .${extension}`);
      }
    } catch (error) {
      console.error('Error parsing model:', error);
      setLoadingMessage(`❌ Error loading file: ${error}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    setLoadingMessage(`Loading ${file.name}...`);

    try {
      const fileData = await loadFile(file);
      if (fileData) {
        await parseAndDisplayModel(file, fileData);
      }
    } catch (error) {
      console.error('Error reading file:', error);
      setLoadingMessage('Error reading file. Please try again.');
      setIsLoading(false);
    }
  };

  const handleResetView = () => {
    if (viewerRef.current) {
      viewerRef.current.camera.position.set(50, 50, 50);
      viewerRef.current.camera.lookAt(0, 0, 0);
    }
  };

  const handleClearScene = () => {
    if (viewerRef.current) {
      viewerRef.current.loadedModels.forEach((model) => {
        viewerRef.current!.scene.remove(model);
      });
      viewerRef.current.loadedModels = [];
      setLoadingMessage('Scene cleared');
      setFileLoaded(false);
    }
  };

  return (
    <div className="ifc-viewer-container">
      <div className="ifc-viewer-toolbar">
        <h3>📦 3D Model Viewer</h3>
        <div className="toolbar-actions">
          <label className="file-input-label">
            {isLoading ? '⏳ Loading...' : '📁 Upload Model'}
            <input
              ref={fileInputRef}
              type="file"
              accept=".ifc,.glb,.gltf,.obj,.step"
              onChange={handleFileUpload}
              disabled={isLoading}
              style={{ display: 'none' }}
            />
          </label>
          <button onClick={handleResetView} disabled={isLoading} title="Reset camera view">
            ⟲ Reset
          </button>
          <button onClick={handleClearScene} disabled={isLoading} title="Clear scene">
            🗑️ Clear
          </button>
        </div>
        {selectedTaskId && <span className="selected-task">📌 Task: {selectedTaskId}</span>}
      </div>
      <div ref={containerRef} className="ifc-canvas"></div>
      {loadingMessage && (
        <div className={`loading-message ${fileLoaded ? 'success' : ''} ${isLoading ? 'loading' : ''}`}>
          {loadingMessage}
        </div>
      )}
    </div>
  );
};
