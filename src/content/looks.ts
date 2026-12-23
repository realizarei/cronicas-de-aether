import type { Look } from '../core/character/look';

/** Degradê do claro ao escuro. */
export type Ramp = readonly [string, string, string, string];

export interface Shade {
  name: string;
  ramp: Ramp;
}

const PEOPLE: readonly Shade[] = [
  { name: 'Porcelana', ramp: ['#fff0e2', '#fbd9c0', '#dfa993', '#b0766e'] },
  { name: 'Pêssego', ramp: ['#ffdcb5', '#f1c08e', '#d2946a', '#a5684f'] },
  { name: 'Mel', ramp: ['#f7cf98', '#dca66c', '#b4794e', '#84533f'] },
  { name: 'Oliva', ramp: ['#e6c491', '#c39a65', '#97704a', '#6c4e3c'] },
  { name: 'Canela', ramp: ['#d9a070', '#b0754c', '#83533b', '#5b3932'] },
  { name: 'Castanha', ramp: ['#b87b54', '#8c573c', '#663d31', '#462a2a'] },
  { name: 'Ébano', ramp: ['#8f5f49', '#694236', '#4a2e2d', '#321f26'] },
];

/** Tons de pele de cada raça. O primeiro é o de costume. */
export const skins: Record<string, readonly Shade[]> = {
  humano: [PEOPLE[1], ...PEOPLE.filter((_, i) => i !== 1)] as Shade[],
  elfo: [
    { name: 'Lua cheia', ramp: ['#ffe9cc', '#f8d3a8', '#dba57e', '#ad755f'] },
    ...PEOPLE.filter((_, i) => i !== 1),
    { name: 'Crepúsculo', ramp: ['#c9b6e8', '#9a84c4', '#6f5c9a', '#4c3f72'] },
  ],
  anao: [
    { name: 'Forja', ramp: ['#ffcfa4', '#e8a77c', '#c57b5a', '#965243'] },
    ...PEOPLE.filter((_, i) => i !== 1),
    { name: 'Granito', ramp: ['#d6d3e0', '#aba7bd', '#807c98', '#5a5674'] },
  ],
  orc: [
    { name: 'Musgo', ramp: ['#a9d06b', '#7fae4f', '#5a8541', '#3d5f38'] },
    { name: 'Pinheiro', ramp: ['#7fc48c', '#549a68', '#3a7354', '#295244'] },
    { name: 'Pântano', ramp: ['#c3c27a', '#96964f', '#6e7040', '#4e5137'] },
    { name: 'Cinza', ramp: ['#c2cdc4', '#94a39a', '#6c7b76', '#4b5757'] },
    { name: 'Barro', ramp: ['#dba077', '#b17552', '#85533f', '#5d3a34'] },
  ],
  demonio: [
    { name: 'Brasa', ramp: ['#ee7a72', '#cf4f56', '#9e3348', '#6c2340'] },
    { name: 'Vinho', ramp: ['#c96a96', '#9b4175', '#712c5e', '#4c1f47'] },
    { name: 'Meia-noite', ramp: ['#8b8fdc', '#6062b4', '#434488', '#2f2e60'] },
    { name: 'Cinzas', ramp: ['#d8d0dc', '#a9a0b2', '#7c7488', '#575064'] },
    { name: 'Enxofre', ramp: ['#ffd98a', '#e5ab55', '#b57a40', '#825238'] },
  ],
  vampiro: [
    { name: 'Mármore', ramp: ['#fbf4ff', '#e2d8ee', '#b8abce', '#857aa6'] },
    { name: 'Rosa seca', ramp: ['#ffe8ea', '#eac4ca', '#bf949f', '#8d6878'] },
    { name: 'Luar', ramp: ['#e4f0ff', '#bccfea', '#90a4c8', '#67789f'] },
    { name: 'Outono', ramp: ['#d3b7a8', '#a98a80', '#7e6563', '#59474c'] },
    { name: 'Noite', ramp: ['#a593ac', '#7b6a86', '#584b66', '#3d344a'] },
  ],
  draconiano: [
    { name: 'Jade', ramp: ['#8fdcc0', '#4fae9c', '#35837f', '#255c66'] },
    { name: 'Rubi', ramp: ['#ff9a80', '#dc5c52', '#a63c48', '#732a40'] },
    { name: 'Safira', ramp: ['#9cc4ff', '#5c8ae0', '#4163b0', '#2f457e'] },
    { name: 'Âmbar', ramp: ['#ffe08a', '#e8ae48', '#b87a3a', '#835235'] },
    { name: 'Obsidiana', ramp: ['#8d88a8', '#5f5a7e', '#423e60', '#2c2945'] },
  ],
  'morto-vivo': [
    { name: 'Túmulo', ramp: ['#cfdcb8', '#a5b795', '#7a8c78', '#54635f'] },
    { name: 'Pergaminho', ramp: ['#ece0c0', '#c6b795', '#988a74', '#6c6158'] },
    { name: 'Gelo', ramp: ['#cfe4ea', '#a0bccb', '#768fa6', '#54677f'] },
    { name: 'Lodo', ramp: ['#a9b98a', '#7e9068', '#5d6d55', '#424f45'] },
    { name: 'Fuligem', ramp: ['#a7a2ac', '#7b7685', '#575364', '#3c3949'] },
  ],
  espirito: [
    { name: 'Aether', ramp: ['#f4ffff', '#c4f1fb', '#8ccfee', '#5f9bd6'] },
    { name: 'Alvorada', ramp: ['#fff4f6', '#ffd0dc', '#f0a0be', '#bd6fa2'] },
    { name: 'Vaga-lume', ramp: ['#fffee0', '#eff7a0', '#bcd870', '#84a85c'] },
    { name: 'Violeta', ramp: ['#f7eeff', '#dcc4ff', '#b092ec', '#7f67c0'] },
    { name: 'Fogo-fátuo', ramp: ['#fff6e0', '#ffdc9c', '#f8ab66', '#c87450'] },
  ],
  bestial: [
    { name: 'Caramelo', ramp: ['#f3c78e', '#d29a5f', '#a56f43', '#744a35'] },
    { name: 'Neve', ramp: ['#ffffff', '#e6e6f0', '#b8b8cc', '#8586a0'] },
    { name: 'Raposa', ramp: ['#ffb47a', '#e67e45', '#b25534', '#7c392e'] },
    { name: 'Chumbo', ramp: ['#bcc0d0', '#8b90a6', '#64687f', '#454860'] },
    { name: 'Breu', ramp: ['#77708a', '#524c66', '#393449', '#262233'] },
  ],
  anjo: [
    { name: 'Aurora', ramp: ['#ffeed8', '#fbd6b4', '#dfa98a', '#b17a6b'] },
    ...PEOPLE.filter((_, i) => i !== 1),
    { name: 'Estrela', ramp: ['#ffffff', '#e6ecff', '#b6c0ec', '#848fc4'] },
  ],
};

