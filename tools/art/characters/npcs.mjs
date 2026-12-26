// Visual dos moradores: a mesma estrutura de raças e classes, com peças próprias.
const WHITE_HAIR = ['#ffffff', '#e4e1f2', '#bab4d6', '#8d86b3'];
const GREY_HAIR = ['#dfe3ee', '#aeb4c9', '#7f86a3', '#585e7d'];
const LEATHER = ['#b98552', '#8b5b3a', '#64402f', '#452b28'];
const GOLD = ['#fff0a8', '#f2bd4c', '#c08038', '#855034'];

const LEAF = ['#d6ee86', '#8fc760', '#4f9660', '#2f6f5a'];
const ROSE = ['#ffd3e4', '#f39bbd', '#c0648f', '#7f3f6c'];

export const NPC_ART = {
  // Arenária: a vice-campeã, o apresentador e o pessoal do bar.
  zuzu: {
    body: {
      skin: ['#a9d06b', '#7fae4f', '#5a8541', '#3d5f38'],
      hair: ['#ffc4dc', '#f08ab4', '#c05a90', '#803c6c'],
      style: 'ponytail',
      eye: '#4a7ae0',
      tusks: true,
    },
    outfit: {
      cloth: ['#ff8a80', '#dc4a52', '#a0303f', '#6a2434'],
      trim: GOLD,
      legs: LEATHER,
      scarf: true,
    },
  },
  trombeta: {
    body: {
      skin: ['#ffcfa4', '#e8a77c', '#c57b5a', '#965243'],
      hair: GREY_HAIR,
      style: 'curly',
      eye: '#6c4a3a',
      beard: true,
      drop: 3,
    },
    outfit: {
      cloth: ['#8cb8dc', '#5a86b8', '#3e5e90', '#2c4068'],
      trim: GOLD,
      legs: LEATHER,
      robe: true,
    },
  },
  marreta: {
    body: {
      skin: ['#b87b54', '#8c573c', '#663d31', '#462a2a'],
      hair: ['#6c6080', '#4a4060', '#322a48', '#201a32'],
      style: 'mohawk',
      eye: '#c08038',
    },
    outfit: { cloth: LEATHER, trim: GOLD, legs: ['#8a86a0', '#64607c', '#464460', '#2e2c44'] },
  },
  pancada: {
    body: {
      skin: ['#f7cf98', '#dca66c', '#b4794e', '#84533f'],
      hair: WHITE_HAIR,
      style: 'braids',
      eye: '#4f9660',
    },
    outfit: {
      cloth: ['#c9a0e0', '#9a6cb8', '#6c4888', '#48305e'],
      trim: GOLD,
      legs: LEATHER,
    },
  },
  // Páginara: a bibliotecária e os personagens sem final.
  virgula: {
    body: {
      skin: ['#f4d6b8', '#dcae8a', '#b07f68', '#7d554c'],
      hair: GREY_HAIR,
      style: 'long',
      eye: '#6c4a3a',
    },
    outfit: {
      cloth: ['#c9b28f', '#8b6f56', '#5f4a3e', '#2e2620'],
      trim: ['#f6eedc', '#e4d4b4', '#c9b28f', '#8b6f56'],
      legs: LEATHER,
      robe: true,
    },
  },
  'sir-sem-fim': {
    body: {
      skin: ['#f8d8bc', '#e2ac88', '#b47a66', '#80524c'],
      hair: ['#b98552', '#8b5b3a', '#64402f', '#452b28'],
      style: 'short',
      eye: '#4c6a8a',
    },
    outfit: {
      weapon: 'martelo',
      cloth: ['#e2e8ee', '#aab6c4', '#76839a', '#4e586e'],
      trim: ['#f6eedc', '#e4d4b4', '#c9b28f', '#8b6f56'],
      legs: ['#aab6c4', '#76839a', '#4e586e', '#343c50'],
      scarf: true,
    },
  },
  princesa: {
    body: {
      skin: ['#ffe9cc', '#f8d3a8', '#dba57e', '#ad755f'],
      hair: ['#f6eedc', '#e4d4b4', '#c9b28f', '#8b6f56'],
      style: 'long',
      eye: '#8459ae',
    },
    outfit: { cloth: ROSE, trim: GOLD, legs: LEATHER, robe: true },
  },
  figurante: {
    body: {
      skin: ['#f6eedc', '#e4d4b4', '#c9b28f', '#8b6f56'],
      hair: ['#c9b28f', '#a48d70', '#7b6753', '#4a3d35'],
      style: 'short',
      eye: '#2e2620',
    },
    outfit: {
      cloth: ['#e4d4b4', '#c9b28f', '#a48d70', '#6c5848'],
      trim: ['#c9b28f', '#a48d70', '#7b6753', '#4a3d35'],
      legs: ['#a48d70', '#7b6753', '#5a4a3e', '#2e2620'],
    },
  },
  // Soníria: Maelis antes de ser anciã.
  'maelis-menina': {
    body: {
      skin: ['#ffe9cc', '#f8d3a8', '#dba57e', '#ad755f'],
      hair: ['#ffd08a', '#e8924a', '#b25a34', '#7a3a30'],
      style: 'long',
      eye: '#3f7fc0',
      drop: 5,
    },
    outfit: { cloth: ROSE, trim: GOLD, legs: LEATHER, robe: true },
  },
  // Raizalta: elfos e bestiais.
  naya: {
    body: {
      skin: ['#eebb8c', '#c98a5e', '#9c6146', '#6e4038'],
      hair: ['#f59a4e', '#d96f33', '#a84a2a', '#752f28'],
      style: 'short',
      eye: '#2f8f7a',
    },
    outfit: {
      cloth: ['#8fd6ee', '#4d9fcf', '#356fa6', '#284b7c'],
      trim: GOLD,
      legs: LEATHER,
      hat: 'beret',
      hatRamp: ['#ffe27a', '#f2ad3f', '#c0703a', '#80473a'],
      pack: true,
    },
  },
  cado: {
    body: {
      skin: ['#f3c78e', '#d29a5f', '#a56f43', '#744a35'],
      hair: ['#d9c3a8', '#a98d77', '#7a6259', '#533f42'],
      style: 'wild',
      eye: '#3a6b3f',
      ears: 'wolf',
      tail: 'fur',
      snout: true,
      bulk: 1.18,
    },
    outfit: { cloth: ['#ffd08a', '#f0a052', '#cb743f', '#97503a'], trim: LEAF, legs: LEATHER },
  },
  brisa: {
    body: {
      skin: ['#ffe9cc', '#f8d3a8', '#dba57e', '#ad755f'],
      hair: ['#ffe0b8', '#f0a878', '#c46f58', '#874a4c'],
      style: 'long',
      eye: '#d98a2b',
      ears: 'long',
    },
    outfit: {
      weapon: 'bastao',
      cloth: ['#fff2a8', '#ffcf5a', '#d98f3c', '#9c613c'],
      trim: LEATHER,
      robe: true,
      hat: 'headband',
      hatRamp: LEAF,
    },
  },
  olma: {
    body: {
      skin: ['#f3c78e', '#d29a5f', '#a56f43', '#744a35'],
      hair: WHITE_HAIR,
      style: 'wild',
      eye: '#7d8fb0',
      ears: 'wolf',
      tail: 'fur',
      snout: true,
      drop: 2,
    },
    outfit: { weapon: 'cajado', cloth: ROSE, trim: WHITE_HAIR, robe: true },
  },
  tico: {
    body: {
      skin: ['#f3c78e', '#d29a5f', '#a56f43', '#744a35'],
      hair: ['#f7b06a', '#d97a3f', '#a14f35', '#6c3330'],
      style: 'wild',
      eye: '#4aa63c',
      ears: 'wolf',
      tail: 'fur',
      snout: true,
      drop: 4,
    },
    outfit: {
      cloth: ['#ff9f8a', '#e2605c', '#a83c50', '#6f2a42'],
      trim: GOLD,
      legs: ['#6b6d9c', '#4b4a70', '#363552', '#25243b'],
    },
  },
  toren: {
    body: {
      skin: ['#f3c78e', '#d29a5f', '#a56f43', '#744a35'],
      hair: ['#7c7a96', '#55526e', '#3b384f', '#272538'],
      style: 'wild',
      eye: '#ffd34d',
      ears: 'wolf',
      tail: 'fur',
      snout: true,
      bulk: 1.16,
    },
    outfit: { weapon: 'martelo', cloth: LEAF, trim: GOLD, legs: LEATHER },
  },
  faelar: {
    body: {
      skin: ['#f3dcc8', '#dcb99f', '#b48f80', '#856764'],
      hair: WHITE_HAIR,
      style: 'long',
      eye: '#8fa3c9',
      ears: 'long',
      beard: true,
    },
    outfit: {
      weapon: 'cajado',
      cloth: ['#c9cfe6', '#959cc2', '#686f9c', '#474c74'],
      trim: LEAF,
      robe: true,
    },
  },
  ysolde: {
    body: {
      skin: ['#ffe9cc', '#f8d3a8', '#dba57e', '#ad755f'],
      hair: ['#d8fff0', '#8fe0c4', '#4fae9c', '#2f7478'],
      style: 'long',
      eye: '#e0b030',
      ears: 'long',
    },
    outfit: {
      cloth: ['#fff6e2', '#e9f0c8', '#a9c98a', '#64905f'],
      trim: GOLD,
      robe: true,
      hat: 'antlers',
      hatRamp: ['#fff3b0', '#ffd166', '#dd9a45', '#9c613c'],
    },
  },
  lirien: {
    body: {
      skin: ['#ffe9cc', '#f8d3a8', '#dba57e', '#ad755f'],
      hair: ['#ffffff', '#ffd9e8', '#e6a3c4', '#a9688f'],
      style: 'long',
      eye: '#3fa65c',
      ears: 'long',
    },
    outfit: {
      cloth: ['#ffffff', '#e4e1f2', '#bab4d6', '#8d86b3'],
      trim: ROSE,
      robe: true,
      hat: 'circlet',
      hatRamp: ROSE,
    },
  },
  // Guardas presos nas raízes.
  elva: {
    body: {
      skin: ['#ffe9cc', '#f8d3a8', '#dba57e', '#ad755f'],
      hair: ['#fff0a8', '#f2c75c', '#cf8f42', '#8f5c38'],
      style: 'long',
      eye: '#3fa65c',
      ears: 'long',
    },
    outfit: {
      weapon: 'arco',
      cloth: ['#a3d168', '#6fb25e', '#46905c', '#2f6f5a'],
      trim: LEATHER,
      legs: LEATHER,
      hat: 'headband',
      hatRamp: GOLD,
    },
  },
  runo: {
    body: {
      skin: ['#c98a5e', '#a86a4a', '#7f4c3e', '#593436'],
      hair: ['#6b6d9c', '#4b4a70', '#363552', '#25243b'],
      style: 'short',
      eye: '#e0b030',
      ears: 'long',
      beard: true,
      bulk: 1.15,
    },
    outfit: {
      weapon: 'martelo',
      cloth: ['#a3d168', '#6fb25e', '#46905c', '#2f6f5a'],
      trim: LEATHER,
      legs: LEATHER,
      hat: 'headband',
      hatRamp: GOLD,
    },
  },
  pico: {
    body: {
      skin: ['#ffe9cc', '#f8d3a8', '#dba57e', '#ad755f'],
      hair: ['#ff9a6a', '#d9603f', '#a03c38', '#6a2734'],
      style: 'short',
      eye: '#58c0dc',
      ears: 'long',
    },
    outfit: {
      weapon: 'arco',
      cloth: ['#a3d168', '#6fb25e', '#46905c', '#2f6f5a'],
      trim: LEATHER,
      legs: LEATHER,
      hat: 'headband',
      hatRamp: GOLD,
    },
  },
  sanna: {
    body: {
      skin: ['#c98a5e', '#a86a4a', '#7f4c3e', '#593436'],
      hair: ['#ffffff', '#d8d4e8', '#a9a3c4', '#78719c'],
      style: 'long',
      eye: '#6ef3e0',
      ears: 'long',
    },
    outfit: {
      weapon: 'cajado',
      cloth: ['#a3d168', '#6fb25e', '#46905c', '#2f6f5a'],
      trim: LEATHER,
      legs: LEATHER,
      hat: 'headband',
      hatRamp: GOLD,
    },
  },
  dara: {
    body: {
      skin: ['#c98a5e', '#a86a4a', '#7f4c3e', '#593436'],
      hair: ['#e2557c', '#b0335f', '#7f2450', '#561a42'],
      style: 'topknot',
      eye: '#ffd166',
      ears: 'long',
    },
    outfit: {
      weapon: 'martelo',
      cloth: ['#a3d168', '#6fb25e', '#46905c', '#2f6f5a'],
      trim: LEATHER,
      legs: LEATHER,
      hat: 'headband',
      hatRamp: GOLD,
    },
  },
  // Cantiga.
  lume: {
    body: {
      skin: ['#ffe9cc', '#f8d3a8', '#dba57e', '#ad755f'],
      hair: ['#fff6c4', '#ffd95e', '#eda23a', '#a9663a'],
      style: 'wild',
      eye: '#38bca8',
      ears: 'long',
      drop: 4,
    },
    outfit: { cloth: ['#ffd7a0', '#f79a5c', '#d0644c', '#8c3f48'], trim: GOLD, legs: LEATHER },
  },
  joca: {
    body: {
      skin: ['#c9cfe6', '#98a0c4', '#6c7299', '#4a4d72'],
      hair: GREY_HAIR,
      style: 'short',
      eye: '#f2bd4c',
      ears: 'wolf',
      tail: 'fur',
      snout: true,
      beard: true,
      bulk: 1.15,
    },
    outfit: {
      weapon: 'bastao',
      cloth: ['#8fc8e0', '#5490b8', '#3b688f', '#2b4768'],
      trim: LEATHER,
      legs: LEATHER,
      hat: 'bandana',
      hatRamp: ['#fff6e2', '#e0cba8', '#b0957c', '#7a6259'],
    },
  },
  nere: {
    body: {
      skin: ['#f3c78e', '#d29a5f', '#a56f43', '#744a35'],
      hair: WHITE_HAIR,
      style: 'long',
      eye: '#9062d6',
      ears: 'wolf',
      tail: 'fur',
      snout: true,
    },
    outfit: {
      weapon: 'cajado',
      cloth: ['#efd0ff', '#b98ae6', '#8558bd', '#553a84'],
      trim: ROSE,
      robe: true,
      hat: 'circlet',
      hatRamp: ROSE,
    },
  },
  salvia: {
    body: {
      skin: ['#ffe9cc', '#f8d3a8', '#dba57e', '#ad755f'],
      hair: ['#ffb6a0', '#ee7a6a', '#bd4a5a', '#7f3550'],
      style: 'long',
      eye: '#4a7cba',
      ears: 'long',
    },
    outfit: {
      cloth: ['#ffffff', '#ffe0e8', '#f0a4bc', '#b8668c'],
      trim: LEAF,
      robe: true,
      hat: 'circlet',
      hatRamp: LEAF,
    },
  },
  bento: {
    body: {
      skin: ['#eebb8c', '#c98a5e', '#9c6146', '#6e4038'],
      hair: ['#8a6a5a', '#5f463f', '#43302f', '#2d2025'],
      style: 'short',
      eye: '#3f8f5a',
      ears: 'wolf',
      tail: 'fur',
    },
    outfit: {
      cloth: ['#fff6e2', '#e6d2ac', '#b99b7c', '#806658'],
      trim: ROSE,
      legs: ['#7eb8a8', '#4f8a86', '#376468', '#27454e'],
    },
  },
  // Fala do autor, em mais de um lugar.
  luri: {
    body: {
      skin: ['#ffe9cc', '#f8d3a8', '#dba57e', '#ad755f'],
      hair: ['#c4fff0', '#6fe6cf', '#36b3ae', '#24788c'],
      style: 'long',
      eye: '#8468c0',
    },
    outfit: {
      cloth: ['#8f7ae0', '#6350b8', '#463a8c', '#302a66'],
      trim: ['#c4fff0', '#6fe6cf', '#36b3ae', '#24788c'],
      legs: ['#6b6d9c', '#4b4a70', '#363552', '#25243b'],
      hat: 'beret',
      hatRamp: ['#fff0a8', '#ffc861', '#e08a3c', '#a8543a'],
      pack: true,
    },
  },
  // Âmbarra.
  kadir: {
    body: {
      skin: ['#e0a878', '#b87c52', '#8c5840', '#633c36'],
      hair: ['#6b4a5c', '#48324c', '#30233c', '#20182c'],
      style: 'short',
      eye: '#23909e',
      beard: true,
      bulk: 1.12,
    },
    outfit: {
      cloth: ['#f1d2ff', '#c492ee', '#9160c6', '#643f98'],
      trim: GOLD,
      robe: true,
      hat: 'bandana',
      hatRamp: ['#fffbd0', '#ffe07a', '#f6b13f', '#c97b34'],
    },
  },
  zuri: {
    body: {
      skin: ['#a9d06b', '#7fae4f', '#5a8541', '#3d5f38'],
      hair: ['#6b4a5c', '#48324c', '#30233c', '#20182c'],
      style: 'topknot',
      eye: '#c43d2f',
      ears: 'short',
      tusks: true,
    },
    outfit: {
      cloth: ['#ffc9a0', '#ff8a63', '#e24f4c', '#a93350'],
      trim: ['#fff4d8', '#fbdcae', '#e9b987', '#c98f6e'],
      robe: true,
    },
  },
  farah: {
    body: {
      skin: ['#e0a878', '#b87c52', '#8c5840', '#633c36'],
      hair: ['#8a5a44', '#5f3b34', '#432a2c', '#2d1d25'],
      style: 'long',
      eye: '#5a4a3a',
    },
    outfit: {
      cloth: ['#d6fff2', '#7ff0dc', '#35c4c0', '#23909e'],
      trim: ROSE,
      robe: true,
      hat: 'hood',
      hatRamp: ['#7ff0dc', '#35c4c0', '#23909e', '#1f6480'],
    },
  },
  dorna: {
    body: {
      skin: ['#ffcfa4', '#e8a77c', '#c57b5a', '#965243'],
      hair: ['#f2795a', '#cc4a42', '#96313d', '#662338'],
      style: 'long',
      eye: '#5a4a3a',
      drop: 3,
      bulk: 1.14,
    },
    outfit: {
      weapon: 'martelo',
      cloth: LEATHER,
      trim: GOLD,
      legs: LEATHER,
      hat: 'headband',
      hatRamp: GOLD,
    },
  },
  // Oásis de Sal.
  salina: {
    body: {
      skin: ['#b9dc8a', '#82b365', '#578550', '#3a5f47'],
      hair: ['#ffffff', '#e4e1f2', '#bab4d6', '#8d86b3'],
      style: 'long',
      eye: '#ffc83d',
      bulk: 1.14,
    },
    outfit: {
      weapon: 'sabre',
      cloth: ['#6fe3d3', '#2fb0b3', '#247b91', '#234f70'],
      trim: GOLD,
      legs: ['#6b6d9c', '#4b4a70', '#363552', '#25243b'],
      hat: 'beret',
      hatRamp: ['#6b5a9c', '#4b3f78', '#352d5c', '#241f42'],
    },
  },
  mare: {
    body: {
      skin: ['#e0a878', '#b87c52', '#8c5840', '#633c36'],
      hair: ['#8f6bb0', '#6a4a92', '#4b3373', '#342457'],
      style: 'wild',
      eye: '#3a8fd0',
      drop: 4,
    },
    outfit: {
      cloth: ['#ffb59a', '#f2695f', '#bf3f58', '#842d52'],
      trim: ['#ffffff', '#fff0ee', '#f5d6de', '#dcb4cd'],
      legs: ['#6fe3d3', '#2fb0b3', '#247b91', '#234f70'],
      hat: 'headband',
      hatRamp: ['#6fe3d3', '#2fb0b3', '#247b91', '#234f70'],
    },
  },
  tonho: {
    body: {
      skin: ['#ffd9b8', '#e0aa88', '#b27a68', '#815452'],
      hair: GREY_HAIR,
      style: 'short',
      eye: '#5a4a3a',
      drop: 1,
    },
    outfit: {
      weapon: 'bastao',
      cloth: ['#ffe07a', '#f6b13f', '#c4742f', '#874536'],
      trim: LEATHER,
      legs: ['#6b6d9c', '#4b4a70', '#363552', '#25243b'],
      hat: 'hood',
      hatRamp: ['#ffe07a', '#f6b13f', '#c4742f', '#874536'],
    },
  },
  ondina: {
    body: {
      skin: ['#c98f68', '#a06a4e', '#754a40', '#513436'],
      hair: WHITE_HAIR,
      style: 'long',
      eye: '#5a4a3a',
      drop: 1,
    },
    outfit: {
      cloth: ['#f1d2ff', '#c08cec', '#8a58c0', '#5e3a95'],
      trim: ['#ffffff', '#fff0ee', '#f5d6de', '#dcb4cd'],
      robe: true,
      hat: 'headband',
      hatRamp: ROSE,
    },
  },
  barnabe: {
    body: {
      skin: ['#ffc48a', '#e58a55', '#b05a48', '#763a42'],
      hair: LEATHER,
      style: 'crest',
      eye: '#6ef3e0',
      horns: ['#ffe9b5', '#b98a4e'],
      tail: 'thick',
      snout: true,
      bulk: 1.12,
    },
    outfit: {
      cloth: ['#fff4d8', '#fbdcae', '#e9b987', '#c98f6e'],
      trim: ['#ff8a63', '#e24f4c', '#a93350', '#6f264c'],
      legs: LEATHER,
      hat: 'headband',
      hatRamp: ['#ff8a63', '#e24f4c', '#a93350', '#6f264c'],
    },
  },
  gula: {
    body: {
      skin: ['#ffe6d2', '#ffc6a8', '#ec9a86', '#c06d76'],
      hair: ['#8a5a78', '#643c60', '#452848', '#2e1b36'],
      style: 'short',
      eye: '#452848',
      bulk: 1.24,
    },
    outfit: {
      cloth: ['#ffffff', '#fff3e4', '#ffd9d2', '#f3a9b6'],
      trim: ['#ff9bab', '#d84a6c', '#a42a56', '#741e48'],
      robe: true,
      hat: 'mitre',
      hatRamp: ['#ffffff', '#fff3e4', '#ffd9d2', '#f3a9b6'],
    },
  },
  // Caravançará.
  jasmim: {
    body: {
      skin: ['#d9a077', '#b0744f', '#83503f', '#5b3936'],
      hair: ['#6b4a5c', '#48324c', '#30233c', '#20182c'],
      style: 'long',
      eye: '#4f9c56',
    },
    outfit: {
      weapon: 'bastao',
      cloth: ['#dcf59a', '#8fcf62', '#4f9c56', '#2f6f52'],
      trim: GOLD,
      legs: LEATHER,
      hat: 'headband',
      hatRamp: ['#ffc9dc', '#f58fb4', '#c75f92', '#8a4078'],
    },
  },
  omar: {
    body: {
      skin: ['#c98f68', '#a06a4e', '#754a40', '#513436'],
      hair: WHITE_HAIR,
      style: 'short',
      eye: '#e4e1f2',
      drop: 1,
    },
    outfit: {
      weapon: 'cajado',
      cloth: ['#ffb59a', '#f2695f', '#bf3f58', '#842d52'],
      trim: GOLD,
      robe: true,
      hat: 'hood',
      hatRamp: ['#fffaf0', '#f7e3d6', '#dcbdc4', '#ab8dab'],
    },
  },
  pingo: {
    body: {
      skin: ['#ffe0b0', '#f0b878', '#c98552', '#965a42'],
      hair: ['#ffd9a0', '#e08a4e', '#a8583c', '#743a34'],
      style: 'wild',
      eye: '#2fb0b3',
      ears: 'wolf',
      tail: 'fur',
      drop: 4,
    },
    outfit: {
      cloth: ['#d2fff2', '#6fe3d3', '#2fb0b3', '#247b91'],
      trim: GOLD,
      legs: LEATHER,
      pack: true,
    },
  },
  // Maravéu.
  marina: {
    body: {
      skin: ['#e0a878', '#b87c52', '#8c5840', '#633c36'],
      hair: ['#ff9fbe', '#ee5f92', '#b53a7c', '#752a66'],
      style: 'long',
      eye: '#2fb0b3',
      bulk: 1.1,
    },
    outfit: {
      weapon: 'sabre',
      cloth: ['#5a64a8', '#3a4080', '#282c60', '#1a1c44'],
      trim: GOLD,
      legs: ['#fffaf0', '#f1e4d8', '#d3bfc4', '#a08fae'],
      hat: 'beret',
      hatRamp: ['#ffb59a', '#f2695f', '#bf3f58', '#842d52'],
    },
  },
  sardinha: {
    body: {
      skin: ['#ffe9cc', '#f0c08a', '#c98a5a', '#965f48'],
      hair: ['#fff4e0', '#f0a052', '#b8683a', '#7c4434'],
      style: 'short',
      eye: '#9fce5c',
      ears: 'wolf',
      tail: 'fur',
      snout: true,
    },
    outfit: {
      cloth: ['#d2fff2', '#6fe3d3', '#2fb0b3', '#247b91'],
      trim: ['#ffffff', '#f1e4d8', '#d3bfc4', '#a08fae'],
      robe: true,
      hat: 'headband',
      hatRamp: ROSE,
    },
  },
  bolha: {
    body: {
      skin: ['#eafffb', '#a6f0ea', '#5fcfdc', '#3a9bc0'],
      hair: ['#ffffff', '#c9fff2', '#7be8dc', '#3fc4cf'],
      style: 'wild',
      eye: '#274f86',
      drop: 4,
    },
    outfit: {
      cloth: ['#c9fff2', '#7be8dc', '#3fc4cf', '#2a9bbd'],
      trim: ['#ffffff', '#c9fff2', '#7be8dc', '#3fc4cf'],
      robe: true,
    },
  },
  anzol: {
    body: {
      skin: ['#ffd9b8', '#dca080', '#ab7062', '#7a4c50'],
      hair: WHITE_HAIR,
      style: 'short',
      eye: '#5a4a3a',
      drop: 1,
    },
    outfit: {
      weapon: 'bastao',
      cloth: ['#fffbd0', '#ffe07a', '#f6b13f', '#c4742f'],
      trim: ['#6b6d9c', '#4b4a70', '#363552', '#25243b'],
      legs: ['#6b6d9c', '#4b4a70', '#363552', '#25243b'],
      hat: 'hood',
      hatRamp: ['#fffbd0', '#ffe07a', '#f6b13f', '#c4742f'],
    },
  },
  // Rival: a mesma luz do herói, com roupa de quem já andou demais.
  vesper: {
    body: {
      skin: ['#ffe3d6', '#e0b4ac', '#ac8090', '#765a74'],
      hair: ['#b9c4ff', '#7482d6', '#4a549c', '#2f366c'],
      style: 'long',
      eye: '#6ef3e0',
    },
    outfit: {
      weapon: 'adagas',
      cloth: ['#5a64a8', '#3a4080', '#282c60', '#1a1c44'],
      trim: ['#e6ecff', '#a9b6f0', '#6c78c4', '#444c90'],
      legs: ['#4a4470', '#343054', '#24213e', '#18162c'],
      hat: 'circlet',
      hatRamp: ['#f0fffb', '#a6fff0', '#4fe3dc', '#2aa3b8'],
    },
  },
  nuri: {
    body: {
      skin: ['#e0a878', '#b87c52', '#8c5840', '#633c36'],
      hair: ['#6b4a5c', '#48324c', '#30233c', '#20182c'],
      style: 'wild',
      eye: '#4aa63c',
      drop: 4,
    },
    outfit: {
      cloth: ['#fff4d8', '#fbdcae', '#e9b987', '#c98f6e'],
      trim: ['#7ff0dc', '#35c4c0', '#23909e', '#1f6480'],
      legs: LEATHER,
      pack: true,
    },
  },
  samir: {
    body: {
      skin: ['#8fdcc0', '#4fae9c', '#35837f', '#255c66'],
      hair: WHITE_HAIR,
      style: 'crest',
      eye: '#ffc83d',
      horns: ['#ffe9b5', '#b98a4e'],
      tail: 'thick',
      snout: true,
    },
    outfit: {
      weapon: 'bastao',
      cloth: ['#ffe9a8', '#f5c668', '#c98d4e', '#8a5c48'],
      trim: ['#ff8a63', '#e24f4c', '#a93350', '#6f264c'],
      robe: true,
    },
  },
  // Aurora.
  maelis: {
    body: {
      skin: ['#ffe3c8', '#eec3a0', '#cd9880', '#9c6c64'],
      hair: WHITE_HAIR,
      style: 'long',
      eye: '#7d52b0',
    },
    outfit: {
      weapon: 'cajado',
      cloth: ['#d9b0f2', '#a877d4', '#7d52b0', '#583a8a'],
      trim: GOLD,
      robe: true,
      hat: 'circlet',
      hatRamp: GOLD,
    },
  },
  ivo: {
    body: {
      skin: ['#f3c795', '#d39a68', '#a8704c', '#79493c'],
      hair: GREY_HAIR,
      style: 'topknot',
      eye: '#3b3a62',
      beard: true,
    },
    outfit: {
      weapon: 'bastao',
      cloth: ['#f08a72', '#c9504c', '#943544', '#65263a'],
      trim: ['#5a5578', '#38334f', '#262138', '#1a1629'],
      legs: ['#5a5578', '#38334f', '#262138', '#1a1629'],
    },
  },
  bram: {
    body: {
      skin: ['#eebb8c', '#c98a5e', '#9c6146', '#6e4038'],
      hair: ['#8a5a44', '#5f3b34', '#432a2c', '#2d1d25'],
      style: 'short',
      eye: '#3f2322',
      beard: true,
      bulk: 1.2,
    },
    outfit: {
      weapon: 'martelo',
      cloth: LEATHER,
      trim: ['#8d93ae', '#636885', '#444862', '#2f3148'],
      legs: ['#6b6d9c', '#4b4a70', '#363552', '#25243b'],
      bare: true,
      hat: 'headband',
      hatRamp: ['#ef7a5c', '#c4463f', '#8f3038', '#60222f'],
    },
  },
  mercador: {
    body: {
      skin: ['#5b4a78', '#43365e', '#312748', '#221b34'],
      hair: ['#43365e', '#312748', '#221b34', '#171226'],
      style: 'short',
      eye: '#6ef3e0',
      hollow: true,
    },
    outfit: {
      cloth: ['#4fb0a2', '#2f7f80', '#245f69', '#1b434f'],
      trim: GOLD,
      robe: true,
      hat: 'hood',
      hatRamp: ['#4fb0a2', '#2f7f80', '#245f69', '#1b434f'],
      pack: true,
    },
  },
  // Vila de Coral.
  madreperola: {
    body: {
      skin: ['#f3e6ff', '#cdb6e6', '#9a82bc', '#6c5a90'],
      hair: ['#ffffff', '#ffe0ea', '#f3b6cf', '#c98aae'],
      style: 'topknot',
      eye: '#2fb0b3',
      drop: 1,
    },
    outfit: {
      weapon: 'bastao',
      cloth: ['#fff6f0', '#ffd4e0', '#e8a0c0', '#b06a9c'],
      trim: GOLD,
      robe: true,
      hat: 'circlet',
      hatRamp: ['#ffffff', '#d2fff2', '#6fe3d3', '#2fb0b3'],
    },
  },
  nacar: {
    body: {
      skin: ['#ffe2c4', '#e2ac84', '#b47860', '#80504c'],
      hair: ['#d2fff2', '#6fe3d3', '#2fb0b3', '#247b91'],
      style: 'wild',
      eye: '#5e3a95',
      drop: 4,
    },
    outfit: {
      cloth: ['#f1d2ff', '#c08cec', '#8a58c0', '#5e3a95'],
      trim: ['#fffbd0', '#ffe07a', '#f6b13f', '#c4742f'],
      legs: ['#5a64a8', '#3a4080', '#282c60', '#1a1c44'],
    },
  },
  baiacu: {
    body: {
      skin: ['#fff3b0', '#f5cf62', '#cf9440', '#966038'],
      hair: ['#ffe07a', '#f6b13f', '#c4742f', '#874536'],
      style: 'crest',
      eye: '#241b45',
      bulk: 1.35,
      drop: 1,
    },
    outfit: {
      cloth: ['#c9fff2', '#7be8dc', '#3fc4cf', '#2a9bbd'],
      trim: ['#ffffff', '#f1e4d8', '#d3bfc4', '#a08fae'],
      legs: ['#c48f66', '#946253', '#6a454b', '#473141'],
    },
  },
  pipoca: {
    body: {
      skin: ['#ffd9e4', '#ff9fbe', '#d8668f', '#9a4470'],
      hair: ['#fffbd0', '#ffe07a', '#f6b13f', '#c4742f'],
      style: 'wild',
      eye: '#274f86',
      drop: 5,
    },
    outfit: {
      cloth: ['#ffb59a', '#f2695f', '#bf3f58', '#842d52'],
      trim: ['#ffffff', '#ffe0ea', '#ff9fbe', '#ee5f92'],
      robe: true,
      hat: 'headband',
      hatRamp: ['#d2fff2', '#6fe3d3', '#2fb0b3', '#247b91'],
    },
  },
  cracas: {
    body: {
      skin: ['#dfe6e0', '#a9bdb8', '#7a939a', '#566d80'],
      hair: WHITE_HAIR,
      style: 'long',
      eye: '#f6b13f',
      bulk: 1.12,
    },
    outfit: {
      cloth: ['#8fbf62', '#5b8f5a', '#3c6656', '#28484a'],
      trim: ['#dfe6e0', '#a9bdb8', '#7a939a', '#566d80'],
      robe: true,
      hat: 'antlers',
      hatRamp: ['#fffaf0', '#f1e4d8', '#d3bfc4', '#a08fae'],
    },
  },
  duda: {
    body: {
      skin: ['#e6c491', '#c39a65', '#97704a', '#6c4e3c'],
      hair: ['#8a5a44', '#5e3a34', '#402830', '#2a1c26'],
      style: 'braids',
      eye: '#3fa65c',
      freckles: true,
      drop: 5,
    },
    outfit: {
      cloth: ['#f6e27a', '#dcae44', '#a87a38', '#74502f'],
      trim: ['#ff9a86', '#d94c48', '#982f3d', '#631f34'],
      legs: ['#7e9cf5', '#4866c9', '#34479b', '#26306e'],
      scarf: true,
      cape: ['#8ed488', '#4c9a5e', '#33704f', '#244e44'],
    },
  },
  hora: {
    body: {
      skin: ['#f8d8bc', '#dcaa90', '#a87870', '#745058'],
      hair: ['#5c4a7c', '#40345c', '#2c2444', '#1c1830'],
      style: 'long',
      eye: '#d9a02b',
      drop: 5,
    },
    outfit: {
      robe: true,
      cloth: ['#7f86dc', '#5058a8', '#383c7c', '#262852'],
      trim: ['#fff4c0', '#f4cc68', '#c8923c', '#8c5e34'],
      legs: LEATHER,
      hat: 'headband',
      hatRamp: ['#fff4c0', '#f4cc68', '#c8923c', '#8c5e34'],
    },
  },
  otto: {
    body: {
      skin: ['#f4ccac', '#d49c84', '#a07068', '#6c4a50'],
      hair: GREY_HAIR,
      style: 'short',
      eye: '#4a6a8a',
      beard: true,
      bulk: 1.08,
    },
    outfit: {
      cloth: ['#e8b888', '#b8805c', '#845444', '#583638'],
      trim: ['#fff4c0', '#f4cc68', '#c8923c', '#8c5e34'],
      legs: ['#5c5a80', '#424064', '#2e2c4a', '#1e1c34'],
      scarf: true,
    },
  },
  pendulo: {
    body: {
      skin: ['#a87054', '#7c4e44', '#583840', '#3a262c'],
      hair: ['#4a3c50', '#342a3c', '#241c2c', '#18121e'],
      style: 'curly',
      eye: '#3a5a3a',
      beard: true,
    },
    outfit: {
      cloth: ['#7fd0cc', '#3f98a4', '#2c6a84', '#234864'],
      trim: LEATHER,
      legs: LEATHER,
      hat: 'beret',
      hatRamp: ['#d8505a', '#983048', '#5c2038', '#3c1428'],
    },
  },
  corda: {
    body: {
      skin: ['#f0c49c', '#cc9270', '#98645a', '#684048'],
      hair: ['#ffb070', '#dc7840', '#a04c34', '#6c302c'],
      style: 'ponytail',
      eye: '#3a8a6a',
    },
    outfit: {
      cloth: ['#fffaf0', '#eee0cc', '#ccb4a8', '#9c8490'],
      trim: ['#ff9a8a', '#d8505a', '#983048', '#5c2038'],
      legs: ['#5058a8', '#383c7c', '#262852', '#1a1c3c'],
    },
  },
  ponteiro: {
    body: {
      skin: ['#e0b090', '#b8846c', '#885c58', '#5c3e44'],
      hair: ['#6c5c4c', '#4c4038', '#342c2c', '#221c20'],
      style: 'short',
      eye: '#4a4a6a',
      bulk: 1.12,
    },
    outfit: {
      weapon: 'espada',
      cloth: ['#5c62ac', '#40447e', '#2c2e5c', '#1e1e42'],
      trim: ['#fff4c0', '#f4cc68', '#c8923c', '#8c5e34'],
      legs: ['#4a4a70', '#343454', '#24243c', '#181828'],
      hat: 'headband',
      hatRamp: ['#fff4c0', '#f4cc68', '#c8923c', '#8c5e34'],
    },
  },
  mimica: {
    body: {
      skin: ['#fff4f0', '#ecd4d8', '#c4a0b0', '#8c6c84'],
      hair: ['#c8a8c0', '#8c6484', '#5c3c5c', '#38243c'],
      style: 'long',
      eye: '#e2304a',
    },
    outfit: {
      robe: true,
      cloth: ['#4a3a58', '#32263e', '#20182a', '#140f1c'],
      trim: ['#ff8a9a', '#d8304a', '#981c38', '#5c1028'],
      legs: LEATHER,
    },
  },
  brunna: {
    body: {
      skin: ['#ffe4d8', '#e8b8b0', '#b48490', '#7c5870'],
      hair: ['#fff0b8', '#e8c878', '#b08c58', '#785c4c'],
      style: 'long',
      eye: '#3a90c8',
      bulk: 1.14,
    },
    outfit: {
      weapon: 'machado',
      cloth: ['#74a4e0', '#4870b4', '#304c84', '#20325c'],
      trim: ['#ffffff', '#d4dcec', '#a0acc8', '#70789c'],
      legs: LEATHER,
      hat: 'headband',
      hatRamp: GOLD,
      scarf: true,
    },
  },
  neva: {
    body: {
      skin: ['#ffe4d8', '#e8b8b0', '#b48490', '#7c5870'],
      hair: WHITE_HAIR,
      style: 'curly',
      eye: '#5a7ab0',
      drop: 3,
    },
    outfit: {
      robe: true,
      weapon: 'cajado',
      cloth: ['#e8b0a0', '#b86c70', '#84445c', '#562c48'],
      trim: WHITE_HAIR,
      legs: LEATHER,
      hat: 'hood',
      hatRamp: ['#e8b0a0', '#b86c70', '#84445c', '#562c48'],
    },
  },
  floco: {
    body: {
      skin: ['#ffe4d8', '#e8b8b0', '#b48490', '#7c5870'],
      hair: ['#ffffff', '#d8ecf8', '#a4c4e0', '#7090b8'],
      style: 'wild',
      eye: '#3a90c8',
      drop: 5,
      freckles: true,
    },
    outfit: {
      cloth: ['#fff2dc', '#e0c4a4', '#b08c7c', '#785c60'],
      trim: ['#74e4f8', '#3aa0e8', '#3c5cc8', '#2c3c8c'],
      legs: LEATHER,
      scarf: true,
    },
  },
  geada: {
    body: {
      skin: ['#e8c8b8', '#c09890', '#8c6c78', '#5c4858'],
      hair: GREY_HAIR,
      style: 'short',
      eye: '#4a6a8a',
      beard: true,
      bulk: 1.16,
    },
    outfit: {
      weapon: 'martelo',
      cloth: ['#8fc4c0', '#4e8c98', '#33627c', '#234560'],
      trim: LEATHER,
      legs: LEATHER,
    },
  },
  teo: {
    body: {
      skin: ['#ffd0ac', '#e0a084', '#a86e64', '#704a4c'],
      hair: ['#a86c48', '#7c4838', '#54302e', '#382024'],
      style: 'wild',
      eye: '#c8783a',
      drop: 4,
      freckles: true,
    },
    outfit: {
      cloth: ['#bcc8e4', '#8490b8', '#565f8a', '#383e62'],
      trim: GOLD,
      legs: ['#7a5a9a', '#553c78', '#382858', '#241a3c'],
    },
  },
  conselho: {
    body: {
      skin: ['#e8d0c0', '#c0a098', '#8c7078', '#5c4a58'],
      hair: WHITE_HAIR,
      style: 'long',
      eye: '#4c5aa8',
      beard: true,
    },
    outfit: {
      robe: true,
      weapon: 'cajado',
      cloth: ['#e8e4f8', '#b0a8d8', '#7a70ac', '#4c447a'],
      trim: GOLD,
      legs: LEATHER,
      hat: 'hood',
      hatRamp: ['#e8e4f8', '#b0a8d8', '#7a70ac', '#4c447a'],
    },
  },
  rabiola: {
    body: {
      skin: ['#d8a078', '#ac7458', '#7c5048', '#54363a'],
      hair: GREY_HAIR,
      style: 'curly',
      eye: '#5a4a3a',
      drop: 2,
    },
    outfit: {
      robe: true,
      cloth: ['#ff9a8a', '#e2504f', '#a8324f', '#6c2340'],
      trim: ['#fff2dc', '#f0c8a0', '#c88a7c', '#8c5870'],
      legs: LEATHER,
      scarf: true,
    },
  },
  biruta: {
    body: {
      skin: ['#f0c49c', '#cc9270', '#98645a', '#684048'],
      hair: ['#5a4a6c', '#3e3452', '#2a243c', '#1c182a'],
      style: 'short',
      eye: '#3a6ab0',
      beard: true,
      bulk: 1.15,
    },
    outfit: {
      weapon: 'espada',
      cloth: ['#8fb4e0', '#5c7ebc', '#40568c', '#2a3a64'],
      trim: GOLD,
      legs: ['#5c5a80', '#424064', '#2e2c4a', '#1e1c34'],
      hat: 'headband',
      hatRamp: GOLD,
    },
  },
  zefa: {
    body: {
      skin: ['#b87c5c', '#8c5848', '#643e40', '#42282e'],
      hair: ['#4a3448', '#342436', '#241828', '#181020'],
      style: 'ponytail',
      eye: '#d9a02b',
      drop: 5,
    },
    outfit: {
      cloth: ['#ffe27a', '#f2ad3f', '#c06a34', '#84442c'],
      trim: ROSE,
      legs: LEATHER,
      scarf: true,
    },
  },
  garoa: {
    body: {
      skin: ['#f0ccb0', '#d0a08c', '#a07470', '#6e4e58'],
      hair: WHITE_HAIR,
      style: 'short',
      eye: '#4a7a9a',
      beard: true,
    },
    outfit: {
      cloth: ['#9ff0d8', '#4fbfae', '#2f7f8a', '#235a6a'],
      trim: LEATHER,
      legs: LEATHER,
      hat: 'beret',
      hatRamp: ['#9ff0d8', '#4fbfae', '#2f7f8a', '#235a6a'],
    },
  },
  beirinha: {
    body: {
      skin: ['#e8b48c', '#c0845f', '#8c5c50', '#5e3c40'],
      hair: ['#e8c878', '#c49448', '#906438', '#5c3e30'],
      style: 'long',
      eye: '#4a8ac0',
      drop: 5,
      freckles: true,
    },
    outfit: {
      cloth: ['#c8b0ff', '#8a74e0', '#5a48a8', '#3c3274'],
      trim: ['#fff2dc', '#f0c8a0', '#c88a7c', '#8c5870'],
      legs: LEATHER,
    },
  },
  ignea: {
    body: {
      skin: ['#e09a72', '#b86c50', '#884a44', '#5c3238'],
      hair: ['#ff9a4a', '#e2552c', '#a82c34', '#6c1c34'],
      style: 'ponytail',
      eye: '#ffd24a',
      bulk: 1.12,
    },
    outfit: {
      weapon: 'martelo',
      missingArm: 1,
      cloth: ['#6a5468', '#4a3a4e', '#32283a', '#201a2a'],
      trim: GOLD,
      legs: LEATHER,
      hat: 'headband',
      hatRamp: ['#ffb040', '#e2552c', '#a82c34', '#6c1c34'],
    },
  },
  cinira: {
    body: {
      skin: ['#d8cce0', '#a898b8', '#7a6c92', '#544a6e'],
      hair: ['#f4f0fa', '#c4bcd8', '#9088b0', '#605a84'],
      style: 'long',
      eye: '#6ab8e0',
    },
    outfit: {
      robe: true,
      cloth: ['#7a90b8', '#54688e', '#3a4a6c', '#26324c'],
      trim: ['#eaf6ff', '#b0d4ec', '#7aa0c4', '#4c6c94'],
      legs: ['#4a4470', '#343054', '#24213e', '#18162c'],
      hat: 'hood',
      hatRamp: ['#7a90b8', '#54688e', '#3a4a6c', '#26324c'],
    },
  },
  fole: {
    body: {
      skin: ['#f0b48c', '#cc8468', '#985a54', '#683c44'],
      hair: ['#8a8298', '#625a74', '#443e56', '#2c283c'],
      style: 'short',
      eye: '#4a3440',
      beard: true,
      bulk: 1.2,
    },
    outfit: {
      weapon: 'martelo',
      cloth: ['#d88a5a', '#a85a44', '#743a3c', '#4a2632'],
      trim: LEATHER,
      legs: LEATHER,
    },
  },
  fagulha: {
    body: {
      skin: ['#b87858', '#8c5444', '#643a3a', '#42282e'],
      hair: ['#ffd66a', '#e89a34', '#a8602c', '#6c3a2c'],
      style: 'curly',
      eye: '#e2552c',
    },
    outfit: {
      cloth: ['#e8545a', '#b03048', '#782040', '#4c1836'],
      trim: GOLD,
      legs: LEATHER,
      hat: 'headband',
      hatRamp: GOLD,
    },
  },
  faisquinha: {
    body: {
      skin: ['#c88a6a', '#98604e', '#6c4242', '#482c34'],
      hair: ['#5a4a5c', '#3c3044', '#281f32', '#1a1424'],
      style: 'wild',
      eye: '#ffb040',
      freckles: true,
      drop: 5,
    },
    outfit: {
      cloth: ['#ffb866', '#e27a34', '#a84c30', '#6c2e2c'],
      trim: LEATHER,
      legs: ['#6a5468', '#4a3a4e', '#32283a', '#201a2a'],
      scarf: true,
    },
  },
  alva: {
    body: {
      skin: ['#f2d2b8', '#d3a48c', '#a5746a', '#704a4e'],
      hair: ['#f4f1ee', '#cfc9cc', '#9d949e', '#6b6270'],
      style: 'ponytail',
      eye: '#3c5a58',
    },
    outfit: {
      cloth: ['#b4e3d8', '#7cc6b8', '#54998f', '#356662'],
      trim: LEATHER,
      legs: LEATHER,
      robe: true,
      scarf: true,
    },
  },
  lino: {
    body: {
      skin: ['#c88a6a', '#98604e', '#6c4242', '#482c34'],
      hair: ['#8a7a70', '#665850', '#46393a', '#2c2430'],
      style: 'short',
      eye: '#2c3a3a',
      beard: true,
    },
    outfit: {
      cloth: ['#d8c8a8', '#b09a7c', '#80685a', '#544244'],
      trim: LEATHER,
      legs: LEATHER,
    },
  },
  noiva: {
    body: {
      skin: ['#f2d2b8', '#d3a48c', '#a5746a', '#704a4e'],
      hair: ['#9a6a4a', '#744a38', '#50302c', '#321e24'],
      style: 'long',
      eye: '#4a3440',
    },
    outfit: {
      cloth: ['#ffffff', '#e8eef0', '#c0ccd4', '#8e9aac'],
      trim: GOLD,
      legs: LEATHER,
      robe: true,
    },
  },
  padeiro: {
    body: {
      skin: ['#c88a6a', '#98604e', '#6c4242', '#482c34'],
      hair: ['#5a4a5c', '#3c3044', '#281f32', '#1a1424'],
      style: 'curly',
      eye: '#3a2a30',
      beard: true,
      bulk: 1.2,
    },
    outfit: {
      cloth: ['#f6eedc', '#e4d4b4', '#c9b28f', '#a48d70'],
      trim: LEATHER,
      legs: LEATHER,
      hat: 'headband',
      hatRamp: GOLD,
    },
  },
  menino: {
    body: {
      skin: ['#f2d2b8', '#d3a48c', '#a5746a', '#704a4e'],
      hair: ['#e8b060', '#c0803c', '#8a5430', '#583428'],
      style: 'wild',
      eye: '#2c5a40',
      freckles: true,
      drop: 5,
    },
    outfit: {
      cloth: ['#e8886a', '#c0584c', '#8a3844', '#58243a'],
      trim: LEATHER,
      legs: LEATHER,
    },
  },
  carteira: {
    body: {
      skin: ['#c88a6a', '#98604e', '#6c4242', '#482c34'],
      hair: ['#46393a', '#2c2430', '#1e1826', '#14101c'],
      style: 'short',
      eye: '#4a3440',
    },
    outfit: {
      cloth: ['#7a96c0', '#566c9a', '#3c4a74', '#282e50'],
      trim: GOLD,
      legs: LEATHER,
      hat: 'headband',
      hatRamp: GOLD,
      scarf: true,
    },
  },
  relicario: {
    body: {
      skin: ['#f2d2b8', '#d3a48c', '#a5746a', '#704a4e'],
      hair: ['#3f6b67', '#2c5250', '#1f3b3a', '#16292b'],
      style: 'short',
      eye: '#1f3b3a',
    },
    outfit: {
      cloth: ['#3f6b67', '#2c5250', '#1f3b3a', '#16292b'],
      trim: LEATHER,
      legs: LEATHER,
    },
  },
};

