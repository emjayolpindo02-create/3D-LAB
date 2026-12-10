import * as THREE from 'three';
import { LabMaterials } from './materials';
import { NomenclatureRule } from './rulesData';
import { RuleLockStatus } from './progression';
import { getRuleTheme } from './ruleThemes';
import { LabStudent } from './studentsData';
import { VIDEO_LESSONS, VIDEOS_FOLLOW_RULE_LOCKS } from './videoLessonsData';

function createShadowDisc(mats: LabMaterials, radius: number): THREE.Mesh {
  const geo = new THREE.CircleGeometry(radius, 24);
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, mats.contactShadow);
  mesh.position.y = 0.008;
  return mesh;
}

export function createLabStool(mats: LabMaterials): THREE.Group {
  const group = new THREE.Group();
  const seatHeight = 0.62;

  // 1. Beveled wooden seat (LatheGeometry)
  const seatProfile = [
    new THREE.Vector2(0, seatHeight - 0.036),
    new THREE.Vector2(0.165, seatHeight - 0.036),
    new THREE.Vector2(0.178, seatHeight - 0.02),
    new THREE.Vector2(0.176, seatHeight - 0.005),
    new THREE.Vector2(0.165, seatHeight),
    new THREE.Vector2(0, seatHeight),
  ];
  const seatGeo = new THREE.LatheGeometry(seatProfile, 28);
  const seat = new THREE.Mesh(seatGeo, mats.woodSeat);
  seat.castShadow = true;
  seat.receiveShadow = true;
  group.add(seat);

  // 2. Under-seat steel mounting plate
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.016, 18), mats.darkSteel);
  plate.position.y = seatHeight - 0.044;
  group.add(plate);

  // 3. Four splayed legs + rubber caps (top under seat, bottom flared outward)
  const legLen = 0.59;
  const legTilt = 0.12; // +Z rotation tilts +Y (top) inward (-X) and -Y (bottom) outward (+X)
  const legMidX = 0.142;
  const legMidY = legLen / 2 + 0.005;
  const legBottomX = legMidX + Math.sin(legTilt) * (legLen / 2);

  const legGeo = new THREE.CylinderGeometry(0.011, 0.0095, legLen, 10);
  const capGeo = new THREE.CylinderGeometry(0.012, 0.015, 0.022, 10);
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2 + Math.PI / 4;
    const legWrap = new THREE.Group();
    legWrap.rotation.y = angle;

    const leg = new THREE.Mesh(legGeo, mats.darkSteel);
    leg.position.set(legMidX, legMidY, 0);
    leg.rotation.z = legTilt;
    leg.castShadow = true;
    legWrap.add(leg);

    const cap = new THREE.Mesh(capGeo, mats.rubberBlack);
    cap.position.set(legBottomX, 0.011, 0);
    legWrap.add(cap);

    group.add(legWrap);
  }

  // 4. Circular footrest ring
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.148, 0.0085, 8, 28), mats.darkSteel);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.21;
  ring.castShadow = true;
  group.add(ring);

  // 5. Contact shadow on floor
  group.add(createShadowDisc(mats, 0.28));

  return group;
}

export function createGooseneckFaucet(mats: LabMaterials): THREE.Group {
  const group = new THREE.Group();

  // Escutcheon base
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.022, 16), mats.chrome);
  base.position.y = 0.011;
  group.add(base);

  // Vertical riser
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.09, 14), mats.chrome);
  stem.position.y = 0.065;
  group.add(stem);

  // Curved gooseneck spout
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.105, 0),
    new THREE.Vector3(0, 0.24, 0.01),
    new THREE.Vector3(0, 0.305, 0.085),
    new THREE.Vector3(0, 0.275, 0.155),
    new THREE.Vector3(0, 0.225, 0.165),
  ]);
  const spout = new THREE.Mesh(new THREE.TubeGeometry(curve, 22, 0.009, 12, false), mats.chrome);
  spout.castShadow = true;
  group.add(spout);

  // Aerator tip
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.016, 12), mats.chrome);
  tip.position.set(0, 0.218, 0.165);
  group.add(tip);

  // Twin side valve levers
  for (const side of [-1, 1]) {
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.032, 10), mats.chrome);
    hub.rotation.z = Math.PI / 2;
    hub.position.set(side * 0.036, 0.04, 0);
    group.add(hub);

    const lever = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.042, 0.012), mats.chrome);
    lever.position.set(side * 0.052, 0.054, 0);
    group.add(lever);
  }

  return group;
}

export function createGasNozzleTurret(mats: LabMaterials): THREE.Group {
  const group = new THREE.Group();

  const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.014, 14), mats.brass);
  flange.position.y = 0.007;
  group.add(flange);

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.012, 0.068, 12), mats.brass);
  body.position.y = 0.048;
  group.add(body);

  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.008, 0.045, 10), mats.brass);
  spout.rotation.x = Math.PI / 3;
  spout.position.set(0, 0.065, 0.024);
  group.add(spout);

  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.008, 0.012), mats.darkSteel);
  handle.position.set(0, 0.088, 0);
  group.add(handle);

  return group;
}

export function createCompoundMicroscope(mats: LabMaterials): THREE.Group {
  const group = new THREE.Group();

  // 1. Heavy cast base + rubber feet
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.028, 0.21), mats.darkSteel);
  base.position.set(0, 0.016, 0);
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // Illuminator lamp housing
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.026, 16), mats.chrome);
  lampBase.position.set(0, 0.04, 0.03);
  group.add(lampBase);

  const lampLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 0.008, 16),
    mats.louverLight,
  );
  lampLens.position.set(0, 0.055, 0.03);
  group.add(lampLens);

  // 2. Vertical column & curved arm
  const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.14, 0.046), mats.acWhite);
  pillar.position.set(0, 0.095, -0.068);
  pillar.castShadow = true;
  group.add(pillar);

  const armCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.15, -0.068),
    new THREE.Vector3(0, 0.23, -0.072),
    new THREE.Vector3(0, 0.275, -0.025),
    new THREE.Vector3(0, 0.275, 0.025),
  ]);
  const arm = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 16, 0.018, 12, false), mats.acWhite);
  arm.castShadow = true;
  group.add(arm);

  // 3. Mechanical stage + glass slide
  const stage = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.01, 0.125), mats.darkSteel);
  stage.position.set(0, 0.132, 0.015);
  stage.castShadow = true;
  group.add(stage);

  const slide = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.003, 0.026), mats.glassClear);
  slide.position.set(0, 0.139, 0.025);
  slide.renderOrder = 2;
  group.add(slide);

  // Stage clips
  for (const sx of [-0.03, 0.03]) {
    const clip = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.003, 0.042), mats.chrome);
    clip.position.set(sx, 0.141, 0.01);
    group.add(clip);
  }

  // 4. Revolving nosepiece & 3 objective lenses
  const nosepiece = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.018, 16), mats.darkSteel);
  nosepiece.position.set(0, 0.242, 0.025);
  group.add(nosepiece);

  const objSpecs = [
    { angle: 0, len: 0.046, r: 0.008 },
    { angle: (2 * Math.PI) / 3, len: 0.034, r: 0.0075 },
    { angle: (4 * Math.PI) / 3, len: 0.026, r: 0.007 },
  ];
  objSpecs.forEach((spec) => {
    const obj = new THREE.Mesh(new THREE.CylinderGeometry(spec.r, spec.r * 0.75, spec.len, 12), mats.chrome);
    obj.position.set(
      Math.sin(spec.angle) * 0.014,
      0.233 - spec.len / 2,
      0.025 + Math.cos(spec.angle) * 0.014,
    );
    group.add(obj);
  });

  // 5. Monocular head + 45-degree ocular eyepiece
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.045, 16), mats.acWhite);
  head.position.set(0, 0.278, 0.025);
  group.add(head);

  const eyepieceTube = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.088, 14), mats.darkSteel);
  eyepieceTube.rotation.x = Math.PI / 4;
  eyepieceTube.position.set(0, 0.322, 0.052);
  eyepieceTube.castShadow = true;
  group.add(eyepieceTube);

  const ocularRim = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.015, 0.018, 14), mats.chrome);
  ocularRim.rotation.x = Math.PI / 4;
  ocularRim.position.set(0, 0.354, 0.084);
  group.add(ocularRim);

  // 6. Focus knobs
  for (const side of [-1, 1]) {
    const coarse = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.014, 16), mats.darkSteel);
    coarse.rotation.z = Math.PI / 2;
    coarse.position.set(side * 0.028, 0.092, -0.068);
    group.add(coarse);

    const fine = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.022, 12), mats.chrome);
    fine.rotation.z = Math.PI / 2;
    fine.position.set(side * 0.032, 0.092, -0.068);
    group.add(fine);
  }

  return group;
}

export function createBeaker(
  mats: LabMaterials,
  radius: number,
  height: number,
  liquidMat: THREE.Material | null,
  fillRatio = 0.62,
  graduated = true,
): THREE.Group {
  const group = new THREE.Group();
  const wall = 0.003;

  // Glass profile via LatheGeometry
  const pts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(radius - 0.004, 0),
    new THREE.Vector2(radius, 0.005),
    new THREE.Vector2(radius, height - 0.008),
    new THREE.Vector2(radius + 0.005, height),
    new THREE.Vector2(radius - wall + 0.002, height),
    new THREE.Vector2(radius - wall, height - 0.008),
    new THREE.Vector2(radius - wall, wall),
    new THREE.Vector2(0, wall),
  ];
  const glassGeo = new THREE.LatheGeometry(pts, 28);
  const glassMesh = new THREE.Mesh(glassGeo, graduated ? mats.glassGraduated : mats.glassClear);
  glassMesh.renderOrder = 3;
  glassMesh.castShadow = true;
  group.add(glassMesh);

  if (liquidMat && fillRatio > 0.05) {
    const liqH = Math.max(0.012, (height - 0.015) * fillRatio);
    const liqGeo = new THREE.CylinderGeometry(radius - wall - 0.0015, radius - wall - 0.0015, liqH, 24);
    const liqMesh = new THREE.Mesh(liqGeo, liquidMat);
    liqMesh.position.y = wall + liqH / 2;
    liqMesh.renderOrder = 1;
    group.add(liqMesh);
  }

  return group;
}

