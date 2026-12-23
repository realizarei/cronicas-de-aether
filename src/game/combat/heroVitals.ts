import { blessings } from '@/content/blessings';
import { bondSkills } from '@/content/bondSkills';
import { classCombat } from '@/content/combat';
import { forgeSkills } from '@/content/forgeSkills';
import { starSkills } from '@/content/starSkills';
import { gainXp, xpToNext } from '@/core/combat/level';
import { type CombatStats, combatStats } from '@/core/combat/stats';
import { heroStore } from '@/shared/stores/heroStore';
import { showNotice } from '@/shared/stores/noticeStore';
import { playerStore } from '@/shared/stores/playerStore';
import {
  isBlessedByAmeth,
  isBlessedByMirwen,
  isMotherLulled,
  knowsBondSkill,
  knowsClassSkill,
  knowsForgeSkill,
  knowsStarSkill,
  progressStore,
} from '@/shared/stores/progressStore';

const SKILL_STEPS = 24;
/** Bênção de Mirwen: tempo sem apanhar até a vida voltar, e a parte dela que volta por segundo. */
const CALM_MS = 5000;
const AMETH_AGILITY = 0.65;
const STAR_RECHARGE = 0.75;
const MIRWEN_REGEN = 0.02;

/** Como a classe escolhida luta. */
export function heroClass() {
  const id = (playerStore.getState().job?.id ?? 'guerreiro') as keyof typeof classCombat;
  return {
    id,
    ...classCombat[id],
    starSkill: starSkills[id],
    bondSkill: bondSkills[id],
    forgeSkill: forgeSkills[id],
  };
}

const heroBlessing = () => {
  const chosen = playerStore.getState().blessing?.id;
  return blessings.find(({ id }) => id === chosen);
};

export const heroMoveSpeed = () => heroBlessing()?.moveSpeed ?? 1;

/** Vida, mana e nível do jogador. Continua valendo ao trocar de cena. */
class HeroVitals {
  stats!: CombatStats;
  private current = 0;
  private mana = 0;
  private calm = 0;

  /** Um personagem novo, com a história do começo. */
  begin(): void {
    progressStore.setState(progressStore.getInitialState());
    this.resume(1, 0);
  }

  /** Retoma um personagem que já existe, com a vida cheia. */
  resume(level: number, xp: number): void {
    heroStore.setState({
      ready: true,
      level,
      xp,
      xpToNext: xpToNext(level),
      skillCooldown: 0,
      starCooldown: 0,
      bondCooldown: 0,
      forgeCooldown: 0,
    });
    this.refreshStats();
    this.restore();
  }

  restore(): void {
    this.current = this.stats.maxHealth;
    this.mana = this.stats.maxMana;
    this.publish();
  }

  get health(): number {
    return this.current;
  }

  get isDown(): boolean {
    return this.current <= 0;
  }

  /** A habilidade da classe é a última lição do Mestre Ivo. */
  get knowsSkill(): boolean {
    return knowsClassSkill(progressStore.getState());
  }

  hurt(damage: number): number {
    const taken = Math.max(1, Math.round(damage * this.stats.damageTaken));
    this.current = Math.max(0, this.current - taken);
    this.calm = 0;
    this.publish();
    return taken;
  }

  /** Tira uma parte da vida cheia, mas sempre deixa um fio. Verdadeiro se só sobrou ele. */
  crush(share: number): boolean {
    this.current = Math.max(1, Math.round(this.current - this.stats.maxHealth * share));
    this.calm = 0;
    this.publish();
    return this.current <= 1;
  }

  /** Devolve quanto de vida voltou de fato. */
  heal(amount: number): number {
    const before = this.current;
    this.current = Math.min(this.stats.maxHealth, this.current + amount);
    this.publish();
    return Math.round(this.current - before);
  }

  spendMana(amount: number): boolean {
    if (this.mana < amount) return false;
    this.mana -= amount;
    this.publish();
    return true;
  }

  regenerate(deltaMs: number): void {
    this.calm += deltaMs;
    const { isDown, stats } = this;
    if (isBlessedByMirwen() && this.calm > CALM_MS && !isDown && this.current < stats.maxHealth)
      this.heal((stats.maxHealth * MIRWEN_REGEN * deltaMs) / 1000);
    if (this.mana >= this.stats.maxMana) return;
    const regained = (this.stats.manaRegen * deltaMs) / 1000;
    this.mana = Math.min(this.stats.maxMana, this.mana + regained);
    this.publish();
  }

  /** A segunda habilidade vem do pedaço da Estrela que estava no Rei Gosma. */
  get knowsStarSkill(): boolean {
    return knowsStarSkill(progressStore.getState());
  }

  /** A terceira nasce na noite em que o guia é levado. */
  get knowsBondSkill(): boolean {
    return knowsBondSkill(progressStore.getState());
  }

  /** Quanto do descanso normal leva até rolar de novo. A bênção de Ameth encurta. */
  get agility(): number {
    return isBlessedByAmeth() ? AMETH_AGILITY : 1;
  }

  /** Quanto da recarga normal as habilidades levam. O pedaço da árvore-mãe acelera. */
  get recharge(): number {
    return isMotherLulled() ? STAR_RECHARGE : 1;
  }

  /** A quarta é forjada em Brasaforte. */
  get knowsForgeSkill(): boolean {
    return knowsForgeSkill(progressStore.getState());
  }

  setCooldown(
    slot: 'skillCooldown' | 'starCooldown' | 'bondCooldown' | 'forgeCooldown',
    share: number,
  ): void {
    const value = Math.ceil(share * SKILL_STEPS) / SKILL_STEPS;
    if (heroStore.getState()[slot] !== value) heroStore.setState({ [slot]: value });
  }

  /** Soma experiência. Devolve verdadeiro ao subir de nível, o que também recupera tudo. */
  gainXp(amount: number): boolean {
    const before = heroStore.getState();
    const { level, xp } = gainXp(before, amount);
    heroStore.setState({ level, xp, xpToNext: xpToNext(level) });
    if (level === before.level) return false;
    this.refreshStats();
    this.restore();
    showNotice(`Nível ${level}`, 'Você está mais forte.');
    return true;
  }

  private refreshStats(): void {
    const { race, job } = playerStore.getState();
    const { level } = heroStore.getState();
    this.stats = combatStats(
      [race, job],
      level,
      heroClass().attack.scaling,
      heroBlessing()?.combat,
    );
  }

  /** Publica só números inteiros, para a interface não redesenhar a cada quadro. */
  private publish(): void {
    const next = {
      health: Math.ceil(this.current),
      maxHealth: this.stats.maxHealth,
      mana: Math.floor(this.mana),
      maxMana: this.stats.maxMana,
    };
    const now = heroStore.getState();
    const changed = (Object.keys(next) as (keyof typeof next)[]).some((k) => now[k] !== next[k]);
    if (changed) heroStore.setState(next);
  }
}

export const heroVitals = new HeroVitals();
