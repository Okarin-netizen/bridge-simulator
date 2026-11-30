import { describe, expect, it } from 'vitest';
import { simulateCrossing, VEHICLES } from '../src/engine/crossing';
import { BridgeDesign } from '../src/game/design';
import { SAFE_UTILIZATION } from '../src/game/score';
import {
  currentStepIndex,
  isBuilt,
  matchesSegment,
  TUTORIAL_BRIDGE,
  TUTORIAL_STAGE,
  TUTORIAL_STEPS,
} from '../src/game/tutorial';
import type { Segment, TutorialView } from '../src/game/tutorial';

function build(segments: Segment[]): BridgeDesign {
  const design = new BridgeDesign(TUTORIAL_STAGE);
  for (const [[x1, y1], [x2, y2]] of segments) {
    expect(design.connect({ x: x1, y: y1 }, { x: x2, y: y2 }, 'wood', 'square')).toBeNull();
  }
  return design;
}

function test(design: BridgeDesign) {
  const vehicle = VEHICLES.find((v) => v.id === TUTORIAL_STAGE.vehicleId)!;
  return simulateCrossing(design.toBridge(), vehicle, { roadY: 0, span: TUTORIAL_STAGE.span, count: 1 });
}

describe('チュートリアルの橋', () => {
  it('道路だけでは、形がくずれる（最初の試験で失敗を見せる）', () => {
    expect(test(build(TUTORIAL_BRIDGE.slice(0, 2))).status).toBe('unstable');
  });

  it('お手本どおりに組むと、予算の中で余裕をもってわたれる（★3）', () => {
    const design = build(TUTORIAL_BRIDGE);
    const outcome = test(design);
    expect(outcome.status).toBe('crossed');
    expect(design.totalCost()).toBeLessThanOrEqual(TUTORIAL_STAGE.budget);
    expect(outcome.maxUtilization).toBeLessThanOrEqual(SAFE_UTILIZATION);
  });

  it('まん中の縦の部材をけすと、また形がくずれる', () => {
    expect(test(build(TUTORIAL_BRIDGE.slice(0, 4))).status).toBe('unstable');
  });
});

describe('isBuilt と matchesSegment', () => {
  it('途中に節点があっても、すき間なくつながっていれば置けたとみなす', () => {
    const design = build([[[0, 0], [2, 0]], [[2, 0], [4, 0]]]);
    expect(isBuilt(design, [[0, 0], [4, 0]])).toBe(true);
    expect(isBuilt(design, [[0, 0], [8, 0]])).toBe(false);
  });

  it('なぞる向きは逆でもよい', () => {
    expect(matchesSegment({ x: 4, y: 0 }, { x: 0, y: 0 }, [[0, 0], [4, 0]])).toBe(true);
    expect(matchesSegment({ x: 0, y: 0 }, { x: 2, y: 0 }, [[0, 0], [4, 0]])).toBe(false);
  });
});

describe('ステップの進み方', () => {
  const view = (design: BridgeDesign, extra: Partial<TutorialView> = {}): TutorialView => ({
    design,
    testing: false,
    result: null,
    ...extra,
  });

  it('ボタンで進むステップは、手を動かしても先へ進まない', () => {
    expect(currentStepIndex(0, view(build(TUTORIAL_BRIDGE)))).toBe(0);
  });

  it('道路を 2 本置くと、試験のステップまで進む', () => {
    const index = currentStepIndex(1, view(build(TUTORIAL_BRIDGE.slice(0, 2))));
    expect(TUTORIAL_STEPS[index].highlight).toBe('#run-test');
    expect(index).toBe(3);
  });

  it('最後のステップより先には進まない', () => {
    const last = TUTORIAL_STEPS.length - 1;
    expect(currentStepIndex(last, view(build(TUTORIAL_BRIDGE)))).toBe(last);
  });
});