export function createErlenmeyerFlask(
  mats: LabMaterials,
  scale = 1,
  liquidMat: THREE.Material | null = null,
  fillRatio = 0.45,
): THREE.Group {
  const group = new THREE.Group();
  const rBase = 0.048 * scale;
  const rNeck = 0.015 * scale;
  const h = 0.165 * scale;

  const pts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(rBase * 0.88, 0),
    new THREE.Vector2(rBase, 0.012 * scale),
    new THREE.Vector2(rNeck, h * 0.66),
    new THREE.Vector2(rNeck, h * 0.94),
    new THREE.Vector2(rNeck + 0.005 * scale, h),
    new THREE.Vector2(rNeck - 0.002 * scale, h),
    new THREE.Vector2(rNeck - 0.003 * scale, h * 0.66),
    new THREE.Vector2(rBase - 0.0035 * scale, 0.014 * scale),
    new THREE.Vector2(0, 0.003 * scale),
  ];
  const flask = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), mats.glassClear);
  flask.renderOrder = 3;
  flask.castShadow = true;
  group.add(flask);

  if (liquidMat && fillRatio > 0.05) {
    const liqH = h * 0.56 * fillRatio;
    const t = liqH / (h * 0.66);
    const rTop = THREE.MathUtils.lerp(rBase - 0.004 * scale, rNeck - 0.003 * scale, t);
    const liqGeo = new THREE.CylinderGeometry(rTop, rBase - 0.0045 * scale, liqH, 24);
    const liq = new THREE.Mesh(liqGeo, liquidMat);
    liq.position.y = 0.004 * scale + liqH / 2;
    liq.renderOrder = 1;
    group.add(liq);
  }

  return group;
}

export function createTestTubeRack(mats: LabMaterials): THREE.Group {
  const group = new THREE.Group();
  const width = 0.24;
  const depth = 0.068;

  // Base shelf
  const base = new THREE.Mesh(new THREE.BoxGeometry(width, 0.012, depth), mats.woodSeat);
  base.position.y = 0.006;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // Mid & top rails
  const topRail = new THREE.Mesh(new THREE.BoxGeometry(width, 0.01, depth), mats.woodSeat);
  topRail.position.y = 0.095;
  topRail.castShadow = true;
  group.add(topRail);

  for (const sx of [-width / 2 + 0.008, width / 2 - 0.008]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.095, depth - 0.006), mats.woodSeat);
    post.position.set(sx, 0.048, 0);
    post.castShadow = true;
    group.add(post);
  }

  // 6 test tubes with colored liquids
  const liquids = [
    mats.liquidBlue,
    mats.liquidAmber,
    mats.liquidEmerald,
    mats.liquidMagenta,
    mats.liquidBlue,
    mats.liquidEmerald,
  ];
  const tubeGeo = new THREE.CylinderGeometry(0.009, 0.009, 0.135, 16, 1, true);
  const capRimGeo = new THREE.TorusGeometry(0.0095, 0.0018, 8, 16);

  for (let i = 0; i < 6; i++) {
    const tx = -0.085 + i * 0.034;
    const tubeWrap = new THREE.Group();
    tubeWrap.position.set(tx, 0.016, 0);

    const glass = new THREE.Mesh(tubeGeo, mats.glassClear);
    glass.position.y = 0.0675;
    glass.renderOrder = 3;
    tubeWrap.add(glass);

    const bottom = new THREE.Mesh(
      new THREE.SphereGeometry(0.009, 14, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
      mats.glassClear,
    );
    bottom.renderOrder = 3;
    tubeWrap.add(bottom);

    const rim = new THREE.Mesh(capRimGeo, mats.glassClear);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.135;
    rim.renderOrder = 3;
    tubeWrap.add(rim);

    const fillH = 0.045 + (i % 3) * 0.022;
    const liq = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0072, 0.0072, fillH, 14),
      liquids[i % liquids.length],
    );
    liq.position.y = fillH / 2 + 0.003;
    liq.renderOrder = 1;
    tubeWrap.add(liq);

    group.add(tubeWrap);
  }

  return group;
}

export function createBunsenBurnerSetup(mats: LabMaterials, liquidMat: THREE.Material): THREE.Group {
  const group = new THREE.Group();

  // 1. Bunsen burner base
  const burnerBase = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.016, 20), mats.darkSteel);
  burnerBase.position.y = 0.008;
  burnerBase.castShadow = true;
  group.add(burnerBase);

  // Brass collar
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.013, 0.024, 14), mats.brass);
  collar.position.y = 0.028;
  group.add(collar);

  // Vertical barrel
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.009, 0.105, 14), mats.chrome);
  barrel.position.y = 0.088;
  barrel.castShadow = true;
  group.add(barrel);

  // Gas inlet tube + curved rubber hose
  const inlet = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.032, 10), mats.brass);
  inlet.rotation.z = Math.PI / 2;
  inlet.position.set(0.024, 0.022, 0);
  group.add(inlet);

  const hoseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.038, 0.022, 0),
    new THREE.Vector3(0.095, 0.014, -0.02),
    new THREE.Vector3(0.145, 0.009, -0.075),
    new THREE.Vector3(0.165, 0.009, -0.14),
  ]);
  const hose = new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 16, 0.0055, 8, false), mats.rubberBlack);
  group.add(hose);

  // 2. Tripod stand straddling the burner
  const tripodY = 0.195;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.0055, 10, 24), mats.darkSteel);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = tripodY;
  ring.castShadow = true;
  group.add(ring);

  const legGeo = new THREE.CylinderGeometry(0.0045, 0.0045, 0.205, 8);
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3 + 0.4;
    const legWrap = new THREE.Group();
    legWrap.rotation.y = a;
    const leg = new THREE.Mesh(legGeo, mats.darkSteel);
    leg.position.set(0.082, tripodY / 2, 0);
    leg.rotation.z = 0.11;
    leg.castShadow = true;
    legWrap.add(leg);
    group.add(legWrap);
  }

  // Wire gauze square on tripod
  const gauze = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.003, 0.135), mats.chrome);
  gauze.position.y = tripodY + 0.006;
  group.add(gauze);

  // Heating beaker resting on gauze
  const beaker = createBeaker(mats, 0.044, 0.115, liquidMat, 0.65, true);
  beaker.position.y = tripodY + 0.008;
  group.add(beaker);

  return group;
}

export function createRingStandWithBurette(
  mats: LabMaterials,
  flaskLiquidMat: THREE.Material,
): THREE.Group {
  const group = new THREE.Group();

  // Heavy cast-iron base
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.016, 0.22), mats.darkSteel);
  base.position.set(0, 0.008, 0);
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // Tall stainless steel rod
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0065, 0.56, 12), mats.chrome);
  rod.position.set(0, 0.296, -0.075);
  rod.castShadow = true;
  group.add(rod);

  // Bosshead clamp + horizontal clamp arm
  const boss = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.028, 0.026), mats.brass);
  boss.position.set(0, 0.39, -0.075);
  group.add(boss);

  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.09, 10), mats.chrome);
  arm.rotation.x = Math.PI / 2;
  arm.position.set(0, 0.39, -0.026);
  group.add(arm);

  // Burette clamp jaws
  const jawRing = new THREE.Mesh(new THREE.TorusGeometry(0.013, 0.0035, 8, 16, Math.PI * 1.5), mats.chrome);
  jawRing.rotation.x = Math.PI / 2;
  jawRing.position.set(0, 0.39, 0.025);
  group.add(jawRing);

  // Long graduated glass burette
  const burette = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.36, 16, 1, true), mats.glassGraduated);
  burette.position.set(0, 0.38, 0.025);
  burette.renderOrder = 3;
  group.add(burette);

  // Burette liquid column
  const burLiq = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.24, 12), mats.liquidBlue);
  burLiq.position.set(0, 0.33, 0.025);
  burLiq.renderOrder = 1;
  group.add(burLiq);

  // Stopcock & tip
  const stopcock = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.012, 0.012), mats.plasticBlue);
  stopcock.position.set(0, 0.195, 0.025);
  group.add(stopcock);

  const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.002, 0.035, 10), mats.glassClear);
  tip.position.set(0, 0.175, 0.025);
  tip.renderOrder = 3;
  group.add(tip);

  // Erlenmeyer flask beneath burette tip
  const flask = createErlenmeyerFlask(mats, 0.92, flaskLiquidMat, 0.48);
  flask.position.set(0, 0.016, 0.025);
  group.add(flask);

  return group;
}

export function createWashBottle(mats: LabMaterials): THREE.Group {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.125, 18), mats.acWhite);
  body.position.y = 0.0625;
  body.castShadow = true;
  group.add(body);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.019, 0.026, 14), mats.plasticBlue);
  cap.position.y = 0.138;
  group.add(cap);

  const nozzleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.15, 0),
    new THREE.Vector3(0, 0.185, 0.01),
    new THREE.Vector3(0, 0.175, 0.052),
  ]);
  const nozzle = new THREE.Mesh(new THREE.TubeGeometry(nozzleCurve, 10, 0.003, 8, false), mats.acWhite);
  group.add(nozzle);

  return group;
}

export function createPetriDishStack(mats: LabMaterials): THREE.Group {
  const group = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const y = i * 0.016;
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.013, 20), mats.glassClear);
    dish.position.y = y + 0.007;
    dish.renderOrder = 3;
    group.add(dish);

    const agar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 0.005, 18),
      i === 1 ? mats.liquidEmerald : mats.liquidAmber,
    );
    agar.position.y = y + 0.004;
    agar.renderOrder = 1;
    group.add(agar);
  }
  return group;
}

export function createLabNotebook(mats: LabMaterials): THREE.Group {
  const group = new THREE.Group();
  const cover = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.014, 0.28), mats.cabinetTeal);
  cover.position.y = 0.007;
  cover.castShadow = true;
  cover.receiveShadow = true;
  group.add(cover);

  const pages = new THREE.Mesh(new THREE.BoxGeometry(0.202, 0.01, 0.272), mats.acWhite);
  pages.position.set(0.003, 0.007, 0);
  group.add(pages);

  const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.0035, 0.14, 10), mats.plasticBlue);
  pen.rotation.x = Math.PI / 2;
  pen.rotation.z = 0.22;
  pen.position.set(0.06, 0.018, 0.02);
  group.add(pen);

  return group;
}

