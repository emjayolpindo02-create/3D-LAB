import * as THREE from 'three';
import { LabTextures } from './textures';

export interface LabMaterials {
  floor: THREE.MeshStandardMaterial;
  wallCream: THREE.MeshStandardMaterial;
  ceilingWhite: THREE.MeshStandardMaterial;
  baseboardGrey: THREE.MeshStandardMaterial;
  benchTileTop: THREE.MeshPhysicalMaterial;
  benchBaseCream: THREE.MeshStandardMaterial;
  cabinetTeal: THREE.MeshStandardMaterial;
  sinkBasin: THREE.MeshPhysicalMaterial;
  chrome: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  darkSteel: THREE.MeshStandardMaterial;
  woodSeat: THREE.MeshStandardMaterial;
  glassClear: THREE.MeshPhysicalMaterial;
  glassGraduated: THREE.MeshPhysicalMaterial;
  glassWindow: THREE.MeshPhysicalMaterial;
  corridorGlass: THREE.MeshPhysicalMaterial;
  whiteboardFrame: THREE.MeshStandardMaterial;
  whiteboardSurface: THREE.MeshStandardMaterial;
  tvBody: THREE.MeshStandardMaterial;
  tvScreen: THREE.MeshStandardMaterial;
  doorRed: THREE.MeshStandardMaterial;
  doorDarkFrame: THREE.MeshStandardMaterial;
  acWhite: THREE.MeshStandardMaterial;
  louverLight: THREE.MeshStandardMaterial;
  plasticBlue: THREE.MeshStandardMaterial;
  rubberBlack: THREE.MeshStandardMaterial;
  plantLeaf: THREE.MeshStandardMaterial;
  terracottaPot: THREE.MeshStandardMaterial;
  fireRed: THREE.MeshStandardMaterial;
  safetyYellow: THREE.MeshStandardMaterial;
  liquidBlue: THREE.MeshPhysicalMaterial;
  liquidAmber: THREE.MeshPhysicalMaterial;
  liquidEmerald: THREE.MeshPhysicalMaterial;
  liquidMagenta: THREE.MeshPhysicalMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  dispose: () => void;
}

