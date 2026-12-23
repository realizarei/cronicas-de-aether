# Por dentro do código

Phaser 4, React e TypeScript. Precisa do Node 24 ou mais novo. Rode `npm install` e depois `npm run dev`.

## Comandos

- `npm run dev`: abre o jogo em http://localhost:5173
- `npm run check`: tipos, lint e testes
- `npm run art`: redesenha os sprites em `public/assets` a partir de `tools/art`
- `npm run format`: corrige a formatação
- `npm run build`: gera a versão final em `dist/`

## Organização

| Pasta         | Papel                           | Pode importar    |
| ------------- | ------------------------------- | ---------------- |
| `src/app`     | Inicia o React e monta o Phaser | tudo             |
| `src/game`    | Mundo do jogo, em Phaser        | `core`, `shared` |
| `src/ui`      | Interface, em React             | `core`, `shared` |
| `src/core`    | Regras em TypeScript puro       | nada do projeto  |
| `src/content` | Falas e outros dados do jogo    | `core`           |
| `src/shared`  | Contratos entre os dois lados   | `core`           |

O lint recusa importações entre `game` e `ui`. A comunicação passa por `shared`:

- `stores`: estado contínuo, escrito pelo jogo e lido pela interface
- `TypedEmitter`: base das mensagens tipadas. Eventos do jogo para a interface serão declarados
  quando o primeiro existir
- `commands`: pedidos da interface para o jogo

O jogo roda em 480×270 e é ampliado só em escalas inteiras. Na interface, use `calc(var(--px) * n)`.

## Combate

- Números de ataques e habilidades: `src/content/combat.ts`. Inimigos: `src/content/enemies.ts`
- Dano, nível e atributos: `src/core/combat`
- Uma área nova estende `AdventureScene`, que já traz jogador, conversa e luta

## Rei Gosma

A luta fica em `src/game/king`, um arquivo por ato, e `KingScene.ts` faz a passagem entre eles: gigante, barriga, corte de gosmas e rei pequeno. Vida, dano e viradas de ato estão em `src/content/king.ts`. As habilidades da tecla R estão em `src/content/starSkills.ts`.

## Salvamento

O jogo salva sozinho no navegador ao entrar numa área, ao ganhar experiência e a cada passo da história. Há um personagem salvo por vez.

- `src/shared/save.ts`: formato do salvamento e a conferência ao ler. Mudou o formato? Suba `version` e trate o antigo.
- `src/shared/stores/saveStore.ts`: guarda, lê e apaga.
- `src/game/systems/saveGame.ts`: quando salvar e como recriar o personagem.
- `src/ui/title/saveFile.ts`: exporta e importa o salvamento como arquivo `.json`, pelo menu.

## Raizalta

Capital do primeiro reino.

- `src/content/maps/raizalta.ts`: troncos, pontes, cogumelos e casas. O desenho sai de `tools/art/raizalta.mjs`.
- `src/content/npcs/` e `src/content/dialogues/raizalta.ts`: moradores e falas. `{nome}`, `{raça}` e `{classe}` viram os do jogador.
- `src/game/scenes/RaizaltaScene.ts`: a cidade, a rainha e a reza. O pulo de cogumelo está em `AdventureScene.leap`.
- `raizaltaLayout.test.ts` confere se nenhum cogumelo derruba o jogador num lugar bloqueado.

## Raízes de Raizalta

- `src/content/maps/roots.ts` e `theater.ts`: cavernas, trancas, bulbos, casulos e o teatro. O desenho sai de `tools/art/roots.mjs`.
- `src/content/rootEnemies.ts` e `src/game/roots/`: Cravo, Espinheiro e bulbos de seiva.
- `src/content/puppeteer.ts`: vida, dano e tempos do Titereiro, para ajustar a dificuldade.
- `src/game/theater/`: a luta. `Marionette` é o primeiro ato e `Finale` o segundo, em que ele amarra o jogador (`HeroController.tangle`).
- `progressStore.roots` guarda bulbos estourados e guardas soltos, pelo id.
- `rootsLayout.test.ts` anda pelas cavernas e confere se nenhuma tranca dá para furar.