export const hairStyles = [
  { id: 'short', name: 'Curto' },
  { id: 'long', name: 'Longo' },
  { id: 'bob', name: 'Chanel' },
  { id: 'ponytail', name: 'Rabo de cavalo' },
  { id: 'braids', name: 'Tranças' },
  { id: 'curly', name: 'Cacheado' },
  { id: 'wild', name: 'Bagunçado' },
  { id: 'slick', name: 'Lambido' },
  { id: 'topknot', name: 'Coque' },
  { id: 'mohawk', name: 'Moicano' },
  { id: 'crest', name: 'Crista' },
  { id: 'flame', name: 'Chama' },
  { id: 'patchy', name: 'Falhado' },
  { id: 'bald', name: 'Careca' },
] as const;

export const hairColors: readonly Shade[] = [
  { name: 'Castanho', ramp: ['#a8703f', '#7f4d2f', '#5b3427', '#3f2322'] },
  { name: 'Preto', ramp: ['#5a5578', '#38334f', '#262138', '#1a1629'] },
  { name: 'Loiro', ramp: ['#fff0a0', '#f2cf62', '#cf9a40', '#96652f'] },
  { name: 'Ruivo', ramp: ['#f59a4e', '#d96f33', '#a84a2a', '#752f28'] },
  { name: 'Vermelho', ramp: ['#ff7f74', '#d6404e', '#982b46', '#661f3c'] },
  { name: 'Branco', ramp: ['#ffffff', '#e4e1f2', '#b9b3d2', '#8a84ac'] },
  { name: 'Rosa', ramp: ['#ffc6e0', '#f586b8', '#c4588f', '#8a3c6c'] },
  { name: 'Lilás', ramp: ['#dfc4ff', '#ab84ea', '#7b5bb8', '#543f86'] },
  { name: 'Azul', ramp: ['#8fd0ff', '#4c90e2', '#3565ac', '#284778'] },
  { name: 'Aether', ramp: ['#e4fffb', '#7ff0e0', '#3bbcc4', '#25809a'] },
  { name: 'Verde', ramp: ['#b6ec86', '#6fbb5a', '#45874e', '#305f46'] },
  { name: 'Dourado', ramp: ['#fffbd0', '#ffe48a', '#e8b752', '#b07f3a'] },
];

