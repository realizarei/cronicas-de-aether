import type * as Phaser from 'phaser';
import { GULA } from '@/content/gula';
import { BANQUET } from '@/content/maps/banquet';
import type { Hit } from '@/core/combat/types';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { flash, floatText, playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { banquetArt, CRUMB_COLORS, LIGHT_COLORS } from './art';
import type { Cutlery } from './Cutlery';
import type { Dishes } from './Dishes';

const FRAME = { laugh: 0, plate: 2, fork: 3, suck: 4, bite: 6, choke: 7, tired: 9 };
const STROLL = 62;
const BITE_REACH = 70;
/** Com que força a boca puxa, em pixels por segundo. Correr para longe vence. */
const PULL = { from: 26, to: 70 };

type State = 'rest' | 'plates' | 'forks' | 'donuts' | 'suck' | 'bite' | 'choke' | 'done';
const TIMES: Record<Exclude<State, 'done'>, number> = {
  rest: 1050,
  plates: 1500,
  forks: 2300,
  donuts: 2600,
  suck: 2500,
  bite: 500,
  choke: 3300,
};
const MENU = ['plates', 'forks', 'donuts', 'plates', 'suck'] as const;

export interface Dinner {
  scene: Phaser.Scene;
  hero: Target;
  dishes: Dishes;
  cutlery: Cutlery;
  /** Puxa o jogador na direção do ponto. */
  drag: (to: Point, step: number) => void;
  /** Muda a vida de Gula e diz se acabou. */
  wound: (damage: number) => boolean;
  onEnd: () => void;
}

/** Gula, debruçado do outro lado da mesa: serve pratos, garfos e rosquinhas, e tenta morder. */
export class Host implements Target {
  readonly radius = 44;
  isFurious = false;
  private readonly sprite: Phaser.GameObjects.Sprite;
  private readonly wind: Phaser.GameObjects.Graphics;
  private x = BANQUET.host.x;
  private side: 1 | -1 = 1;
  private state: State = 'rest';
  private timer = 1200;
  private clock = 0;
  private turn = 0;
  private served = 0;

  constructor(private readonly dinner: Dinner) {
    const { scene } = dinner;
    this.wind = scene.add.graphics().setDepth(3);
    this.sprite = scene.add
      .sprite(this.x, BANQUET.host.y, banquetArt('gula'), FRAME.laugh)
      .setOrigin(0.5, 1)
      .setDepth(BANQUET.host.y);
  }

  get center(): Point {
    return { x: this.x, y: BANQUET.host.y - 22 };
  }

  get mouth(): Point {
    return { x: this.x, y: BANQUET.host.y + 6 };
  }

  get alive(): boolean {
    return this.state !== 'done';
  }

  hurt({ damage, critical }: Hit): void {
    if (!this.alive || !damage) return;
    const isOpen = this.state === 'choke';
    this.lose(Math.round(damage * (isOpen ? GULA.weakness : 1)), isOpen, critical);
  }

  /** Um prato que voltou acerta em cheio, e atrapalha o que ele estava fazendo. */
  takeDish(): void {
    if (!this.alive) return;
    this.dinner.scene.cameras.main.shake(160, 0.006);
    this.lose(GULA.returned, true, true);
    if (this.state === 'suck') this.enter('choke');
  }

  heal(amount: number): void {
    this.dinner.wound(-amount);
    const { x, y } = this.center;
    floatText(this.dinner.scene, { x, y: y - 88 }, `+${amount}`, '#8dff9a', true);
  }

  update(deltaMs: number): void {
    const ms = deltaMs * (this.isFurious ? GULA.furySpeed : 1);
    this.clock += ms;
    this.timer -= ms;
    this.wind.clear();
    this.act(ms);
    this.draw();
  }

  settle(deltaMs: number): void {
    this.clock += deltaMs;
    this.wind.clear();
    this.draw();
  }

  tire(): void {
    this.sprite.setFrame(FRAME.tired);
  }

  smile(): void {
    this.sprite.setFrame(FRAME.laugh);
  }

  /** Volta para o meio da mesa. */
  centerUp(ms: number): Promise<void> {
    return new Promise((resolve) => {
      this.dinner.scene.tweens.add({
        targets: this,
        x: BANQUET.host.x,
        duration: ms,
        ease: 'Sine.easeInOut',
        onUpdate: () => this.sprite.setX(Math.round(this.x)),
        onComplete: () => resolve(),
      });
    });
  }

  /** Vai embora, já do tamanho de gente. */
  shrink(ms: number): void {
    this.dinner.scene.tweens.add({
      targets: this.sprite,
      scale: 0.12,
      alpha: 0,
      duration: ms,
      ease: 'Sine.easeIn',
      onComplete: () => this.sprite.destroy(),
    });
  }

  private lose(damage: number, isStrong: boolean, critical: boolean): void {
    const { scene } = this.dinner;
    const { x, y } = this.center;
    const color = isStrong ? '#6ef3e0' : critical ? '#ffd34d' : '#ffffff';
    floatText(scene, { x, y: y - 66 }, `${damage}`, color, critical || isStrong);
    playSparks(
      scene,
      { x, y: y - 20 },
      isStrong ? LIGHT_COLORS : CRUMB_COLORS,
      10,
      BANQUET.host.y + 2,
    );
    flash(this.sprite);
    if (!this.dinner.wound(damage)) return;
    this.state = 'done';
    this.wind.clear();
    this.dinner.onEnd();
  }

  private enter(state: Exclude<State, 'done'>): void {
    this.state = state;
    this.timer = TIMES[state];
    this.served = 0;
    if (state === 'suck') playSound('wind');
    if (state === 'choke') playSound('critical');
  }

  private act(ms: number): void {
    switch (this.state) {
      case 'rest':
        this.stroll(ms);
        if (this.timer > 0) return;
        this.enter(MENU[this.turn % MENU.length] ?? 'plates');
        this.turn += 1;
        return;
      case 'plates':
        this.serve(this.isFurious ? 5 : 3, () => this.throwPlate());
        break;
      case 'forks':
        this.serve(this.isFurious ? 5 : 3, () => this.dropFork());
        break;
      case 'donuts':
        this.serve(this.isFurious ? 2 : 1, () => this.rollDonuts());
        break;
      case 'suck':
        this.suck(ms);
        break;
    }
    if (this.timer > 0) return;
    if (this.state === 'suck') this.bite();
    else if (this.state === 'bite' && this.served) this.enter('choke');
    else this.enter('rest');
  }

  private stroll(ms: number): void {
    const { x, reach } = BANQUET.host;
    this.x += (this.side * STROLL * ms) / 1000;
    if (Math.abs(this.x - x) < reach) return;
    this.x = x + this.side * reach;
    this.side = this.side > 0 ? -1 : 1;
  }

  /** Reparte as porções ao longo do tempo do golpe. */
  private serve(count: number, portion: () => void): void {
    const whole = TIMES[this.state as 'plates'];
    if (this.served >= count || whole - this.timer < (this.served * whole * 0.7) / count) return;
    portion();
    this.served += 1;
  }

  private aim(from: Point): number {
    const { center } = this.dinner.hero;
    return Math.atan2(center.y + 13 - from.y, center.x - from.x);
  }

  private throwPlate(): void {
    const from = { x: this.x - 62, y: BANQUET.floor.top };
    const spread = (this.served - 1) * 0.3;
    this.dinner.dishes.throwAt(
      from,
      Math.max(0.2, Math.min(Math.PI - 0.2, this.aim(from) + spread)),
    );
    playSound('shoot');
  }

  private dropFork(): void {
    const { center } = this.dinner.hero;
    const { floor } = BANQUET;
    const scatter = this.isFurious && this.served % 2 ? 58 : 0;
    this.dinner.cutlery.stab({
      x: Math.max(
        floor.left,
        Math.min(floor.right, center.x + (Math.random() - 0.5) * 2 * scatter),
      ),
      y: Math.max(floor.top + 14, Math.min(floor.bottom, center.y + 13)),
    });
    playSound('warn');
  }

  /** Sempre sobra uma fileira livre. */
  private rollDonuts(): void {
    const free = Math.floor(Math.random() * BANQUET.lanes.length);
    BANQUET.lanes.forEach((y, i) => {
      if (i !== free) this.dinner.cutlery.roll(y, i % 2 ? -1 : 1);
    });
    playSound('warn');
  }

  private suck(ms: number): void {
    const share = 1 - this.timer / TIMES.suck;
    const { hero, drag } = this.dinner;
    drag(this.mouth, ((PULL.from + (PULL.to - PULL.from) * share) * ms) / 1000);
    // Riscos de ar correndo para a boca.
    this.wind.lineStyle(2, 0xffffff, 0.55);
    for (let i = 0; i < 16; i++) {
      const angle = 0.25 + ((i * 0.618) % 1) * (Math.PI - 0.5);
      const far = 230 * (1 - ((this.clock / 620 + i * 0.37) % 1)) + 34;
      const [c, s] = [Math.cos(angle), Math.sin(angle) * 0.9];
      const { x, y } = this.mouth;
      this.wind.lineBetween(x + c * far, y + s * far, x + c * (far + 26), y + s * (far + 26));
    }
    if (!hero.alive) this.timer = 0;
  }

  private bite(): void {
    const { hero, scene } = this.dinner;
    const { x, y } = hero.center;
    const caught = Math.hypot(x - this.mouth.x, y - this.mouth.y) < BITE_REACH;
    this.enter('bite');
    playSound('stomp');
    scene.cameras.main.shake(260, 0.009);
    playSparks(scene, { x: this.mouth.x, y: this.mouth.y }, CRUMB_COLORS, 26, BANQUET.host.y + 4);
    if (caught)
      hero.hurt({ damage: GULA.damage.bite, critical: false, from: this.mouth, knockback: 320 });
    // Mordeu o vento: engasga e fica de guarda aberta.
    else this.served = 1;
  }

  private draw(): void {
    this.sprite.setX(Math.round(this.x));
    if (this.state === 'done') return;
    const beat = Math.floor(this.clock / 190) % 2;
    const frames: Record<Exclude<State, 'done'>, number> = {
      rest: FRAME.laugh + beat,
      plates: FRAME.plate,
      forks: FRAME.fork,
      donuts: FRAME.laugh + beat,
      suck: FRAME.suck + beat,
      bite: FRAME.bite,
      choke: FRAME.choke + beat,
    };
    this.sprite.setFrame(frames[this.state]);
  }
}
