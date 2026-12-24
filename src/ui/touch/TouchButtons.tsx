import { type CSSProperties, type PointerEvent, type ReactNode, useRef } from 'react';
import { useStore } from 'zustand';
import { classes } from '@/content/classes';
import { heroStore } from '@/shared/stores/heroStore';
import { playerStore } from '@/shared/stores/playerStore';
import {
  knowsBondSkill,
  knowsClassSkill,
  knowsForgeSkill,
  knowsStarSkill,
  progressStore,
} from '@/shared/stores/progressStore';
import { type TouchPress, touchInput } from '@/shared/touchInput';

/** Arrastar além disto, em pixels da tela, troca a mira automática pela do dedo. */
const AIM_DRAG = 26;

/** Atacar, rolar e as habilidades, em volta do polegar direito. */
export function TouchButtons() {
  const { skillCooldown, starCooldown, bondCooldown, forgeCooldown } = useStore(heroStore);
  const learned = useStore(progressStore, knowsClassSkill);
  const hasStar = useStore(progressStore, knowsStarSkill);
  const hasBond = useStore(progressStore, knowsBondSkill);
  const hasForge = useStore(progressStore, knowsForgeSkill);
  // Logo depois de Vésper, o botão fica ali, para o jogador descobrir que não responde.
  const isHollow = useStore(progressStore, ({ soniria }) => soniria === 'woke');
  return (
    <div className="touch-buttons">
      <AttackButton />
      <HeavyButton />
      <PressButton press="roll" label="Rolar" />
      <PressButton press="jump" label="Pular" />
      {(learned || isHollow) && (
        <PressButton press="skill" label="Habilidade" cooldown={skillCooldown} />
      )}
      {hasBond && <PressButton press="bond" label="O que ele deixou" cooldown={bondCooldown} />}
      {hasForge && <PressButton press="forge" label="Golpe da forja" cooldown={forgeCooldown} />}
      {hasStar && (
        <PressButton press="star" label="Habilidade da estrela" cooldown={starCooldown} />
      )}
    </div>
  );
}

function AttackButton() {
  const job = useStore(playerStore, (state) => state.job);
  const start = useRef({ x: 0, y: 0 });
  const stop = () => {
    touchInput.attacking = false;
    touchInput.aim = null;
  };
  return (
    <button
      type="button"
      className="touch-button"
      data-press="attack"
      aria-label="Atacar"
      style={{ '--job': classes.findIndex(({ id }) => id === job?.id) } as CSSProperties}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        start.current = { x: event.clientX, y: event.clientY };
        touchInput.attacking = true;
      }}
      onPointerMove={(event: PointerEvent) => {
        if (!touchInput.attacking) return;
        const x = event.clientX - start.current.x;
        const y = event.clientY - start.current.y;
        const length = Math.hypot(x, y);
        touchInput.aim = length > AIM_DRAG ? { x: x / length, y: y / length } : null;
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onLostPointerCapture={stop}
    >
      <span className="touch-weapon" />
    </button>
  );
}

/** Segurar carrega, soltar bate. A mira é a automática. */
function HeavyButton() {
  const stop = () => {
    touchInput.charging = false;
  };
  return (
    <button
      type="button"
      className="touch-button"
      data-press="heavy"
      aria-label="Golpe pesado"
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        touchInput.charging = true;
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onLostPointerCapture={stop}
    >
      <span className="touch-icon" />
    </button>
  );
}

interface PressButtonProps {
  press: TouchPress;
  label: string;
  /** Parte que falta da recarga, de 0 a 1. */
  cooldown?: number;
}

/** Soltar qualquer botão fecha a pipa. */
const stopGlide = () => {
  touchInput.gliding = false;
};

function PressButton({ press, label, cooldown = 0 }: PressButtonProps): ReactNode {
  return (
    <button
      type="button"
      className="touch-button"
      data-press={press}
      data-cooling={cooldown > 0}
      aria-label={label}
      style={{ '--cooldown': cooldown } as CSSProperties}
      onPointerDown={() => {
        touchInput.presses.add(press);
        if (press === 'jump') touchInput.gliding = true;
      }}
      onPointerUp={stopGlide}
      onPointerCancel={stopGlide}
      onLostPointerCapture={stopGlide}
    >
      <span className="touch-icon" />
    </button>
  );
}
