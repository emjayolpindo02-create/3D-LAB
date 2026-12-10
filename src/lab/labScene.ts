import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createLabTextures, drawWhiteboardCanvas, LabTextures, WhiteboardComboDisplay } from './textures';
import { createLabMaterials, LabMaterials } from './materials';
import {
  createAssessmentTableStation,
  createBeaker,
  createBunsenBurnerSetup,
  createCompoundMicroscope,
  createDrNomenTeacher,
  createErlenmeyerFlask,
  createFloatingRuleLabel,
  createGasNozzleTurret,
  createGooseneckFaucet,
  createLabNotebook,
  createLabStool,
  createLabStudent,
  createOpenRuleBook,
  createPetriDishStack,
  createRingStandWithBurette,
  createSideWallVideoTvStation,
  createSnakePlant,
  createTestTubeRack,
  createWashBottle,
  FloatingRuleLabelHandle,
  LabStudentHandle,
  OpenRuleBookHandle,
  SideWallVideoTvHandle,
} from './equipment';
import { NOMENCLATURE_RULES } from './rulesData';
import { RuleLockStatus } from './progression';
import { LAB_STUDENTS } from './studentsData';

export interface LabSceneHandle {
  scene: THREE.Scene;
  labelHitMeshes: THREE.Mesh[];
  updateLabels: (
    elapsedSec: number,
    cameraQuat: THREE.Quaternion,
    activeRuleId: number | null,
    lockStatuses: Record<number, RuleLockStatus>,
  ) => void;
  updateWhiteboardDisplay: (combo: WhiteboardComboDisplay | null) => void;
  dispose: () => void;
}

function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  shadow = true,
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = shadow;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/**
 * Builds one of the long island lab tables from the reference photo:
 * cream tiled countertop with overhang lip, 2 recessed sinks with gooseneck faucets & gas nozzles,
 * teal cabinet doors on ends and sides, dark recessed toe-kick, stools, and ceiling drop pipes.
 */
