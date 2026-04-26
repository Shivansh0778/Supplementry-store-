import React, { Suspense, useState, useRef, useEffect, useMemo } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, useGLTF, Environment, ContactShadows, Html } from '@react-three/drei';
import * as THREE from 'three';
import { muscleData } from '../data/muscleData';
import styles from './MuscleLab.module.css';
import { Link } from 'react-router-dom';

// Mesh name -> muscleData key mapping
const MESH_TO_MUSCLE = {
  'Pec_Left': 'chest_upper',
  'Pec_Right': 'chest_upper',
  'Deltoid_Left': 'shoulders',
  'Deltoid_Right': 'shoulders',
  'Bicep_Left': 'biceps',
  'Bicep_Right': 'biceps',
  'Tricep_Left': 'triceps',
  'Tricep_Right': 'triceps',
  'Forearm_Left': 'biceps',
  'Forearm_Right': 'biceps',
  'Abs_0_L': 'abs',
  'Abs_0_R': 'abs',
  'Abs_1_L': 'abs',
  'Abs_1_R': 'abs',
  'Abs_2_L': 'abs',
  'Abs_2_R': 'abs',
  'Abs_3_L': 'abs',
  'Abs_3_R': 'abs',
  'Oblique_Left': 'abs',
  'Oblique_Right': 'abs',
  'Trapezius': 'back_upper',
  'Lat_Left': 'lats',
  'Lat_Right': 'lats',
  'Erector_Left': 'back_lower',
  'Erector_Right': 'back_lower',
  'Glute_Left': 'glutes',
  'Glute_Right': 'glutes',
  'Quad_Left': 'quads',
  'Quad_Right': 'quads',
  'Hamstring_Left': 'hamstrings',
  'Hamstring_Right': 'hamstrings',
  'Calf_Left': 'calves',
  'Calf_Right': 'calves',
};

// Hevy-inspired colors: neutral gray body, vibrant blue selection
const DEFAULT_COLOR = new THREE.Color(0x555555);  // neutral gray
const HOVER_COLOR = new THREE.Color(0x888888);     // lighter gray
const SELECTED_COLOR = new THREE.Color(0x4d9aff);  // Hevy blue
const DIM_COLOR = new THREE.Color(0x2a2a2a);        // dimmed dark
const SKIN_COLOR = new THREE.Color(0x666666);       // neutral head

function AnatomyModel({ onSelect, selectedId, wireframe }) {
  const { scene } = useGLTF('/models/anatomy/model.glb');
  const [hovered, setHovered] = useState(null);
  const modelRef = useRef();

  // Clone scene so we can modify materials independently
  const clonedScene = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((child) => {
      if (child.isMesh) {
        child.material = child.material.clone();
      }
    });
    return clone;
  }, [scene]);

  // Update materials based on selection/hover/wireframe state
  useEffect(() => {
    clonedScene.traverse((child) => {
      if (!child.isMesh) return;
      const muscleId = MESH_TO_MUSCLE[child.name];
      const mat = child.material;

      mat.wireframe = wireframe;
      mat.roughness = 0.6;
      mat.metalness = 0.05;

      if (child.name === 'Head' || child.name === 'Neck') {
        mat.color.copy(SKIN_COLOR);
        mat.emissive = new THREE.Color(0x000000);
        mat.emissiveIntensity = 0;
        if (selectedId) {
          mat.opacity = 0.35;
          mat.transparent = true;
        } else {
          mat.opacity = 1;
          mat.transparent = false;
        }
        return;
      }

      if (!muscleId) return;

      if (muscleId === selectedId) {
        mat.color.copy(SELECTED_COLOR);
        mat.emissive = new THREE.Color(0x4d9aff);
        mat.emissiveIntensity = 0.6;
        mat.opacity = 1;
        mat.transparent = false;
      } else if (muscleId === hovered) {
        mat.color.copy(HOVER_COLOR);
        mat.emissive = new THREE.Color(0x333333);
        mat.emissiveIntensity = 0.2;
        mat.opacity = 1;
        mat.transparent = false;
      } else if (selectedId) {
        mat.color.copy(DIM_COLOR);
        mat.emissive = new THREE.Color(0x000000);
        mat.emissiveIntensity = 0;

        mat.opacity = 0.5;
        mat.transparent = true;
      } else {
        // Default state
        mat.color.copy(DEFAULT_COLOR);
        mat.emissive = new THREE.Color(0x000000);
        mat.emissiveIntensity = 0;
        mat.opacity = 1;
        mat.transparent = false;
      }
    });
  }, [clonedScene, selectedId, hovered, wireframe]);

  const handleClick = (e) => {
    e.stopPropagation();
    const meshName = e.object.name;
    const muscleId = MESH_TO_MUSCLE[meshName];
    
    // Debug: log mesh name
    console.log(`%c CLICKED MESH: ${meshName} → ${muscleId || 'unmapped'}`, 
      'background: #222; color: #bada55; padding: 2px 6px;');
    
    if (muscleId) {
      const data = muscleData[muscleId];
      if (data) {
        console.log('%c MUSCLE SELECTION DATA ', 
          'background: #3b82f6; color: white; font-weight: bold; padding: 2px 5px;');
        console.log(JSON.stringify({ muscle: data.name, exercises: data.exercises }, null, 2));
      }
      onSelect(muscleId);
    }
  };

  const handlePointerOver = (e) => {
    e.stopPropagation();
    const meshName = e.object.name;
    const muscleId = MESH_TO_MUSCLE[meshName];
    if (muscleId) {
      setHovered(muscleId);
      document.body.style.cursor = 'pointer';
    }
  };

  const handlePointerOut = () => {
    setHovered(null);
    document.body.style.cursor = 'auto';
  };

  return (
    <primitive 
      ref={modelRef}
      object={clonedScene} 
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    />
  );
}

