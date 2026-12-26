import * as Phaser from 'phaser';
import {
  type Beast,
  type InterludeId,
  interludeLabels,
  joke,
} from '@/content/dialogues/interludes';
import { playSound } from '@/shared/audio/playSound';
import { GAME_WIDTH } from '@/shared/display';
import { playSparks } from '../combat/combatEffects';
import { addGlow, GOLD } from '../effects/light';
import { CHEST, STALKER } from '../forest/Stalker';
import { beastArt, FLOWERS, PALM, SLEEPER } from './art';
import type { Stage } from './Stage';

type Done = Partial<Omit<Beast, 'seen'>>;
/** Quadros de devourer.png: o passo e a respiração parada. */
const WALK_FRAMES = 20;
const STANDING = 28;
/** Daqui para baixo ficam as teclas da tela. */
const BUTTONS_Y = 236;
const PETALS = [0xf4a8c0, 0xc86c94, 0xffe6ee];
const E = (label: string) => ({ code: 'KeyE', label });
const F = (label: string) => ({ code: 'KeyF', label });

const addPaw = ({ scene }: Stage, x: number, y: number) =>
  scene.add.sprite(x, y, beastArt('paw'), 0).setOrigin(0.5, 1).setDepth(40);

/** Três flores, e uma mão que só sabe fechar. */
async function flor(stage: Stage): Promise<Done> {
  const { scene } = stage;
  stage.back('field');
  const flowers = FLOWERS.map(({ x, y }) =>
    scene.add
      .sprite(x, y + 14, beastArt('flower'), 0)
      .setOrigin(0.5, 1)
      .setDepth(5),
  );
  for (const { x, y } of FLOWERS)
    addGlow(scene, x, y, { radius: 34, alpha: 0.22, depth: 4, color: 0xf4a8c0 });
  const paw = addPaw(stage, 240, 420);
  stage.fadeIn(1600);
  scene.tweens.add({ targets: paw, y: 330, duration: 2400, ease: 'Sine.easeOut' });
  await stage.wait(2500);
  const at = { x: paw.x, y: paw.y - PALM };
  let isBusy = false;
  let crushed = 0;
  let time = 0;
  stage.each((deltaMs) => {
    time += deltaMs;
    if (!isBusy) {
      const { push } = stage;
      const { activePointer } = scene.input;
      const slow = Math.min(1, deltaMs / 420);
      // Pesada: demora a obedecer, com o mouse, com o dedo ou com as teclas.
      if (push.x || push.y) {
        at.x += push.x * deltaMs * 0.1;
        at.y += push.y * deltaMs * 0.1;
      } else if ((activePointer.x || activePointer.y) && activePointer.y < BUTTONS_Y) {
        // Ir até o botão não arrasta a mão junto.
        at.x += (activePointer.x - at.x) * slow;
        at.y += (activePointer.y - at.y) * slow;
      }
      at.x = Math.max(40, Math.min(440, at.x));
      at.y = Math.max(70, Math.min(210, at.y));
    }
    paw.setPosition(
      Math.round(at.x + Math.sin(time / 90) * 0.8),
      Math.round(at.y + PALM + Math.sin(time / 640) * 2),
    );
  });
  const near = () =>
    flowers.find(
      (flower) =>
        flower.frame.name !== '1' &&
        Number(flower.frame.name) !== 1 &&
        Math.hypot(flower.x - at.x, flower.y - 14 - at.y) < 38,
    );
  await new Promise<void>((resolve) => {
    const stop = stage.ask([E(interludeLabels.take), F(interludeLabels.leave)], (code) => {
      if (isBusy) return;
      if (code === 'KeyF') {
        stop();
        resolve();
        return;
      }
      isBusy = true;
      const flower = near();
      void (async () => {
        // Devagar. Com todo o cuidado do mundo.
        paw.setFrame(1);
        playSound('sink');
        await stage.wait(520);
        paw.setFrame(2);
        if (flower) {
          crushed += 1;
          flower.setFrame(1);
          playSound('crumbs');
          playSparks(scene, { x: flower.x, y: flower.y - 10 }, PETALS, 16, 30);
          scene.cameras.main.shake(160, 0.004);
          await stage.wait(700);
          playSound('heart');
        }
        await stage.wait(flower ? 1100 : 350);
        paw.setFrame(1);
        await stage.wait(220);
        paw.setFrame(0);
        isBusy = false;
        if (crushed < flowers.length) return;
        stop();
        resolve();
      })();
    });
  });
  isBusy = true;
  await stage.wait(1200);
  scene.tweens.add({ targets: at, y: 330, duration: 2400, ease: 'Sine.easeIn' });
  await stage.wait(2300);
  return { flores: crushed };
}

