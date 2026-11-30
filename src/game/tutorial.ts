import type { Point } from '../engine/types';
import type { BridgeDesign } from './design';
import { defineStage } from './stage';
import type { Coordinate } from './stage';

/**
 * 1-1 の前に遊ぶチュートリアル。
 * 説明を読ませるのではなく、言われたとおりに手を動かして、置き方・試験・直し方とクリアの条件を覚える。
 * 谷の広さと車は 1-1 と同じなので、ここで作った形はそのまま 1-1 の答えのひとつになる。
 */
export const TUTORIAL_STAGE = defineStage({
  id: 'tutorial',
  chapter: 'はじめに',
  title: 'チュートリアル　橋のかけ方',
  goal: '軽自動車を向こう岸までわたらせよう',
  hint: '左下の吹き出しのとおりに、やってみよう。',
  lesson: '道路だけの橋は、つなぎ目で折れてしまう。上から三角形で支えると、車の重さを岸まで伝えられる。',
  span: 8,
  budget: 12_000,
  vehicleId: 'kei',
});

export type Segment = [from: Coordinate, to: Coordinate];

/** チュートリアルで組む橋。道路の 2 本と、上から支える三角形の 3 本 */
const ROAD_LEFT: Segment = [[0, 0], [4, 0]];
const ROAD_RIGHT: Segment = [[4, 0], [8, 0]];
const SUPPORT_LEFT: Segment = [[0, 0], [4, 4]];
const SUPPORT_RIGHT: Segment = [[4, 4], [8, 0]];
const POST: Segment = [[4, 4], [4, 0]];
export const TUTORIAL_BRIDGE: Segment[] = [ROAD_LEFT, ROAD_RIGHT, SUPPORT_LEFT, SUPPORT_RIGHT, POST];

/** ステップを進めてよいかを決めるのに使う、いまの画面のようす */
export interface TutorialView {
  design: BridgeDesign;
  /** 試験の画面を開いているか */
  testing: boolean;
  /** 試験の結果。試験していない・車が走っている途中なら null */
  result: 'crossed' | 'failed' | null;
}

export interface TutorialStep {
  /** 吹き出しに出す文 */
  text: string;
  /** 試験でわたれなかったときに、text のかわりに出す文 */
  failedText?: string;
  /** 点線で見せて、この上をなぞってもらう部材。このステップでは、ここにしか置けない */
  trace?: Segment;
  /** 点線で見せる部材（なぞる場所はしばらない）。まだ置いていないものだけ見せる */
  outline?: Segment[];
  /** タップしてほしい部材。輪で囲んで見せる */
  tapTarget?: Segment;
  /** 光らせる画面の部品（CSS セレクター） */
  highlight?: string;
  /** ボタンを押して進むステップの、ボタンの文字 */
  nextLabel?: string;
  /** このステップを終えたか。nextLabel のあるステップでは使わない */
  isDone?: (view: TutorialView) => boolean;
}