## Vila de Cantiga

- `src/content/maps/cantiga.ts`: ilhas, folhas que levam o jogador, melodias das flores e vaga-lumes. O desenho sai de `tools/art/cantiga.mjs`.
- `src/content/npcs/cantiga.ts`: cada morador tem o lugar de dia e o da noite da canção.
- `src/content/dialogues/cantiga.ts`: os versos e as falas.
- `src/game/cantiga/`: folha, jardim de flores, vaga-lumes e noite. A história está em `CantigaScene`.

## Árvore-mãe

- `src/content/heartwood.ts`: vida, dano e tempos da luta, para ajustar a dificuldade.
- `src/content/maps/heartwood.ts`: os três troncos, os cogumelos e o lugar de quem canta. O desenho sai de `tools/art/heartwood.mjs`.
- `src/game/heartwood/`: `Wrath` é a fúria e `Lullaby` é a canção. A história está em `HeartwoodScene`.
- `AdventureScene.vault` é o pulo de cogumelo que não para a luta. No ar, nada acerta o jogador.

## Som

- `src/content/sounds.ts`, `songs.ts` e `voices.ts`: efeitos, músicas e vozes, escritos como dados.
- `src/shared/audio/`: transforma esses dados em som, com a Web Audio do navegador. Nenhum arquivo de áudio é carregado.
- `src/app/soundtrack.ts`: liga a música das lutas e o som dos avisos.

## Guia e treino

- `src/content/guides.ts` e `dialogues/guide.ts`: os quatro guias e as dicas deles. O desenho sai de `tools/art/guides.mjs`.
- `src/content/dialogues/ivoTraining.ts`: as lições do Mestre Ivo.
- `KING_PACE`, em `src/content/king.ts`: ritmo do Rei Gosma contra quem luta de perto e de longe.

## Autor e apoio

`src/content/credits.ts` guarda o nome do autor, as formas de doar, o convite da Kyluri e o aviso da próxima atualização.

## Âmbarra

- `src/content/maps/dunes.ts` e `ambarra.ts`: rochas, pilares, cidade, panos e espelhos. O desenho sai de `tools/art/ambarra.mjs`.
- `src/core/movement/wind.ts`: ciclo do vento e o abrigo atrás dos pilares. `src/game/ambarra/Storm.ts` mostra a tempestade.
- `src/core/puzzle/beam.ts`: caminho da luz pelos espelhos.
- `src/content/desertEnemies.ts` e `src/game/ambarra/`: Escorpião e Rodamoinho. A base deles e a das raízes é `src/game/entities/Foe.ts`.

## Cutscenes e lembranças

- `src/game/cutscene/Director.ts`: dirige uma cutscene. Espera, legenda e movimento, com tudo largado na hora se o jogador pular.
- `src/ui/cutscene/`: barras de cinema, legenda e o "segure para pular".
- `src/content/dialogues/memories.ts`: falas das lembranças do Viajante. `MemoryScene` tem os planos de cada uma, e o desenho sai de `tools/art/opening.mjs`.
- Para o herói lembrar no meio de uma área, chame `await this.remember('...', pessoas)`. Ele sente a dor, desmaia, lembra e acorda com essas pessoas em volta. As falas ficam em `awakenings`. Com a lista vazia, ele acorda sozinho. Para uma lembrança pequena, sem desmaio, use `await this.glimpse('...')`: ela mostra uma frase e acontece uma vez só.

## Mina do Coração

- O mapa, os trilhos e os respiros ficam em `src/content/maps/mine.ts`. Depois de mexer, rode `node tools/art/mine.mjs`.
- `src/core/rhythm/heartbeat.ts` marca o tempo das batidas. Cada respiro vale numa batida sim, outra não, conforme o `turn`.
- `Fires` cuida de todo o fogo da mina, `Heartbeat` acende as fendas e os respiros, e `Cart` leva o carrinho.
- A Forja Viva fica em `src/game/mine/Forja.ts`, com os números em `src/content/forge.ts`.

