import { ChoicePanel } from './choice/ChoicePanel';
import { CutsceneOverlay } from './cutscene/CutsceneOverlay';
import { DialogueBox } from './dialogue/DialogueBox';
import { GuideBubble } from './guide/GuideBubble';
import { ActionHint } from './hud/ActionHint';
import { AreaBanner } from './hud/AreaBanner';
import { BossBar } from './hud/BossBar';
import { ControlsHint } from './hud/ControlsHint';
import { CravingKey } from './hud/CravingKey';
import { FpsMeter } from './hud/FpsMeter';
import { HeroStatus } from './hud/HeroStatus';
import { MirrorKey } from './hud/MirrorKey';
import { Notice } from './hud/Notice';
import { Objective } from './hud/Objective';
import { PauseButton } from './hud/PauseButton';
import { RewindKey } from './hud/RewindKey';
import { ScoreBoard } from './hud/ScoreBoard';
import { Wardrobe } from './look/Wardrobe';
import { NamePrompt } from './name/NamePrompt';
import { GamePanel } from './panels/GamePanel';
import { TitleScreen } from './title/TitleScreen';
import { RotateNotice } from './touch/RotateNotice';
import { TouchPad } from './touch/TouchPad';
import { useTouch } from './touch/useTouch';
import './ui.css';
import './touch/touchLayout.css';

export function UiRoot() {
  return (
    <div className="ui-root" data-touch={useTouch()}>
      <TouchPad />
      <TitleScreen />
      <HeroStatus />
      <Objective />
      <ScoreBoard />
      <CravingKey />
      <RewindKey />
      <MirrorKey />
      <BossBar />
      <AreaBanner />
      <Notice />
      <ControlsHint />
      <ActionHint />
      <PauseButton />
      <ChoicePanel />
      <NamePrompt />
      <Wardrobe />
      <FpsMeter />
      <GuideBubble />
      <DialogueBox />
      <CutsceneOverlay />
      <GamePanel />
      <RotateNotice />
    </div>
  );
}