class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { hasError: false }; }
  static getDerivedStateFromError() { return { hasError: true }; }
  render() {
    if (this.state.hasError) return this.props.fallback || null;
    return this.props.children;
  }
}

export default function MuscleLab() {
  const [selectedId, setSelectedId] = useState(null);
  const [wireframe, setWireframe] = useState(false);
  const activeData = muscleData[selectedId];

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <Link to="/" className={styles.backLink}>← Back to Store</Link>
            <h1>Muscle Lab</h1>
            <p>Interactive anatomy explorer • Click any muscle group</p>
          </div>
          <button 
            onClick={() => setWireframe(!wireframe)}
            style={{ 
              fontSize: '12px', padding: '8px 16px', borderRadius: '8px',
              background: wireframe ? 'rgba(77,154,255,0.12)' : 'rgba(255,255,255,0.05)',
              color: wireframe ? '#4d9aff' : '#888',
              border: '1px solid rgba(255,255,255,0.08)', cursor: 'pointer',
              fontWeight: 600, letterSpacing: '0.5px', transition: 'all 0.2s'
            }}
          >
            {wireframe ? '◼ SOLID' : '◻ WIREFRAME'}
          </button>
        </div>
      </div>

      <div className={styles.mainLayout}>
        <div className={styles.canvasWrapper}>
          <ErrorBoundary fallback={<div style={{color:'#ff4444',padding:40}}>3D rendering error. Please refresh.</div>}>
            <Canvas 
              shadows 
              dpr={[1, 2]} 
              camera={{ position: [0, 1.2, 3.5], fov: 40 }}
              style={{ height: 'calc(100vh - 100px)', background: '#0d0d0d', position: 'relative', zIndex: 1 }}
              onPointerMissed={() => setSelectedId(null)}
            >
              <Suspense fallback={<Html center><p style={{ color: '#4d9aff', letterSpacing: 1.5, fontSize: 13, fontWeight: 500 }}>Loading anatomy model...</p></Html>}>
                <ambientLight intensity={0.4} />
                <directionalLight position={[5, 8, 5]} intensity={0.8} />
                <directionalLight position={[-3, 5, -5]} intensity={0.3} />
                <spotLight position={[0, 5, 10]} angle={0.15} penumbra={1} intensity={0.6} />
                
                <group position={[0, -0.2, 0]}>
                  <AnatomyModel 
                    selectedId={selectedId} 
                    onSelect={setSelectedId} 
                    wireframe={wireframe}
                  />
                </group>

                <OrbitControls 
                  makeDefault 
                  minPolarAngle={0.2} 
                  maxPolarAngle={Math.PI / 1.5}
                  minDistance={1.5}
                  maxDistance={6}
                  target={[0, 1.0, 0]}
                />
                <ContactShadows rotation-x={Math.PI / 2} position={[0, -0.8, 0]} opacity={0.6} width={10} height={10} blur={2} far={2} />
                <Environment preset="warehouse" />
              </Suspense>
            </Canvas>
          </ErrorBoundary>
          
          <div className={styles.instructions}>
            <p>DRAG TO ROTATE • SCROLL TO ZOOM • CLICK A MUSCLE</p>
          </div>
        </div>

        {activeData && (
          <div className={styles.infoPanel}>
            <button className={styles.closeBtn} onClick={() => setSelectedId(null)}>×</button>
            <div className={styles.panelContent}>
              <span className={styles.badge}>ANATOMY UNIT</span>
              <h2>{activeData.name}</h2>
              <p className={styles.description}>{activeData.description}</p>
              
              <div className={styles.section}>
                <h3>TOP EXERCISES</h3>
                <ul className={styles.exerciseList}>
                  {activeData.exercises.map(ex => (
                    <li key={ex}>
                      <span className={styles.dot}></span>
                      {ex}
                    </li>
                  ))}
                </ul>
              </div>

              <div className={styles.section}>
                <h3>RECOMMENDED STACK</h3>
                <div className={styles.supplementGrid}>
                  {activeData.supplements.map(sup => (
                    <div key={sup} className={styles.supCard}>
                      <div className={styles.supIcon}>💊</div>
                      <p>{sup}</p>
                      <Link to="/shop" className={styles.viewLink}>View Product</Link>
                    </div>
                  ))}
                </div>
              </div>

              <button className="btn btn-primary" style={{ width: '100%', marginTop: 24 }}>
                SHOP FULL RECOVERY STACK
              </button>
            </div>
          </div>
        )}

        {!activeData && (
          <div className={styles.sideMenu}>
            <h3>SELECT A GROUP</h3>
            <div className={styles.quickList}>
              {Object.entries(muscleData).map(([id, data]) => (
                <button 
                  key={id} 
                  className={`${styles.menuItem} ${selectedId === id ? styles.active : ''}`}
                  onClick={() => setSelectedId(id)}
                >
                  {data.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
