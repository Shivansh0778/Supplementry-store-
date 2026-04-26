/**
 * Generate anatomical GLB using gltf-pipeline-compatible approach
 * Builds scene with Three.js, exports to JSON, then converts
 */
import * as THREE from '../client/node_modules/three/build/three.module.js';
import fs from 'fs';

const scene = new THREE.Scene();

function muscleMat(color = 0x555555) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.05 });
}

function createMuscleBelly(length, midR, endR, segs = 16) {
  const pts = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const y = (t - 0.5) * length;
    const r = endR + (midR - endR) * Math.sin(t * Math.PI);
    pts.push(new THREE.Vector2(r, y));
  }
  return new THREE.LatheGeometry(pts, segs);
}

function createFlatMuscle(w, h, d) {
  const shape = new THREE.Shape();
  const hw = w / 2, hh = h / 2;
  shape.moveTo(-hw, -hh);
  shape.quadraticCurveTo(-hw * 1.2, 0, -hw, hh);
  shape.quadraticCurveTo(0, hh * 1.3, hw, hh);
  shape.quadraticCurveTo(hw * 1.2, 0, hw, -hh);
  shape.quadraticCurveTo(0, -hh * 1.1, -hw, -hh);
  return new THREE.ExtrudeGeometry(shape, {
    steps: 4, depth: d,
    bevelEnabled: true, bevelThickness: d * 0.3,
    bevelSize: d * 0.2, bevelSegments: 4,
  });
}

const M = { dark: 0x444444, med: 0x555555, light: 0x666666 };

// Build all meshes
const meshes = [];

function addMesh(name, geo, mat, pos, rot, scale) {
  const m = new THREE.Mesh(geo, mat);
  m.name = name;
  m.position.set(...pos);
  if (rot) m.rotation.set(...rot);
  if (scale) m.scale.set(...scale);
  m.updateMatrix();
  m.geometry.applyMatrix4(m.matrix);
  meshes.push({ name, geometry: m.geometry, color: mat.color.getHex() });
}

// Head
addMesh('Head', new THREE.SphereGeometry(0.14, 24, 24), 
  new THREE.MeshStandardMaterial({color: 0x666666}), [0, 2.05, 0], null, [1, 1.15, 0.95]);

// Neck
addMesh('Neck', createMuscleBelly(0.15, 0.08, 0.07, 16), muscleMat(0x555555), [0, 1.88, 0]);

// Pecs
for (const s of [1, -1]) {
  addMesh(s===1?'Pec_Left':'Pec_Right', createFlatMuscle(0.22, 0.16, 0.06), muscleMat(M.med),
    [s*0.12, 1.45, 0.22], [-0.15, s*0.2, s*0.15]);
}

// Deltoids
for (const s of [1, -1]) {
  addMesh(s===1?'Deltoid_Left':'Deltoid_Right', createMuscleBelly(0.18, 0.09, 0.04, 16), muscleMat(M.light),
    [s*0.38, 1.55, 0.05], [0, 0, s*0.8]);
}

// Biceps
for (const s of [1, -1]) {
  addMesh(s===1?'Bicep_Left':'Bicep_Right', createMuscleBelly(0.28, 0.065, 0.03, 16), muscleMat(M.med),
    [s*0.45, 1.28, 0.08], [0.1, 0, s*0.15]);
}

// Triceps
for (const s of [1, -1]) {
  addMesh(s===1?'Tricep_Left':'Tricep_Right', createMuscleBelly(0.26, 0.06, 0.025, 16), muscleMat(M.dark),
    [s*0.46, 1.3, -0.06], [-0.1, 0, s*0.15]);
}

// Forearms
for (const s of [1, -1]) {
  addMesh(s===1?'Forearm_Left':'Forearm_Right', createMuscleBelly(0.28, 0.05, 0.025, 12), muscleMat(0x555555),
    [s*0.5, 1.0, 0.06], [0.05, 0, s*0.1]);
}

// Abs (6-pack)
for (let r = 0; r < 4; r++) {
  for (const c of [1, -1]) {
    addMesh(`Abs_${r}_${c>0?'L':'R'}`, createFlatMuscle(0.06, 0.06, 0.03), muscleMat(M.med),
      [c*0.055, 1.32-r*0.08, 0.28]);
  }
}

