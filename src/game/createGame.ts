import * as Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '@/shared/display';
import { sessionStore } from '@/shared/stores/sessionStore';
import { SteadyGame } from './SteadyGame';
import { AltoraioScene } from './scenes/AltoraioScene';
import { AmbarraScene } from './scenes/AmbarraScene';
import { ArenaFinalScene } from './scenes/ArenaFinalScene';
import { ArenaScene } from './scenes/ArenaScene';
import { AshesScene } from './scenes/AshesScene';
import { AtticScene } from './scenes/AtticScene';
import { AzharScene } from './scenes/AzharScene';
import { BallroomScene } from './scenes/BallroomScene';
import { BanquetScene } from './scenes/BanquetScene';
import { BedsScene } from './scenes/BedsScene';
import { BeiraScene } from './scenes/BeiraScene';
import { BootScene } from './scenes/BootScene';
import { BrasaforteScene } from './scenes/BrasaforteScene';
import { CampScene } from './scenes/CampScene';
import { CantigaScene } from './scenes/CantigaScene';
import { CaravanScene } from './scenes/CaravanScene';
import { CollapseScene } from './scenes/CollapseScene';
import { CoralScene } from './scenes/CoralScene';
import { CraterScene } from './scenes/CraterScene';
import { CristalysScene } from './scenes/CristalysScene';
import { DarkWalkScene } from './scenes/DarkWalkScene';
import { DreamScene } from './scenes/DreamScene';
import { DunesScene } from './scenes/DunesScene';
import { EraserScene } from './scenes/EraserScene';
import { EscapeScene } from './scenes/EscapeScene';
import { EveScene } from './scenes/EveScene';
import { ForestScene } from './scenes/ForestScene';
import { ForgeScene } from './scenes/ForgeScene';
import { GeneralsScene } from './scenes/GeneralsScene';
import { HeartwoodScene } from './scenes/HeartwoodScene';
import { HomeWalkScene } from './scenes/HomeWalkScene';
import { HoravaScene } from './scenes/HoravaScene';
import { HouseScene } from './scenes/HouseScene';
import { HydraScene } from './scenes/HydraScene';
import { InterludeScene } from './scenes/InterludeScene';
import { KingScene } from './scenes/KingScene';
import { LibraryScene } from './scenes/LibraryScene';
import { LodgeScene } from './scenes/LodgeScene';
import { LumenScene } from './scenes/LumenScene';
import { MaraveuScene } from './scenes/MaraveuScene';
import { MemoryScene } from './scenes/MemoryScene';
import { MidnightScene } from './scenes/MidnightScene';
import { MimicScene } from './scenes/MimicScene';
import { MineScene } from './scenes/MineScene';
import { MirrorScene } from './scenes/MirrorScene';
import { MuseumScene } from './scenes/MuseumScene';
import { NightmareScene } from './scenes/NightmareScene';
import { OasisScene } from './scenes/OasisScene';
import { OcaScene } from './scenes/OcaScene';
import { OssaliaScene } from './scenes/OssaliaScene';
import { PrisonScene } from './scenes/PrisonScene';
import { RaizaltaScene } from './scenes/RaizaltaScene';
import { RascunhoScene } from './scenes/RascunhoScene';
import { ReaperScene } from './scenes/ReaperScene';
import { ReefScene } from './scenes/ReefScene';
import { ReliquaryScene } from './scenes/ReliquaryScene';
import { RestoScene } from './scenes/RestoScene';
import { RootsScene } from './scenes/RootsScene';
import { SanctuaryScene } from './scenes/SanctuaryScene';
import { SeraphScene } from './scenes/SeraphScene';
import { ShadowScene } from './scenes/ShadowScene';
import { ShoreScene } from './scenes/ShoreScene';
import { SkyfallScene } from './scenes/SkyfallScene';
import { StarDoorScene } from './scenes/StarDoorScene';
import { ThatDayScene } from './scenes/ThatDayScene';
import { TheaterScene } from './scenes/TheaterScene';
import { TitleScene } from './scenes/TitleScene';
import { TravelerScene } from './scenes/TravelerScene';
import { TrincaliaScene } from './scenes/TrincaliaScene';
import { UmbravelScene } from './scenes/UmbravelScene';
import { VillageScene } from './scenes/VillageScene';
import { VitraliaScene } from './scenes/VitraliaScene';
import { VoyageScene } from './scenes/VoyageScene';
import { WoodlotScene } from './scenes/WoodlotScene';
import { applySettings } from './systems/applySettings';
import { versionAssets } from './systems/versionAssets';

versionAssets();

export interface GameHandle {
  setPixelScale(scale: number): void;
  destroy(): void;
}

export function createGame(parent: HTMLElement, pixelScale: number): GameHandle {
  const game = new SteadyGame({
    type: Phaser.WEBGL,
    parent,
    backgroundColor: '#0d0a22',
    pixelArt: true,
    roundPixels: true,
    banner: false,
    scale: {
      mode: Phaser.Scale.NONE,
      width: GAME_WIDTH,
      height: GAME_HEIGHT,
      zoom: pixelScale,
    },
    scene: [
      BootScene,
      TitleScene,
      MemoryScene,
      InterludeScene,
      CampScene,
      ArenaScene,
      ArenaFinalScene,
      SanctuaryScene,
      VillageScene,
      ForestScene,
      WoodlotScene,
      EscapeScene,
      VoyageScene,
      HydraScene,
      ShoreScene,
      AshesScene,
      BrasaforteScene,
      CraterScene,
      LodgeScene,
      AltoraioScene,
      SkyfallScene,
      BeiraScene,
      HoravaScene,
      MimicScene,
      MidnightScene,
      AtticScene,
      CristalysScene,
      PrisonScene,
      MirrorScene,
      DreamScene,
      NightmareScene,
      LibraryScene,
      RascunhoScene,
      EraserScene,
      KingScene,
      RaizaltaScene,
      RootsScene,
      TheaterScene,
      CantigaScene,
      HeartwoodScene,
      DunesScene,
      AmbarraScene,
      MineScene,
      ForgeScene,
      OasisScene,
      BanquetScene,
      CaravanScene,
      AzharScene,
      ReefScene,
      MaraveuScene,
      CoralScene,
      VitraliaScene,
      MuseumScene,
      ReliquaryScene,
      OssaliaScene,
      ReaperScene,
      TrincaliaScene,
      GeneralsScene,
      UmbravelScene,
      BallroomScene,
      CollapseScene,
      OcaScene,
      RestoScene,
      LumenScene,
      BedsScene,
      SeraphScene,
      EveScene,
      StarDoorScene,
      ShadowScene,
      ThatDayScene,
      TravelerScene,
      HomeWalkScene,
      HouseScene,
      DarkWalkScene,
    ],
  });

  const stopSettings = applySettings(game);

  return {
    setPixelScale: (scale) => {
      game.scale.setZoom(scale);
    },
    destroy: () => {
      stopSettings();
      sessionStore.setState({ phase: 'booting' });
      game.destroy(true);
    },
  };
}
