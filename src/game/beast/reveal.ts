import type * as Phaser from 'phaser';
import {
  INTERLUDES,
  type InterludeId,
  revealLines,
  revealText,
} from '@/content/dialogues/interludes';
import { TRAVELER } from '@/content/dialogues/memories';
import { playSound } from '@/shared/audio/playSound';
import type { ProgressState } from '@/shared/stores/progressStore';
import { addGlow, GOLD } from '../effects/light';
import { CHEST, STALKER } from '../forest/Stalker';
import { beastArt, FLOWERS, SLEEPER } from './art';
import type { Stage } from './Stage';
import { gameTally } from './tally';

type Shot = Phaser.GameObjects.GameObject[];
/** Quadros de devourer.png: em pé, curvado e estendendo a mão. */
const POSE = { stand: 28, bow: 38, reach: 34, walk: 0 };

/** Ele, inteiro, no mesmo lugar em que o jogador esteve sem saber. */
function him({ scene }: Stage, x: number, y: number, frame: number, isLeft = false): Shot {
  const side = isLeft ? -1 : 1;
  const body = scene.add
    .image(x, y, STALKER.key, frame)
    .setOrigin(0.5, 1)
    .setDepth(12)
    .setFlipX(isLeft);
  const lights = CHEST.map(([dx, dy]) =>
    addGlow(scene, x + dx * side, y + dy, { radius: 10, alpha: 0.8, depth: 13, color: GOLD }),
  );
  return [body, ...lights];
}

function shotOf(id: InterludeId, stage: Stage, { beast, sentence }: ProgressState): Shot {
  const { scene } = stage;
  if (id === 'flor')
    return [
      stage.back('field'),
      ...FLOWERS.map(({ x }, i) =>
        scene.add
          .image(x, i === 1 ? 222 : 208, beastArt('flower'), i < beast.flores ? 1 : 0)
          .setOrigin(0.5, 1)
          .setDepth(14),
      ),
      ...him(stage, 246, 204, POSE.bow),
    ];
  if (id === 'porta') return [stage.back('bakery'), ...him(stage, 240, 250, POSE.bow)];
  if (id === 'crianca')
    return [
      stage.back('field'),
      scene.add
        .image(SLEEPER.x - 70, SLEEPER.y + 72, beastArt('sleeper'), 0)
        .setOrigin(0.5, 1)
        .setDepth(14),
      addGlow(scene, SLEEPER.x - 25, SLEEPER.y + 50, {
        radius: 60,
        alpha: 0.5,
        depth: 15,
        color: 0xffc861,
      }),
      ...him(stage, 312, 226, POSE.reach),
    ];
  if (id === 'letras')
    return [
      stage.back('dirt'),
      scene.add
        .text(170, 190, sentence, {
          fontFamily: '"Jersey 10"',
          fontSize: '18px',
          color: '#181422',
          stroke: '#7a6a70',
          strokeThickness: 1,
          align: 'center',
          wordWrap: { width: 230 },
        })
        .setOrigin(0.5)
        .setAngle(-4)
        .setDepth(11),
      ...him(stage, 356, 236, POSE.bow),
    ];
  return [stage.back('field'), ...him(stage, 240, 236, beast.piada ? POSE.stand : POSE.walk)];
}

/** Tudo o que o jogador fez, de novo, agora de fora. */
export async function reveal(stage: Stage, progress: ProgressState): Promise<void> {
  const { scene } = stage;
  const seen = INTERLUDES.filter((id) => progress.beast.seen.includes(id));
  const say = async (text: string) => {
    stage.say(text, TRAVELER);
    await stage.wait(1500 + text.length * 46);
  };
  stage.fadeIn(500);
  if (seen.length) await say(revealLines.before);
  for (const id of seen) {
    stage.say(null);
    playSound('heart');
    scene.cameras.main.flash(260, 255, 240, 214);
    const shot = shotOf(id, stage, progress);
    // A câmera se afasta: é o tamanho do que estava sendo controlado.
    scene.cameras.main.setZoom(1.7);
    scene.cameras.main.zoomTo(1, 1500, 'Sine.easeOut');
    await stage.wait(900);
    for (const text of revealText(id, progress.beast, progress.sentence)) await say(text);
    for (const piece of shot) piece.destroy();
  }
  // E o resto do jogo, cada vez mais depressa.
  stage.say(null);
  const facts = gameTally(progress);
  him(stage, 240, 232, POSE.stand);
  for (const [i, text] of facts.entries()) {
    playSound('heart');
    scene.cameras.main.shake(90, 0.003);
    stage.say(text, TRAVELER);
    await stage.wait(Math.max(900, 1500 - i * 100) + text.length * 46);
  }
  stage.say(null);
  await stage.wait(500);
  if (seen.length) for (const text of revealLines.after) await say(text);
  stage.say(null);
  await stage.fadeOut(600);
}