export function createSnakePlant(mats: LabMaterials): THREE.Group {
  const group = new THREE.Group();

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.082, 0.22, 18), mats.terracottaPot);
  pot.position.y = 0.11;
  pot.castShadow = true;
  pot.receiveShadow = true;
  group.add(pot);

  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.02, 16), mats.doorDarkFrame);
  soil.position.y = 0.205;
  group.add(soil);

  // Tapered vertical sword leaves
  const bladeGeo = new THREE.ConeGeometry(0.024, 0.42, 4);
  bladeGeo.scale(1, 1, 0.18);
  for (let i = 0; i < 11; i++) {
    const blade = new THREE.Mesh(bladeGeo, mats.plantLeaf);
    const angle = (i * Math.PI * 2) / 11;
    const rad = 0.025 + (i % 3) * 0.022;
    const scaleY = 0.72 + (i % 4) * 0.16;
    blade.scale.set(1, scaleY, 1);
    blade.position.set(Math.cos(angle) * rad, 0.2 + 0.21 * scaleY, Math.sin(angle) * rad);
    blade.rotation.y = -angle;
    blade.rotation.z = -0.06 - (i % 3) * 0.04;
    blade.castShadow = true;
    group.add(blade);
  }

  return group;
}

function wrapCanvasParagraph(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines && words.length > 0) {
    const last = lines[maxLines - 1];
    if (ctx.measureText(last).width > maxWidth - 18) {
      lines[maxLines - 1] = last.slice(0, Math.max(4, last.length - 3)) + '...';
    }
  }
  return lines;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function getCaseShortLabel(caseGroup: NomenclatureRule['caseGroup']): string {
  if (caseGroup === 'FORMULA WRITING') return 'FORMULA WRITING';
  if (caseGroup.startsWith('CASE A')) return 'CASE A · BINARY';
  return 'CASE B · COMPLEX';
}

function getBookAccentColor(rule: NomenclatureRule): string {
  return getRuleTheme(rule.id).primaryHex;
}

function drawPadlockIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  color: string,
  scale = 1,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3;
  // Closed shackle
  ctx.beginPath();
  ctx.arc(0, -5, 6, Math.PI, 0, false);
  ctx.stroke();
  // Lock body
  drawRoundedRectPath(ctx, -9, -4, 18, 15, 3);
  ctx.fill();
  ctx.restore();
}

function drawOpenPadlockIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  color: string,
  scale = 1,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3;
  // Open lifted shackle shifted right
  ctx.beginPath();
  ctx.arc(4, -7, 6, Math.PI, 0, false);
  ctx.stroke();
  // Lock body
  drawRoundedRectPath(ctx, -9, -4, 18, 15, 3);
  ctx.fill();
  ctx.restore();
}

function drawPassedCheckmarkIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  color: string,
  scale = 1,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#062e24';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-6.2, 0.4);
  ctx.lineTo(-1.5, 5.2);
  ctx.lineTo(6.8, -4.6);
  ctx.stroke();
  ctx.restore();
}

function drawBookLeftPage(
  ctx: CanvasRenderingContext2D,
  rule: NomenclatureRule,
  status: RuleLockStatus,
) {
  ctx.fillStyle = '#e4d3b0';
  ctx.fillRect(0, 0, 512, 640);

  // Spine shading
  const spineGrad = ctx.createLinearGradient(440, 0, 512, 0);
  spineGrad.addColorStop(0, 'rgba(70, 50, 28, 0)');
  spineGrad.addColorStop(1, 'rgba(70, 50, 28, 0.36)');
  ctx.fillStyle = spineGrad;
  ctx.fillRect(440, 0, 72, 640);

  ctx.strokeStyle = '#6f5938';
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, 476, 604);

  const theme = getRuleTheme(rule.id);
  const accentColor = status === 'passed' ? '#059669' : theme.primaryHex;

  // Colored top strip across book page so every rule book stands out visually
  ctx.fillStyle = accentColor;
  ctx.fillRect(18, 18, 476, 12);

  // Giant Order Number Badge
  drawRoundedRectPath(ctx, 34, 40, 94, 94, 18);
  ctx.fillStyle = accentColor;
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 58px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(rule.id), 81, 83);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  // Rule Order & Case Header
  ctx.fillStyle = accentColor;
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(`RULE #${rule.id}`, 144, 68);

  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 19px sans-serif';
  ctx.fillText(getCaseShortLabel(rule.caseGroup), 144, 102);

  const isLocked =
    status === 'locked-previous' ||
    status === 'locked-next-day' ||
    status === 'locked-sheet';

  // Status badge at top-right
  const badgeText =
    status === 'passed'
      ? 'PASSED ✓'
      : status === 'unlocked'
        ? 'OPEN'
        : status === 'locked-next-day'
          ? 'NEXT DAY'
          : status === 'locked-sheet'
            ? 'SHEET LOCK'
            : 'LOCKED';
  const badgeBg =
    status === 'passed'
      ? '#047857'
      : status === 'unlocked'
        ? '#0369a1'
        : status === 'locked-next-day'
          ? '#b45309'
          : status === 'locked-sheet'
            ? '#991b1b'
            : '#334155';
  drawRoundedRectPath(ctx, 346, 36, 132, 36, 10);
  ctx.fillStyle = badgeBg;
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, 412, 55);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  // Big Bold Rule Title
  ctx.fillStyle = '#020617';
  ctx.font = 'bold 34px sans-serif';
  const titleLines = wrapCanvasParagraph(ctx, rule.title, 438, 3);
  titleLines.forEach((line, i) => {
    ctx.fillText(line, 36, 178 + i * 42);
  });

  const dividerY = 190 + titleLines.length * 42;
  ctx.strokeStyle = '#8b734e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(36, dividerY);
  ctx.lineTo(476, dividerY);
  ctx.stroke();

  if (isLocked) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
    ctx.fillRect(0, 0, 512, 640);
    drawPadlockIcon(ctx, 256, dividerY + 120, '#334155', 2.4);
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('LOCKED BY TEACHER', 256, dividerY + 205);
    ctx.textAlign = 'left';
  } else {
    // HOW TO NAME or Steps summary
    ctx.fillStyle = '#7c2d12';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(
      rule.caseGroup === 'FORMULA WRITING' ? 'FORMULA WRITING:' : 'HOW TO NAME IT:',
      36,
      dividerY + 44,
    );

    ctx.fillStyle = '#020617';
    ctx.font = 'bold 24px sans-serif';
    const nameLines = wrapCanvasParagraph(ctx, rule.howToName, 438, 5);
    nameLines.forEach((line, i) => {
      ctx.fillText(line, 36, dividerY + 84 + i * 34);
    });
    if (status === 'passed') {
      drawPassedCheckmarkIcon(ctx, 444, 578, '#059669', 1.3);
    } else {
      drawOpenPadlockIcon(ctx, 444, 578, '#047857', 1.3);
    }
  }
}

function drawBookRightPage(
  ctx: CanvasRenderingContext2D,
  rule: NomenclatureRule,
  status: RuleLockStatus,
) {
  ctx.fillStyle = '#e4d3b0';
  ctx.fillRect(0, 0, 512, 640);

  const spineGrad = ctx.createLinearGradient(0, 0, 72, 0);
  spineGrad.addColorStop(1, 'rgba(70, 50, 28, 0)');
  spineGrad.addColorStop(0, 'rgba(70, 50, 28, 0.36)');
  ctx.fillStyle = spineGrad;
  ctx.fillRect(0, 0, 72, 640);

  ctx.strokeStyle = '#6f5938';
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, 476, 604);

  const accentColor = getBookAccentColor(rule);
  ctx.fillStyle = accentColor;
  ctx.fillRect(18, 18, 476, 12);

  const isLocked =
    status === 'locked-previous' ||
    status === 'locked-next-day' ||
    status === 'locked-sheet';

  if (isLocked) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
    ctx.fillRect(0, 0, 512, 640);
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`RULE #${rule.id}`, 256, 190);
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('This rule is locked', 256, 260);
    ctx.fillText('by your teacher.', 256, 294);
    ctx.textAlign = 'left';
    return;
  }

  ctx.fillStyle = accentColor;
  ctx.font = 'bold 25px sans-serif';
  ctx.fillText(`RULE #${rule.id} · READ & EXAMPLES`, 36, 68);

  ctx.fillStyle = '#115e59';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('HOW TO READ IT:', 36, 116);

  ctx.fillStyle = '#020617';
  ctx.font = 'bold 24px sans-serif';
  const readLines = wrapCanvasParagraph(ctx, rule.howToRead, 438, 4);
  readLines.forEach((line, i) => {
    ctx.fillText(line, 36, 156 + i * 34);
  });

  const exHeaderY = 180 + readLines.length * 34;
  ctx.fillStyle = '#075985';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('EXAMPLES:', 36, exHeaderY);

  const exampleEntries =
    rule.examples.length > 0
      ? rule.examples.slice(0, 3).map((ex) => `${ex.formula} = ${ex.name}`)
      : (rule.crissCrossExamples ?? [])
          .slice(0, 3)
          .map((ex) => `${ex.cation} + ${ex.anion} -> ${ex.finalFormula}`);

  ctx.fillStyle = '#020617';
  ctx.font = 'bold 26px sans-serif';
  let cursorY = exHeaderY + 44;
  exampleEntries.forEach((entry) => {
    const wrapped = wrapCanvasParagraph(ctx, entry, 438, 2);
    wrapped.forEach((line) => {
      ctx.fillText(line, 36, cursorY);
      cursorY += 34;
    });
    cursorY += 10;
  });

  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('Tap book or title to open rule', 36, 594);
}

export interface OpenRuleBookHandle {
  group: THREE.Group;
  hitMeshes: THREE.Mesh[];
  setLockStatus: (status: RuleLockStatus) => void;
}

/**
 * Open hardcover chemistry Rule Book for a single rule, resting on a tilted wooden cradle
 * angled toward the viewer with large order number and readable lettering.
 */