## Oásis de Sal

- O mapa e as peças perdidas ficam em `src/content/maps/oasis.ts`. Depois de mexer, rode `node tools/art/oasis.mjs`, que também pinta o reflexo dos barcos no chão.
- `Reflections` reflete quem anda sobre o sal molhado, e `Dusk` cuida da noite e do dedo de água.
- A festa e as peças ficam em `OasisScene`, com as falas em `dialogues/oasis.ts`.

## Banquete de Gula

- A mesa fica em `src/content/maps/banquet.ts`, e os números da luta, em `src/content/gula.ts`. O desenho sai de `node tools/art/banquet.mjs`.
- `Host` é Gula. `Dishes` cuida dos pratos, que quicam na borda e podem ser rebatidos. `Cutlery` cuida do garfo que varre e das rosquinhas. `Diners` são os convidados, que ele engole. `Tilt` é a mesa inclinada, e `Offer`, as três ofertas do fim.
- Os doces apagam nomes: a lista e as falas ficam em `SWEET_NAMES`, em `dialogues/banquet.ts`, e o save guarda em `forgotten` e `hurtByForgetting`.
- A entrada é a porta que só aparece no espelho do Oásis, em `OasisScene.openDoor`.

## Azhar e a chuva

- `Pain` é o relógio da dor: a miniatura da cidade, os tremores e as casas que caem. O save guarda quantas caíram em `fallenHouses`, e a ordem fica em `FALLEN_HOUSES`, em `maps/ambarra.ts`.
- `RainDance` cuida da dança na praça e da poça.

## Caravançará

- O mapa fica em `src/content/maps/caravan.ts`, e o desenho sai de `node tools/art/caravan.mjs`. A areia é um azulejo que emenda nos quatro lados e corre debaixo do casco.
- `Turtle` mexe as patas, o pescoço e a areia. `MelonRun` é o passeio das melancias, com a quantidade e a velocidade no topo do arquivo.

## Azhar

- O corpo fica em `src/content/maps/azhar.ts`, com as farpas, os trechos de pedras e as pedras que seguram o vento. O desenho sai de `node tools/art/azhar.mjs`.
- `Thorn` é a farpa, `Hands` são os tapas, `RockSlide` são as pedras que rolam e `Gaze` é o olhar. O vento é o mesmo `Storm` do Mar de Areia.
- A chuva em Âmbarra e a lembrança da água começam em `AmbarraScene.welcomeRain`.
- A caixa de fala cresce para cima quando o texto passa de duas linhas.

## Pausa, objetivo e celular

- Esc ou P emitem `game:pause`. `AdventureScene` congela a cena e abre o painel `pause`, em `src/ui/panels/PauseMenu.tsx`.
- `src/shared/goals.ts` diz quem ou o que é o próximo passo da história. Ao criar um passo novo, acrescente ali: o losango e a seta de `GoalMarker` aparecem sozinhos.
- `RotateNotice` pausa e pede para girar o celular quando ele está em pé.

## Maravéu

- `src/core/sea/tide.ts` conta a maré: cheia, vazando, seca e enchendo. `Tide` desenha a água e a tábua de maré, e `Swimmer` afunda o herói.
- O recife fica em `src/content/maps/reef.ts`. Barreira `coral` abre na cheia, e `current`, na seca. A cidade fica em `maraveu.ts`. O desenho dos dois sai de `node tools/art/sea.mjs`.
- `BreathGame` é a reza de Maresia, com a ordem das caretas no topo do arquivo.
- A Vila de Coral fica em `src/content/maps/coralVillage.ts`, e o desenho sai de `node tools/art/coral.mjs`. `src/core/sea/roll.ts` faz o ouriço rolar, bater e voltar. `CoralKnot` conta as batidas, e cada nó pede as suas em `KNOTS`.

## Controles de toque

