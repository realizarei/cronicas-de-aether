import * as Phaser from 'phaser';
import { GIRL, type MemoryId, memoryLines, TRAVELER } from '@/content/dialogues/memories';
import { sceneSongs } from '@/content/songs';
import { setSceneSong } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { GAME_HEIGHT, GAME_WIDTH } from '@/shared/display';
import { Director } from '../cutscene/Director';
import { addGlow } from '../effects/light';
import { pixelTexture } from '../effects/textures';

const key = (name: string) => `opening-${name}`;
const IMAGES = [
  'sky',
  'hills',
  'plain',
  'grass',
  'hold-light',
  'hug-light',
  'gate',
  'clouds',
] as const;
const SHEETS = {
  traveler: { frameWidth: 92, frameHeight: 112 },
  'traveler-far': { frameWidth: 33, frameHeight: 40 },
  girl: { frameWidth: 99, frameHeight: 144 },
};
const NIGHT = [6, 4, 15] as const;
const WHITE = [255, 255, 255] as const;
const DARK = 0x06040f;
/** As quatorze luzes: um pedaço da Estrela de cada cor. */
const LIGHTS = [
  0x6ef3e0, 0xffd95e, 0x9dff8a, 0x5fb8ee, 0xff8a63, 0xd9b8ff, 0xffc861, 0xc9fff8, 0xff9fc4,
  0xf0a062, 0xfff0b8, 0x8f7ae0, 0xffffff, 0x7eeccd,
];
/** Altura das barras de cinema, que cobrem o pé da tela. */
const BAR = 28;
const STILL = 6;
const WAVING = 7;

type Drawn = Phaser.GameObjects.Image | Phaser.GameObjects.Sprite;

export interface MemoryRequest {
  memory: MemoryId;
  /** Chamado quando a lembrança termina ou é pulada, com a tela já coberta. */
  onEnd: () => void;
}

/** As lembranças do Viajante, cada uma em um ou mais planos. O rosto dele nunca aparece. */
export class MemoryScene extends Phaser.Scene {
  private director!: Director;
  /** Tudo o que está no plano da vez, para trocar de plano de uma vez só. */
  private shot!: Phaser.GameObjects.Container;
  private orbit: {
    spark: Phaser.GameObjects.Image;
    halo: Phaser.GameObjects.Image;
    phase: number;
  }[] = [];
  private center: { x: number; y: number; reach: number } = { x: 0, y: 0, reach: 0 };

  constructor() {
    super('Memory');
  }

  preload(): void {
    for (const name of IMAGES) this.load.image(key(name), `assets/opening/${name}.png`);
    for (const [name, frame] of Object.entries(SHEETS))
      this.load.spritesheet(key(name), `assets/opening/${name}.png`, frame);
  }

  create(request: MemoryRequest): void {
    setSceneSong(sceneSongs.Memory);
    for (const name of ['traveler', 'traveler-far']) {
      if (this.anims.exists(key(name))) continue;
      const frames = this.anims.generateFrameNumbers(key(name), { start: 0, end: 5 });
      this.anims.create({ key: key(name), frames, frameRate: 8, repeat: -1 });
    }
    this.orbit = [];
    this.shot = this.add.container();
    this.cameras.main.setBackgroundColor(DARK);
    this.director = new Director(this);
    void this.recall(request);
  }

  override update(time: number): void {
    const { x, y, reach } = this.center;
    for (const { spark, halo, phase } of this.orbit) {
      const angle = time / 900 + phase;
      const at = {
        x: Math.round(x + Math.cos(angle) * reach),
        y: Math.round(y + Math.sin(angle) * reach * 0.42 + Math.sin(time / 500 + phase * 3) * 2),
      };
      spark.setPosition(at.x, at.y);
      halo.setPosition(at.x, at.y);
    }
  }

  private async recall({ memory, onEnd }: MemoryRequest): Promise<void> {
    const shots: Record<MemoryId, () => Promise<void>> = {
      farewell: async () => {
        await this.walkAway();
        await this.sayGoodbye();
      },
      hunger: () => this.holdLights(),
      gate: () => this.reachGate(),
    };
    await this.director.play(shots[memory]);
    if (!this.scene.isActive()) return;
    // Pulada ou vista até o fim, toda lembrança termina na luz branca.
    this.cameras.main.fadeOut(700, ...WHITE);
    this.time.delayedCall(800, onEnd);
  }