/** A mesma Vésper, com o corte do duelo. */
NPC_ART['vesper-marcada'] = {
  ...NPC_ART.vesper,
  body: { ...NPC_ART.vesper.body, cut: '#c22d4a' },
};

/** Ossália: osso no lugar da pele, flor no lugar do cabelo. */
const BONE = {
  skin: ['#f6efe2', '#d8c8c0', '#a08c9c', '#5c4668'],
  eye: '#2d1b3d',
  hollow: true,
};
const TEAL = ['#8fe6da', '#3fb8af', '#27807f', '#1b4f58'];
const PINK = ['#ff9cb8', '#e0457b', '#9c2c62', '#5a1f48'];
const PLUM = ['#a884cc', '#6e4c96', '#472f6c', '#2d1b3d'];
const DUSK = ['#5a4070', '#402c54', '#2d1b3d', '#1c1028'];
const petals = (id, style, hair, cloth, extra = {}) => {
  NPC_ART[id] = {
    body: { ...BONE, style, hair },
    outfit: { cloth, trim: hair, legs: DUSK, ...extra },
  };
};
petals('caveira', 'curly', PINK, TEAL, { robe: true, scarf: true, scarfRamp: PINK });
petals('cempa', 'braids', ['#ffc090', '#f08a4b', '#b4502f', '#6c2c34'], PINK, { robe: true });
petals('cravo', 'short', PLUM, DUSK, {
  hat: 'ranger',
  hatRamp: PINK,
  scarf: true,
  scarfRamp: TEAL,
});
petals('folia-rosa', 'long', TEAL, PINK, { robe: true });
petals('folia-azul', 'slick', PINK, TEAL, { scarf: true, scarfRamp: PINK });
petals('folia-roxo', 'ponytail', PINK, PLUM, { robe: true });
petals('morte', 'bald', DUSK, DUSK, { robe: true, hat: 'hood', hatRamp: DUSK });
NPC_ART['jarl-antiga'] = {
  body: {
    skin: ['#dbe8f4', '#adc2d8', '#7c90b4', '#525f8a'],
    hair: ['#f4f8ff', '#c4d4ec', '#8c9cc4', '#5a6694'],
    style: 'braids',
    eye: '#5fc8e8',
  },
  outfit: {
    cloth: ['#8cb4dc', '#5c80b4', '#3f5888', '#2a3a60'],
    trim: ['#ffffff', '#d4dcec', '#a0acc8', '#6c789c'],
    legs: ['#4a5478', '#343c5c', '#242a44', '#181c30'],
    cape: ['#7a94c0', '#566c9c', '#3c4c78', '#283454'],
    hat: 'circlet',
    hatRamp: ['#ffffff', '#cfe8ff', '#8cb8e8', '#5c84b8'],
  },
};
/** Trincália: a mesma farda ruim, com um lenço de cada cor. */
const MUD = ['#a89a78', '#7a6f55', '#55503e', '#38352b'];
const RUST = ['#d87c60', '#a8483c', '#74302f', '#4a2026'];
const SLATE = ['#a8b4b8', '#728088', '#4c565f', '#32383f'];
const TAN = ['#e0a878', '#b87c52', '#8c5840', '#633c36'];
const FAIR = ['#f2d2b8', '#d3a48c', '#a5746a', '#704a4e'];
const BROWN = ['#8a6a58', '#664a42', '#463230', '#2c2022'];
const soldier = (id, skin, style, hair, side, extra = {}) => {
  NPC_ART[id] = {
    body: { skin, style, hair, eye: '#3a3430', ...extra },
    outfit: {
      cloth: MUD,
      trim: BROWN,
      legs: ['#5c5648', '#444036', '#2f2f2a', '#1f1f1c'],
      hat: 'headband',
      hatRamp: side,
      scarf: true,
      scarfRamp: side,
    },
  };
};
soldier('nico', FAIR, 'short', BROWN, SLATE);
soldier('rita', TAN, 'ponytail', BROWN, SLATE);
soldier('zeca', TAN, 'curly', ['#d89a5c', '#a86a3c', '#744430', '#4a2c28'], RUST);
soldier('amaro', FAIR, 'short', ['#e4e0d8', '#b8b2aa', '#8a847e', '#5e5a58'], RUST, {
  beard: true,
});
NPC_ART.ema = {
  body: {
    skin: ['#c88a6a', '#98604e', '#6c4242', '#482c34'],
    hair: ['#ffffff', '#dcd8d4', '#aca6a6', '#787276'],
    style: 'curly',
    eye: '#3a3430',
    drop: 5,
  },
  outfit: {
    cloth: ['#a4c078', '#74945a', '#506c48', '#344838'],
    trim: BROWN,
    legs: BROWN,
    robe: true,
    scarf: true,
    scarfRamp: ['#f4e4c4', '#d4bc94', '#a08868', '#6c5a4a'],
  },
};
NPC_ART.lira = {
  body: {
    skin: FAIR,
    style: 'slick',
    hair: ['#e8e4e0', '#b8b4b8', '#848090', '#565264'],
    eye: '#4c565f',
  },
  outfit: { cloth: SLATE, trim: MUD, legs: SLATE, cape: SLATE, scarf: true, scarfRamp: SLATE },
};
NPC_ART.dorso = {
  body: { skin: TAN, style: 'bald', hair: BROWN, eye: '#3a3430', beard: true, bulk: 1.3 },
  outfit: { cloth: RUST, trim: MUD, legs: BROWN, scarf: true, scarfRamp: RUST },
};
/** Umbravel: rosto de porcelana igual para todos. */
const PORCELAIN_FACE = ['#f4eef0', '#d4c8d4', '#a090ac', '#5c4a6c'];
const guest = (id, cloth, style, extra = {}) => {
  NPC_ART[id] = {
    body: { skin: PORCELAIN_FACE, hair: DUSK, style, eye: '#120f1f', hollow: true },
    outfit: { cloth, trim: ['#d4c8d4', '#a090ac', '#6c5a80', '#42345a'], legs: DUSK, ...extra },
  };
};
guest('convidado-vinho', ['#d0587c', '#9b2d4f', '#64203c', '#3c162c'], 'long', { robe: true });
guest('convidado-cinza', ['#8c809c', '#645874', '#443a54', '#2a2338'], 'slick', { scarf: true });
guest('convidado-noite', ['#7a5494', '#4b2e5a', '#321e40', '#1e122a'], 'bob', { robe: true });
NPC_ART.morvan = {
  body: {
    skin: ['#ece0ea', '#c4b0c8', '#8c7498', '#54406a'],
    hair: ['#d8d0e0', '#a89cb8', '#74688c', '#483e60'],
    style: 'slick',
    ears: 'long',
    eye: '#d0304c',
    fangs: true,
  },
  outfit: {
    cloth: ['#5c3a6c', '#3e2650', '#281838', '#180e24'],
    trim: ['#d0587c', '#9b2d4f', '#64203c', '#3c162c'],
    legs: DUSK,
    cape: ['#9b2d4f', '#64203c', '#421630', '#280e20'],
  },
};