export function createOpenRuleBook(
  rule: NomenclatureRule,
  mats: LabMaterials,
  anisotropy: number,
  onTrackTexture: (tex: THREE.Texture) => void,
  onTrackMaterial: (mat: THREE.Material) => void,
  initialStatus: RuleLockStatus = rule.id === 1 ? 'unlocked' : 'locked-previous',
): OpenRuleBookHandle {
  const group = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];

  // 1. Wooden lectern cradle base + angled easel board + catch ledge
  const standBase = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.016, 0.28), mats.woodSeat);
  standBase.position.y = 0.008;
  standBase.castShadow = true;
  standBase.receiveShadow = true;
  group.add(standBase);

  const supportWedge = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.095, 0.08), mats.woodSeat);
  supportWedge.position.set(0, 0.055, -0.075);
  supportWedge.castShadow = true;
  group.add(supportWedge);

  const tiltedGroup = new THREE.Group();
  tiltedGroup.position.set(0, 0.072, 0.01);
  tiltedGroup.rotation.x = 0.52; // ~30 deg tilt facing viewer clearly

  const easelBoard = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.016, 0.34), mats.woodSeat);
  easelBoard.castShadow = true;
  easelBoard.receiveShadow = true;
  tiltedGroup.add(easelBoard);

  const frontLip = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.036, 0.018), mats.woodSeat);
  frontLip.position.set(0, 0.016, 0.165);
  frontLip.castShadow = true;
  tiltedGroup.add(frontLip);

  // 2. Open book spine & leather cover boards (color-coded per rule)
  const theme = getRuleTheme(rule.id);
  const coverMat = new THREE.MeshStandardMaterial({
    color: theme.coverHex,
    roughness: 0.5,
    metalness: 0.12,
  });
  onTrackMaterial(coverMat);

  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.315, 14), coverMat);
  spine.rotation.x = Math.PI / 2;
  spine.position.set(0, 0.018, 0);
  tiltedGroup.add(spine);

  const leftCanvas = document.createElement('canvas');
  leftCanvas.width = 512;
  leftCanvas.height = 640;
  const leftCtx = leftCanvas.getContext('2d')!;
  drawBookLeftPage(leftCtx, rule, initialStatus);
  const leftTex = new THREE.CanvasTexture(leftCanvas);
  leftTex.colorSpace = THREE.SRGBColorSpace;
  leftTex.anisotropy = anisotropy;
  leftTex.needsUpdate = true;

  const rightCanvas = document.createElement('canvas');
  rightCanvas.width = 512;
  rightCanvas.height = 640;
  const rightCtx = rightCanvas.getContext('2d')!;
  drawBookRightPage(rightCtx, rule, initialStatus);
  const rightTex = new THREE.CanvasTexture(rightCanvas);
  rightTex.colorSpace = THREE.SRGBColorSpace;
  rightTex.anisotropy = anisotropy;
  rightTex.needsUpdate = true;
  onTrackTexture(leftTex);
  onTrackTexture(rightTex);

  const leftPageMat = new THREE.MeshStandardMaterial({ map: leftTex, roughness: 0.88, metalness: 0 });
  const rightPageMat = new THREE.MeshStandardMaterial({ map: rightTex, roughness: 0.88, metalness: 0 });
  const pageBlockMat = new THREE.MeshStandardMaterial({ color: 0xefe5cf, roughness: 0.88 });
  onTrackMaterial(leftPageMat);
  onTrackMaterial(rightPageMat);
  onTrackMaterial(pageBlockMat);

  for (const side of [-1, 1] as const) {
    const wing = new THREE.Group();
    wing.position.set(side * 0.011, 0.02, 0);
    wing.rotation.z = side * -0.08; // gentle open V-spread

    const cover = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.01, 0.32), coverMat);
    cover.position.set(side * 0.115, 0, 0);
    cover.castShadow = true;
    wing.add(cover);

    const pages = new THREE.Mesh(new THREE.BoxGeometry(0.214, 0.022, 0.304), pageBlockMat);
    pages.position.set(side * 0.112, 0.015, 0);
    pages.castShadow = true;
    pages.receiveShadow = true;
    wing.add(pages);

    const pageFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.21, 0.298),
      side === -1 ? leftPageMat : rightPageMat,
    );
    pageFace.rotation.x = -Math.PI / 2;
    pageFace.position.set(side * 0.112, 0.0268, 0);
    pageFace.userData.ruleId = rule.id;
    wing.add(pageFace);
    hitMeshes.push(pageFace);

    tiltedGroup.add(wing);
  }

  // 3. Satin bookmark ribbon draped from spine matching rule color
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: theme.hex,
    roughness: 0.42,
    metalness: 0.08,
  });
  onTrackMaterial(ribbonMat);
  const ribbon = new THREE.Mesh(
    new THREE.BoxGeometry(0.016, 0.003, 0.21),
    ribbonMat,
  );
  ribbon.position.set(0.018, 0.043, 0.075);
  ribbon.rotation.y = 0.08;
  tiltedGroup.add(ribbon);

  group.add(tiltedGroup);

  let currentStatus: RuleLockStatus = initialStatus;

  return {
    group,
    hitMeshes,
    setLockStatus: (status: RuleLockStatus) => {
      if (status === currentStatus) return;
      currentStatus = status;
      drawBookLeftPage(leftCtx, rule, status);
      drawBookRightPage(rightCtx, rule, status);
      leftTex.needsUpdate = true;
      rightTex.needsUpdate = true;
    },
  };
}

export interface FloatingRuleLabelHandle {
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  basePosition: THREE.Vector3;
  phase: number;
  setVisualState: (status: RuleLockStatus, isSelected: boolean) => void;
  dispose: () => void;
}

function drawLabelCardCanvas(
  ctx: CanvasRenderingContext2D,
  ruleId: number,
  title: string,
  caseGroup: NomenclatureRule['caseGroup'],
  status: RuleLockStatus,
  isSelected: boolean,
) {
  ctx.clearRect(0, 0, 640, 216);

  const theme = getRuleTheme(ruleId);
  const isLeftTable = ruleId <= 4;
  const isLocked =
    status === 'locked-previous' ||
    status === 'locked-next-day' ||
    status === 'locked-sheet';

  drawRoundedRectPath(ctx, 8, 8, 624, 200, 24);
  if (isSelected) {
    ctx.fillStyle = 'rgba(42, 34, 12, 0.98)';
  } else if (status === 'passed') {
    ctx.fillStyle = 'rgba(6, 46, 36, 0.97)';
  } else {
    ctx.fillStyle = theme.cardRgba;
  }
  ctx.fill();

  // Bright top color ribbon inside card for immediate visual pop
  ctx.save();
  drawRoundedRectPath(ctx, 8, 8, 624, 200, 24);
  ctx.clip();
  ctx.fillStyle = isSelected ? '#fbbf24' : status === 'passed' ? '#10b981' : theme.primaryHex;
  ctx.fillRect(8, 8, 624, 14);
  ctx.restore();

  ctx.lineWidth = isSelected ? 7.5 : 5;
  if (isSelected) {
    ctx.strokeStyle = '#fbbf24';
  } else if (status === 'passed') {
    ctx.strokeStyle = '#34d399';
  } else if (status === 'locked-next-day') {
    ctx.strokeStyle = '#fbbf24';
  } else {
    ctx.strokeStyle = theme.lightHex;
  }
  ctx.stroke();

  // Prominent Order Number Badge (1-8) in vivid rule color
  drawRoundedRectPath(ctx, 26, 48, 108, 122, 18);
  if (isSelected) {
    ctx.fillStyle = '#fbbf24';
  } else if (status === 'passed') {
    ctx.fillStyle = '#059669';
  } else {
    ctx.fillStyle = theme.primaryHex;
  }
  ctx.fill();

  ctx.fillStyle = isSelected ? '#0f172a' : '#ffffff';
  ctx.font = 'bold 64px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(ruleId), 80, 111);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  // Case kicker + status text
  const tableText = isLeftTable ? 'LEFT TABLE' : 'RIGHT TABLE';
  const statusSuffix =
    status === 'passed'
      ? 'PASSED ✓'
      : status === 'unlocked'
        ? 'OPEN'
        : status === 'locked-next-day'
          ? 'WAIT NEXT DAY'
          : status === 'locked-sheet'
            ? 'LOCKED'
            : 'LOCKED';

  ctx.fillStyle = isSelected
    ? '#fde68a'
    : status === 'passed'
      ? '#6ee7b7'
      : status === 'locked-next-day'
        ? '#fcd34d'
        : theme.lightHex;
  ctx.font = 'bold 21px sans-serif';
  ctx.fillText(`RULE ${ruleId} · ${tableText} · ${statusSuffix}`, 152, 58);

  if (isLocked) {
    drawPadlockIcon(
      ctx,
      594,
      48,
      status === 'locked-next-day' ? '#fbbf24' : '#f87171',
      1.1,
    );
  } else if (status === 'passed') {
    drawPassedCheckmarkIcon(
      ctx,
      594,
      48,
      '#34d399',
      1.15,
    );
  } else {
    drawOpenPadlockIcon(
      ctx,
      594,
      48,
      '#34d399',
      1.1,
    );
  }

  // Big bold readable white letters wrapped cleanly across max 2 lines
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px sans-serif';
  const lines = wrapCanvasParagraph(ctx, title, 456, 2);
  if (lines.length === 1) {
    ctx.fillText(lines[0], 152, 128);
  } else {
    ctx.fillText(lines[0], 152, 110);
    ctx.fillText(lines[1], 152, 156);
  }
}

function createSoftGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 32, 4, 64, 32, 60);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.75)');
  grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.25)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createFloatingRuleLabel(
  ruleId: number,
  title: string,
  caseGroup: NomenclatureRule['caseGroup'],
  position: THREE.Vector3,
  phase: number,
  anisotropy: number,
  baseScale = 1.0,
  initialStatus: RuleLockStatus = ruleId === 1 ? 'unlocked' : 'locked-previous',
): FloatingRuleLabelHandle {
  const group = new THREE.Group();
  group.position.copy(position);
  group.scale.setScalar(baseScale);

  const cardCanvas = document.createElement('canvas');
  cardCanvas.width = 640;
  cardCanvas.height = 216;
  const cardCtx = cardCanvas.getContext('2d')!;
  drawLabelCardCanvas(cardCtx, ruleId, title, caseGroup, initialStatus, false);

  const cardTex = new THREE.CanvasTexture(cardCanvas);
  cardTex.colorSpace = THREE.SRGBColorSpace;
  cardTex.anisotropy = anisotropy;
  cardTex.needsUpdate = true;

  const glowTex = createSoftGlowTexture();

  const theme = getRuleTheme(ruleId);
  const getGlowParams = (status: RuleLockStatus, isSelected: boolean) => {
    if (isSelected) return { color: 0xfbbf24, opacity: 0.92 };
    if (status === 'passed') return { color: 0x10b981, opacity: 0.72 };
    if (status === 'locked-next-day') return { color: 0xf59e0b, opacity: 0.5 };
    if (status === 'locked-previous' || status === 'locked-sheet') {
      return { color: theme.hex, opacity: 0.36 };
    }
    return { color: theme.hex, opacity: 0.68 };
  };

  const initGlow = getGlowParams(initialStatus, false);
  const glowMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: initGlow.color,
    transparent: true,
    opacity: initGlow.opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const glowMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.22), glowMat);
  glowMesh.position.z = -0.008;
  glowMesh.renderOrder = 4;
  group.add(glowMesh);

  const cardMat = new THREE.MeshBasicMaterial({
    map: cardTex,
    transparent: true,
    depthWrite: true,
  });
  const hitMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.148), cardMat);
  hitMesh.userData.ruleId = ruleId;
  hitMesh.renderOrder = 5;
  group.add(hitMesh);

  let currentStatus: RuleLockStatus = initialStatus;
  let currentSelected = false;

  return {
    group,
    hitMesh,
    basePosition: position.clone(),
    phase,
    setVisualState: (status: RuleLockStatus, isSelected: boolean) => {
      if (status !== currentStatus || isSelected !== currentSelected) {
        currentStatus = status;
        currentSelected = isSelected;
        drawLabelCardCanvas(cardCtx, ruleId, title, caseGroup, status, isSelected);
        cardTex.needsUpdate = true;
        const glow = getGlowParams(status, isSelected);
        glowMat.color.setHex(glow.color);
        glowMat.opacity = glow.opacity;
        group.scale.setScalar(baseScale * (isSelected ? 1.12 : 1.0));
      }
    },
    dispose: () => {
      cardTex.dispose();
      glowTex.dispose();
      glowMat.dispose();
      cardMat.dispose();
      glowMesh.geometry.dispose();
      hitMesh.geometry.dispose();
    },
  };
}

export interface DrNomenHandle {
  group: THREE.Group;
  nameplateGroup: THREE.Group;
  nameplateBaseY: number;
  hitMeshes: THREE.Mesh[];
  dispose: () => void;
}

/**
 * Flood-fills connected near-white background pixels starting from image borders
 * so the exterior white backdrop becomes transparent while keeping Dr. Nomen's
 * white lab coat, hair, and mustache opaque. Keeps canvas dimensions fixed.
 */
function drawCutoutToCanvas(img: HTMLImageElement, canvas: HTMLCanvasElement): void {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return;

  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const total = w * h;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isBg = (idx: number) => {
    const p = idx * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const maxDiff = Math.max(Math.abs(r - g), Math.abs(g - b), Math.abs(r - b));
    return r > 224 && g > 224 && b > 224 && maxDiff < 24;
  };

  const pushIfBg = (x: number, y: number) => {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    const idx = y * w + x;
    if (visited[idx]) return;
    if (isBg(idx)) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    pushIfBg(x, 0);
    pushIfBg(x, h - 1);
  }
  for (let y = 1; y < h - 1; y++) {
    pushIfBg(0, y);
    pushIfBg(w - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    data[idx * 4 + 3] = 0;
    const x = idx % w;
    const y = (idx - x) / w;
    pushIfBg(x - 1, y);
    pushIfBg(x + 1, y);
    pushIfBg(x, y - 1);
    pushIfBg(x, y + 1);
  }

  // Soften 1px fringe bordering the removed exterior background
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      if (visited[idx]) continue;
      if (
        visited[idx - 1] ||
        visited[idx + 1] ||
        visited[idx - w] ||
        visited[idx + w]
      ) {
        const p = idx * 4;
        if (data[p] > 205 && data[p + 1] > 205 && data[p + 2] > 205) {
          data[p + 3] = Math.min(data[p + 3], 110);
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
}

export function createDrNomenTeacher(
  mats: LabMaterials,
  anisotropy: number,
): DrNomenHandle {
  const group = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];

  // Floor contact shadow under Dr. Nomen
  group.add(createShadowDisc(mats, 0.56));

  // Teacher portrait texture loaded from public asset onto fixed 512x640 canvas
  const portraitCanvas = document.createElement('canvas');
  portraitCanvas.width = 512;
  portraitCanvas.height = 640;
  const pCtx = portraitCanvas.getContext('2d')!;
  pCtx.clearRect(0, 0, 512, 640);

  const portraitTex = new THREE.CanvasTexture(portraitCanvas);
  portraitTex.colorSpace = THREE.SRGBColorSpace;
  portraitTex.anisotropy = anisotropy;
  portraitTex.wrapS = THREE.ClampToEdgeWrapping;
  portraitTex.wrapT = THREE.ClampToEdgeWrapping;
  portraitTex.needsUpdate = true;

  const portraitMat = new THREE.MeshBasicMaterial({
    map: portraitTex,
    transparent: true,
    alphaTest: 0.12,
    side: THREE.DoubleSide,
  });

  const teacherHeight = 1.72;
  const baseAspect = 512 / 640; // 0.8
  const portraitGeo = new THREE.PlaneGeometry(teacherHeight * baseAspect, teacherHeight);
  const portraitMesh = new THREE.Mesh(portraitGeo, portraitMat);
  portraitMesh.position.set(0, teacherHeight / 2 + 0.02, 0);
  portraitMesh.userData.interactiveType = 'dr-nomen';
  group.add(portraitMesh);
  hitMeshes.push(portraitMesh);

  let disposed = false;
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    if (disposed) return;
    drawCutoutToCanvas(img, portraitCanvas);
    const naturalAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
    portraitMesh.scale.x = naturalAspect / baseAspect;
    portraitTex.needsUpdate = true;
  };
  const offlineAssets = (
    window as unknown as { __OFFLINE_ASSETS__?: { drNomen?: string } }
  ).__OFFLINE_ASSETS__;
  img.src =
    window.location.protocol === 'file:' && offlineAssets?.drNomen
      ? offlineAssets.drNomen
      : offlineAssets?.drNomen || '/assets/aistudio/image_0dcc7996.png';

  // Floating nameplate above Dr. Nomen ("Dr. Nomen · Tap to Ask")
  const nameCanvas = document.createElement('canvas');
  nameCanvas.width = 560;
  nameCanvas.height = 148;
  const nCtx = nameCanvas.getContext('2d')!;
  drawRoundedRectPath(nCtx, 8, 8, 544, 132, 22);
  nCtx.fillStyle = 'rgba(15, 23, 42, 0.95)';
  nCtx.fill();
  nCtx.lineWidth = 5;
  nCtx.strokeStyle = '#38bdf8';
  nCtx.stroke();

  drawRoundedRectPath(nCtx, 24, 28, 128, 34, 10);
  nCtx.fillStyle = '#0284c7';
  nCtx.fill();
  nCtx.fillStyle = '#ffffff';
  nCtx.font = 'bold 18px sans-serif';
  nCtx.textAlign = 'center';
  nCtx.textBaseline = 'middle';
  nCtx.fillText('TEACHER', 88, 46);
  nCtx.textAlign = 'left';
  nCtx.textBaseline = 'alphabetic';

  nCtx.fillStyle = '#7dd3fc';
  nCtx.font = 'bold 20px sans-serif';
  nCtx.fillText('CHEMISTRY INSTRUCTOR', 168, 52);

  nCtx.fillStyle = '#ffffff';
  nCtx.font = 'bold 38px sans-serif';
  nCtx.fillText('Dr. Nomen · Tap to Ask', 26, 110);

  const nameTex = new THREE.CanvasTexture(nameCanvas);
  nameTex.colorSpace = THREE.SRGBColorSpace;
  nameTex.anisotropy = anisotropy;
  nameTex.needsUpdate = true;

  const glowTex = createSoftGlowTexture();
  const glowMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const glowMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.34), glowMat);
  glowMesh.position.z = -0.008;
  glowMesh.renderOrder = 4;

  const nameMat = new THREE.MeshBasicMaterial({
    map: nameTex,
    transparent: true,
    depthWrite: true,
  });
  const nameHitMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.26), nameMat);
  nameHitMesh.userData.interactiveType = 'dr-nomen';
  nameHitMesh.renderOrder = 5;
  hitMeshes.push(nameHitMesh);

  const nameplateBaseY = 1.94;
  const nameplateGroup = new THREE.Group();
  nameplateGroup.position.set(0, nameplateBaseY, 0.04);
  nameplateGroup.add(glowMesh, nameHitMesh);
  group.add(nameplateGroup);

  return {
    group,
    nameplateGroup,
    nameplateBaseY,
    hitMeshes,
    dispose: () => {
      disposed = true;
      portraitTex.dispose();
      portraitMat.dispose();
      nameTex.dispose();
      nameMat.dispose();
      glowTex.dispose();
      glowMat.dispose();
      glowMesh.geometry.dispose();
      nameHitMesh.geometry.dispose();
    },
  };
}

export interface LabStudentHandle {
  student: LabStudent;
  group: THREE.Group;
  dispose: () => void;
}

