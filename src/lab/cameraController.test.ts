import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FIXED_CAMERA_POSITION,
  INITIAL_PITCH_RAD,
  INITIAL_YAW_RAD,
  MAX_PITCH_RAD,
  applyDragDelta,
  clampPitch,
  createLookState,
  isTapMovement,
  stepLookDamping,
} from './cameraController';

test('camera starts fixed at 1.6m eye height facing down the aisle', () => {
  const state = createLookState();
  assert.equal(state.position.x, 0);
  assert.equal(state.position.y, 1.6);
  assert.equal(state.position.z, FIXED_CAMERA_POSITION.z);
  assert.equal(state.yaw, INITIAL_YAW_RAD);
  assert.equal(state.pitch, INITIAL_PITCH_RAD);
});

test('pitch is strictly clamped to +/- 80 degrees even under extreme drags', () => {
  const state = createLookState();
  applyDragDelta(state, 0, 50000);
  assert.equal(state.targetPitch, MAX_PITCH_RAD);

  applyDragDelta(state, 0, -100000);
  assert.equal(state.targetPitch, -MAX_PITCH_RAD);

  assert.equal(clampPitch(Math.PI), MAX_PITCH_RAD);
  assert.equal(clampPitch(-Math.PI), -MAX_PITCH_RAD);
});

test('drag changes only yaw and pitch while position remains completely fixed', () => {
  const state = createLookState();
  const initialPos = { ...state.position };

  applyDragDelta(state, 240, -120);
  stepLookDamping(state, 0.016);

  assert.notEqual(state.yaw, INITIAL_YAW_RAD);
  assert.notEqual(state.pitch, INITIAL_PITCH_RAD);
  assert.deepEqual(state.position, initialPos);
});

test('exponential damping smoothly approaches target and settles cleanly', () => {
  const state = createLookState(0, 0);
  applyDragDelta(state, 300, 150, 0.003);

  const firstStepMoving = stepLookDamping(state, 0.016, 10);
  assert.equal(firstStepMoving, true);
  assert.ok(state.yaw > 0 && state.yaw < state.targetYaw);
  assert.ok(state.pitch > 0 && state.pitch < state.targetPitch);

  let moving = true;
  for (let i = 0; i < 120; i++) {
    moving = stepLookDamping(state, 0.016, 10);
    if (!moving) break;
  }

  assert.equal(moving, false);
  assert.equal(state.yaw, state.targetYaw);
  assert.equal(state.pitch, state.targetPitch);
});

test('tap detection separates <6px taps from >=6px drags', () => {
  assert.equal(isTapMovement(100, 200, 103, 204), true); // distance = 5px
  assert.equal(isTapMovement(100, 200, 106, 200), false); // distance = 6px
  assert.equal(isTapMovement(100, 200, 120, 210), false);
});
