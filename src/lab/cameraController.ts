export const FIXED_EYE_HEIGHT_M = 1.6;
export const TABLE_CLEARANCE_M = 1.1; // Distance from center aisle viewer to inner edge of each table
export const FIXED_CAMERA_POSITION = Object.freeze({
  x: 0,
  y: FIXED_EYE_HEIGHT_M,
  z: 1.35,
});

export const MAX_PITCH_DEG = 80;
export const MAX_PITCH_RAD = (MAX_PITCH_DEG * Math.PI) / 180;
export const INITIAL_YAW_RAD = 0; // Facing -Z down the central aisle toward the front of the lab
export const INITIAL_PITCH_RAD = -0.05; // Slight natural gaze angle showing tabletops and front wall
export const DEFAULT_DAMPING_LAMBDA = 11;
export const DEFAULT_DRAG_SENSITIVITY = 0.0032;

export interface LookState {
  readonly position: { readonly x: number; readonly y: number; readonly z: number };
  yaw: number;
  pitch: number;
  targetYaw: number;
  targetPitch: number;
  isDragging: boolean;
}

export function clampPitch(pitchRad: number): number {
  if (pitchRad > MAX_PITCH_RAD) return MAX_PITCH_RAD;
  if (pitchRad < -MAX_PITCH_RAD) return -MAX_PITCH_RAD;
  return pitchRad;
}

export function createLookState(
  initialYaw = INITIAL_YAW_RAD,
  initialPitch = INITIAL_PITCH_RAD,
): LookState {
  const clampedPitch = clampPitch(initialPitch);
  return {
    position: FIXED_CAMERA_POSITION,
    yaw: initialYaw,
    pitch: clampedPitch,
    targetYaw: initialYaw,
    targetPitch: clampedPitch,
    isDragging: false,
  };
}

export function applyDragDelta(
  state: LookState,
  deltaX: number,
  deltaY: number,
  sensitivity = DEFAULT_DRAG_SENSITIVITY,
): LookState {
  state.targetYaw += deltaX * sensitivity;
  state.targetPitch = clampPitch(state.targetPitch + deltaY * sensitivity);
  return state;
}

export function stepLookDamping(
  state: LookState,
  deltaSeconds: number,
  lambda = DEFAULT_DAMPING_LAMBDA,
): boolean {
  const dt = Math.max(0, Math.min(deltaSeconds, 0.1));
  const alpha = 1 - Math.exp(-lambda * dt);

  state.yaw += (state.targetYaw - state.yaw) * alpha;
  state.pitch = clampPitch(state.pitch + (state.targetPitch - state.pitch) * alpha);

  const yawDiff = Math.abs(state.targetYaw - state.yaw);
  const pitchDiff = Math.abs(state.targetPitch - state.pitch);

  if (yawDiff < 1e-4 && pitchDiff < 1e-4) {
    state.yaw = state.targetYaw;
    state.pitch = state.targetPitch;
    return false; // settled
  }

  return true; // still moving
}

export const MAX_TAP_MOVEMENT_PX = 6;

export function isTapMovement(
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  maxDistancePx = MAX_TAP_MOVEMENT_PX,
): boolean {
  const dx = endX - startX;
  const dy = endY - startY;
  return Math.hypot(dx, dy) < maxDistancePx;
}