  /** Plano 1: a planície das estrelas caídas, e alguém pequeno atravessando. */
  private async walkAway(): Promise<void> {
    const { director } = this;
    this.cut();
    this.image('sky', 0, 0);
    const hills = this.image('hills', 0, 0);
    const plain = this.image('plain', 0, 0);
    const traveler = this.sprite('traveler-far', 96, 214).play(key('traveler-far'));
    const grass = this.image('grass', -20, GAME_HEIGHT - BAR - 52);
    this.dust();
    this.addOrbit(17, 1);
    void director.fade('in', 1600, NIGHT);
    const crossing = Promise.all([
      director.move({ targets: hills, x: -44, duration: 9800, ease: 'Linear' }),
      director.move({ targets: plain, x: -120, duration: 9800, ease: 'Linear' }),
      director.move({ targets: grass, x: -200, duration: 9800, ease: 'Linear' }),
      director.move({
        targets: traveler,
        x: 214,
        y: 208,
        duration: 9800,
        ease: 'Linear',
        onUpdate: () => {
          this.center = { x: traveler.x, y: traveler.y - 24, reach: 17 };
        },
      }),
    ]);
    // Se a cena for pulada, quem espera por isto é o roteiro logo abaixo.
    crossing.catch(() => {});
    await director.wait(1500);
    await director.say({ text: memoryLines.farewell.when, isCaption: true }, 900);
    await crossing;
  }

