import { useStore } from 'zustand';
import { eraserStore } from '@/shared/stores/eraserStore';
import { stolenStore } from '@/shared/stores/stolenStore';
import { ChoicePanel } from './choice/ChoicePanel';
import { CutsceneOverlay } from './cutscene/CutsceneOverlay';
import { DialogueBox } from './dialogue/DialogueBox';
import { GuideBubble } from './guide/GuideBubble';
import { ActionHint } from './hud/ActionHint';
import { AreaBanner } from './hud/AreaBanner';
import { BossBar } from './hud/BossBar';
import { ControlsHint } from './hud/ControlsHint';
import { CravingKey } from './hud/CravingKey';
import { Credits } from './hud/Credits';
import { FpsMeter } from './hud/FpsMeter';
import { HeroStatus } from './hud/HeroStatus';
import { HoldKey } from './hud/HoldKey';
import { MirrorKey } from './hud/MirrorKey';
import { Notice } from './hud/Notice';
import { Objective } from './hud/Objective';
import { PauseButton } from './hud/PauseButton';
import { PromptKeys } from './hud/PromptKeys';
import { Recap } from './hud/Recap';
import { RewindKey } from './hud/RewindKey';
import { ScoreBoard } from './hud/ScoreBoard';
import { SupremeKey } from './hud/SupremeKey';
import { WordKey } from './hud/WordKey';
import { Wardrobe } from './look/Wardrobe';
import { NamePrompt } from './name/NamePrompt';
import { SentencePrompt } from './name/SentencePrompt';
import { GamePanel } from './panels/GamePanel';
import { TitleScreen } from './title/TitleScreen';
import { RotateNotice } from './touch/RotateNotice';
import { TouchPad } from './touch/TouchPad';
import { useTouch } from './touch/useTouch';
import './ui.css';
import './blank.css';
import './stolen.css';
import './touch/touchLayout.css';

export function UiRoot() {
  // A Borracha apaga a interface no meio da luta.
  const isBlank = useStore(eraserStore, (state) => state.isBlank);
  const stolen = useStore(stolenStore);
  return (
    <div
      className="ui-root"
      data-touch={useTouch()}
      data-blank={isBlank}
      data-no-bar={stolen.bar}
      data-no-colors={stolen.colors}
      data-no-icons={stolen.icons}
    >
      <TouchPad />
      <TitleScreen />
      <HeroStatus />
      <Objective />
      <ScoreBoard />
      <CravingKey />
      <RewindKey />
      <MirrorKey />
      <WordKey />
      <SupremeKey />
      <BossBar />
      <AreaBanner />
      <Notice />
      <Recap />
      <ControlsHint />
      <ActionHint />
      <PauseButton />
      <ChoicePanel />
      <NamePrompt />
      <SentencePrompt />
      <Wardrobe />
      <FpsMeter />
      <GuideBubble />
      <DialogueBox />
      <CutsceneOverlay />
      <HoldKey />
      <PromptKeys />
      <Credits />
      <GamePanel />
      <RotateNotice />
    </div>
  );
}