// Obliques
for (const s of [1, -1]) {
  addMesh(s===1?'Oblique_Left':'Oblique_Right', createFlatMuscle(0.08, 0.2, 0.04), muscleMat(M.dark),
    [s*0.2, 1.15, 0.18], [0, s*0.3, s*0.2]);
}

// Trapezius
addMesh('Trapezius', createFlatMuscle(0.35, 0.25, 0.04), muscleMat(M.dark),
  [0, 1.65, -0.15], [0.3, 0, 0]);

// Lats
for (const s of [1, -1]) {
  addMesh(s===1?'Lat_Left':'Lat_Right', createFlatMuscle(0.18, 0.3, 0.04), muscleMat(0x4a4a4a),
    [s*0.15, 1.25, -0.2], [0.15, s*0.15, s*0.2]);
}

// Erectors
for (const s of [1, -1]) {
  addMesh(s===1?'Erector_Left':'Erector_Right', createMuscleBelly(0.25, 0.04, 0.025, 12), muscleMat(M.dark),
    [s*0.06, 1.1, -0.22]);
}

// Glutes
for (const s of [1, -1]) {
  addMesh(s===1?'Glute_Left':'Glute_Right', new THREE.SphereGeometry(0.14, 16, 16), muscleMat(M.dark),
    [s*0.12, 0.78, -0.1], null, [1, 0.8, 0.7]);
}

// Quads
for (const s of [1, -1]) {
  addMesh(s===1?'Quad_Left':'Quad_Right', createMuscleBelly(0.45, 0.1, 0.04, 16), muscleMat(M.med),
    [s*0.15, 0.48, 0.08], [0.05, 0, s*0.05]);
}

// Hamstrings
for (const s of [1, -1]) {
  addMesh(s===1?'Hamstring_Left':'Hamstring_Right', createMuscleBelly(0.4, 0.08, 0.035, 16), muscleMat(M.dark),
    [s*0.15, 0.5, -0.08]);
}

// Calves
for (const s of [1, -1]) {
  addMesh(s===1?'Calf_Left':'Calf_Right', createMuscleBelly(0.22, 0.065, 0.03, 16), muscleMat(M.med),
    [s*0.15, 0.1, -0.03]);
}

// === MANUAL GLB EXPORT ===
// GLB format: header (12 bytes) + JSON chunk + BIN chunk

// Build accessor/buffer data for each mesh
let totalBinLength = 0;
const bufferViews = [];
const accessors = [];
const gltfMeshes = [];
const gltfNodes = [];
const materialsDefs = [];
const materialMap = {};
const binChunks = [];

function getOrCreateMaterial(color) {
  const key = color.toString(16);
  if (materialMap[key] !== undefined) return materialMap[key];
  const idx = materialsDefs.length;
  const r = ((color >> 16) & 0xff) / 255;
  const g = ((color >> 8) & 0xff) / 255;
  const b = (color & 0xff) / 255;
  materialsDefs.push({
    pbrMetallicRoughness: {
      baseColorFactor: [r, g, b, 1],
      metallicFactor: 0.1,
      roughnessFactor: 0.55,
    }
  });
  materialMap[key] = idx;
  return idx;
}