export const eyeColors = [
  { name: 'Azul', color: '#4a7ae0' },
  { name: 'Verde', color: '#3fa65c' },
  { name: 'Castanho', color: '#8a5636' },
  { name: 'Mel', color: '#e09a2e' },
  { name: 'Cinza', color: '#7f8aa8' },
  { name: 'Violeta', color: '#9a5cd8' },
  { name: 'Vermelho', color: '#e0304a' },
  { name: 'Aether', color: '#2fc4c4' },
  { name: 'Rosa', color: '#e8609c' },
  { name: 'Dourado', color: '#ffc83d' },
] as const;

export const details = [
  { id: 'none', name: 'Nenhum' },
  { id: 'freckles', name: 'Sardas' },
  { id: 'scar', name: 'Cicatriz' },
  { id: 'glasses', name: 'Óculos' },
  { id: 'marks', name: 'Pintura' },
  { id: 'beard', name: 'Barba' },
] as const;

/** Cor da roupa. A primeira mantém a da classe. */
export const outfitColors: readonly { name: string; ramp: Ramp | null }[] = [
  { name: 'Da classe', ramp: null },
  { name: 'Rubi', ramp: ['#ff8a7a', '#cf4450', '#942f46', '#61223a'] },
  { name: 'Laranja', ramp: ['#ffc07a', '#e8853c', '#b05a34', '#783b30'] },
  { name: 'Girassol', ramp: ['#fff0a0', '#eec04c', '#b9833a', '#7f5434'] },
  { name: 'Floresta', ramp: ['#8ed488', '#4c9a5e', '#33704f', '#244e44'] },
  { name: 'Mar', ramp: ['#8ef0e6', '#36aeb4', '#277f92', '#1e586f'] },
  { name: 'Céu', ramp: ['#a6c8ff', '#5a8ae6', '#4062b0', '#2d437c'] },
  { name: 'Ameixa', ramp: ['#d8a6ff', '#9860d2', '#6b439c', '#48306c'] },
  { name: 'Rosa', ramp: ['#ffc4e0', '#ea78b0', '#b44e8a', '#7a3565'] },
  { name: 'Neve', ramp: ['#ffffff', '#e6e3f2', '#b5b0d0', '#837da8'] },
  { name: 'Noite', ramp: ['#6f6a94', '#47436a', '#302d4c', '#201d35'] },
];

/** Aparência de costume: a raça como a Deusa a imaginou. */
export const defaultLook = (race: string): Look => ({
  skin: 0,
  hair: USUAL[race]?.hair ?? 'short',
  hairColor: USUAL[race]?.color ?? 0,
  eyes: USUAL[race]?.eyes ?? 0,
  detail: race === 'anao' ? 'beard' : 'none',
  outfit: 0,
  hat: true,
});

const USUAL: Record<string, { hair: Look['hair']; color: number; eyes: number }> = {
  humano: { hair: 'short', color: 0, eyes: 0 },
  elfo: { hair: 'long', color: 2, eyes: 1 },
  anao: { hair: 'short', color: 3, eyes: 2 },
  orc: { hair: 'topknot', color: 1, eyes: 6 },
  demonio: { hair: 'short', color: 1, eyes: 9 },
  vampiro: { hair: 'slick', color: 1, eyes: 6 },
  draconiano: { hair: 'crest', color: 4, eyes: 9 },
  'morto-vivo': { hair: 'patchy', color: 10, eyes: 1 },
  espirito: { hair: 'flame', color: 9, eyes: 0 },
  bestial: { hair: 'wild', color: 0, eyes: 3 },
  anjo: { hair: 'long', color: 11, eyes: 7 },
};