export function createLabMaterials(textures: LabTextures, isSoftwareGl: boolean): LabMaterials {
  const all: THREE.Material[] = [];
  const track = <T extends THREE.Material>(m: T): T => {
    all.push(m);
    return m;
  };

  const floor = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.floorColor,
      bumpMap: textures.floorBump,
      bumpScale: 0.008,
      roughnessMap: textures.floorRoughness,
      roughness: 0.42,
      metalness: 0.04,
      envMapIntensity: 0.75,
    }),
  );

  const wallCream = track(
    new THREE.MeshStandardMaterial({
      color: 0xe6d6b8,
      bumpMap: textures.wallBump,
      bumpScale: 0.004,
      roughness: 0.86,
      metalness: 0.0,
      envMapIntensity: 0.35,
    }),
  );

  const ceilingWhite = track(
    new THREE.MeshStandardMaterial({
      color: 0xf1f0eb,
      roughness: 0.9,
      metalness: 0.0,
      envMapIntensity: 0.3,
    }),
  );

  const baseboardGrey = track(
    new THREE.MeshStandardMaterial({
      color: 0x3b4046,
      roughness: 0.65,
      metalness: 0.12,
    }),
  );

  const benchTileTop = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: textures.benchTileColor,
      bumpMap: textures.benchTileBump,
      bumpScale: 0.006,
      roughness: 0.22,
      metalness: 0.02,
      clearcoat: 0.55,
      clearcoatRoughness: 0.18,
      envMapIntensity: 0.9,
    }),
  );

  const benchBaseCream = track(
    new THREE.MeshStandardMaterial({
      color: 0xdfd3b9,
      roughness: 0.72,
      metalness: 0.0,
    }),
  );

  const cabinetTeal = track(
    new THREE.MeshStandardMaterial({
      color: 0x628b99,
      roughness: 0.46,
      metalness: 0.06,
      envMapIntensity: 0.7,
    }),
  );

  const sinkBasin = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xd9d2c3,
      roughness: 0.28,
      metalness: 0.02,
      clearcoat: 0.4,
      clearcoatRoughness: 0.2,
    }),
  );

  const chrome = track(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.16,
      metalness: 0.92,
      envMapIntensity: 1.2,
    }),
  );

  const brass = track(
    new THREE.MeshStandardMaterial({
      color: 0xc59b49,
      roughness: 0.26,
      metalness: 0.88,
      envMapIntensity: 1.1,
    }),
  );

  const darkSteel = track(
    new THREE.MeshStandardMaterial({
      color: 0x26292e,
      roughness: 0.42,
      metalness: 0.68,
      envMapIntensity: 0.8,
    }),
  );

  const woodSeat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.woodSeat,
      roughness: 0.48,
      metalness: 0.04,
    }),
  );

  const glassClear = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xeaf6ff,
      roughness: 0.06,
      metalness: 0.0,
      transmission: isSoftwareGl ? 0 : 0.9,
      transparent: true,
      opacity: isSoftwareGl ? 0.36 : 1.0,
      ior: 1.5,
      thickness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      depthWrite: false,
      side: THREE.DoubleSide,
      envMapIntensity: 1.25,
    }),
  );

  const glassGraduated = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xf0f8ff,
      map: textures.beakerScale,
      roughness: 0.08,
      metalness: 0.0,
      transmission: isSoftwareGl ? 0 : 0.86,
      transparent: true,
      opacity: isSoftwareGl ? 0.42 : 1.0,
      ior: 1.5,
      thickness: 0.06,
      clearcoat: 1.0,
      depthWrite: false,
      side: THREE.DoubleSide,
      envMapIntensity: 1.2,
    }),
  );

  const glassWindow = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xdff2ff,
      roughness: 0.05,
      metalness: 0.05,
      transparent: true,
      opacity: 0.24,
      ior: 1.5,
      clearcoat: 1.0,
      depthWrite: false,
      envMapIntensity: 1.0,
    }),
  );

  const corridorGlass = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xd8f0ff,
      roughness: 0.14,
      metalness: 0.05,
      transparent: true,
      opacity: 0.78,
      clearcoat: 0.8,
    }),
  );

  const whiteboardFrame = track(
    new THREE.MeshStandardMaterial({
      color: 0x3b281c,
      roughness: 0.55,
      metalness: 0.1,
    }),
  );

  const whiteboardSurface = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.whiteboard,
      roughness: 0.24,
      metalness: 0.02,
      envMapIntensity: 0.5,
    }),
  );

  const tvBody = track(
    new THREE.MeshStandardMaterial({
      color: 0x111418,
      roughness: 0.32,
      metalness: 0.45,
    }),
  );

  const tvScreen = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.tvScreen,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: textures.tvScreen,
      emissiveIntensity: 0.55,
      roughness: 0.18,
      metalness: 0.05,
    }),
  );

  const doorRed = track(
    new THREE.MeshStandardMaterial({
      color: 0x8f2027,
      roughness: 0.52,
      metalness: 0.08,
    }),
  );

  const doorDarkFrame = track(
    new THREE.MeshStandardMaterial({
      color: 0x2c221e,
      roughness: 0.48,
      metalness: 0.22,
    }),
  );

  const acWhite = track(
    new THREE.MeshStandardMaterial({
      color: 0xf4f5f7,
      roughness: 0.36,
      metalness: 0.05,
    }),
  );

  const louverLight = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.louverLight,
      emissive: new THREE.Color(0xf6f9ff),
      emissiveMap: textures.louverLight,
      emissiveIntensity: 0.95,
      roughness: 0.3,
      metalness: 0.2,
    }),
  );

  const plasticBlue = track(
    new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      roughness: 0.42,
      metalness: 0.02,
    }),
  );

  const rubberBlack = track(
    new THREE.MeshStandardMaterial({
      color: 0x17181c,
      roughness: 0.82,
      metalness: 0.05,
    }),
  );

  const plantLeaf = track(
    new THREE.MeshStandardMaterial({
      color: 0x4b773c,
      roughness: 0.52,
      metalness: 0.0,
      side: THREE.DoubleSide,
    }),
  );

  const terracottaPot = track(
    new THREE.MeshStandardMaterial({
      color: 0xb4b8be,
      roughness: 0.72,
      metalness: 0.05,
    }),
  );

  const fireRed = track(
    new THREE.MeshStandardMaterial({
      color: 0xd92626,
      roughness: 0.28,
      metalness: 0.35,
    }),
  );

  const safetyYellow = track(
    new THREE.MeshStandardMaterial({
      color: 0xeab308,
      roughness: 0.35,
      metalness: 0.15,
    }),
  );

  const makeLiquid = (hex: number) =>
    track(
      new THREE.MeshPhysicalMaterial({
        color: hex,
        roughness: 0.08,
        metalness: 0.0,
        transparent: true,
        opacity: 0.82,
        clearcoat: 1.0,
        ior: 1.33,
      }),
    );

  const liquidBlue = makeLiquid(0x0284c7);
  const liquidAmber = makeLiquid(0xd97706);
  const liquidEmerald = makeLiquid(0x059669);
  const liquidMagenta = makeLiquid(0xc026d3);

  const contactShadow = track(
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    }),
  );

  return {
    floor,
    wallCream,
    ceilingWhite,
    baseboardGrey,
    benchTileTop,
    benchBaseCream,
    cabinetTeal,
    sinkBasin,
    chrome,
    brass,
    darkSteel,
    woodSeat,
    glassClear,
    glassGraduated,
    glassWindow,
    corridorGlass,
    whiteboardFrame,
    whiteboardSurface,
    tvBody,
    tvScreen,
    doorRed,
    doorDarkFrame,
    acWhite,
    louverLight,
    plasticBlue,
    rubberBlack,
    plantLeaf,
    terracottaPot,
    fireRed,
    safetyYellow,
    liquidBlue,
    liquidAmber,
    liquidEmerald,
    liquidMagenta,
    contactShadow,
    dispose: () => {
      all.forEach((m) => m.dispose());
    },
  };
}