for (let mi = 0; mi < meshes.length; mi++) {
  const { name, geometry, color } = meshes[mi];
  const posAttr = geometry.getAttribute('position');
  const normAttr = geometry.getAttribute('normal');
  const indexAttr = geometry.getIndex();

  // Position data
  const posData = new Float32Array(posAttr.array);
  const posBuf = Buffer.from(posData.buffer);
  const posViewIdx = bufferViews.length;
  bufferViews.push({ buffer: 0, byteOffset: totalBinLength, byteLength: posBuf.length, target: 34962 });
  binChunks.push(posBuf);
  totalBinLength += posBuf.length;
  // Pad to 4 bytes
  const posPad = (4 - (posBuf.length % 4)) % 4;
  if (posPad > 0) { binChunks.push(Buffer.alloc(posPad)); totalBinLength += posPad; }

  // Compute bounds
  let minX=Infinity, minY=Infinity, minZ=Infinity, maxX=-Infinity, maxY=-Infinity, maxZ=-Infinity;
  for (let i = 0; i < posData.length; i += 3) {
    minX = Math.min(minX, posData[i]); maxX = Math.max(maxX, posData[i]);
    minY = Math.min(minY, posData[i+1]); maxY = Math.max(maxY, posData[i+1]);
    minZ = Math.min(minZ, posData[i+2]); maxZ = Math.max(maxZ, posData[i+2]);
  }

  const posAccIdx = accessors.length;
  accessors.push({
    bufferView: posViewIdx, componentType: 5126, count: posAttr.count,
    type: 'VEC3', max: [maxX, maxY, maxZ], min: [minX, minY, minZ]
  });

  // Normal data
  const normData = new Float32Array(normAttr.array);
  const normBuf = Buffer.from(normData.buffer);
  const normViewIdx = bufferViews.length;
  bufferViews.push({ buffer: 0, byteOffset: totalBinLength, byteLength: normBuf.length, target: 34962 });
  binChunks.push(normBuf);
  totalBinLength += normBuf.length;
  const normPad = (4 - (normBuf.length % 4)) % 4;
  if (normPad > 0) { binChunks.push(Buffer.alloc(normPad)); totalBinLength += normPad; }

  const normAccIdx = accessors.length;
  accessors.push({
    bufferView: normViewIdx, componentType: 5126, count: normAttr.count, type: 'VEC3'
  });

  // Index data
  let indicesAccIdx = undefined;
  if (indexAttr) {
    const idxData = indexAttr.count > 65535 ? 
      new Uint32Array(indexAttr.array) : new Uint16Array(indexAttr.array);
    const idxBuf = Buffer.from(idxData.buffer);
    const idxViewIdx = bufferViews.length;
    bufferViews.push({ buffer: 0, byteOffset: totalBinLength, byteLength: idxBuf.length, target: 34963 });
    binChunks.push(idxBuf);
    totalBinLength += idxBuf.length;
    const idxPad = (4 - (idxBuf.length % 4)) % 4;
    if (idxPad > 0) { binChunks.push(Buffer.alloc(idxPad)); totalBinLength += idxPad; }

    indicesAccIdx = accessors.length;
    accessors.push({
      bufferView: idxViewIdx,
      componentType: indexAttr.count > 65535 ? 5125 : 5123,
      count: indexAttr.count, type: 'SCALAR'
    });
  }

  const matIdx = getOrCreateMaterial(color);

  const primitive = { attributes: { POSITION: posAccIdx, NORMAL: normAccIdx }, material: matIdx };
  if (indicesAccIdx !== undefined) primitive.indices = indicesAccIdx;

  gltfMeshes.push({ name, primitives: [primitive] });
  gltfNodes.push({ name, mesh: mi });
}

// Build GLTF JSON
const gltf = {
  asset: { version: '2.0', generator: 'AnatomyGenerator' },
  scene: 0,
  scenes: [{ nodes: gltfNodes.map((_, i) => i) }],
  nodes: gltfNodes,
  meshes: gltfMeshes,
  materials: materialsDefs,
  accessors,
  bufferViews,
  buffers: [{ byteLength: totalBinLength }]
};

const jsonStr = JSON.stringify(gltf);
const jsonBuf = Buffer.from(jsonStr);
// Pad JSON to 4 bytes
const jsonPad = (4 - (jsonBuf.length % 4)) % 4;
const jsonChunk = Buffer.concat([jsonBuf, Buffer.alloc(jsonPad, 0x20)]); // space padding

const binData = Buffer.concat(binChunks);

// GLB Header
const header = Buffer.alloc(12);
header.writeUInt32LE(0x46546C67, 0); // magic: glTF
header.writeUInt32LE(2, 4);          // version
const totalLength = 12 + 8 + jsonChunk.length + 8 + binData.length;
header.writeUInt32LE(totalLength, 8);

// JSON chunk header
const jsonChunkHeader = Buffer.alloc(8);
jsonChunkHeader.writeUInt32LE(jsonChunk.length, 0);
jsonChunkHeader.writeUInt32LE(0x4E4F534A, 4); // JSON

// BIN chunk header
const binChunkHeader = Buffer.alloc(8);
binChunkHeader.writeUInt32LE(binData.length, 0);
binChunkHeader.writeUInt32LE(0x004E4942, 4); // BIN

const glb = Buffer.concat([header, jsonChunkHeader, jsonChunk, binChunkHeader, binData]);
fs.writeFileSync('client/public/models/anatomy/model.glb', glb);

console.log('GLB generated successfully!');
console.log('File size:', (glb.length / 1024).toFixed(1), 'KB');
console.log('Meshes:', meshes.length);
meshes.forEach(m => console.log('  -', m.name));