- `touchStore` diz se a pessoa joga com os dedos e muda sozinho quando ela troca de dedo para mouse. `touchInput` guarda o que os dedos fazem, e `MoveInput`, `CombatInput` e `HeldKeys` leem dali.
- Os botões ficam em `src/ui/touch/`. Um minijogo troca os controles com `setTouchLayout('hold')` ou `setTouchLayout('steer')` e devolve com `'hero'`.
- Texto que ensina controle usa `{com teclado|com toque}`, resolvido por `forDevice`. A mira automática é `nearestTarget`.
- Todo ajuste de posição só para o celular fica em `touchLayout.css`.

## Personagens, aparência e opções

- `src/art/characters` é o desenhista dos personagens, usado pelo jogo e por `node tools/art/characters.mjs`. As peças vivem numa grade de 40 unidades, e `row` em `figure.mjs` a estica para o quadro de 56 pixels.
- O herói é desenhado na hora por `heroBody.ts`, a partir de `playerStore.look`. As listas de pele, cabelo, olhos, rosto e roupa ficam em `src/content/looks.ts`: basta acrescentar uma linha.
- `settingsStore` guarda as opções, e `applySettings` as liga ao Phaser: tremor, clarão e partículas passam por ali, sem cada efeito precisar conhecê-las. O som fica em `audioStore`.
- `Ambience` cuida do sol, das nuvens e dos raios de um lugar. Por enquanto só Aurora usa.
- Aurora sai de `node tools/art/village.mjs`: casas em `cottages.mjs`, árvores em `bigTrees.mjs`, objetos em `things.mjs` e chão em `aurora.mjs`.

## Luz e clima

- `src/content/moods.ts` diz a cor da noite, a névoa e o clarão do herói de cada cena. `Darkness` pinta a escuridão e abre um clarão em cada brilho criado com `addGlow`, em cada inimigo vivo e em cada tiro.
- A floresta sai de `node tools/art/forest.mjs`, com o desenho em `forest/deep.mjs` e o chão em `forest/floor.mjs`. `plantDeepWoods` planta árvore grande só onde a copa não tapa o caminho.

## Capítulo 1

- As falas ficam em `src/content/dialogues/chapterOne.ts`. `GUIDE` e `HERO` viram o nome do guia e o do jogador. `progress.prologue` diz em que ponto da história ele está.
- `tell` mostra uma conversa, `choose` faz uma pergunta com respostas, e `bark` solta falas em balão sem parar o jogo.
- `VillageScene` tem a festa, `ForestScene` tem a volta, a fogueira e a sombra (`Stalker`), e `KingScene` tem o Rei. Os atos dele são `Giant`, `Belly` e `Twins`.
- `combo.ts` guarda o golpe de três e a rolada na hora certa. `losses.ts` diz o que a tecla "Só mais um pouco" leva embora.
- `training.ts` tem a chegada de dia e as lições do Mestre Ivo. `Evening` desce o sol conforme `lesson` e `practice`, e cada luz da vila acende na sua hora.
- `Wind` balança toda planta listada em `content/plants.ts`, em qualquer área. Planta nova só precisa entrar na lista.
- A sombra tem 32 quadros, feitos por `tools/art/devourer.mjs`. Com ela na tela, o jogo trava, a câmera a acompanha e a conversa vem depois.

## Música

- Os instrumentos são fabricados por código em `src/core/audio/instruments.ts`, num worker, na primeira vez que são usados. Não há arquivo de som.
- As partituras do capítulo 1 estão em `src/content/scores/chapterOne.ts`, em seções. As dos outros reinos ainda são as simples de `songs.ts`, tocadas pela mesma orquestra.
- Cada cena diz a música dela em `song`. `cutMusic` corta no meio da nota, `setHeat` acorda mais instrumentos na luta e `setMuffled` abafa tudo.

## Golpes

- `core/combat/moves.ts` tem as medidas do golpe pesado (botão direito) e do pulo (C). No ar nada acerta, e atacar vira pancada no chão.
- `HeroController.bind` amarra o jogador por `Cord`: `sides` e `depth` invertem o andar, `hand` faz a arma bater sozinha. `cutCord` devolve um, e `drinkPotion` desfaz tudo por um tempo.