const RUN_TEST = '#run-test';

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    text: 'この谷に橋をかけて、車を向こう岸までわたらせよう。車がわたり切ったらクリアだよ！',
    highlight: '#goal',
    nextLabel: 'やってみる',
  },
  {
    text: 'まずは道路を作ろう。左の岸の丸（支点）から、まん中の点まで、点線の上を指でなぞってね（マウスならドラッグ）。',
    trace: ROAD_LEFT,
    isDone: ({ design }) => isBuilt(design, ROAD_LEFT),
  },
  {
    text: 'できた！ つづけて、まん中の点から右の岸の丸までなぞろう。',
    trace: ROAD_RIGHT,
    isDone: ({ design }) => isBuilt(design, ROAD_RIGHT),
  },
  {
    text: '道路ができたね。右下の「試験スタート」を押して、車をわたらせてみよう。',
    highlight: RUN_TEST,
    isDone: ({ result }) => result !== null,
  },
  {
    text: 'こわれちゃった…。道路だけだと、まん中のつなぎ目でぐにゃっと折れてしまうんだ。「橋を直す」を押して、作る画面にもどろう。',
    highlight: RUN_TEST,
    isDone: ({ testing }) => !testing,
  },
  {
    text: '道路を上から支えよう。左の岸の丸から、上の点までなぞってね。',
    trace: SUPPORT_LEFT,
    isDone: ({ design }) => isBuilt(design, SUPPORT_LEFT),
  },
  {
    text: 'つぎは、上の点から右の岸の丸までなぞろう。',
    trace: SUPPORT_RIGHT,
    isDone: ({ design }) => isBuilt(design, SUPPORT_RIGHT),
  },
  {
    text: '最後に、上の点からまん中の点までなぞろう。これで三角形が 2 つできるよ。',
    trace: POST,
    isDone: ({ design }) => isBuilt(design, POST),
  },
  {
    text: 'もう一度「試験スタート」を押してみよう！',
    failedText: 'わたれなかった…。「橋を直す」を押して、点線のところに部材があるか見てみよう。',
    outline: TUTORIAL_BRIDGE,
    highlight: RUN_TEST,
    isDone: ({ result }) => result === 'crossed',
  },
  {
    text: 'わたれた！ クリアだよ。星は ①わたり切る ②予算の中で作る ③負担率 70% 以下（余裕がある）でもらえる。3 つ全部ねらおう！',
    highlight: '#goal-stars, #open-info',
    nextLabel: 'つぎへ',
  },
  {
    text: '置いた部材は、あとから直せるよ。「橋を直す」を押して、作る画面にもどろう。',
    highlight: RUN_TEST,
    isDone: ({ testing }) => !testing,
  },
  {
    text: 'まん中の縦の部材をタップしてみよう。出てきた札の「この部材をけす」を押すと、けせるよ。',
    tapTarget: POST,
    highlight: '#select-card .danger',
    isDone: ({ design }) => !isBuilt(design, POST),
  },
  {
    text: 'けしちゃった！ でも大丈夫。左下の「もどす」を押すと、ひとつ前にもどせるよ。',
    highlight: '#undo',
    isDone: ({ design }) => isBuilt(design, POST),
  },
  {
    text: 'これで準備はばっちり！ なぞって置く、タップして直す、まちがえたら「もどす」、できたら「試験スタート」。1-1 に挑戦しよう！',
    nextLabel: '1-1 へ進む',
  },
];

/**
 * 終わったステップをとばして、いまやるステップの番号を返す。
 * ボタンで進むステップは、ボタンを押すまで止まる
 */
export function currentStepIndex(from: number, view: TutorialView): number {
  let index = from;
  while (index < TUTORIAL_STEPS.length - 1 && TUTORIAL_STEPS[index].isDone?.(view)) index++;
  return index;
}

/** from から to までが、部材ですき間なくつながっているか（途中に節点があってもよい） */
export function isBuilt(design: BridgeDesign, [from, to]: Segment): boolean {
  // 方眼 1 ますより細かく、線の上の点を調べる
  const samples = 16;
  for (let i = 0; i < samples; i++) {
    const t = (i + 0.5) / samples;
    const point = { x: from[0] + (to[0] - from[0]) * t, y: from[1] + (to[1] - from[1]) * t };
    if (!design.members.some((member) => liesOn(point, design.endsOf(member)))) return false;
  }
  return true;
}

/** なぞった線が、部材 segment と同じか（どちら向きになぞってもよい） */
export function matchesSegment(start: Point, end: Point, [from, to]: Segment): boolean {
  const same = (p: Point, [x, y]: Coordinate) => Math.abs(p.x - x) < 1e-6 && Math.abs(p.y - y) < 1e-6;
  return (same(start, from) && same(end, to)) || (same(start, to) && same(end, from));
}

function liesOn(p: Point, [a, b]: [Point, Point]): boolean {
  const cross = (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
  const dot = (p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y);
  const lengthSquared = (b.x - a.x) ** 2 + (b.y - a.y) ** 2;
  return Math.abs(cross) < 1e-6 && dot >= 0 && dot <= lengthSquared;
}
