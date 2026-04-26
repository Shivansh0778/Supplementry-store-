/**
 * Generate a realistic anatomical human muscle GLB model
 * Uses Three.js advanced geometry (LatheGeometry, ExtrudeGeometry, custom curves)
 * Each muscle is a separate named mesh for interactive selection
 */
const THREE = require('../client/node_modules/three');
const { GLTFExporter } = require('../client/node_modules/three/examples/jsm/exporters/GLTFExporter.js');
const fs = require('fs');

// Create scene
const scene = new THREE.Scene();

// Muscle material factory
function muscleMat(color = 0xcc3333) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.55,
    metalness: 0.1,
    flatShading: false,
  });
}

// Skin/tendon material
function skinMat() {
  return new THREE.MeshStandardMaterial({
    color: 0xf5d0b0,
    roughness: 0.7,
    metalness: 0.0,
    transparent: true,
    opacity: 0.15,
  });
}

// Helper: create smooth organic muscle shape using LatheGeometry
function createMuscleLathe(points, segments = 24) {
  const pts = points.map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(pts, segments);
}

// Helper: create tapered capsule (muscle belly shape)
function createMuscleBelly(length, midRadius, endRadius, segments = 16) {
  const points = [];
  const steps = 20;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const y = (t - 0.5) * length;
    // Smooth bell curve for muscle belly
    const r = endRadius + (midRadius - endRadius) * Math.sin(t * Math.PI);
    points.push(new THREE.Vector2(r, y));
  }
  return new THREE.LatheGeometry(points, segments);
}

// Helper: create a flat/wide muscle using ExtrudeGeometry
function createFlatMuscle(width, height, depth) {
  const shape = new THREE.Shape();
  // Organic rounded shape
  const hw = width / 2;
  const hh = height / 2;
  shape.moveTo(-hw, -hh);
  shape.quadraticCurveTo(-hw * 1.2, 0, -hw, hh);
  shape.quadraticCurveTo(0, hh * 1.3, hw, hh);
  shape.quadraticCurveTo(hw * 1.2, 0, hw, -hh);
  shape.quadraticCurveTo(0, -hh * 1.1, -hw, -hh);

  const extrudeSettings = {
    steps: 4,
    depth: depth,
    bevelEnabled: true,
    bevelThickness: depth * 0.3,
    bevelSize: depth * 0.2,
    bevelSegments: 4,
  };
  return new THREE.ExtrudeGeometry(shape, extrudeSettings);
}

// --- BUILD THE ANATOMY ---

const darkRed = 0xaa2222;
const medRed = 0xcc3333;
const lightRed = 0xdd4444;
const tendonColor = 0xddaa88;

// === TORSO BASE (transparent skin reference) ===
const torsoGeo = createMuscleBelly(1.4, 0.32, 0.25, 24);
const torso = new THREE.Mesh(torsoGeo, skinMat());
torso.name = 'Torso_Skin';
torso.position.set(0, 1.2, 0);
scene.add(torso);

// === HEAD ===
const headGeo = new THREE.SphereGeometry(0.14, 24, 24);
const head = new THREE.Mesh(headGeo, new THREE.MeshStandardMaterial({ color: 0xf5d0b0, roughness: 0.6 }));
head.name = 'Head';
head.position.set(0, 2.05, 0);
head.scale.set(1, 1.15, 0.95);
scene.add(head);

// Neck
const neckGeo = createMuscleBelly(0.15, 0.08, 0.07, 16);
const neck = new THREE.Mesh(neckGeo, muscleMat(0xcc5544));
neck.name = 'Neck';
neck.position.set(0, 1.88, 0);
scene.add(neck);

// === CHEST (Pectoralis Major - Left & Right) ===
function createPec(side) {
  const geo = createFlatMuscle(0.22, 0.16, 0.06);
  const mesh = new THREE.Mesh(geo, muscleMat(medRed));
  mesh.name = side === 1 ? 'Pec_Left' : 'Pec_Right';
  mesh.position.set(side * 0.12, 1.45, 0.22);
  mesh.rotation.set(-0.15, side * 0.2, side * 0.15);
  return mesh;
}
scene.add(createPec(1));
scene.add(createPec(-1));