export function createLabStudent(
  student: LabStudent,
  mats: LabMaterials,
): LabStudentHandle {
  const group = new THREE.Group();
  group.position.set(student.position[0], student.position[1], student.position[2]);
  group.rotation.y = student.rotationY;

  const ownedMaterials: THREE.Material[] = [];

  const shirtMat = new THREE.MeshStandardMaterial({
    color: student.shirtHex,
    roughness: 0.65,
    metalness: 0.02,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: student.skinHex,
    roughness: 0.58,
    metalness: 0.0,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: student.hairHex,
    roughness: 0.72,
    metalness: 0.04,
  });
  const goggleFrameMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    roughness: 0.35,
    metalness: 0.1,
  });
  ownedMaterials.push(shirtMat, skinMat, hairMat, goggleFrameMat);

  // Pelvis seated on stool top (y = 0.62)
  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.1, 0.22), mats.darkSteel);
  pelvis.position.set(0, 0.67, 0.01);
  pelvis.castShadow = true;
  group.add(pelvis);

  // Legs bent forward toward table (+Z local)
  const thighGeo = new THREE.CylinderGeometry(0.056, 0.048, 0.28, 12);
  const shinGeo = new THREE.CylinderGeometry(0.044, 0.036, 0.36, 12);
  const shoeGeo = new THREE.BoxGeometry(0.085, 0.05, 0.16);
  for (const side of [-1, 1]) {
    const thigh = new THREE.Mesh(thighGeo, mats.darkSteel);
    thigh.rotation.x = Math.PI / 2 - 0.12;
    thigh.position.set(side * 0.075, 0.64, 0.15);
    thigh.castShadow = true;
    group.add(thigh);

    const shin = new THREE.Mesh(shinGeo, mats.darkSteel);
    shin.position.set(side * 0.075, 0.44, 0.27);
    shin.castShadow = true;
    group.add(shin);

    const shoe = new THREE.Mesh(shoeGeo, mats.rubberBlack);
    shoe.position.set(side * 0.075, 0.25, 0.31);
    shoe.castShadow = true;
    group.add(shoe);
  }

  // Colored shirt chest + white lab coat panels & collar
  const shirt = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.38, 0.17), shirtMat);
  shirt.position.set(0, 0.91, 0.015);
  shirt.castShadow = true;
  group.add(shirt);

  const coatBack = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.44, 0.12), mats.acWhite);
  coatBack.position.set(0, 0.89, -0.04);
  coatBack.castShadow = true;
  group.add(coatBack);

  for (const side of [-1, 1]) {
    const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.43, 0.11), mats.acWhite);
    lapel.position.set(side * 0.105, 0.89, 0.05);
    lapel.castShadow = true;
    group.add(lapel);

    // Coat sleeve upper arm + forearm resting forward toward desk
    const upperArm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.044, 0.04, 0.22, 12),
      mats.acWhite,
    );
    upperArm.rotation.x = -0.35;
    upperArm.rotation.z = side * -0.14;
    upperArm.position.set(side * 0.18, 0.96, 0.05);
    upperArm.castShadow = true;
    group.add(upperArm);

    const forearm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.033, 0.24, 12),
      mats.acWhite,
    );
    forearm.rotation.x = Math.PI / 2 - 0.14;
    forearm.position.set(side * 0.15, 0.88, 0.2);
    forearm.castShadow = true;
    group.add(forearm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), skinMat);
    hand.position.set(side * 0.12, 0.90, 0.32);
    group.add(hand);
  }

  // Neck, Head, Hair & Safety Goggles
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.08, 12), skinMat);
  neck.position.set(0, 1.13, 0.01);
  group.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 18, 16), skinMat);
  head.position.set(0, 1.24, 0.02);
  head.castShadow = true;
  group.add(head);

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.112, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat,
  );
  hairCap.position.set(0, 1.255, 0.005);
  hairCap.rotation.x = -0.25;
  group.add(hairCap);

  if (student.hasPonytail) {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 12), hairMat);
    bun.position.set(0, 1.24, -0.11);
    group.add(bun);
  }

  // Safety goggles across eyes
  const goggleFrame = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.042, 0.028), goggleFrameMat);
  goggleFrame.position.set(0, 1.25, 0.112);
  group.add(goggleFrame);

  const goggleLens = new THREE.Mesh(new THREE.BoxGeometry(0.132, 0.032, 0.01), mats.glassWindow);
  goggleLens.position.set(0, 1.25, 0.125);
  group.add(goggleLens);

  return {
    student,
    group,
    dispose: () => {
      ownedMaterials.forEach((m) => m.dispose());
    },
  };
}

export interface AssessmentTableHandle {
  group: THREE.Group;
  nameplateGroup: THREE.Group;
  nameplateBaseY: number;
  hitMeshes: THREE.Mesh[];
  dispose: () => void;
}

/**
 * Dedicated Assessment Table positioned at the back of the central aisle (facing -Z toward the viewer).
 * Features a tiled lab counter, stools behind it, colored quiz packets, upright assessment board,
 * and a floating bobbing label ("BACK TABLE · ASSESSMENT STATION · Tap for Quizzes 1–8").
 */
export function createAssessmentTableStation(
  mats: LabMaterials,
  anisotropy: number,
): AssessmentTableHandle {
  const group = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];
  const ownedTextures: THREE.Texture[] = [];
  const ownedMaterials: THREE.Material[] = [];

  const tableW = 1.9;
  const tableD = 0.84;
  const totalH = 0.86;
  const topThickness = 0.08;
  const plinthH = 0.08;
  const bodyH = totalH - topThickness - plinthH;
  const bodyW = tableW - 0.14;
  const bodyD = tableD - 0.12;

  // 1. Pedestal base + teal front cabinet doors facing the aisle (-Z)
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(bodyW - 0.04, plinthH, bodyD - 0.04),
    mats.baseboardGrey,
  );
  plinth.position.y = plinthH / 2;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  const body = new THREE.Mesh(new THREE.BoxGeometry(bodyW, bodyH, bodyD), mats.benchBaseCream);
  body.position.y = plinthH + bodyH / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  for (const sx of [-0.55, 0, 0.55]) {
    const door = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, bodyH - 0.12, 0.018),
      mats.cabinetTeal,
    );
    door.position.set(sx, plinthH + bodyH / 2, -bodyD / 2 - 0.008);
    group.add(door);

    const pull = new THREE.Mesh(
      new THREE.BoxGeometry(0.016, 0.08, 0.018),
      mats.chrome,
    );
    pull.position.set(sx + 0.17, plinthH + bodyH * 0.62, -bodyD / 2 - 0.02);
    group.add(pull);
  }

  // Tiled countertop
  const top = new THREE.Mesh(
    new THREE.BoxGeometry(tableW, topThickness, tableD),
    mats.benchTileTop,
  );
  top.position.y = totalH - topThickness / 2;
  top.castShadow = true;
  top.receiveShadow = true;
  group.add(top);

  // Two lab stools tucked behind the assessment table (+Z side)
  for (const sx of [-0.48, 0.48]) {
    const stool = createLabStool(mats);
    stool.position.set(sx, 0, tableD / 2 + 0.18);
    group.add(stool);
  }

  // 2. Upright angled Assessment Station Display Board on center of table
  const boardCanvas = document.createElement('canvas');
  boardCanvas.width = 768;
  boardCanvas.height = 420;
  const bCtx = boardCanvas.getContext('2d')!;
  bCtx.fillStyle = '#0f172a';
  bCtx.fillRect(0, 0, 768, 420);
  bCtx.strokeStyle = '#38bdf8';
  bCtx.lineWidth = 10;
  bCtx.strokeRect(10, 10, 748, 400);

  bCtx.fillStyle = '#0284c7';
  bCtx.fillRect(24, 24, 720, 74);
  bCtx.fillStyle = '#ffffff';
  bCtx.font = 'bold 34px sans-serif';
  bCtx.textAlign = 'center';
  bCtx.textBaseline = 'middle';
  bCtx.fillText('ASSESSMENT STATION (BACK TABLE)', 384, 61);

  bCtx.fillStyle = '#fde68a';
  bCtx.font = 'bold 28px sans-serif';
  bCtx.fillText('5-Item Quizzes for Rules 1–8', 384, 152);

  bCtx.fillStyle = '#e2e8f0';
  bCtx.font = '24px sans-serif';
  bCtx.fillText('Rule locks sync directly with your Teacher Google Sheet', 384, 212);

  // Color swatches for Rules 1-8
  const swatchColors = [
    '#0284c7',
    '#0891b2',
    '#7c3aed',
    '#be185d',
    '#ea580c',
    '#0d9488',
    '#4338ca',
    '#b45309',
  ];
  swatchColors.forEach((hex, idx) => {
    const bx = 78 + idx * 78;
    drawRoundedRectPath(bCtx, bx, 260, 62, 62, 12);
    bCtx.fillStyle = hex;
    bCtx.fill();
    bCtx.fillStyle = '#ffffff';
    bCtx.font = 'bold 30px sans-serif';
    bCtx.fillText(String(idx + 1), bx + 31, 293);
  });

  bCtx.fillStyle = '#6ee7b7';
  bCtx.font = 'bold 26px sans-serif';
  bCtx.fillText('Tap this table to open Assessments', 384, 368);

  const boardTex = new THREE.CanvasTexture(boardCanvas);
  boardTex.colorSpace = THREE.SRGBColorSpace;
  boardTex.anisotropy = anisotropy;
  boardTex.needsUpdate = true;
  ownedTextures.push(boardTex);

  const boardMat = new THREE.MeshStandardMaterial({
    map: boardTex,
    roughness: 0.35,
    metalness: 0.05,
  });
  ownedMaterials.push(boardMat);

  const standGroup = new THREE.Group();
  standGroup.position.set(0, totalH, 0.04);
  // Facing -Z (rotated Math.PI around Y so front plane faces -Z)
  standGroup.rotation.y = Math.PI;

  const easelBack = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.54, 0.03), mats.darkSteel);
  easelBack.position.set(0, 0.3, 0);
  easelBack.rotation.x = -0.18;
  easelBack.castShadow = true;
  standGroup.add(easelBack);

  const boardFace = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.49), boardMat);
  boardFace.position.set(0, 0.3, 0.018);
  boardFace.rotation.x = -0.18;
  boardFace.userData.interactiveType = 'assessment-table';
  standGroup.add(boardFace);
  hitMeshes.push(boardFace);

  group.add(standGroup);

  // 3. Two neat quiz clipboard / folder stacks flanking the board
  for (const fx of [-0.64, 0.64]) {
    const folder = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.025, 0.34),
      fx < 0 ? mats.plasticBlue : mats.woodSeat,
    );
    folder.position.set(fx, totalH + 0.014, -0.06);
    folder.rotation.y = fx < 0 ? 0.14 : -0.18;
    folder.castShadow = true;
    folder.userData.interactiveType = 'assessment-table';
    group.add(folder);
    hitMeshes.push(folder);

    const paper = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.008, 0.28), mats.acWhite);
    paper.position.set(fx, totalH + 0.03, -0.06);
    paper.rotation.y = fx < 0 ? 0.14 : -0.18;
    paper.userData.interactiveType = 'assessment-table';
    group.add(paper);
    hitMeshes.push(paper);
  }

  // Invisible tabletop hit plane for forgiving tapping
  const topHitMat = new THREE.MeshBasicMaterial({ visible: false });
  ownedMaterials.push(topHitMat);
  const topHit = new THREE.Mesh(new THREE.BoxGeometry(tableW, 0.32, tableD), topHitMat);
  topHit.position.set(0, totalH + 0.16, 0);
  topHit.userData.interactiveType = 'assessment-table';
  group.add(topHit);
  hitMeshes.push(topHit);

  // 4. Floating glowing billboard label above the Back Assessment Table
  const nameCanvas = document.createElement('canvas');
  nameCanvas.width = 640;
  nameCanvas.height = 160;
  const nCtx = nameCanvas.getContext('2d')!;
  drawRoundedRectPath(nCtx, 8, 8, 624, 144, 24);
  nCtx.fillStyle = 'rgba(15, 23, 42, 0.96)';
  nCtx.fill();
  nCtx.lineWidth = 5;
  nCtx.strokeStyle = '#fbbf24';
  nCtx.stroke();

  drawRoundedRectPath(nCtx, 26, 28, 178, 36, 10);
  nCtx.fillStyle = '#d97706';
  nCtx.fill();
  nCtx.fillStyle = '#ffffff';
  nCtx.font = 'bold 19px sans-serif';
  nCtx.textAlign = 'center';
  nCtx.textBaseline = 'middle';
  nCtx.fillText('BACK TABLE', 115, 47);
  nCtx.textAlign = 'left';
  nCtx.textBaseline = 'alphabetic';

  nCtx.fillStyle = '#fde68a';
  nCtx.font = 'bold 20px sans-serif';
  nCtx.fillText('ASSESSMENT STATION', 220, 53);

  nCtx.fillStyle = '#ffffff';
  nCtx.font = 'bold 34px sans-serif';
  nCtx.fillText('Tap for Quizzes (Rules 1–8)', 28, 118);

  const nameTex = new THREE.CanvasTexture(nameCanvas);
  nameTex.colorSpace = THREE.SRGBColorSpace;
  nameTex.anisotropy = anisotropy;
  nameTex.needsUpdate = true;
  ownedTextures.push(nameTex);

  const glowTex = createSoftGlowTexture();
  ownedTextures.push(glowTex);

  const glowMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.62,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  ownedMaterials.push(glowMat);

  const glowMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.38), glowMat);
  glowMesh.position.z = -0.008;
  glowMesh.renderOrder = 4;

  const nameMat = new THREE.MeshBasicMaterial({
    map: nameTex,
    transparent: true,
    depthWrite: true,
  });
  ownedMaterials.push(nameMat);

  const nameHitMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 0.29), nameMat);
  nameHitMesh.userData.interactiveType = 'assessment-table';
  nameHitMesh.renderOrder = 5;
  hitMeshes.push(nameHitMesh);

  const nameplateBaseY = 1.72;
  const nameplateGroup = new THREE.Group();
  nameplateGroup.position.set(0, nameplateBaseY, 0);
  nameplateGroup.add(glowMesh, nameHitMesh);
  group.add(nameplateGroup);

  return {
    group,
    nameplateGroup,
    nameplateBaseY,
    hitMeshes,
    dispose: () => {
      ownedTextures.forEach((t) => t.dispose());
      ownedMaterials.forEach((m) => m.dispose());
    },
  };
}

