import type { DialogueLine } from '@/core/dialogue/types';
import { GUIDE, HERO } from './chapterOne';

const say = (speaker: string, text: string): DialogueLine => ({ speaker, text });

/**
 * A primeira vez que a tecla "Só mais um pouco" aparece. Diz tudo o que ela faz e nada do que ela
 * cobra: isso o jogador percebe sozinho, depois.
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
      '{Aperte F|Toque na frase} para ouvir a voz. Quase toda a sua vida volta, e a sua força dobra por dez segundos.',
    ),
    say('', 'Só aparece quando você está quase caindo. E sempre funciona.'),
  ],
};
