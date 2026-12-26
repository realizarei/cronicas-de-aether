import type * as Phaser from 'phaser';
import { GAME_WIDTH } from '@/shared/display';

const PAPER = { x: 90, y: 34, width: 300, height: 168 };
const LINE = 20;
const STYLE = { fontFamily: '"Jersey 10"', fontSize: '19px', color: '#2c2440' };

interface Letter {
  text: string;
  sign: string;
  shake: number;
}

/** Uma folha aberta na tela. Quanto mais a mão treme, mais cada letra sai do lugar. */
export function showLetter(
  scene: Phaser.Scene,
  depth: number,
  { text, sign, shake }: Letter,
): Phaser.GameObjects.Container {
  const sheet = scene.add.container(0, 0).setDepth(depth).setScrollFactor(0);
  const { x, y, width, height } = PAPER;
  const paper = scene.add.graphics();
  paper
    .fillStyle(0x06040a, 0.55)
    .fillRect(0, 0, GAME_WIDTH, 270)
    .fillStyle(0x4a3438)
    .fillRect(x + 3, y + 4, width, height)
    .fillStyle(0xe9dcc4)
    .fillRect(x, y, width, height)
    .fillStyle(0xd8c8a8)
    .fillRect(x, y + height / 2, width, 1)
    .fillRect(x + width / 2, y, 1, height);
  sheet.add(paper);
  // A última carta: só a farinha de um polegar.
  if (!text) {
    const smudge = scene.add.graphics().lineStyle(1, 0xd8c8a8, 0.9).fillStyle(0xfffdf6, 0.35);
    smudge.fillEllipse(x + 199, y + 107, 34, 36).fillStyle(0xfffdf6, 0.5);
    smudge.fillEllipse(x + 196, y + 104, 21, 27).fillStyle(0xe9dcc4, 0.9);
    // As linhas do dedo.
    for (const ring of [15, 9, 4]) smudge.strokeEllipse(x + 196, y + 104, ring, ring * 1.35);
    smudge.fillStyle(0xfffdf6, 0.8);
    for (const [dx, dy] of [
      [-18, 10],
      [16, -14],
      [22, 8],
      [-12, -19],
      [30, 20],
    ] as const)
      smudge.fillRect(x + 196 + dx, y + 104 + dy, 2, 2);
    sheet.add(smudge);
    return sheet;
  }
  const measure = scene.add.text(0, 0, '', STYLE).setVisible(false);
  const widthOf = (part: string) => measure.setText(part).width;
  const lines: string[] = [];
  for (const word of text.split(' ')) {
    const last = lines.at(-1);
    if (last !== undefined && widthOf(`${last} ${word}`) < width - 36)
      lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  let seed = 7;
  const off = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed / 2147483647 - 0.5) * 2 * shake;
  };
  const write = (line: string, left: number, top: number) => {
    for (let i = 0; i < line.length; i++) {
      const letter = line[i] ?? '';
      if (letter === ' ') continue;
      sheet.add(
        scene.add
          .text(left + widthOf(line.slice(0, i)) + off() * 0.3, top + off(), letter, STYLE)
          .setAngle(off() * 4),
      );
    }
  };
  for (const [row, line] of lines.entries()) write(line, x + 18, y + 12 + row * LINE);
  write(sign, x + width - 18 - widthOf(sign), y + height - 26);
  measure.destroy();
  return sheet;
}