/** Oca: gente sem cor nenhuma. */
const ASH = ['#cfcfcf', '#a4a4a4', '#7c7c7c', '#565656'];
const DUST = ['#b4b4b4', '#8a8a8a', '#666666', '#4a4a4a'];
const SOOT = ['#8a8a8a', '#6a6a6a', '#4e4e4e', '#363636'];
const faded = (id, style, extra = {}, body = {}) => {
  NPC_ART[id] = {
    body: { skin: ASH, hair: SOOT, style, eye: '#4a4a4a', ...body },
    outfit: { cloth: DUST, trim: SOOT, legs: SOOT, ...extra },
  };
};
faded('varre', 'bob', { scarf: true }, { drop: 5 });
faded('cinza-a', 'long', { robe: true }, { hollow: true });
faded('cinza-b', 'short', {}, { hollow: true });
faded('cinza-c', 'curly', { robe: true }, { hollow: true });
/** Lúmen: branco no branco, e o mesmo sorriso. */
const PURE = ['#ffffff', '#f1f3fa', '#dce3f0', '#b9c4e0'];
const PALE = ['#fff6f2', '#f0dfe0', '#d4c0cc', '#a898b4'];
const HALO = ['#ffffff', '#e8edf8', '#c4cee6', '#94a2c8'];
for (const [id, style] of [
  ['lumen-a', 'long'],
  ['lumen-b', 'slick'],
  ['lumen-c', 'bob'],
])
  NPC_ART[id] = {
    body: { skin: PALE, hair: HALO, style, eye: '#8fa4d8' },
    outfit: { cloth: PURE, trim: HALO, legs: HALO, robe: true, hat: 'circlet', hatRamp: HALO },
  };
NPC_ART['278'] = {
  body: { skin: PURE, hair: PURE, style: 'bald', eye: '#5a6aa8', drop: 5 },
  outfit: { cloth: PURE, trim: HALO, legs: HALO, robe: true },
};
NPC_ART.serafim = {
  body: { skin: PURE, hair: HALO, style: 'curly', eye: '#7f92d0', hollow: true },
  outfit: { cloth: PURE, trim: HALO, legs: HALO, robe: true, hat: 'winged', hatRamp: HALO },
};
NPC_ART.lia = {
  ...NPC_ART.nacar,
  body: { ...NPC_ART.nacar.body, style: 'ponytail', drop: 2 },
};