// === DELTOIDS (Shoulders) ===
function createDeltoid(side) {
  const geo = createMuscleBelly(0.18, 0.09, 0.04, 16);
  const mesh = new THREE.Mesh(geo, muscleMat(lightRed));
  mesh.name = side === 1 ? 'Deltoid_Left' : 'Deltoid_Right';
  mesh.position.set(side * 0.38, 1.55, 0.05);
  mesh.rotation.set(0, 0, side * 0.8);
  return mesh;
}
scene.add(createDeltoid(1));
scene.add(createDeltoid(-1));

// === BICEPS ===
function createBicep(side) {
  const geo = createMuscleBelly(0.28, 0.065, 0.03, 16);
  const mesh = new THREE.Mesh(geo, muscleMat(medRed));
  mesh.name = side === 1 ? 'Bicep_Left' : 'Bicep_Right';
  mesh.position.set(side * 0.45, 1.28, 0.08);
  mesh.rotation.set(0.1, 0, side * 0.15);
  return mesh;
}
scene.add(createBicep(1));
scene.add(createBicep(-1));

// === TRICEPS ===
function createTricep(side) {
  const geo = createMuscleBelly(0.26, 0.06, 0.025, 16);
  const mesh = new THREE.Mesh(geo, muscleMat(darkRed));
  mesh.name = side === 1 ? 'Tricep_Left' : 'Tricep_Right';
  mesh.position.set(side * 0.46, 1.3, -0.06);
  mesh.rotation.set(-0.1, 0, side * 0.15);
  return mesh;
}
scene.add(createTricep(1));
scene.add(createTricep(-1));

// === FOREARMS ===
function createForearm(side) {
  const geo = createMuscleBelly(0.28, 0.05, 0.025, 12);
  const mesh = new THREE.Mesh(geo, muscleMat(0xbb4444));
  mesh.name = side === 1 ? 'Forearm_Left' : 'Forearm_Right';
  mesh.position.set(side * 0.5, 1.0, 0.06);
  mesh.rotation.set(0.05, 0, side * 0.1);
  return mesh;
}
scene.add(createForearm(1));
scene.add(createForearm(-1));

// === ABS (Rectus Abdominis) ===
// Create 6-pack style abs using individual segments
for (let row = 0; row < 4; row++) {
  for (let col = -1; col <= 1; col += 2) {
    const geo = createFlatMuscle(0.06, 0.06, 0.03);
    const mesh = new THREE.Mesh(geo, muscleMat(medRed));
    mesh.name = `Abs_${row}_${col > 0 ? 'L' : 'R'}`;
    mesh.position.set(col * 0.055, 1.32 - row * 0.08, 0.28);
    scene.add(mesh);
  }
}

// === OBLIQUES ===
function createOblique(side) {
  const geo = createFlatMuscle(0.08, 0.2, 0.04);
  const mesh = new THREE.Mesh(geo, muscleMat(darkRed));
  mesh.name = side === 1 ? 'Oblique_Left' : 'Oblique_Right';
  mesh.position.set(side * 0.2, 1.15, 0.18);
  mesh.rotation.set(0, side * 0.3, side * 0.2);
  return mesh;
}
scene.add(createOblique(1));
scene.add(createOblique(-1));

// === TRAPS (Trapezius) ===
const trapGeo = createFlatMuscle(0.35, 0.25, 0.04);
const trap = new THREE.Mesh(trapGeo, muscleMat(darkRed));
trap.name = 'Trapezius';
trap.position.set(0, 1.65, -0.15);
trap.rotation.set(0.3, 0, 0);
scene.add(trap);

