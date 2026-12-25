import type * as Phaser from 'phaser';
import type { Point } from '@/core/movement/ellipse';
import { type Goal, goalOf } from '@/shared/goals';
import { progressStore } from '@/shared/stores/progressStore';
import { settingsStore } from '@/shared/stores/settingsStore';

const COLORS: Record<string, string> = {
  '#': '#241b45',
  o: '#c4742f',
  g: '#ffc861',
  w: '#fffbd0',
};
const GEM = [
  '......###......',
  '.....##w##.....',
  '....##wwg##....',
  '...##wwggg##...',
  '..##wwwgggg##..',
  '.##wwwwggggg##.',
  '##wwwwwgggggg##',
  '#gggggggoooooo#',
  '##ggggggooooo##',
  '.##gggggoooo##.',
  '..##ggggooo##..',
  '...##gggoo##...',
  '....##ggo##....',
  '.....##g##.....',
  '......###......',
];
const ARROW = [
  '####..............',
  '#ww####...........',
  '#wwgww####........',
  '##wwgggww####.....',
  '.##wwggggggg####..',
  '..##wwggggggggg###',
  '...##wggggggggggg#',
  '..##ggggggggoo####',
  '.##ggggoooo####...',
  '##ggooo####.......',
  '#oo####...........',
  '####..............',
];
/** Perto assim, o aviso da tecla já basta. */
const NEAR = 48;
const LIFT = 62;
/** Longe dos avisos do alto e da ação embaixo. */
const EDGE = { side: 24, top: 66, bottom: 40 };

interface Spot extends Point {
  who?: string;
  label: string;
  isActive?: () => boolean;
  isSpent?: () => boolean;
}

/** A meta e, quando ela não está à vista, as que ficam no lugar dela. */
const choices = (goal: Goal | null | undefined): readonly Goal[] =>
  goal ? [goal, ...choices(goal.or)] : [];

/** Losango dourado em cima do próximo passo da história, ou uma seta na beira da tela até ele. */
export class GoalMarker {
  private readonly gem: Phaser.GameObjects.Image;
  private readonly arrow: Phaser.GameObjects.Image;
  private goals: readonly Goal[] = [];
  private readonly off: () => void;

  constructor(
    private readonly scene: Phaser.Scene,
    front: number,
  ) {
    this.gem = scene.add.image(0, 0, draw(scene, 'goal-gem', GEM)).setDepth(front + 5);
    this.arrow = scene.add
      .image(0, 0, draw(scene, 'goal-arrow', ARROW))
      .setDepth(front + 5)
      .setScrollFactor(0);
    const read = () => {
      this.goals = choices(goalOf(progressStore.getState())).filter(
        (goal) => goal.scene === scene.scene.key,
      );
    };
    read();
    this.off = progressStore.subscribe(read);
    this.hide();
  }

  update(spots: readonly Spot[], hero: Point): void {
    this.hide();
    if (!this.goals.length || !settingsStore.getState().goalArrow) return;
    const isOpen = ({ isActive, isSpent }: Spot) => (isActive?.() ?? true) && !isSpent?.();
    const spot = this.goals
      .map((goal) =>
        spots.find(
          (one) => (goal.who ? one.who === goal.who : one.label === goal.label) && isOpen(one),
        ),
      )
      .find((one) => one !== undefined);
    if (!spot || Math.hypot(spot.x - hero.x, spot.y - hero.y) < NEAR) return;
    const bob = Math.sin(this.scene.time.now / 220) * 3;
    const { worldView: view } = this.scene.cameras.main;
    const at = { x: spot.x - view.x, y: spot.y - LIFT - view.y };
    const isSeen =
      at.x > 10 && at.x < view.width - 10 && at.y > EDGE.top - 24 && at.y < view.height - 10;
    if (isSeen) {
      this.gem.setPosition(Math.round(spot.x), Math.round(spot.y - LIFT + bob)).setVisible(true);
      return;
    }
    const angle = Math.atan2(spot.y - hero.y, spot.x - hero.x);
    const x = Math.max(EDGE.side, Math.min(view.width - EDGE.side, at.x));
    const y = Math.max(EDGE.top, Math.min(view.height - EDGE.bottom, at.y));
    this.arrow
      .setPosition(Math.round(x + Math.cos(angle) * bob), Math.round(y + Math.sin(angle) * bob))
      .setRotation(angle)
      .setVisible(true);
  }

  hide(): void {
    this.gem.setVisible(false);
    this.arrow.setVisible(false);
  }

  destroy(): void {
    this.off();
  }
}

/** Monta a figura uma vez, a partir do desenho em letras. */
function draw(scene: Phaser.Scene, key: string, rows: readonly string[]): string {
  if (scene.textures.exists(key)) return key;
  const texture = scene.textures.createCanvas(key, rows[0]?.length ?? 1, rows.length);
  if (!texture) return key;
  const context = texture.getContext();
  rows.forEach((row, y) => {
    [...row].forEach((cell, x) => {
      const color = COLORS[cell];
      if (!color) return;
      context.fillStyle = color;
      context.fillRect(x, y, 1, 1);
    });
  });
  texture.refresh();
  return key;
}