export interface SideWallVideoTvHandle {
  group: THREE.Group;
  titleGroup: THREE.Group;
  titleBasePos: THREE.Vector3;
  hitMeshes: THREE.Mesh[];
  setLockStatuses: (lockStatuses: Record<number, RuleLockStatus>) => void;
  dispose: () => void;
}

function drawIdleTvMenuCanvas(
  ctx: CanvasRenderingContext2D,
  lockStatuses: Record<number, RuleLockStatus>,
): void {
  const W = 1024;
  const H = 576;

  // Light sky-to-cream studio gradient (NO dark backgrounds)
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#eaf7ff');
  bg.addColorStop(0.55, '#ffffff');
  bg.addColorStop(1, '#fff8e2');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Top light header ribbon
  ctx.fillStyle = '#dff2ff';
  ctx.fillRect(0, 0, W, 86);
  ctx.fillStyle = '#8fd3ff';
  ctx.fillRect(0, 84, W, 3);

  // Header left title
  ctx.fillStyle = '#1b5ec2';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText("Dr. Nomen's Video Lessons", 28, 43);

  // Header right "Tap to watch" pill
  drawRoundedRectPath(ctx, 738, 18, 254, 50, 25);
  ctx.fillStyle = '#2f80ed';
  ctx.fill();
  ctx.strokeStyle = '#ffd45e';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Play triangle inside pill
  ctx.fillStyle = '#ffd45e';
  ctx.beginPath();
  ctx.moveTo(766, 33);
  ctx.lineTo(784, 43);
  ctx.lineTo(766, 53);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 23px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Tap to watch', 798, 44);

  // Left Card: Dr. Nomen waving
  drawRoundedRectPath(ctx, 26, 108, 248, 440, 24);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#8fd3ff';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Soft blue arch behind Dr. Nomen
  drawRoundedRectPath(ctx, 42, 124, 216, 290, 20);
  ctx.fillStyle = '#e8f6ff';
  ctx.fill();

  // Waving hand on left
  ctx.save();
  ctx.translate(76, 265);
  ctx.rotate(-0.32);
  ctx.fillStyle = '#ffe1cb';
  ctx.strokeStyle = '#27364d';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, 0, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Motion wave arcs
  ctx.strokeStyle = '#2f80ed';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-8, -14, 16, Math.PI * 1.05, Math.PI * 1.65);
  ctx.stroke();
  ctx.restore();

  // Coat shoulders
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#27364d';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(76, 396);
  ctx.quadraticCurveTo(84, 326, 150, 324);
  ctx.quadraticCurveTo(216, 326, 224, 396);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Shirt V & tie
  ctx.fillStyle = '#8fd3ff';
  ctx.beginPath();
  ctx.moveTo(132, 324);
  ctx.lineTo(168, 324);
  ctx.lineTo(150, 368);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2f80ed';
  ctx.beginPath();
  ctx.moveTo(145, 330);
  ctx.lineTo(155, 330);
  ctx.lineTo(156, 384);
  ctx.lineTo(150, 394);
  ctx.lineTo(144, 384);
  ctx.closePath();
  ctx.fill();

  // Head + white hair
  ctx.fillStyle = '#dce6f2';
  ctx.beginPath();
  ctx.arc(150, 224, 54, Math.PI * 0.9, Math.PI * 2.1);
  ctx.fill();
  ctx.strokeStyle = '#27364d';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.fillStyle = '#ffe1cb';
  ctx.beginPath();
  ctx.ellipse(150, 240, 46, 50, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Glasses
  ctx.strokeStyle = '#2f80ed';
  ctx.lineWidth = 4;
  drawRoundedRectPath(ctx, 114, 220, 30, 22, 7);
  ctx.stroke();
  drawRoundedRectPath(ctx, 156, 220, 30, 22, 7);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(144, 231);
  ctx.lineTo(156, 231);
  ctx.stroke();

  // Eyes
  ctx.fillStyle = '#27364d';
  ctx.beginPath();
  ctx.arc(129, 231, 4.5, 0, Math.PI * 2);
  ctx.arc(171, 231, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Smile + mustache
  ctx.fillStyle = '#ff7b7b';
  ctx.beginPath();
  ctx.arc(150, 266, 12, 0.1, Math.PI - 0.1);
  ctx.fill();
  ctx.fillStyle = '#e2eaf4';
  ctx.strokeStyle = '#27364d';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(139, 258, 13, 6, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(161, 258, 13, 6, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Left card bottom caption
  drawRoundedRectPath(ctx, 42, 430, 216, 46, 14);
  ctx.fillStyle = '#2f80ed';
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 21px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Dr. Nomen', 150, 454);

  ctx.fillStyle = '#4c5f7a';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('2:00 Video + 8 Topics', 150, 504);
  ctx.fillStyle = '#129864';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('Tap Screen to Watch', 150, 530);

  // Right 4x2 Grid of 8 Video Thumbnails
  const gridX = 294;
  const gridY = 108;
  const cols = 4;
  const cellW = 166;
  const cellH = 208;
  const gapX = 14;
  const gapY = 22;

  VIDEO_LESSONS.forEach((video, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = gridX + col * (cellW + gapX);
    const y = gridY + row * (cellH + gapY);

    const status = lockStatuses[video.ruleId] ?? (video.ruleId === 1 ? 'unlocked' : 'locked-previous');
    const isLocked =
      VIDEOS_FOLLOW_RULE_LOCKS &&
      (status === 'locked-previous' || status === 'locked-next-day' || status === 'locked-sheet');

    // Card background
    drawRoundedRectPath(ctx, x, y, cellW, cellH, 18);
    ctx.fillStyle = isLocked ? '#f2f6fb' : '#ffffff';
    ctx.fill();
    ctx.strokeStyle = isLocked ? '#c5d8ee' : video.accentHex;
    ctx.lineWidth = isLocked ? 2.5 : 3.5;
    ctx.stroke();

    // Inner pastel thumbnail preview box
    drawRoundedRectPath(ctx, x + 10, y + 10, cellW - 20, 88, 12);
    ctx.fillStyle = isLocked ? '#e7eef8' : video.accentBgHex;
    ctx.fill();

    // Number pill inside preview
    drawRoundedRectPath(ctx, x + 16, y + 16, 42, 26, 8);
    ctx.fillStyle = isLocked ? '#8ca3bf' : video.accentHex;
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`#${video.ruleId}`, x + 37, y + 30);

    // Formula preview inside box
    ctx.fillStyle = isLocked ? '#758aa6' : '#27364d';
    ctx.font = 'bold 21px monospace';
    ctx.fillText(video.thumbnailFormula, x + cellW / 2, y + 72);

    // Subtopic title (wrapped cleanly to 2 lines)
    ctx.textAlign = 'left';
    ctx.fillStyle = isLocked ? '#607491' : '#27364d';
    ctx.font = 'bold 16px sans-serif';
    const rawLabel = video.shortTitle.replace(/^\d+\.\s*/, '');
    const words = rawLabel.split(' ');
    let line1 = '';
    let line2 = '';
    for (const w of words) {
      const next = line1 ? `${line1} ${w}` : w;
      if (ctx.measureText(next).width <= cellW - 24 && !line2) {
        line1 = next;
      } else {
        line2 = line2 ? `${line2} ${w}` : w;
      }
    }
    ctx.fillText(line1, x + 12, y + 122);
    if (line2) {
      ctx.fillText(line2.slice(0, 17), x + 12, y + 144);
    }

    // Bottom status bar inside thumbnail
    if (isLocked) {
      drawRoundedRectPath(ctx, x + 12, y + 164, cellW - 24, 30, 9);
      ctx.fillStyle = '#e5edf7';
      ctx.fill();
      drawPadlockIcon(ctx, x + 30, y + 179, '#607491', 0.72);
      ctx.fillStyle = '#4c5f7a';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText('Locked', x + 48, y + 180);
    } else {
      drawRoundedRectPath(ctx, x + 12, y + 164, cellW - 24, 30, 9);
      ctx.fillStyle = status === 'passed' ? '#d9f7ea' : '#e6f4ff';
      ctx.fill();
      ctx.fillStyle = status === 'passed' ? '#0f7a52' : '#1b5ec2';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(status === 'passed' ? '▶ Watch (Passed)' : '▶ Watch Now', x + 22, y + 180);
    }
  });
}

export function createSideWallVideoTvStation(
  mats: LabMaterials,
  anisotropy: number,
): SideWallVideoTvHandle {
  const ownedTextures: THREE.Texture[] = [];
  const ownedMaterials: THREE.Material[] = [];
  const hitMeshes: THREE.Mesh[] = [];

  const group = new THREE.Group();

  // White satin frame materials (strictly light colors — NO black TV frame)
  const whiteFrameMat = new THREE.MeshStandardMaterial({
    color: 0xf7fbff,
    roughness: 0.24,
    metalness: 0.08,
  });
  const skyAccentMat = new THREE.MeshStandardMaterial({
    color: 0x2f80ed,
    roughness: 0.3,
    metalness: 0.08,
  });
  const shelfTopMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.22,
    metalness: 0.05,
  });
  ownedMaterials.push(whiteFrameMat, skyAccentMat, shelfTopMat);

  // Wall mounting arm & plate attached to right wall (local Z = 0 sits near wall, +Z faces -X toward viewer)
  const wallPlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.03), mats.chrome);
  wallPlate.position.set(0, 0, 0.015);
  group.add(wallPlate);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.14), mats.chrome);
  arm.position.set(0, 0, 0.085);
  group.add(arm);

  // Tilted TV assembly (tilted downward slightly toward the viewer at eye height 1.6m)
  const tvAssembly = new THREE.Group();
  tvAssembly.position.set(0, 0, 0.14);
  tvAssembly.rotation.x = 0.095; // Tilts top slightly forward & face slightly downward toward viewer

  const screenW = 2.4;
  const screenH = 1.35;
  const framePad = 0.075;

  // Backlight soft sky-blue glow behind TV
  const glowTex = createSoftGlowTexture();
  ownedTextures.push(glowTex);
  const tvGlowMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0x8fd3ff,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  ownedMaterials.push(tvGlowMat);
  const backlightPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(screenW + 0.65, screenH + 0.52),
    tvGlowMat,
  );
  backlightPlane.position.set(0, 0, -0.045);
  backlightPlane.renderOrder = 1;
  tvAssembly.add(backlightPlane);

  // White TV Chassis & Bezel
  const chassis = new THREE.Mesh(
    new THREE.BoxGeometry(screenW + framePad * 2, screenH + framePad * 2, 0.065),
    whiteFrameMat,
  );
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  chassis.userData.interactiveType = 'video-tv';
  tvAssembly.add(chassis);
  hitMeshes.push(chassis);

  // Thin sky-blue outer trim strip
  const topTrim = new THREE.Mesh(
    new THREE.BoxGeometry(screenW + framePad * 2 + 0.01, 0.018, 0.07),
    skyAccentMat,
  );
  topTrim.position.set(0, screenH / 2 + framePad - 0.004, 0.002);
  tvAssembly.add(topTrim);

  // Power / audio indicator pill at bottom white bezel
  const statusPill = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.014, 0.014), skyAccentMat);
  statusPill.position.set(0, -(screenH / 2 + framePad * 0.48), 0.036);
  tvAssembly.add(statusPill);

  // Dynamic 1024x576 Idle Canvas Screen
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 1024;
  screenCanvas.height = 576;
  const sCtx = screenCanvas.getContext('2d')!;
  drawIdleTvMenuCanvas(sCtx, { 1: 'unlocked' });

  const screenTex = new THREE.CanvasTexture(screenCanvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  screenTex.anisotropy = anisotropy;
  screenTex.needsUpdate = true;
  ownedTextures.push(screenTex);

  const screenMat = new THREE.MeshBasicMaterial({ map: screenTex });
  ownedMaterials.push(screenMat);

  const screenFace = new THREE.Mesh(new THREE.PlaneGeometry(screenW, screenH), screenMat);
  screenFace.position.set(0, 0, 0.036);
  screenFace.userData.interactiveType = 'video-tv';
  tvAssembly.add(screenFace);
  hitMeshes.push(screenFace);

  group.add(tvAssembly);

  // Small white wall shelf underneath TV (y = -0.78 relative to TV center at y = 2.02 -> y = 1.24 floor height)
  const shelfY = -0.78;
  const shelfGroup = new THREE.Group();
  shelfGroup.position.set(0, shelfY, 0.13);

  const shelfBoard = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.04, 0.24), shelfTopMat);
  shelfBoard.castShadow = true;
  shelfBoard.receiveShadow = true;
  shelfGroup.add(shelfBoard);

  for (const bx of [-0.78, 0.78]) {
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 0.18), mats.chrome);
    bracket.position.set(bx, -0.075, -0.02);
    shelfGroup.add(bracket);
  }

  // Decorative mini bottles/flasks on the small shelf under the TV
  const bottleA = createBeaker(mats, 0.032, 0.095, mats.liquidBlue, 0.65, true);
  bottleA.position.set(-0.72, 0.02, 0.02);
  shelfGroup.add(bottleA);

  const bottleB = createErlenmeyerFlask(mats, 0.85, mats.liquidAmber, 0.5);
  bottleB.position.set(0.7, 0.02, 0.02);
  shelfGroup.add(bottleB);

  const remoteProp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.018, 0.055), whiteFrameMat);
  remoteProp.position.set(0, 0.029, 0.03);
  remoteProp.rotation.y = 0.14;
  shelfGroup.add(remoteProp);

  group.add(shelfGroup);

  // Floating Title above TV ("Dr. Nomen's Video Lessons") — light style only
  const titleCanvas = document.createElement('canvas');
  titleCanvas.width = 720;
  titleCanvas.height = 170;
  const tCtx = titleCanvas.getContext('2d')!;
  drawRoundedRectPath(tCtx, 8, 8, 704, 154, 28);
  tCtx.fillStyle = '#ffffff';
  tCtx.fill();
  tCtx.lineWidth = 5;
  tCtx.strokeStyle = '#2f80ed';
  tCtx.stroke();

  drawRoundedRectPath(tCtx, 28, 26, 156, 36, 12);
  tCtx.fillStyle = '#2f80ed';
  tCtx.fill();
  tCtx.fillStyle = '#ffffff';
  tCtx.font = 'bold 19px sans-serif';
  tCtx.textAlign = 'center';
  tCtx.textBaseline = 'middle';
  tCtx.fillText('VIDEO TV', 106, 45);

  tCtx.textAlign = 'left';
  tCtx.fillStyle = '#129864';
  tCtx.font = 'bold 21px sans-serif';
  tCtx.fillText('TAP SCREEN OR TITLE TO WATCH', 200, 45);

  tCtx.fillStyle = '#27364d';
  tCtx.font = 'bold 40px sans-serif';
  tCtx.fillText("Dr. Nomen's Video Lessons", 28, 114);

  const titleTex = new THREE.CanvasTexture(titleCanvas);
  titleTex.colorSpace = THREE.SRGBColorSpace;
  titleTex.anisotropy = anisotropy;
  titleTex.needsUpdate = true;
  ownedTextures.push(titleTex);

  const titleGlowMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  ownedMaterials.push(titleGlowMat);
  const titleGlowMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 0.44), titleGlowMat);
  titleGlowMesh.position.z = -0.008;
  titleGlowMesh.renderOrder = 4;

  const titleMat = new THREE.MeshBasicMaterial({
    map: titleTex,
    transparent: true,
    depthWrite: true,
  });
  ownedMaterials.push(titleMat);

  const titleHitMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 0.36), titleMat);
  titleHitMesh.userData.interactiveType = 'video-tv';
  titleHitMesh.renderOrder = 5;
  hitMeshes.push(titleHitMesh);

  const titleBasePos = new THREE.Vector3(5.42, 2.98, -0.35);
  const titleGroup = new THREE.Group();
  titleGroup.position.copy(titleBasePos);
  titleGroup.add(titleGlowMesh, titleHitMesh);

  let lastSignature = '';

  const setLockStatuses = (lockStatuses: Record<number, RuleLockStatus>) => {
    const sig = VIDEO_LESSONS.map(
      (v) => `${v.id}:${lockStatuses[v.ruleId] ?? (v.ruleId === 1 ? 'u' : 'l')}`,
    ).join('|');
    if (sig === lastSignature) return;
    lastSignature = sig;
    drawIdleTvMenuCanvas(sCtx, lockStatuses);
    screenTex.needsUpdate = true;
  };

  return {
    group,
    titleGroup,
    titleBasePos,
    hitMeshes,
    setLockStatuses,
    dispose: () => {
      ownedTextures.forEach((t) => t.dispose());
      ownedMaterials.forEach((m) => m.dispose());
    },
  };
}