/** Uma porta fechada, e o degrau na frente dela. */
async function porta(stage: Stage): Promise<Done> {
  const { scene } = stage;
  const back = stage.back('bakery');
  const lights = [218, 246, 262].map((x, i) =>
    addGlow(scene, x, 262 - i * 5, { radius: 22, alpha: 0.35, depth: 20, color: GOLD }),
  );
  stage.fadeIn(1800);
  back.setY(22);
  scene.cameras.main.setZoom(1);
  await stage.wait(2200);
  await new Promise<void>((resolve) => {
    const stop = stage.ask([E(interludeLabels.sit)], (code) => {
      if (code !== 'KeyE') return;
      stop();
      resolve();
    });
  });
  playSound('stomp');
  scene.cameras.main.shake(420, 0.007);
  // O olho dele desce até a altura da porta.
  scene.tweens.add({
    targets: back,
    y: 0,
    scale: 1.18,
    x: -43,
    duration: 1700,
    ease: 'Sine.easeOut',
  });
  // As duas mãos descansam no degrau.
  for (const [x, isRight] of [
    [92, false],
    [388, true],
  ] as const) {
    const hand = addPaw(stage, x, 440).setFrame(1).setFlipX(isRight);
    scene.tweens.add({ targets: hand, y: 330, delay: 900, duration: 1100, ease: 'Sine.easeOut' });
  }
  await stage.wait(2100);
  let sat = 0;
  stage.each((deltaMs) => {
    sat += deltaMs;
    for (const [i, light] of lights.entries()) light.setAlpha(0.3 + Math.sin(sat / 700 + i) * 0.12);
  });
  // Sozinho, ele assobia. O jogador já ouviu isso em algum lugar.
  scene.time.delayedCall(5000, () => playSound('whistle'));
  await new Promise<void>((resolve) => {
    let isOver = false;
    const finish = () => {
      if (isOver) return;
      isOver = true;
      stop();
      resolve();
    };
    const stop = stage.ask([E(interludeLabels.stand)], (code) => code === 'KeyE' && finish());
    // Ninguém abre. Uma hora ele desiste sozinho.
    scene.time.delayedCall(90_000, finish);
  });
  stage.each(undefined);
  playSound('sink');
  await stage.wait(900);
  return { porta: Math.max(1, Math.round(sat / 1000)) };
}