  /** Plano 2: a menina que ficou, e a promessa. */
  private async sayGoodbye(): Promise<void> {
    const { director } = this;
    await director.fade('out', 500, NIGHT);
    this.cut();
    const sky = this.image('sky', 0, 0);
    this.image('hills', -40, 0);
    this.image('plain', -90, 0);
    const traveler = this.sprite('traveler', 306, 238).play(key('traveler'));
    const girl = this.sprite('girl', 128, 268);
    const lantern = addGlow(this, 168, 200, { radius: 74, alpha: 0.6, depth: 0, color: 0xffab45 });
    this.shot.add(lantern);
    this.image('grass', -120, GAME_HEIGHT - BAR - 46);
    this.dust();
    this.addOrbit(46, 2);
    const follow = () => {
      this.center = { x: traveler.x, y: traveler.y - 62, reach: 46 };
    };
    follow();
    this.tweens.add({
      targets: lantern,
      alpha: 0.42,
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    // O plano desliza devagar; o céu fica no lugar, para não mostrar a beirada.
    this.tweens.add({ targets: this.shot, x: -8, duration: 14000 });
    this.tweens.add({ targets: sky, x: 8, duration: 14000 });
    void director.fade('in', 700, NIGHT);
    await director.move({
      targets: traveler,
      x: 330,
      y: 232,
      duration: 1500,
      ease: 'Linear',
      onUpdate: follow,
    });
    girl.setFrame(2);
    traveler.anims.stop();
    traveler.setFrame(0);
    await director.say({ text: memoryLines.farewell.wait, voice: GIRL });
    girl.setFrame(1);
    await director.wait(500);
    await director.say({ text: memoryLines.farewell.question, voice: GIRL }, 500);
    traveler.setFrame(STILL);
    await director.wait(900);
    await director.say({ text: memoryLines.farewell.always, voice: TRAVELER }, 400);
    girl.setFrame(2);
    await director.say({ text: memoryLines.farewell.promise, voice: GIRL });
    traveler.setFrame(WAVING);
    await director.say({ text: memoryLines.farewell.promised, voice: TRAVELER }, 300);
    girl.setFrame(1);
    traveler.play(key('traveler'));
    await director.move({
      targets: traveler,
      x: 392,
      y: 222,
      alpha: 0.75,
      duration: 2600,
      ease: 'Linear',
      onUpdate: follow,
    });
  }

  /** As luzes nas mãos. Uma falha, e ele abraça as outras com força. */
  private async holdLights(): Promise<void> {
    const { director } = this;
    this.cut();
    this.image('hold-light', 0, 0);
    this.addOrbit(66, 3);
    this.center = { x: 240, y: 146, reach: 76 };
    void director.fade('in', 1400, WHITE);
    await director.wait(3400);
    const [dying] = this.orbit;
    if (dying) {
      playSound('flicker');
      this.tweens.add({
        targets: [dying.spark, dying.halo],
        alpha: 0,
        duration: 130,
        yoyo: true,
        repeat: 3,
        onComplete: () => {
          dying.spark.setVisible(false);
          dying.halo.setVisible(false);
        },
      });
    }
    await director.wait(1500);
    for (const { spark, halo } of this.orbit)
      this.tweens.add({ targets: [spark, halo], alpha: 0, scale: 0.2, duration: 420 });
    this.tweens.add({ targets: this.center, reach: 8, duration: 420, ease: 'Quad.easeIn' });
    await director.wait(380);
    this.image('hug-light', 0, 0);
    this.cameras.main.shake(180, 0.006);
    playSound('stomp');
    await director.wait(700);
    await director.say({ text: memoryLines.hunger.more, voice: TRAVELER }, 500);
  }

  /** A porta no céu. A lembrança corta quando ela começa a abrir. */
  private async reachGate(): Promise<void> {
    const { director } = this;
    this.cut();
    this.image('gate', 0, 0);
    const seam = this.add
      .rectangle(240, 108, 2, 196, 0xffffff)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.8);
    const flood = addGlow(this, 240, 120, { radius: 210, alpha: 0, depth: 0, color: 0xc9fff8 });
    this.shot.add([seam, flood]);
    const traveler = this.sprite('traveler-far', 240, 262).play(key('traveler-far'));
    const clouds = this.image('clouds', -40, GAME_HEIGHT - BAR - 78);
    this.tweens.add({ targets: clouds, x: -170, duration: 16000 });
    this.addOrbit(15, 1);
    const follow = () => {
      this.center = { x: traveler.x, y: traveler.y - 22, reach: 15 };
    };
    follow();
    void director.fade('in', 1400, WHITE);
    await director.move({
      targets: traveler,
      y: 216,
      duration: 3600,
      ease: 'Linear',
      onUpdate: follow,
    });
    traveler.anims.stop();
    traveler.setFrame(0);
    await director.wait(500);
    await director.say({ text: memoryLines.gate.here, voice: TRAVELER });
    playSound('gate');
    this.cameras.main.shake(1500, 0.0025);
    this.tweens.add({ targets: flood, alpha: 0.5, duration: 1500, ease: 'Quad.easeIn' });
    await director.move({ targets: seam, scaleX: 3, duration: 1500, ease: 'Quad.easeIn' });
  }

  // Montagem de cada plano.

  /** Esvazia a tela para o próximo plano. */
  private cut(): void {
    this.tweens.killAll();
    this.orbit = [];
    this.shot.removeAll(true);
    this.shot.setPosition(0, 0);
  }

  private image(name: (typeof IMAGES)[number], x: number, y: number): Phaser.GameObjects.Image {
    return this.put(this.add.image(x, y, key(name)).setOrigin(0));
  }

  private sprite(name: keyof typeof SHEETS, x: number, y: number): Phaser.GameObjects.Sprite {
    return this.put(this.add.sprite(x, y, key(name)).setOrigin(0.5, 1));
  }

  private put<T extends Drawn>(drawn: T): T {
    this.shot.add(drawn);
    return drawn;
  }

  /** As luzes que acompanham o Viajante. */
  private addOrbit(reach: number, size: number): void {
    this.orbit = LIGHTS.map((color, i) => {
      const halo = addGlow(this, 0, 0, { radius: 4 + size * 4, alpha: 0.32, depth: 0, color });
      const spark = this.add
        .image(0, 0, pixelTexture(this))
        .setScale(size + 1)
        .setTint(color);
      this.shot.add([halo, spark]);
      return { spark, halo, phase: (i / LIGHTS.length) * Math.PI * 2 };
    });
    this.center = { ...this.center, reach };
  }

  /** Poeira de estrela subindo do chão. */
  private dust(): void {
    this.shot.add(
      this.add.particles(0, 0, pixelTexture(this), {
        x: { min: 0, max: GAME_WIDTH },
        y: { min: 150, max: GAME_HEIGHT },
        speedY: { min: -14, max: -4 },
        speedX: { min: 3, max: 14 },
        lifespan: { min: 2200, max: 4600 },
        alpha: { values: [0, 1, 0.4, 0] },
        scale: { min: 1, max: 2 },
        tint: [0xc9fff8, 0xffe2a0, 0xffffff, 0xe4d8ff],
        frequency: 60,
        advance: 4600,
      }),
    );
  }
}
