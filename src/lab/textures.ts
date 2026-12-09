import * as THREE from 'three';
import { ElementCategory, PERIODIC_ELEMENTS } from './periodicData';

function createCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Failed to acquire 2D canvas context');
  }
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  options: {
    srgb?: boolean;
    repeatX?: number;
    repeatY?: number;
    wrap?: boolean;
  } = {},
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = options.srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = anisotropy;
  if (options.wrap !== false) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  } else {
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
  }
  if (options.repeatX !== undefined && options.repeatY !== undefined) {
    tex.repeat.set(options.repeatX, options.repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

export interface WhiteboardComboDisplay {
  equation: string;
  formula: string;
  name: string;
  ruleLabel: string;
}

export function drawWhiteboardCanvas(
  wbCtx: CanvasRenderingContext2D,
  combo?: WhiteboardComboDisplay | null,
): void {
  wbCtx.fillStyle = '#f8fafc';
  wbCtx.fillRect(0, 0, 1024, 384);
  wbCtx.strokeStyle = '#e2e8f0';
  wbCtx.lineWidth = 1;
  for (let x = 32; x < 1024; x += 32) {
    wbCtx.beginPath();
    wbCtx.moveTo(x, 0);
    wbCtx.lineTo(x, 384);
    wbCtx.stroke();
  }
  for (let y = 32; y < 384; y += 32) {
    wbCtx.beginPath();
    wbCtx.moveTo(0, y);
    wbCtx.lineTo(1024, y);
    wbCtx.stroke();
  }

  // Left section notes (clear of center TV overlap)
  wbCtx.fillStyle = '#1e3a8a';
  wbCtx.font = 'bold 21px sans-serif';
  wbCtx.fillText('LAB 04: TITRATION', 28, 52);
  wbCtx.strokeStyle = '#1e3a8a';
  wbCtx.lineWidth = 2;
  wbCtx.beginPath();
  wbCtx.moveTo(28, 62);
  wbCtx.lineTo(310, 62);
  wbCtx.stroke();

  wbCtx.fillStyle = '#0f172a';
  wbCtx.font = '16px sans-serif';
  wbCtx.fillText('1. Calibrate 0.1 M NaOH burette', 30, 102);
  wbCtx.fillText('2. Add 3 drops phenolphthalein', 30, 134);
  wbCtx.fillText('3. Swirl flask to pale pink', 30, 166);
  wbCtx.fillText('4. Inspect slide (40x / 100x)', 30, 198);

  wbCtx.fillStyle = '#b91c1c';
  wbCtx.font = 'bold 19px sans-serif';
  wbCtx.fillText('M1 · V1 = M2 · V2', 36, 256);
  wbCtx.fillStyle = '#0f766e';
  wbCtx.fillText('pH = -log10[H3O+]', 36, 294);

  // Right section: Interactive Element Combiner board (clear of TV)
  wbCtx.fillStyle = '#eff6ff';
  wbCtx.fillRect(545, 36, 446, 312);
  wbCtx.strokeStyle = '#0284c7';
  wbCtx.lineWidth = 3;
  wbCtx.strokeRect(545, 36, 446, 312);

  wbCtx.fillStyle = '#0284c7';
  wbCtx.fillRect(545, 36, 446, 48);
  wbCtx.fillStyle = '#ffffff';
  wbCtx.font = 'bold 18px sans-serif';
  wbCtx.fillText('ELEMENT COMBINER · TAP BOARD', 566, 67);

  if (combo) {
    wbCtx.fillStyle = '#334155';
    wbCtx.font = 'bold 21px sans-serif';
    wbCtx.fillText(combo.equation, 566, 128, 404);

    wbCtx.fillStyle = '#0f766e';
    wbCtx.font = 'bold 38px sans-serif';
    wbCtx.fillText(combo.formula, 566, 188, 404);

    wbCtx.fillStyle = '#0f172a';
    wbCtx.font = 'bold 26px sans-serif';
    wbCtx.fillText(combo.name, 566, 246, 404);

    wbCtx.fillStyle = '#0369a1';
    wbCtx.font = 'bold 16px sans-serif';
    wbCtx.fillText(combo.ruleLabel, 566, 308, 404);
  } else {
    wbCtx.fillStyle = '#0f172a';
    wbCtx.font = 'bold 21px sans-serif';
    wbCtx.fillText('Combine elements & ions', 568, 132, 400);
    wbCtx.fillText('to find the formula & name!', 568, 166, 400);

    wbCtx.fillStyle = '#0f766e';
    wbCtx.font = 'bold 26px sans-serif';
    wbCtx.fillText('Fe3+ + O2-  ->  Fe2O3', 568, 228, 400);

    wbCtx.fillStyle = '#1e293b';
    wbCtx.font = 'bold 20px sans-serif';
    wbCtx.fillText('iron (III) oxide / ferric oxide', 568, 268, 400);

    wbCtx.fillStyle = '#0284c7';
    wbCtx.font = 'bold 16px sans-serif';
    wbCtx.fillText('Tap this whiteboard to try', 568, 318, 400);
  }
}

export interface LabTextures {
  floorColor: THREE.CanvasTexture;
  floorBump: THREE.CanvasTexture;
  floorRoughness: THREE.CanvasTexture;
  benchTileColor: THREE.CanvasTexture;
  benchTileBump: THREE.CanvasTexture;
  wallBump: THREE.CanvasTexture;
  whiteboard: THREE.CanvasTexture;
  tvScreen: THREE.CanvasTexture;
  certificate: THREE.CanvasTexture;
  safetyPoster: THREE.CanvasTexture;
  louverLight: THREE.CanvasTexture;
  woodSeat: THREE.CanvasTexture;
  beakerScale: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  outdoorBackdrop: THREE.CanvasTexture;
  wallMotto: THREE.CanvasTexture;
  periodicPoster: THREE.CanvasTexture;
  dispose: () => void;
}

export function createLabTextures(maxAnisotropy: number): LabTextures {
  const anisotropy = Math.max(1, Math.min(maxAnisotropy, 16));
  const created: THREE.CanvasTexture[] = [];
  const track = (t: THREE.CanvasTexture) => {
    created.push(t);
    return t;
  };

  // 1. Floor tiles (light grey ceramic square tiles with dark grout)
  const [fColC, fColCtx] = createCanvas(512, 512);
  const [fBumpC, fBumpCtx] = createCanvas(512, 512);
  const [fRoughC, fRoughCtx] = createCanvas(512, 512);

  fColCtx.fillStyle = '#c4c5c0';
  fColCtx.fillRect(0, 0, 512, 512);
  fBumpCtx.fillStyle = '#dcdcdc';
  fBumpCtx.fillRect(0, 0, 512, 512);
  fRoughCtx.fillStyle = '#626262'; // smooth satin tile
  fRoughCtx.fillRect(0, 0, 512, 512);

  // Subtle ceramic mottling across 2x2 tiles per repeat
  const tileSize = 256;
  for (let ty = 0; ty < 2; ty++) {
    for (let tx = 0; tx < 2; tx++) {
      const x0 = tx * tileSize;
      const y0 = ty * tileSize;
      const shade = (tx + ty) % 2 === 0 ? '#c8c9c4' : '#c0c1bc';
      fColCtx.fillStyle = shade;
      fColCtx.fillRect(x0 + 4, y0 + 4, tileSize - 8, tileSize - 8);

      // Subtle mineral specks
      for (let i = 0; i < 160; i++) {
        const sx = x0 + 6 + ((i * 73 + tx * 41) % (tileSize - 12));
        const sy = y0 + 6 + ((i * 137 + ty * 29) % (tileSize - 12));
        fColCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(110,110,106,0.12)';
        fColCtx.fillRect(sx, sy, 3, 2);
      }
    }
  }
  // Grout lines
  fColCtx.fillStyle = '#5e6261';
  fBumpCtx.fillStyle = '#404040';
  fRoughCtx.fillStyle = '#e5e5e5';
  for (let i = 0; i <= 2; i++) {
    const pos = i * tileSize - 4;
    fColCtx.fillRect(pos, 0, 8, 512);
    fColCtx.fillRect(0, pos, 512, 8);
    fBumpCtx.fillRect(pos, 0, 8, 512);
    fBumpCtx.fillRect(0, pos, 512, 8);
    fRoughCtx.fillRect(pos, 0, 8, 512);
    fRoughCtx.fillRect(0, pos, 512, 8);
  }

  const floorColor = track(finalizeTexture(fColC, anisotropy, { srgb: true, repeatX: 11, repeatY: 12 }));
  const floorBump = track(finalizeTexture(fBumpC, anisotropy, { srgb: false, repeatX: 11, repeatY: 12 }));
  const floorRoughness = track(finalizeTexture(fRoughC, anisotropy, { srgb: false, repeatX: 11, repeatY: 12 }));

  // 2. Benchtop cream ceramic tiles
  const [bColC, bColCtx] = createCanvas(512, 512);
  const [bBumpC, bBumpCtx] = createCanvas(512, 512);
  bColCtx.fillStyle = '#dfd5c0';
  bColCtx.fillRect(0, 0, 512, 512);
  bBumpCtx.fillStyle = '#e8e8e8';
  bBumpCtx.fillRect(0, 0, 512, 512);
  const bTile = 128;
  for (let ty = 0; ty < 4; ty++) {
    for (let tx = 0; tx < 4; tx++) {
      bColCtx.fillStyle = (tx + ty) % 2 === 0 ? '#e3d9c5' : '#dbd0ba';
      bColCtx.fillRect(tx * bTile + 3, ty * bTile + 3, bTile - 6, bTile - 6);
    }
  }
  bColCtx.fillStyle = '#8a8070';
  bBumpCtx.fillStyle = '#555555';
  for (let i = 0; i <= 4; i++) {
    const pos = i * bTile - 3;
    bColCtx.fillRect(pos, 0, 6, 512);
    bColCtx.fillRect(0, pos, 512, 6);
    bBumpCtx.fillRect(pos, 0, 6, 512);
    bBumpCtx.fillRect(0, pos, 512, 6);
  }
  const benchTileColor = track(finalizeTexture(bColC, anisotropy, { srgb: true, repeatX: 5, repeatY: 1.3 }));
  const benchTileBump = track(finalizeTexture(bBumpC, anisotropy, { srgb: false, repeatX: 5, repeatY: 1.3 }));

  // 3. Cream wall plaster micro-texture
  const [wC, wCtx] = createCanvas(256, 256);
  wCtx.fillStyle = '#808080';
  wCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const x = (i * 53) % 256;
    const y = (i * 97) % 256;
    const v = 120 + (i % 18);
    wCtx.fillStyle = `rgb(${v},${v},${v})`;
    wCtx.fillRect(x, y, 2, 2);
  }
  const wallBump = track(finalizeTexture(wC, anisotropy, { srgb: false, repeatX: 6, repeatY: 3 }));

  // 4. Whiteboard with chemistry lab notes + Interactive Element Combiner display
  const [wbC, wbCtx] = createCanvas(1024, 384);
  drawWhiteboardCanvas(wbCtx);
  const whiteboard = track(finalizeTexture(wbC, anisotropy, { srgb: true, wrap: false }));

  // 5. Mounted TV screen
  const [tvC, tvCtx] = createCanvas(512, 288);
  const tvGrad = tvCtx.createLinearGradient(0, 0, 512, 288);
  tvGrad.addColorStop(0, '#0f172a');
  tvGrad.addColorStop(1, '#1e293b');
  tvCtx.fillStyle = tvGrad;
  tvCtx.fillRect(0, 0, 512, 288);

  tvCtx.fillStyle = '#38bdf8';
  tvCtx.font = 'bold 20px sans-serif';
  tvCtx.fillText('SCIENCE LABORATORY MODULE', 32, 46);
  tvCtx.fillStyle = '#94a3b8';
  tvCtx.font = '14px sans-serif';
  tvCtx.fillText('Volumetric Glassware & Optical Microscopy', 32, 72);

  // Diagram card on TV
  tvCtx.strokeStyle = '#334155';
  tvCtx.lineWidth = 2;
  tvCtx.strokeRect(32, 96, 210, 152);
  tvCtx.strokeRect(268, 96, 212, 152);

  // Stylized molecule on left panel
  tvCtx.strokeStyle = '#38bdf8';
  tvCtx.lineWidth = 2.5;
  tvCtx.beginPath();
  tvCtx.moveTo(95, 175);
  tvCtx.lineTo(137, 145);
  tvCtx.lineTo(179, 175);
  tvCtx.stroke();
  tvCtx.fillStyle = '#ef4444';
  tvCtx.beginPath();
  tvCtx.arc(137, 145, 16, 0, Math.PI * 2);
  tvCtx.fill();
  tvCtx.fillStyle = '#f8fafc';
  tvCtx.beginPath();
  tvCtx.arc(95, 175, 10, 0, Math.PI * 2);
  tvCtx.arc(179, 175, 10, 0, Math.PI * 2);
  tvCtx.fill();
  tvCtx.fillStyle = '#cbd5e1';
  tvCtx.font = '13px sans-serif';
  tvCtx.fillText('H2O Polar Geometry (104.5°)', 48, 232);

  // Checklist on right panel
  tvCtx.fillStyle = '#e2e8f0';
  tvCtx.font = '14px sans-serif';
  tvCtx.fillText('Safety Protocol:', 286, 126);
  tvCtx.fillStyle = '#94a3b8';
  tvCtx.font = '13px sans-serif';
  tvCtx.fillText('- Wear safety goggles & coat', 286, 156);
  tvCtx.fillText('- Label all reagent flasks', 286, 182);
  tvCtx.fillText('- Turn off Bunsen valve', 286, 208);
  tvCtx.fillText('- Rinse glassware at sink', 286, 234);

  const tvScreen = track(finalizeTexture(tvC, anisotropy, { srgb: true, wrap: false }));

  // 6. Framed Certificate
  const [certC, certCtx] = createCanvas(256, 192);
  certCtx.fillStyle = '#fbf7ec';
  certCtx.fillRect(0, 0, 256, 192);
  certCtx.strokeStyle = '#8b6f47';
  certCtx.lineWidth = 6;
  certCtx.strokeRect(10, 10, 236, 172);
  certCtx.fillStyle = '#1e293b';
  certCtx.font = 'bold 14px serif';
  certCtx.textAlign = 'center';
  certCtx.fillText('LABORATORY CHARTER', 128, 52);
  certCtx.fillStyle = '#475569';
  certCtx.font = '11px sans-serif';
  certCtx.fillText('Department of Natural Sciences', 128, 84);
  certCtx.fillText('Accredited Teaching Facility', 128, 104);
  certCtx.fillStyle = '#b45309';
  certCtx.beginPath();
  certCtx.arc(128, 142, 16, 0, Math.PI * 2);
  certCtx.fill();
  const certificate = track(finalizeTexture(certC, anisotropy, { srgb: true, wrap: false }));

  // 7. Lab Safety Poster
  const [spC, spCtx] = createCanvas(256, 360);
  spCtx.fillStyle = '#f8fafc';
  spCtx.fillRect(0, 0, 256, 360);
  spCtx.fillStyle = '#0f766e';
  spCtx.fillRect(0, 0, 256, 62);
  spCtx.fillStyle = '#ffffff';
  spCtx.font = 'bold 18px sans-serif';
  spCtx.textAlign = 'center';
  spCtx.fillText('LAB SAFETY RULES', 128, 38);
  spCtx.textAlign = 'left';
  spCtx.fillStyle = '#1e293b';
  spCtx.font = '14px sans-serif';
  const rules = [
    '1. Eye protection required',
    '2. Tie back long hair',
    '3. No food or drink',
    '4. Know eyewash location',
    '5. Check gas valves closed',
    '6. Dispose glass properly',
    '7. Wash hands before exit',
  ];
  rules.forEach((r, idx) => {
    spCtx.fillText(r, 20, 104 + idx * 34);
  });
  const safetyPoster = track(finalizeTexture(spC, anisotropy, { srgb: true, wrap: false }));

  // 8. Ceiling fluorescent louver texture
  const [lC, lCtx] = createCanvas(256, 512);
  lCtx.fillStyle = '#f4f8ff';
  lCtx.fillRect(0, 0, 256, 512);
  lCtx.fillStyle = '#cbd5e1';
  for (let y = 0; y < 512; y += 32) {
    lCtx.fillRect(0, y, 256, 5);
  }
  lCtx.fillRect(125, 0, 6, 512);
  lCtx.strokeStyle = '#94a3b8';
  lCtx.lineWidth = 8;
  lCtx.strokeRect(4, 4, 248, 504);
  const louverLight = track(finalizeTexture(lC, anisotropy, { srgb: true, repeatX: 1, repeatY: 6 }));

  // 9. Wood grain for stools & crucifix
  const [wdC, wdCtx] = createCanvas(256, 256);
  wdCtx.fillStyle = '#5c3820';
  wdCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 42; i++) {
    wdCtx.strokeStyle = i % 2 === 0 ? 'rgba(38,20,10,0.28)' : 'rgba(130,84,48,0.22)';
    wdCtx.lineWidth = 2 + (i % 3);
    wdCtx.beginPath();
    const y = (i / 42) * 256;
    wdCtx.moveTo(0, y);
    wdCtx.bezierCurveTo(85, y + Math.sin(i) * 8, 170, y - Math.cos(i) * 8, 256, y);
    wdCtx.stroke();
  }
  const woodSeat = track(finalizeTexture(wdC, anisotropy, { srgb: true }));

  // 10. Beaker graduations
  const [bkC, bkCtx] = createCanvas(256, 256);
  bkCtx.clearRect(0, 0, 256, 256);
  bkCtx.strokeStyle = 'rgba(255,255,255,0.85)';
  bkCtx.fillStyle = 'rgba(255,255,255,0.9)';
  bkCtx.lineWidth = 2;
  bkCtx.font = 'bold 15px sans-serif';
  for (let i = 1; i <= 5; i++) {
    const y = 230 - i * 36;
    bkCtx.beginPath();
    bkCtx.moveTo(96, y);
    bkCtx.lineTo(136, y);
    bkCtx.stroke();
    bkCtx.fillText(`${i * 50}`, 142, y + 5);
  }
  bkCtx.font = '12px sans-serif';
  bkCtx.fillText('mL', 142, 40);
  const beakerScale = track(finalizeTexture(bkC, anisotropy, { srgb: true, wrap: false }));

  // 11. Soft radial contact shadow
  const [csC, csCtx] = createCanvas(128, 128);
  const rad = csCtx.createRadialGradient(64, 64, 4, 64, 64, 62);
  rad.addColorStop(0, 'rgba(15,20,25,0.45)');
  rad.addColorStop(0.55, 'rgba(15,20,25,0.18)');
  rad.addColorStop(1, 'rgba(15,20,25,0)');
  csCtx.fillStyle = rad;
  csCtx.fillRect(0, 0, 128, 128);
  const contactShadow = track(finalizeTexture(csC, anisotropy, { srgb: true, wrap: false }));

  // 12. Outdoor campus backdrop visible through the left-wall windows
  const [outC, outCtx] = createCanvas(512, 256);
  const sky = outCtx.createLinearGradient(0, 0, 0, 256);
  sky.addColorStop(0, '#a6d4f7');
  sky.addColorStop(0.55, '#dceefb');
  sky.addColorStop(0.56, '#7ba469');
  sky.addColorStop(1, '#557b45');
  outCtx.fillStyle = sky;
  outCtx.fillRect(0, 0, 512, 256);
  // Distant building & trees
  outCtx.fillStyle = '#e7edf2';
  outCtx.fillRect(280, 108, 175, 58);
  outCtx.fillStyle = '#3b82f6';
  outCtx.fillRect(295, 120, 145, 18);
  outCtx.fillStyle = '#4e733e';
  for (let i = 0; i < 8; i++) {
    outCtx.beginPath();
    outCtx.arc(36 + i * 44, 148 + (i % 2) * 8, 28, 0, Math.PI * 2);
    outCtx.fill();
  }
  const outdoorBackdrop = track(finalizeTexture(outC, anisotropy, { srgb: true, wrap: false }));

  // 13. Subtle painted wall motto above whiteboard (like in reference photo)
  const [mC, mCtx] = createCanvas(512, 64);
  mCtx.clearRect(0, 0, 512, 64);
  mCtx.fillStyle = 'rgba(110, 86, 52, 0.72)';
  mCtx.font = 'italic 600 22px Georgia, serif';
  mCtx.textAlign = 'center';
  mCtx.fillText('Curiosity · Precision · Discovery', 256, 40);
  const wallMotto = track(finalizeTexture(mC, anisotropy, { srgb: true, wrap: false }));

  // 14. Modern Periodic Table & Polyatomic Ions interactive wall chart (front-left wall)
  const [ptC, ptCtx] = createCanvas(1024, 576);
  ptCtx.fillStyle = '#0f172a';
  ptCtx.fillRect(0, 0, 1024, 576);

  // Header band
  ptCtx.fillStyle = '#0369a1';
  ptCtx.fillRect(16, 16, 992, 68);
  ptCtx.fillStyle = '#ffffff';
  ptCtx.font = 'bold 28px sans-serif';
  ptCtx.fillText('MODERN PERIODIC TABLE & POLYATOMIC IONS', 34, 52);
  ptCtx.fillStyle = '#bae6fd';
  ptCtx.font = 'bold 17px sans-serif';
  ptCtx.fillText('118 ELEMENTS · OXIDATION STATES · TAP CHART TO OPEN', 34, 76);

  const catHex: Record<ElementCategory, string> = {
    'alkali-metal': '#b91c1c',
    'alkaline-earth': '#c2410c',
    'transition-metal': '#0369a1',
    'post-transition': '#0f766e',
    metalloid: '#047857',
    nonmetal: '#1d4ed8',
    halogen: '#7e22ce',
    'noble-gas': '#4338ca',
    lanthanide: '#a16207',
    actinide: '#be185d',
  };

  const cellW = 50;
  const cellH = 44;
  const gridLeft = 62;
  const gridTop = 104;

  for (const el of PERIODIC_ELEMENTS) {
    const x = gridLeft + (el.col - 1) * cellW;
    const rowOffset = el.row >= 8 ? 14 : 0;
    const y = gridTop + (el.row - 1) * cellH + rowOffset;
    ptCtx.fillStyle = catHex[el.category];
    ptCtx.fillRect(x + 2, y + 2, cellW - 4, cellH - 4);
    ptCtx.strokeStyle = 'rgba(255,255,255,0.22)';
    ptCtx.lineWidth = 1;
    ptCtx.strokeRect(x + 2, y + 2, cellW - 4, cellH - 4);

    ptCtx.fillStyle = 'rgba(255,255,255,0.82)';
    ptCtx.font = '10px sans-serif';
    ptCtx.fillText(String(el.number), x + 5, y + 13);

    ptCtx.fillStyle = '#ffffff';
    ptCtx.font = 'bold 16px sans-serif';
    ptCtx.textAlign = 'center';
    ptCtx.fillText(el.symbol, x + cellW / 2, y + 34);
    ptCtx.textAlign = 'left';
  }

  // Bottom polyatomic bar callout
  ptCtx.fillStyle = '#1e293b';
  ptCtx.fillRect(16, 518, 992, 42);
  ptCtx.strokeStyle = '#14b8a6';
  ptCtx.lineWidth = 2;
  ptCtx.strokeRect(16, 518, 992, 42);
  ptCtx.fillStyle = '#5eead4';
  ptCtx.font = 'bold 17px sans-serif';
  ptCtx.fillText(
    'POLYATOMIC IONS: NH4+ · OH- · NO2- · NO3- · SO3^2- · SO4^2- · CO3^2- · PO4^3- · C2O4^2- · SiO4^4-',
    34,
    545,
  );

  const periodicPoster = track(finalizeTexture(ptC, anisotropy, { srgb: true, wrap: false }));

  return {
    floorColor,
    floorBump,
    floorRoughness,
    benchTileColor,
    benchTileBump,
    wallBump,
    whiteboard,
    tvScreen,
    certificate,
    safetyPoster,
    louverLight,
    woodSeat,
    beakerScale,
    contactShadow,
    outdoorBackdrop,
    wallMotto,
    periodicPoster,
    dispose: () => {
      created.forEach((t) => t.dispose());
    },
  };
}
