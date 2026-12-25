import type { DialogueLine } from '@/core/dialogue/types';
import { GUIDE, HERO } from './chapterOne';

const say = (speaker: string, text: string): DialogueLine => ({ speaker, text });

/**
 * A primeira vez que a tecla "Só mais um pouco" aparece. Diz o que ela faz e finge que o preço é
 * sorte: que ele é sempre ruim, o jogador percebe sozinho, depois.
 */
export const firstCraving = {
  voice: [say('', '"Só mais um pouco..." A voz é a sua. Você não abriu a boca.')],
  guide: [
    say(GUIDE, 'Você falou alguma coisa?'),
    say(HERO, 'Não.'),
    say(GUIDE, 'Ah. Tá. Eu também não.'),
  ],
  rules: [
    say(
      '',
      '{Aperte [crave]|Toque na frase} para ouvir a voz. Quase toda a sua vida volta, e a sua força dobra por dez segundos.',
    ),
    say('', 'Só aparece quando você está quase caindo. E sempre funciona.'),
    // Mentira. Nunca é bom. Ver `LOSSES`, em content/losses.ts.
    say('', 'Cada vez que você ouve, alguma coisa muda no mundo. Pode ser boa. Pode ser ruim.'),
  ],
};
