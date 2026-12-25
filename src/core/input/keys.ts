/** Tudo o que uma tecla pode fazer, com a de fábrica. `Mouse0` e `Mouse2` são os botões do mouse. */
export const DEFAULT_KEYS = {
  up: 'KeyW',
  left: 'KeyA',
  down: 'KeyS',
  right: 'KeyD',
  attack: 'Mouse0',
  heavy: 'Mouse2',
  roll: 'ShiftLeft',
  jump: 'Space',
  act: 'KeyE',
  skill: 'KeyQ',
  star: 'KeyR',
  bond: 'KeyT',
  forge: 'KeyG',
  crave: 'KeyF',
  rewind: 'KeyZ',
  mirror: 'KeyX',
  word: 'KeyV',
  supreme: 'KeyB',
  pause: 'KeyP',
};

export type Action = keyof typeof DEFAULT_KEYS;
export type KeyMap = Readonly<Record<Action, string>>;
export const ACTIONS = Object.keys(DEFAULT_KEYS) as Action[];

/** Estas são do teclado: a tela já usa o clique para outras coisas. */
const KEYBOARD_ONLY: readonly Action[] = ['up', 'left', 'down', 'right', 'act', 'pause'];
/** As setas também andam, enquanto não fizerem outra coisa. */
const ARROWS: Partial<Record<Action, string>> = {
  up: 'ArrowUp',
  left: 'ArrowLeft',
  down: 'ArrowDown',
  right: 'ArrowRight',
};
const ALLOWED =
  /^(Key[A-Z]|Digit\d|Numpad\w+|Arrow(Up|Down|Left|Right)|Space|ShiftLeft|Mouse[012]|Backquote|Minus|Equal|Bracket(Left|Right)|Backslash|Semicolon|Quote|Comma|Period|Slash|Intl\w+|CapsLock|Insert|Delete|Home|End|Page(Up|Down))$/;

const NAMES: Record<string, string> = {
  Space: 'Espaço',
  ShiftLeft: 'Shift',
  Mouse0: 'Botão esquerdo',
  Mouse1: 'Botão do meio',
  Mouse2: 'Botão direito',
  ArrowUp: 'Seta cima',
  ArrowDown: 'Seta baixo',
  ArrowLeft: 'Seta esquerda',
  ArrowRight: 'Seta direita',
  CapsLock: 'Caps',
  Insert: 'Insert',
  Delete: 'Delete',
  Home: 'Home',
  End: 'End',
  PageUp: 'Page Up',
  PageDown: 'Page Down',
};
/** Sinais do teclado brasileiro, para quando a tecla não diz o que escreve, como os acentos. */
const MARKS: Record<string, string> = {
  BracketLeft: '´',
  BracketRight: '[',
  Backslash: ']',
  Semicolon: 'Ç',
  Quote: '~',
  Backquote: "'",
  Slash: ';',
  IntlRo: '/',
  IntlBackslash: '\\',
  Minus: '-',
  Equal: '=',
  Comma: ',',
  Period: '.',
};
/** Para os quadradinhos em cima dos botões. */
const SHORT: Record<string, string> = {
  Space: 'Esp',
  ShiftLeft: 'Shf',
  Mouse0: 'M1',
  Mouse1: 'M3',
  Mouse2: 'M2',
  ArrowUp: 'Cim',
  ArrowDown: 'Bai',
  ArrowLeft: 'Esq',
  ArrowRight: 'Dir',
};

/** O Shift da direita vale o mesmo que o da esquerda. */
export const sameKey = (code: string): string => (code === 'ShiftRight' ? 'ShiftLeft' : code);

export const canBind = (action: Action, code: string): boolean =>
  ALLOWED.test(code) && !(code.startsWith('Mouse') && KEYBOARD_ONLY.includes(action));

/** Troca a tecla de uma ação. Se ela já tinha dono, os dois trocam de lugar; nulo se não dá. */
export function rebind(keys: KeyMap, action: Action, code: string): KeyMap | null {
  if (!canBind(action, code)) return null;
  const owner = ACTIONS.find((other) => other !== action && keys[other] === code);
  if (!owner) return { ...keys, [action]: code };
  return canBind(owner, keys[action]) ? { ...keys, [action]: code, [owner]: keys[action] } : null;
}

/** Volta ao padrão se faltar alguma ação, ou se duas ficarem na mesma tecla. */
export function repairKeys(saved: unknown): KeyMap {
  const from = (typeof saved === 'object' && saved !== null ? saved : {}) as Partial<KeyMap>;
  const isGood = ACTIONS.every(
    (action) => typeof from[action] === 'string' && canBind(action, from[action]),
  );
  if (!isGood || new Set(ACTIONS.map((action) => from[action])).size < ACTIONS.length)
    return DEFAULT_KEYS;
  return Object.fromEntries(ACTIONS.map((action) => [action, from[action]])) as KeyMap;
}

/** As teclas que valem para uma ação agora. */
export function codesOf(keys: KeyMap, action: Action): string[] {
  const arrow = ARROWS[action];
  const isFree = arrow && !ACTIONS.some((other) => keys[other] === arrow);
  return isFree ? [keys[action], arrow] : [keys[action]];
}

/** `learned` guarda o que cada tecla escreve no teclado de quem joga: o Ç, por exemplo. */
export function keyName(code: string, learned: Readonly<Record<string, string>> = {}): string {
  const plain = code.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num ');
  return NAMES[code] ?? learned[code] ?? MARKS[code] ?? plain;
}

export const keyShort = (code: string, learned: Readonly<Record<string, string>> = {}): string =>
  SHORT[code] ?? keyName(code, learned).replace('Num ', 'N').slice(0, 3);

/** "WASD", ou as quatro teclas que a pessoa escolheu. */
export const moveName = (keys: KeyMap, learned: Readonly<Record<string, string>> = {}): string => {
  const names = (['up', 'left', 'down', 'right'] as const).map((side) =>
    keyName(keys[side], learned),
  );
  return names.every(({ length }) => length === 1) ? names.join('') : names.join(', ');
};