/** Uma das teclas não responde. */
async function crianca(stage: Stage): Promise<Done> {
  const { scene } = stage;
  stage.back('field');
  const sleeper = scene.add
    .sprite(SLEEPER.x, SLEEPER.y, beastArt('sleeper'), 0)
    .setOrigin(0.5, 1)
    .setDepth(5);
  const lamp = addGlow(scene, SLEEPER.x + 45, SLEEPER.y - 20, {
    radius: 70,
    alpha: 0.7,
    depth: 6,
    color: 0xffc861,
  });
  const dark = stage.dark(0);
  const paw = addPaw(stage, 262, 440);
  let time = 0;
  let strain = 0;
  stage.each((deltaMs) => {
    time += deltaMs;
    sleeper.setFrame(Math.floor(time / 900) % 2);
    lamp.setScale(1 + Math.sin(time / 260) * 0.05);
    strain = Math.max(0, strain - deltaMs / 180);
    paw.setX(262 + Math.round((Math.random() - 0.5) * strain));
  });
  stage.fadeIn(1800);
  scene.tweens.add({ targets: paw, y: 392, duration: 2600, ease: 'Sine.easeOut' });
  await stage.wait(2900);
  let tries = 0;
  let steps = 0;
  await new Promise<void>((resolve) => {
    let isBusy = false;
    const stop = stage.ask(
      [E(interludeLabels.go), { ...F(interludeLabels.more), tone: 'craving' as const }],
      (code) => {
        if (isBusy) return;
        if (code === 'KeyE') {
          tries += 1;
          strain = 9;
          playSound('latch');
          return;
        }
        isBusy = true;
        steps += 1;
        playSound('heart');
        scene.cameras.main.shake(240, 0.004);
        scene.tweens.add({
          targets: paw,
          y: 392 - steps * 26,
          duration: 900,
          ease: 'Sine.easeInOut',
        });
        scene.tweens.add({ targets: dark, fillAlpha: steps * 0.2, duration: 900 });
        scene.tweens.add({ targets: lamp, alpha: 0.7 - steps * 0.2, duration: 900 });
        void stage.wait(1000).then(() => {
          isBusy = false;
          if (steps < 3) return;
          stop();
          resolve();
        });
      },
    );
  });
  paw.setFrame(1);
  await stage.wait(260);
  // O que acontece depois, o jogo não mostra.
  stage.dark(1, 95);
  playSound('sink');
  await stage.wait(2200);
  return { voltas: tries };
}

/** Um dedo enorme, e uma frase que a mão não esqueceu. */
async function letras(stage: Stage, sentence: string): Promise<Done> {
  const { scene } = stage;
  stage.back('dirt');
  const paw = addPaw(stage, 80, 330).setFrame(1);
  const words = sentence || 'Eu volto sempre.';
  const lines = wrapped(words, 15);
  const size = lines.length > 3 ? 25 : 34;
  const marks: Phaser.GameObjects.Text[] = [];
  const spots = lines.flatMap((text, row) =>
    [...text].map((letter, i) => ({
      letter,
      x: 240 + (i - (text.length - 1) / 2) * size * 0.72,
      y: 136 + (row - (lines.length - 1) / 2) * size * 1.05,
    })),
  );
  stage.fadeIn(1600);
  await stage.wait(2000);
  const stop = stage.ask([{ ...E(interludeLabels.write), isHeld: true }], () => {});
  stage.holdAnywhere();
  let next = 0;
  let due = 0;
  await new Promise<void>((resolve) => {
    stage.each((deltaMs) => {
      const spot = spots[next];
      if (!spot) {
        stage.each(undefined);
        resolve();
        return;
      }
      if (!stage.isHolding) return;
      due -= deltaMs;
      paw.setPosition(spot.x + 28 + Math.random() * 2, spot.y + 172);
      if (due > 0) return;
      next += 1;
      if (spot.letter === ' ') return;
      due = 130;
      // Torta, como quem desaprendeu.
      const wobble = Math.sin(next * 12.9) * 43758.5;
      const turn = (wobble - Math.floor(wobble) - 0.5) * 26;
      marks.push(
        scene.add
          .text(spot.x, spot.y + turn * 0.2, spot.letter, {
            fontFamily: '"Jersey 10"',
            fontSize: `${size}px`,
            color: '#181422',
            stroke: '#7a6a70',
            strokeThickness: 1,
          })
          .setOrigin(0.5)
          .setAngle(turn)
          .setDepth(5),
      );
      playSound('scratch');
    });
  });
  stop();
  scene.tweens.add({ targets: paw, y: 420, duration: 900 });
  await stage.wait(3200);
  // Ele lê. E passa a mão por cima.
  paw.setFrame(0).setPosition(20, 268);
  playSound('sink');
  scene.tweens.add({ targets: paw, x: 470, duration: 1500, ease: 'Sine.easeInOut' });
  for (const mark of marks)
    scene.tweens.add({
      targets: mark,
      alpha: 0,
      x: mark.x + 14,
      delay: mark.x * 2.6,
      duration: 260,
    });
  await stage.wait(2300);
  return {};
}