// === LATS (Latissimus Dorsi) ===
function createLat(side) {
  const geo = createFlatMuscle(0.18, 0.3, 0.04);
  const mesh = new THREE.Mesh(geo, muscleMat(0xbb3333));
  mesh.name = side === 1 ? 'Lat_Left' : 'Lat_Right';
  mesh.position.set(side * 0.15, 1.25, -0.2);
  mesh.rotation.set(0.15, side * 0.15, side * 0.2);
  return mesh;
}
scene.add(createLat(1));
scene.add(createLat(-1));

// === LOWER BACK (Erector Spinae) ===
function createErector(side) {
  const geo = createMuscleBelly(0.25, 0.04, 0.025, 12);
  const mesh = new THREE.Mesh(geo, muscleMat(darkRed));
  mesh.name = side === 1 ? 'Erector_Left' : 'Erector_Right';
  mesh.position.set(side * 0.06, 1.1, -0.22);
  return mesh;
}
scene.add(createErector(1));
scene.add(createErector(-1));

// === GLUTES ===
function createGlute(side) {
  const geo = new THREE.SphereGeometry(0.14, 16, 16);
  const mesh = new THREE.Mesh(geo, muscleMat(darkRed));
  mesh.name = side === 1 ? 'Glute_Left' : 'Glute_Right';
  mesh.position.set(side * 0.12, 0.78, -0.1);
  mesh.scale.set(1, 0.8, 0.7);
  return mesh;
}
scene.add(createGlute(1));
scene.add(createGlute(-1));

// === QUADRICEPS ===
function createQuad(side) {
  const geo = createMuscleBelly(0.45, 0.1, 0.04, 16);
  const mesh = new THREE.Mesh(geo, muscleMat(medRed));
  mesh.name = side === 1 ? 'Quad_Left' : 'Quad_Right';
  mesh.position.set(side * 0.15, 0.48, 0.08);
  mesh.rotation.set(0.05, 0, side * 0.05);
  return mesh;
}
scene.add(createQuad(1));
scene.add(createQuad(-1));

// === HAMSTRINGS ===
function createHamstring(side) {
  const geo = createMuscleBelly(0.4, 0.08, 0.035, 16);
  const mesh = new THREE.Mesh(geo, muscleMat(darkRed));
  mesh.name = side === 1 ? 'Hamstring_Left' : 'Hamstring_Right';
  mesh.position.set(side * 0.15, 0.5, -0.08);
  return mesh;
}
scene.add(createHamstring(1));
scene.add(createHamstring(-1));

// === CALVES (Gastrocnemius) ===
function createCalf(side) {
  const geo = createMuscleBelly(0.22, 0.065, 0.03, 16);
  const mesh = new THREE.Mesh(geo, muscleMat(medRed));
  mesh.name = side === 1 ? 'Calf_Left' : 'Calf_Right';
  mesh.position.set(side * 0.15, 0.1, -0.03);
  return mesh;
}
scene.add(createCalf(1));
scene.add(createCalf(-1));

// === SHINS (Tibialis Anterior) ===
function createShin(side) {
  const geo = createMuscleBelly(0.2, 0.04, 0.025, 12);
  const mesh = new THREE.Mesh(geo, muscleMat(0xbb4444));
  mesh.name = side === 1 ? 'Shin_Left' : 'Shin_Right';
  mesh.position.set(side * 0.15, 0.1, 0.05);
  return mesh;
}
scene.add(createShin(1));
scene.add(createShin(-1));

// === EXPORT ===
const exporter = new GLTFExporter();
exporter.parse(scene, (result) => {
  const output = Buffer.from(result);
  fs.writeFileSync('client/public/models/anatomy/model.glb', output);
  console.log('✅ Anatomical GLB model generated successfully!');
  console.log('File size:', (output.length / 1024).toFixed(1), 'KB');
  
  // List all meshes
  scene.traverse((child) => {
    if (child.isMesh) {
      console.log('  Mesh:', child.name);
    }
  });
}, (error) => {
  console.error('Export error:', error);
}, { binary: true });