function buildIslandLabTable(
  mats: LabMaterials,
  centerX: number,
  centerZ: number,
  width = 1.1,
  length = 4.6,
  stoolCountPerSide = 5,
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(centerX, 0, centerZ);

  const totalH = 0.88;
  const topThickness = 0.1;
  const plinthH = 0.08;
  const bodyH = totalH - topThickness - plinthH;
  const bodyW = width - 0.14;
  const bodyL = length - 0.16;

  // 1. Dark recessed toe-kick plinth
  addBox(group, bodyW - 0.04, plinthH, bodyL - 0.04, 0, plinthH / 2, 0, mats.baseboardGrey, true);

  // 2. Cream painted pedestal base
  addBox(group, bodyW, bodyH, bodyL, 0, plinthH + bodyH / 2, 0, mats.benchBaseCream, true);

  // 3. Teal double cabinet doors on both ends (+Z and -Z)
  for (const dir of [-1, 1]) {
    const zPos = dir * (bodyL / 2 + 0.008);
    for (const side of [-1, 1]) {
      const doorW = (bodyW - 0.16) / 2 - 0.015;
      const doorH = bodyH - 0.12;
      addBox(
        group,
        doorW,
        doorH,
        0.016,
        side * (doorW / 2 + 0.012),
        plinthH + bodyH / 2,
        zPos,
        mats.cabinetTeal,
        false,
      );
      // Chrome cabinet pull
      addBox(
        group,
        0.014,
        0.09,
        0.018,
        side * 0.036,
        plinthH + bodyH * 0.62,
        zPos + dir * 0.012,
        mats.chrome,
        false,
      );
    }
  }

  // Side teal cabinet doors along both long flanks (-X and +X)
  for (const sideX of [-1, 1]) {
    const xPos = sideX * (bodyW / 2 + 0.008);
    for (let i = 0; i < 4; i++) {
      const zOff = -1.25 + i * 0.83;
      addBox(group, 0.016, bodyH - 0.14, 0.68, xPos, plinthH + bodyH / 2, zOff, mats.cabinetTeal, false);
      addBox(
        group,
        0.016,
        0.08,
        0.014,
        xPos + sideX * 0.012,
        plinthH + bodyH * 0.62,
        zOff + 0.24,
        mats.chrome,
        false,
      );
    }
  }

  // 4. Tiled Countertop with 2 recessed sink cutouts (near +Z end and far -Z end)
  const sinkW = 0.56;
  const sinkL = 0.48;
  const sinkCentersZ = [length / 2 - 0.52, -length / 2 + 0.52];
  const topY = totalH - topThickness / 2;

  // Build countertop pieces around the two sink openings so sinks are genuinely hollow
  const halfL = length / 2;
  const sideStripW = (width - sinkW) / 2;

  // Left & right full-length strips flanking the sink columns
  addBox(group, sideStripW, topThickness, length, -width / 2 + sideStripW / 2, topY, 0, mats.benchTileTop);
  addBox(group, sideStripW, topThickness, length, width / 2 - sideStripW / 2, topY, 0, mats.benchTileTop);

  // Center bridge segments between ends and sinks
  const endMargin = 0.28;
  addBox(group, sinkW, topThickness, endMargin, 0, topY, halfL - endMargin / 2, mats.benchTileTop);
  addBox(group, sinkW, topThickness, endMargin, 0, topY, -halfL + endMargin / 2, mats.benchTileTop);
  const midLen = length - 2 * (endMargin + sinkL);
  addBox(group, sinkW, topThickness, midLen, 0, topY, 0, mats.benchTileTop);

  // 5. Recessed sink basins + gooseneck faucets + gas valves
  for (const sz of sinkCentersZ) {
    const basinDepth = 0.24;
    const basinBottomY = totalH - basinDepth;
    // Basin bottom
    addBox(group, sinkW, 0.016, sinkL, 0, basinBottomY, sz, mats.sinkBasin, false);
    // Basin inner walls
    addBox(group, 0.018, basinDepth, sinkL, -sinkW / 2 + 0.009, totalH - basinDepth / 2, sz, mats.sinkBasin, false);
    addBox(group, 0.018, basinDepth, sinkL, sinkW / 2 - 0.009, totalH - basinDepth / 2, sz, mats.sinkBasin, false);
    addBox(group, sinkW, basinDepth, 0.018, 0, totalH - basinDepth / 2, sz - sinkL / 2 + 0.009, mats.sinkBasin, false);
    addBox(group, sinkW, basinDepth, 0.018, 0, totalH - basinDepth / 2, sz + sinkL / 2 - 0.009, mats.sinkBasin, false);

    // Chrome drain strainer
    const drain = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.004, 16), mats.chrome);
    drain.position.set(0, basinBottomY + 0.01, sz);
    group.add(drain);

    // Gooseneck faucet positioned on the inner edge toward center of table
    const dirToCenter = sz > 0 ? -1 : 1;
    const faucet = createGooseneckFaucet(mats);
    faucet.position.set(0, totalH, sz + dirToCenter * (sinkL / 2 + 0.055));
    if (dirToCenter > 0) faucet.rotation.y = Math.PI;
    group.add(faucet);

    // Gas nozzle next to faucet
    const nozzle = createGasNozzleTurret(mats);
    nozzle.position.set(0.14, totalH, sz + dirToCenter * (sinkL / 2 + 0.055));
    if (dirToCenter > 0) nozzle.rotation.y = Math.PI;
    group.add(nozzle);
  }

  // 6. Central benchtop gas turrets & vertical utility drop pipes to ceiling (y = 3.24)
  for (const pipeZ of [-1.38, 1.38]) {
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.025, 14), mats.chrome);
    collar.position.set(0, totalH + 0.0125, pipeZ);
    group.add(collar);

    const pipeH = 3.24 - totalH;
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, pipeH, 12), mats.chrome);
    pipe.position.set(0, totalH + pipeH / 2, pipeZ);
    pipe.castShadow = true;
    group.add(pipe);

    const ceilTee = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.04, 12), mats.chrome);
    ceilTee.position.set(0, 3.24, pipeZ);
    group.add(ceilTee);

    const turret = createGasNozzleTurret(mats);
    turret.position.set(-0.08, totalH, pipeZ + 0.14);
    turret.rotation.y = -Math.PI / 2;
    group.add(turret);
  }

  // 7. Lab stools arranged neatly along both flanks
  const spacing = 2.6 / Math.max(1, stoolCountPerSide - 1);
  for (const side of [-1, 1]) {
    for (let i = 0; i < stoolCountPerSide; i++) {
      const stool = createLabStool(mats);
      const sz = -1.3 + i * spacing;
      stool.position.set(side * (width / 2 + 0.11), 0, sz);
      group.add(stool);
    }
  }

  return group;
}