/** Andar abafa a voz. Só quem para escuta. */
async function piada(stage: Stage, guide: string): Promise<Done> {
  const { scene } = stage;
  const roads = [0, 1].map((i) => stage.back('field').setX(i * GAME_WIDTH));
  // A única coisa que se vê dele: a sombra comprida no chão, e as luzes do peito.
  const shadow = scene.add
    .sprite(240, 34, STALKER.key, 0)
    .setOrigin(0.5, 0)
    .setFlipY(true)
    .setTint(0x05040a)
    .setTintMode(Phaser.TintModes.FILL)
    .setAlpha(0.82)
    .setDepth(8);
  const lights = CHEST.map(([x, y]) => ({
    y: 34 - y,
    glow: addGlow(scene, 240 + x, 34 - y, { radius: 12, alpha: 0.7, depth: 9, color: GOLD }),
  }));
  const [first] = lights;
  const small = addGlow(scene, first?.glow.x ?? 240, first?.y ?? 150, {
    radius: 40,
    alpha: 0.2,
    depth: 9,
    color: 0xc9fff8,
  });
  stage.dark(0.28, 7);
  stage.fadeIn(1800);
  await stage.wait(1500);
  const stop = stage.ask([{ ...E(interludeLabels.walk), isHeld: true }], () => {});
  stage.holdAnywhere();
  let walked = 0;
  let left = 900;
  let isTelling = false;
  let line = -1;
  let time = 0;
  const heard = await new Promise<boolean>((resolve) => {
    stage.each((deltaMs) => {
      time += deltaMs;
      const isWalking = stage.isHolding;
      const step = isWalking ? deltaMs : 0;
      if (step && Math.floor((walked + step) / 720) !== Math.floor(walked / 720)) {
        playSound('stomp');
        scene.cameras.main.shake(140, 0.004);
      }
      walked += step;
      for (const [i, road] of roads.entries())
        road.setX(
          Math.round(
            ((i * GAME_WIDTH - walked * 0.05 - GAME_WIDTH) % (GAME_WIDTH * 2)) + GAME_WIDTH,
          ),
        );
      shadow.setFrame(isWalking ? Math.floor(walked / 90) % WALK_FRAMES : STANDING);
      for (const { glow, y } of lights) glow.setY(y + (isWalking ? Math.sin(walked / 230) * 2 : 0));
      small.setAlpha(isWalking ? 0.12 : 0.5 + Math.sin(time / 200) * 0.12);
      if (isWalking) {
        // Andou no meio da frase: ele repete quando houver silêncio de novo.
        if (isTelling) {
          line -= 1;
          isTelling = false;
          stage.say(null);
        }
        left = 900;
        if (walked > 15_000) resolve(false);
        return;
      }
      left -= deltaMs;
      if (left > 0) return;
      line += 1;
      const text = joke[line];
      if (text) {
        isTelling = true;
        left = 1900 + text.length * 62;
        stage.say(text, guide);
      } else resolve(true);
    });
  });
  stage.each(undefined);
  stop();
  stage.say(null);
  await stage.wait(700);
  return { piada: heard };
}

/** Quebra a frase em linhas que cabem no chão. */
function wrapped(text: string, most: number): string[] {
  const lines: string[] = [];
  for (const word of text.split(' ')) {
    const last = lines.at(-1);
    if (last !== undefined && last.length + word.length < most)
      lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

export function play(
  id: InterludeId,
  stage: Stage,
  story: { sentence: string; guide: string },
): Promise<Done> {
  if (id === 'letras') return letras(stage, story.sentence);
  if (id === 'piada') return piada(stage, story.guide);
  return { flor, porta, crianca }[id](stage);
}