## Capítulo 2

- As falas ficam em `dialogues/chapterTwo.ts` e as músicas em `scores/chapterTwo.ts`.
- `TheaterScene` passa por `Marionette`, `StrungDara`, `Strings` e `LastAct`. `HeartwoodScene` passa por `Hearts` e duas `Lullaby`. Nas duas, `reached` faz quem caiu voltar do mesmo ato.
- `progress.roots` guarda quem foi salvo. `dara-ferida` diz que ela apanhou demais e não desce para segurar os galhos.
- A árvore-mãe sai de `tools/art/heartwood/ancient.mjs`, na cidade e na luta.
- `progress.night` conta a melhor noite. `Feast` monta a festa em Raizalta, `WoodlotScene` tem o lugar da lenha, e `Devourer` é a luta que não se ganha: `HeroController.crush` sempre deixa um fio de vida.
- Depois dela, `Companion.create` não devolve mais guia nenhum, e o placar fica parado e cinza.
- A terceira habilidade (T) está em `content/bondSkills.ts`. Os efeitos que duram (`orbit`, `hunt`, `zone`, `ward`, `power`, `chain`) rodam em `game/combat/Lasting.ts`.

## O capítulo do mar

- `VoyageScene` é a viagem, o naufrágio e o mergulho. O mapa fica em `src/content/maps/voyage.ts`, e o desenho, em `tools/art/sea/voyage.mjs`.
- `Partner` faz a Naya andar junto e ajudar nas lutas. `Supper` é o jantar, e `HarborLife`, as gaivotas, os peixes e as bandeirinhas.
- As falas novas ficam em `dialogues/chapterFour.ts`.

## Hidra, Aurora em chamas e Brasaforte

- **Hidra:** a cena é `HydraScene`. `HydraHead` é uma cabeça, `Debris` são as pedras e as bolhas, e `Flood` é a onda. Os números e as sequências ficam em `src/content/hydra.ts`.
- **Aurora em chamas:** `AshesScene` é a noite e o que vem depois. `Rescues` cuida dos três gritos, `Hunger` é o Devorador, e `reckoning.ts`, a cena da Maelis. Os desenhos saem de `node tools/art/ashes.mjs`, que queima os da vila: rode depois de `tools/art/village.mjs`.
- **Brasaforte:** o mapa fica em `src/content/maps/brasaforte.ts`, e o desenho sai de `node tools/art/brasa.mjs`. `Hound` é o Carvão, que anda junto em todas as cenas menos as de `NO_HOUND`, em `AdventureScene`.
- **Rei Escória:** `SlagKing` é o corpo, `Armor`, as peças que ele e o jogador disputam, `Slabs`, o chão que afunda, e `Cinder`, o que sobra dele. Os números ficam em `src/content/slag.ts`.
- **Quarta habilidade:** fica em `src/content/forgeSkills.ts`, na tecla G.

## Altoraio, Horavã e Cristalys

- **Altoraio:** `AltoraioScene` é a cidade, `SkyfallScene`, a luta em queda livre, e `BeiraScene`, a chuva de pipas. Em `src/game/sky` ficam o dragão (`Dragon`), os destroços (`Wreckage`) e os raios (`Lightning`). Desenhos: `node tools/art/sky.mjs`.
- **Horavã:** `HoravaScene` conta os quatro dias pelo campo `horava` do progresso. `MimicScene` usa `Mimic` e `Crowd`, e `MidnightScene` usa `Midnight` e `Echoes`, que grava e repete os últimos dez segundos do jogador. Desenhos: `node tools/art/clock.mjs`.
- **Cristalys:** `PrisonScene` é a luta do `Guardian`, e `MirrorScene`, a do `Reflection`, que aprende para que lado o jogador rola. Desenhos: `node tools/art/ice.mjs`.
- **Prêmios:** planar é segurar o pulo (`GLIDE`, em `moves.ts`), voltar dois segundos é a tecla Z, e chamar o reflexo é a X (`MirrorAlly`).