export function buildLaboratoryScene(renderer: THREE.WebGLRenderer, isSoftwareGl: boolean): LabSceneHandle {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xe6dfd0);
  scene.fog = new THREE.Fog(0xe6dfd0, 12, 26);

  // Studio environment reflections for glass & chrome (skip expensive PMREM pass on software WebGL)
  let envTex: THREE.Texture | null = null;
  if (!isSoftwareGl) {
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();
  }

  const textures: LabTextures = createLabTextures(renderer.capabilities.getMaxAnisotropy());
  const mats: LabMaterials = createLabMaterials(textures, isSoftwareGl);

  // Room Bounds: X [-4.80, +5.75], Y [0, 3.35], Z [-5.40, +6.20]
  const minX = -4.8;
  const maxX = 5.75;
  const roomW = maxX - minX; // 10.55
  const midX = (minX + maxX) / 2; // 0.475
  const minZ = -5.4;
  const maxZ = 6.2;
  const roomD = maxZ - minZ; // 11.6
  const midZ = (minZ + maxZ) / 2; // 0.4
  const roomH = 3.35;

  // --- FLOOR & FLOOR DRAIN ---
  const floorGeo = new THREE.PlaneGeometry(roomW, roomD);
  floorGeo.rotateX(-Math.PI / 2);
  const floor = new THREE.Mesh(floorGeo, mats.floor);
  floor.position.set(midX, 0, midZ);
  floor.receiveShadow = true;
  scene.add(floor);

  // Recessed floor drain plate in aisle foreground/front-right (matching reference photo)
  const drainPlate = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.004, 0.12), mats.brass);
  drainPlate.position.set(0.65, 0.002, -3.55);
  drainPlate.receiveShadow = true;
  scene.add(drainPlate);

  // --- CEILING & FLUORESCENT LOUVER LIGHT ROWS ---
  const ceilGeo = new THREE.PlaneGeometry(roomW, roomD);
  ceilGeo.rotateX(Math.PI / 2);
  const ceiling = new THREE.Mesh(ceilGeo, mats.ceilingWhite);
  ceiling.position.set(midX, roomH, midZ);
  scene.add(ceiling);

  const lightRowXs = [-3.1, -0.8, 1.5, 3.8];
  for (const lx of lightRowXs) {
    // Housing trim
    addBox(scene, 0.34, 0.045, 9.4, lx, roomH - 0.022, 0.2, mats.acWhite, false);
    // Glowing louver diffuser
    const diff = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 9.2), mats.louverLight);
    diff.rotation.x = Math.PI / 2;
    diff.position.set(lx, roomH - 0.046, 0.2);
    scene.add(diff);
  }

  // Overhead horizontal conduit rails supporting vertical bench drop pipes
  for (const railZ of [-1.35, 0.55]) {
    const rail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, roomW - 0.6, 10),
      mats.chrome,
    );
    rail.rotation.z = Math.PI / 2;
    rail.position.set(midX, 3.24, railZ);
    scene.add(rail);
  }

  // --- FRONT WALL (z = -5.40): Whiteboard, TV, Projector, Crucifix, Certificate, Red Door ---
  addBox(scene, roomW, roomH, 0.16, midX, roomH / 2, minZ - 0.08, mats.wallCream, false);
  addBox(scene, roomW, 0.13, 0.02, midX, 0.065, minZ + 0.01, mats.baseboardGrey, false);

  // Low dark platform/step under whiteboard
  addBox(scene, 4.9, 0.09, 0.42, 0.75, 0.045, minZ + 0.21, mats.doorDarkFrame, true);

  // Wide Whiteboard + Frame + Marker Tray
  const wbW = 4.65;
  const wbH = 1.24;
  const wbX = 0.75;
  const wbY = 1.68;
  addBox(scene, wbW + 0.08, wbH + 0.08, 0.03, wbX, wbY, minZ + 0.015, mats.whiteboardFrame, true);
  const wbPlane = new THREE.Mesh(new THREE.PlaneGeometry(wbW, wbH), mats.whiteboardSurface);
  wbPlane.position.set(wbX, wbY, minZ + 0.032);
  wbPlane.userData.interactiveType = 'whiteboard';
  scene.add(wbPlane);
  // Marker tray
  addBox(scene, wbW * 0.65, 0.025, 0.075, wbX, wbY - wbH / 2 - 0.025, minZ + 0.045, mats.chrome, false);
  // Dry-erase markers
  addBox(scene, 0.12, 0.016, 0.016, wbX - 0.4, wbY - wbH / 2 - 0.005, minZ + 0.055, mats.plasticBlue, false);
  addBox(scene, 0.12, 0.016, 0.016, wbX - 0.2, wbY - wbH / 2 - 0.005, minZ + 0.055, mats.fireRed, false);
  addBox(scene, 0.13, 0.028, 0.042, wbX + 0.1, wbY - wbH / 2, minZ + 0.055, mats.darkSteel, false);

  // Motto text cleanly positioned above right side of whiteboard
  const mottoMat = new THREE.MeshBasicMaterial({ map: textures.wallMotto, transparent: true });
  const mottoMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.3), mottoMat);
  mottoMesh.position.set(1.95, 2.58, minZ + 0.01);
  scene.add(mottoMesh);

  // Mounted Black Flatscreen TV overlapping top-center-left of whiteboard (like in reference photo)
  addBox(scene, 1.24, 0.72, 0.06, 0.15, 2.38, minZ + 0.12, mats.tvBody, true);
  const tvFace = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 0.65), mats.tvScreen);
  tvFace.position.set(0.15, 2.38, minZ + 0.152);
  scene.add(tvFace);

  // Ceiling-mounted Black Projector in front of whiteboard/TV
  const projGroup = new THREE.Group();
  projGroup.position.set(0.15, 2.88, minZ + 1.25);
  const projRod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.48, 12), mats.darkSteel);
  projRod.position.y = 0.24;
  projGroup.add(projRod);
  addBox(projGroup, 0.34, 0.11, 0.28, 0, 0, 0, mats.tvBody, true);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.04, 16), mats.chrome);
  lens.rotation.x = Math.PI / 2;
  lens.position.set(0.06, -0.01, -0.15);
  projGroup.add(lens);
  scene.add(projGroup);

  // Wooden Crucifix & Framed Certificate on right side of front wall
  const crossGroup = new THREE.Group();
  crossGroup.position.set(3.55, 2.52, minZ + 0.025);
  addBox(crossGroup, 0.045, 0.42, 0.028, 0, 0, 0, mats.woodSeat, true);
  addBox(crossGroup, 0.26, 0.045, 0.028, 0, 0.08, 0, mats.woodSeat, true);
  scene.add(crossGroup);

  const certMat = new THREE.MeshStandardMaterial({ map: textures.certificate, roughness: 0.4 });
  addBox(scene, 0.48, 0.36, 0.025, 3.55, 1.92, minZ + 0.018, mats.whiteboardFrame, true);
  const certMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.3), certMat);
  certMesh.position.set(3.55, 1.92, minZ + 0.032);
  scene.add(certMesh);

  // Red Exit Door at far front-right corner
  addBox(scene, 1.05, 2.18, 0.06, 4.78, 1.09, minZ + 0.02, mats.doorDarkFrame, true);
  addBox(scene, 0.92, 2.1, 0.05, 4.78, 1.05, minZ + 0.035, mats.doorRed, true);
  addBox(scene, 0.11, 0.025, 0.04, 4.44, 1.02, minZ + 0.075, mats.chrome, false);

  // Plastic storage tubs with blue lids on left end under whiteboard
  for (let i = 0; i < 2; i++) {
    const bx = -2.2 + i * 0.56;
    addBox(scene, 0.48, 0.34, 0.38, bx, 0.17, minZ + 0.24, mats.glassClear, false);
    addBox(scene, 0.5, 0.04, 0.4, bx, 0.35, minZ + 0.24, mats.plasticBlue, true);
  }

  // Interactive Modern Periodic Table & Polyatomic Ions chart mounted on front-left wall
  const periodicMat = new THREE.MeshStandardMaterial({
    map: textures.periodicPoster,
    roughness: 0.32,
    metalness: 0.04,
  });
  const ptW = 2.08;
  const ptH = 1.17;
  const ptX = -3.02;
  const ptY = 1.90;
  addBox(scene, ptW + 0.08, ptH + 0.08, 0.03, ptX, ptY, minZ + 0.015, mats.whiteboardFrame, true);
  const periodicMesh = new THREE.Mesh(new THREE.PlaneGeometry(ptW, ptH), periodicMat);
  periodicMesh.position.set(ptX, ptY, minZ + 0.033);
  periodicMesh.userData.interactiveType = 'periodic-table';
  scene.add(periodicMesh);

  // --- LEFT WALL (x = -4.80): Exterior Windows + 3 Exhaust Fans + 3 AC Units + Perimeter Counter ---
  // Lower wall & upper header & outer piers (leaving window band y=0.95..2.30, z=-4.2..4.6 open)
  addBox(scene, 0.18, 0.96, roomD, minX - 0.09, 0.48, midZ, mats.wallCream, false);
  addBox(scene, 0.18, roomH - 2.3, roomD, minX - 0.09, 2.3 + (roomH - 2.3) / 2, midZ, mats.wallCream, false);
  addBox(scene, 0.18, 1.36, 1.2, minX - 0.09, 1.62, -4.8, mats.wallCream, false);
  addBox(scene, 0.18, 1.36, 1.6, minX - 0.09, 1.62, 5.4, mats.wallCream, false);

  // Outdoor sunny backdrop outside left windows
  const outdoorMat = new THREE.MeshBasicMaterial({ map: textures.outdoorBackdrop });
  const outdoorPlane = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 2.4), outdoorMat);
  outdoorPlane.rotation.y = Math.PI / 2;
  outdoorPlane.position.set(minX - 0.85, 1.7, 0.2);
  scene.add(outdoorPlane);

  // Aluminum window frames, panes, mullions & 3 square exhaust fans
  const winStartZ = -4.2;
  const winEndZ = 4.6;
  const winLen = winEndZ - winStartZ;
  const winMidZ = (winStartZ + winEndZ) / 2;
  // Sill & header frame
  addBox(scene, 0.12, 0.04, winLen, minX, 0.96, winMidZ, mats.darkSteel, false);
  addBox(scene, 0.12, 0.04, winLen, minX, 2.28, winMidZ, mats.darkSteel, false);
  addBox(scene, 0.08, 0.03, winLen, minX, 1.72, winMidZ, mats.darkSteel, false);

  // Glass pane
  const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(winLen, 1.32), mats.glassWindow);
  winGlass.rotation.y = Math.PI / 2;
  winGlass.position.set(minX + 0.01, 1.62, winMidZ);
  scene.add(winGlass);

  // Vertical mullions every 0.88m
  for (let z = winStartZ; z <= winEndZ + 0.01; z += 0.88) {
    addBox(scene, 0.06, 1.34, 0.04, minX, 1.62, z, mats.darkSteel, false);
  }

  // 3 Square Exhaust Fans in upper window row (cleanly layered without coplanar Z-fighting)
  for (const fz of [-2.88, -0.24, 2.4]) {
    addBox(scene, 0.06, 0.44, 0.44, minX + 0.02, 2.0, fz, mats.acWhite, false);
    const grilleRing = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.014, 8, 22), mats.darkSteel);
    grilleRing.rotation.y = Math.PI / 2;
    grilleRing.position.set(minX + 0.056, 2.0, fz);
    scene.add(grilleRing);

    const fanHub = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.022, 16), mats.darkSteel);
    fanHub.rotation.z = Math.PI / 2;
    fanHub.position.set(minX + 0.062, 2.0, fz);
    scene.add(fanHub);

    for (let b = 0; b < 4; b++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.12, 0.042), mats.darkSteel);
      const a = (b * Math.PI) / 2 + 0.35;
      blade.position.set(minX + 0.062, 2.0 + Math.cos(a) * 0.08, fz + Math.sin(a) * 0.08);
      blade.rotation.x = a;
      scene.add(blade);
    }
  }

  // 3 Split-Type Air Conditioners mounted above windows
  for (const acZ of [-3.1, -0.35, 2.45]) {
    addBox(scene, 0.24, 0.32, 1.05, minX + 0.14, 2.74, acZ, mats.acWhite, true);
    addBox(scene, 0.02, 0.06, 0.92, minX + 0.26, 2.63, acZ, mats.darkSteel, false);
  }

  // Left Perimeter Counter (under windows, cream tile top + teal cabinets + snake plant + blue bin)
  const pCounterL = 9.8;
  const pCounterZ = -0.3;
  addBox(scene, 0.56, 0.08, pCounterL - 0.1, minX + 0.29, 0.04, pCounterZ, mats.baseboardGrey, false);
  addBox(scene, 0.58, 0.68, pCounterL - 0.08, minX + 0.29, 0.42, pCounterZ, mats.benchBaseCream, true);
  addBox(scene, 0.64, 0.09, pCounterL, minX + 0.32, 0.81, pCounterZ, mats.benchTileTop, true);
  for (let i = 0; i < 10; i++) {
    const cz = -4.6 + i * 0.94;
    addBox(scene, 0.02, 0.56, 0.84, minX + 0.585, 0.42, cz, mats.cabinetTeal, false);
  }

  // Snake plant on far-left corner counter + blue trash bin
  const snakePlant = createSnakePlant(mats);
  snakePlant.position.set(minX + 0.32, 0.855, -4.85);
  scene.add(snakePlant);

  const trashBin = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.42, 18), mats.plasticBlue);
  trashBin.position.set(minX + 0.86, 0.21, -4.85);
  trashBin.castShadow = true;
  scene.add(trashBin);

  // --- RIGHT WALL (x = +5.75): Interior Corridor Windows, Door, Notice Board, Speaker ---
  addBox(scene, 0.18, roomH, roomD, maxX + 0.09, roomH / 2, midZ, mats.wallCream, false);
  addBox(scene, 0.02, 0.13, roomD, maxX - 0.01, 0.065, midZ, mats.baseboardGrey, false);

  // Light white-framed sky-tinted corridor windows flanking the Side-Wall Video TV bay (leaving z=-1.75..+1.05 clear)
  for (const wz of [-2.3, 1.65]) {
    addBox(scene, 0.07, 1.32, 0.92, maxX - 0.02, 1.62, wz, mats.acWhite, false);
    const cGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.18), mats.corridorGlass);
    cGlass.rotation.y = -Math.PI / 2;
    cGlass.position.set(maxX - 0.06, 1.62, wz);
    scene.add(cGlass);
  }

  // Dark-framed interior classroom doorway on right wall
  addBox(scene, 0.08, 2.22, 1.06, maxX - 0.02, 1.11, 3.05, mats.doorDarkFrame, true);
  addBox(scene, 0.05, 2.12, 0.94, maxX - 0.04, 1.06, 3.05, mats.woodSeat, true);
  addBox(scene, 0.05, 0.03, 0.12, maxX - 0.08, 1.04, 2.68, mats.chrome, false);

  // Secondary notice whiteboard on right wall + intercom speaker
  addBox(scene, 0.04, 0.95, 1.45, maxX - 0.02, 1.58, -3.55, mats.whiteboardFrame, false);
  addBox(scene, 0.02, 0.87, 1.37, maxX - 0.04, 1.58, -3.55, mats.acWhite, false);
  addBox(scene, 0.14, 0.24, 0.22, maxX - 0.07, 2.68, 4.4, mats.acWhite, true);

  // --- BACK WALL (z = +6.20): Storage Cabinets, Safety Shower/Eyewash, Fire Extinguisher, Safety Poster ---
  addBox(scene, roomW, roomH, 0.18, midX, roomH / 2, maxZ + 0.09, mats.wallCream, false);
  addBox(scene, roomW, 0.13, 0.02, midX, 0.065, maxZ - 0.01, mats.baseboardGrey, false);

  // Rear storage cabinets (left/center)
  addBox(scene, 3.4, 0.86, 0.56, -1.6, 0.43, maxZ - 0.28, mats.benchBaseCream, true);
  addBox(scene, 3.48, 0.08, 0.62, -1.6, 0.88, maxZ - 0.3, mats.benchTileTop, true);
  for (let i = 0; i < 4; i++) {
    addBox(scene, 0.78, 0.68, 0.02, -2.84 + i * 0.82, 0.44, maxZ - 0.57, mats.cabinetTeal, false);
  }
  // Upper glass-front reagent cabinets
  addBox(scene, 3.4, 1.05, 0.36, -1.6, 2.15, maxZ - 0.18, mats.benchBaseCream, true);
  for (let i = 0; i < 4; i++) {
    const cx = -2.84 + i * 0.82;
    addBox(scene, 0.76, 0.95, 0.02, cx, 2.15, maxZ - 0.37, mats.glassWindow, false);
  }

  // Lab Safety Rules poster on back wall
  const posterMat = new THREE.MeshStandardMaterial({ map: textures.safetyPoster, roughness: 0.45 });
  addBox(scene, 0.68, 0.95, 0.02, 1.25, 1.72, maxZ - 0.015, mats.whiteboardFrame, true);
  const posterMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.88), posterMat);
  posterMesh.rotation.y = Math.PI;
  posterMesh.position.set(1.25, 1.72, maxZ - 0.028);
  scene.add(posterMesh);

  // Emergency Safety Shower & Eyewash Station (back-right)
  const showerGroup = new THREE.Group();
  showerGroup.position.set(2.65, 0, maxZ - 0.35);
  const showerPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.45, 12), mats.safetyYellow);
  showerPipe.position.y = 1.225;
  showerPipe.castShadow = true;
  showerGroup.add(showerPipe);
  const showerHead = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.1, 18), mats.safetyYellow);
  showerHead.position.set(0, 2.25, -0.24);
  showerGroup.add(showerHead);
  const eyewashBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.06, 0.08, 18), mats.chrome);
  eyewashBowl.position.set(0, 1.04, -0.16);
  showerGroup.add(eyewashBowl);
  scene.add(showerGroup);

  // Wall-mounted Red Fire Extinguisher
  const extGroup = new THREE.Group();
  extGroup.position.set(3.85, 1.1, maxZ - 0.14);
  const extBody = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.44, 18), mats.fireRed);
  extBody.castShadow = true;
  extGroup.add(extBody);
  const extDome = new THREE.Mesh(new THREE.SphereGeometry(0.085, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), mats.fireRed);
  extDome.position.y = 0.22;
  extGroup.add(extDome);
  const extValve = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.08, 12), mats.brass);
  extValve.position.y = 0.31;
  extGroup.add(extValve);
  scene.add(extGroup);

  // --- THREE PARALLEL LAB TABLES (Viewer fixed at x=0 between Left x=-1.65 & Right x=+1.65 -> 1.1m clearance each!) ---
  const leftTable = buildIslandLabTable(mats, -1.65, -0.3, 1.1, 4.6, 5);
  const rightTable = buildIslandLabTable(mats, 1.65, -0.3, 1.1, 4.6, 5);
  const outerRightTable = buildIslandLabTable(mats, 4.15, -0.3, 1.05, 4.6, 4);
  scene.add(leftTable, rightTable, outerRightTable);

  // --- LAB EQUIPMENT ON LEFT TABLE (top surface y = 0.88, center x = -1.65) ---
  const benchY = 0.88;
  const L = (obj: THREE.Object3D, dx: number, z: number, rotY = 0) => {
    obj.position.set(-1.65 + dx, benchY, z);
    obj.rotation.y = rotY;
    scene.add(obj);
  };

  // Outer flank & near/far ends of Left Table (clear of the 4 inner-edge Rule Books)
  L(createCompoundMicroscope(mats), -0.22, 0.72, -Math.PI * 0.35);
  L(createPetriDishStack(mats), -0.18, 0.96, 0.2);
  L(createTestTubeRack(mats), -0.24, 0.12, Math.PI / 2 - 0.12);
  L(createBeaker(mats, 0.042, 0.115, mats.liquidBlue, 0.68, true), -0.26, -0.42, -0.4);
  L(createBeaker(mats, 0.036, 0.095, mats.liquidEmerald, 0.55, true), -0.28, -0.58, 0.2);
  L(createBunsenBurnerSetup(mats, mats.liquidAmber), -0.26, -1.04, -0.2);
  L(createErlenmeyerFlask(mats, 1.05, mats.liquidMagenta, 0.45), -0.25, -1.52, 0);
  L(createWashBottle(mats), -0.22, -2.36, 0.6);

  // --- LAB EQUIPMENT ON RIGHT TABLE (top surface y = 0.88, center x = +1.65) ---
  const R = (obj: THREE.Object3D, dx: number, z: number, rotY = 0) => {
    obj.position.set(1.65 + dx, benchY, z);
    obj.rotation.y = rotY;
    scene.add(obj);
  };

  // Outer flank & near/far ends of Right Table (clear of the 4 inner-edge Rule Books)
  R(createRingStandWithBurette(mats, mats.liquidMagenta), 0.24, 0.68, Math.PI * 0.4);
  R(createErlenmeyerFlask(mats, 1.0, mats.liquidBlue, 0.52), 0.26, 0.28, 0);
  R(createBeaker(mats, 0.044, 0.12, mats.liquidAmber, 0.72, true), 0.18, 0.12, 0.5);
  R(createWashBottle(mats), 0.22, 0.96, -0.5);
  R(createCompoundMicroscope(mats), 0.24, -0.36, Math.PI * 0.35);
  R(createTestTubeRack(mats), 0.26, -0.88, -Math.PI / 2 + 0.1);
  R(createPetriDishStack(mats), 0.24, -1.16, 0);
  R(createBunsenBurnerSetup(mats, mats.liquidEmerald), 0.25, -1.56, Math.PI);

  // --- 8 OPEN RULE BOOKS & 8 FLOATING 3D TITLE LABELS (4 on Left Table, 4 on Right Table) ---
  const extraTextures: THREE.Texture[] = [];
  const extraMaterials: THREE.Material[] = [];
  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  const bookPositions: Array<[number, number, number]> = [
    // Left Table: Rules 1–4 (Case A: Binary Compounds)
    [-1.30, benchY, -0.14],
    [-1.32, benchY, -0.68],
    [-1.32, benchY, -1.22],
    [-1.32, benchY, -1.74],
    // Right Table: Rules 5–8 (Case B: Complex Compounds & Formula Writing)
    [1.30, benchY, -0.14],
    [1.32, benchY, -0.68],
    [1.32, benchY, -1.22],
    [1.32, benchY, -1.74],
  ];

  const labelPositions: Array<[number, number, number]> = [
    // Left Table floating labels staggered directly above Books 1–4
    [-1.24, 1.23, -0.16], // Rule 1
    [-1.40, 1.48, -0.68], // Rule 2
    [-1.24, 1.22, -1.22], // Rule 3
    [-1.18, 1.31, -1.74], // Rule 4
    // Right Table floating labels staggered directly above Books 5–8
    [1.24, 1.23, -0.16], // Rule 5
    [1.40, 1.48, -0.68], // Rule 6
    [1.24, 1.22, -1.22], // Rule 7
    [1.18, 1.31, -1.74], // Rule 8
  ];

  const bookHitMeshes: THREE.Mesh[] = [];
  const openBooks: OpenRuleBookHandle[] = NOMENCLATURE_RULES.map((rule, idx) => {
    const [bx, by, bz] = bookPositions[idx];
    const book = createOpenRuleBook(
      rule,
      mats,
      maxAniso,
      (t) => extraTextures.push(t),
      (m) => extraMaterials.push(m),
    );
    book.group.position.set(bx, by, bz);
    book.group.lookAt(0, benchY + 0.24, 1.35);
    scene.add(book.group);
    bookHitMeshes.push(...book.hitMeshes);
    return book;
  });

  const labelScales = [1.0, 1.06, 1.12, 1.16, 1.0, 1.06, 1.12, 1.16];
  const floatingLabels: FloatingRuleLabelHandle[] = NOMENCLATURE_RULES.map((rule, idx) => {
    const [lx, ly, lz] = labelPositions[idx];
    const handle = createFloatingRuleLabel(
      rule.id,
      rule.title,
      rule.caseGroup,
      new THREE.Vector3(lx, ly, lz),
      idx * 0.78,
      maxAniso,
      labelScales[idx],
    );
    scene.add(handle.group);
    return handle;
  });

  // Front Chemistry Teacher: Dr. Nomen standing beside a teacher's demonstration lectern
  const drNomen = createDrNomenTeacher(mats, maxAniso);
  drNomen.group.position.set(-0.56, 0, -4.02);
  drNomen.group.rotation.y = 0.12;
  scene.add(drNomen.group);

  // Compact Teacher Demo Lectern beside Dr. Nomen
  const lecternGroup = new THREE.Group();
  lecternGroup.position.set(-1.32, 0, -4.18);
  addBox(lecternGroup, 0.56, 0.96, 0.42, 0, 0.48, 0, mats.benchBaseCream, true);
  addBox(lecternGroup, 0.64, 0.06, 0.48, 0, 0.99, 0, mats.woodSeat, true);
  addBox(lecternGroup, 0.46, 0.76, 0.02, 0, 0.48, 0.21, mats.cabinetTeal, false);
  const demoFlask = createErlenmeyerFlask(mats, 1.05, mats.liquidBlue, 0.55);
  demoFlask.position.set(0.12, 1.02, 0.04);
  lecternGroup.add(demoFlask);
  scene.add(lecternGroup);

  // Classroom Students seated at the outer flanks of Left & Right Lab Tables (ambient classmates)
  const studentHandles: LabStudentHandle[] = LAB_STUDENTS.map((student) => {
    const handle = createLabStudent(student, mats);
    scene.add(handle.group);

    // Place a lab notebook in front of each seated student on the benchtop
    const nb = createLabNotebook(mats);
    const inwardSign = student.station === 'Left Table' ? 1 : -1;
    nb.position.set(
      student.position[0] + inwardSign * 0.44,
      benchY,
      student.position[2],
    );
    nb.rotation.y = student.rotationY;
    scene.add(nb);

    return handle;
  });

  // Dedicated Assessment Table at the Back of the Classroom (z = 4.15, facing -Z toward viewer)
  const assessmentStation = createAssessmentTableStation(mats, maxAniso);
  assessmentStation.group.position.set(0, 0, 4.15);
  scene.add(assessmentStation.group);

  // Large Side-Wall Flatscreen TV on Right Wall (x = maxX - 0.02, y = 2.02m, z = -0.35)
  const sideWallTv: SideWallVideoTvHandle = createSideWallVideoTvStation(mats, maxAniso);
  sideWallTv.group.position.set(maxX - 0.02, 2.02, -0.35);
  sideWallTv.group.rotation.y = -Math.PI / 2;
  scene.add(sideWallTv.group);
  scene.add(sideWallTv.titleGroup);

  const labelHitMeshes = [
    wbPlane,
    periodicMesh,
    ...drNomen.hitMeshes,
    ...assessmentStation.hitMeshes,
    ...sideWallTv.hitMeshes,
    ...floatingLabels.map((l) => l.hitMesh),
    ...bookHitMeshes,
  ];

  const tempInvQuat = new THREE.Quaternion();
  const updateLabels = (
    elapsedSec: number,
    cameraQuat: THREE.Quaternion,
    activeRuleId: number | null,
    lockStatuses: Record<number, RuleLockStatus>,
  ) => {
    for (let i = 0; i < NOMENCLATURE_RULES.length; i++) {
      const ruleId = NOMENCLATURE_RULES[i].id;
      const status: RuleLockStatus = lockStatuses[ruleId] ?? (ruleId === 1 ? 'unlocked' : 'locked-previous');
      const lbl = floatingLabels[i];
      lbl.setVisualState(status, ruleId === activeRuleId);
      openBooks[i].setLockStatus(status);
      lbl.group.quaternion.copy(cameraQuat);
      lbl.group.position.y = lbl.basePosition.y + Math.sin(elapsedSec * 1.65 + lbl.phase) * 0.022;
    }

    tempInvQuat.copy(drNomen.group.quaternion).invert();
    drNomen.nameplateGroup.quaternion.copy(tempInvQuat).multiply(cameraQuat);
    drNomen.nameplateGroup.position.y =
      drNomen.nameplateBaseY + Math.sin(elapsedSec * 1.65) * 0.024;

    tempInvQuat.copy(assessmentStation.group.quaternion).invert();
    assessmentStation.nameplateGroup.quaternion.copy(tempInvQuat).multiply(cameraQuat);
    assessmentStation.nameplateGroup.position.y =
      assessmentStation.nameplateBaseY + Math.sin(elapsedSec * 1.65 + 1.1) * 0.024;

    sideWallTv.setLockStatuses(lockStatuses);
    sideWallTv.titleGroup.quaternion.copy(cameraQuat);
    sideWallTv.titleGroup.position.y =
      sideWallTv.titleBasePos.y + Math.sin(elapsedSec * 1.65 + 2.2) * 0.022;
  };

  const updateWhiteboardDisplay = (combo: WhiteboardComboDisplay | null) => {
    const wbCanvas = textures.whiteboard.image as HTMLCanvasElement | undefined;
    const wbCtx = wbCanvas?.getContext('2d');
    if (wbCtx) {
      drawWhiteboardCanvas(wbCtx, combo);
      textures.whiteboard.needsUpdate = true;
    }
  };

  // Secondary equipment on outer right table for room depth
  const OR = (obj: THREE.Object3D, dx: number, z: number, rotY = 0) => {
    obj.position.set(4.15 + dx, benchY, z);
    obj.rotation.y = rotY;
    scene.add(obj);
  };
  OR(createCompoundMicroscope(mats), -0.15, 0.4, Math.PI * 0.4);
  OR(createTestTubeRack(mats), -0.12, -0.45, Math.PI / 2);
  OR(createErlenmeyerFlask(mats, 1.0, mats.liquidBlue, 0.5), 0.12, -0.9, 0);

  // --- LIGHTING RIG (Bright, even, soft shadows + warm/cool contrast) ---
  const hemiLight = new THREE.HemisphereLight(0xe0ecff, 0xbfb299, 1.05);
  hemiLight.position.set(0, roomH, 0);
  scene.add(hemiLight);

  // Primary directional key light (from left window side & upper front-left)
  const keyLight = new THREE.DirectionalLight(0xfff5e4, 1.35);
  keyLight.position.set(-4.2, 5.2, 2.5);
  keyLight.target.position.set(0.5, 0.6, -0.4);
  scene.add(keyLight.target);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 18;
    keyLight.shadow.camera.left = -7;
    keyLight.shadow.camera.right = 7;
    keyLight.shadow.camera.top = 7;
    keyLight.shadow.camera.bottom = -7;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    keyLight.shadow.radius = 3;
  }
  scene.add(keyLight);

  // Soft ceiling fill lights along the aisle (unshadowed, capped <= 4)
  const fillLight1 = new THREE.PointLight(0xf8fbff, 1.15, 12, 1.2);
  fillLight1.position.set(-0.5, 3.05, -2.4);
  scene.add(fillLight1);

  const fillLight2 = new THREE.PointLight(0xf8fbff, 1.15, 12, 1.2);
  fillLight2.position.set(1.2, 3.05, 1.8);
  scene.add(fillLight2);

  const fillLight3 = new THREE.PointLight(0xfff9ee, 0.95, 12, 1.2);
  fillLight3.position.set(3.4, 3.05, -1.2);
  scene.add(fillLight3);

  return {
    scene,
    labelHitMeshes,
    updateLabels,
    updateWhiteboardDisplay,
    dispose: () => {
      floatingLabels.forEach((l) => l.dispose());
      drNomen.dispose();
      assessmentStation.dispose();
      sideWallTv.dispose();
      studentHandles.forEach((s) => s.dispose());
      extraTextures.forEach((t) => t.dispose());
      extraMaterials.forEach((m) => m.dispose());
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          (obj as THREE.Mesh).geometry?.dispose();
        }
      });
      envTex?.dispose();
      mats.dispose();
      textures.dispose();
      mottoMat.dispose();
      certMat.dispose();
      posterMat.dispose();
      periodicMat.dispose();
      outdoorMat.dispose();
    },
  };
}
