export interface Voice {
  /** Altura da fala, em hertz. */
  pitch: number;
  /** Tamanho da boca: abaixo de 1 é grande e grave, acima é pequena e fina. */
  mouth: number;
  /** Rouquidão, de 0 a 1. */
  rough?: number;
}

/** Narração e coisas que não falam. */
export const SILENT = ['Silêncio', 'O lago', 'Portão', 'Você', 'Templo de Mirwen', 'Estátua', ''];

/** Como cada um soa. Quem não está aqui ganha uma voz tirada do próprio nome. */
export const voices: Record<string, Voice> = {
  Viajante: { pitch: 176, mouth: 1 },
  Menina: { pitch: 344, mouth: 1.24 },
  Deusa: { pitch: 262, mouth: 1.02 },
  'Estrela Mãe': { pitch: 294, mouth: 1.05 },
  Mirwen: { pitch: 247, mouth: 1.04 },
  'Anciã Maelis': { pitch: 196, mouth: 1.02, rough: 0.35 },
  'Mestre Ivo': { pitch: 108, mouth: 0.9, rough: 0.4 },
  Bram: { pitch: 84, mouth: 0.82, rough: 0.55 },
  'O Mercador': { pitch: 132, mouth: 0.94, rough: 0.2 },
  Luri: { pitch: 270, mouth: 1.14 },
  'Rainha Ysolde': { pitch: 208, mouth: 1 },
  'Capitão Toren': { pitch: 98, mouth: 0.86, rough: 0.35 },
  'Vovó Olma': { pitch: 188, mouth: 1.02, rough: 0.5 },
  Tico: { pitch: 330, mouth: 1.24 },
  Naya: { pitch: 236, mouth: 1.08 },
  Lume: { pitch: 350, mouth: 1.26 },
  'Seu Joca': { pitch: 92, mouth: 0.84, rough: 0.5 },
  'Mestra Nerê': { pitch: 178, mouth: 0.98, rough: 0.25 },
  Titereiro: { pitch: 152, mouth: 1.12, rough: 0.3 },
  'A plateia': { pitch: 140, mouth: 1.3, rough: 0.8 },
  'Árvore-mãe': { pitch: 58, mouth: 0.68, rough: 0.6 },
  'Gosma gigante': { pitch: 70, mouth: 0.72, rough: 0.6 },
  '???': { pitch: 62, mouth: 0.7, rough: 0.7 },
  'Sultão Kadir': { pitch: 138, mouth: 0.95 },
  Zuri: { pitch: 150, mouth: 0.86, rough: 0.45 },
  Farah: { pitch: 222, mouth: 1.04 },
  'Mestra Dorna': { pitch: 166, mouth: 0.9, rough: 0.4 },
  'Forja Viva': { pitch: 54, mouth: 0.66, rough: 0.9 },
  Vésper: { pitch: 196, mouth: 1.02, rough: 0.12 },
  'Capitã Salina': { pitch: 148, mouth: 0.88, rough: 0.35 },
  Maré: { pitch: 352, mouth: 1.26 },
  'Seu Tonho': { pitch: 104, mouth: 0.88, rough: 0.5 },
  'Dona Ondina': { pitch: 202, mouth: 1.02, rough: 0.35 },
  Barnabé: { pitch: 118, mouth: 0.84, rough: 0.3 },
  'Todo mundo': { pitch: 190, mouth: 1.1, rough: 0.6 },
  Gula: { pitch: 112, mouth: 0.74, rough: 0.2 },
  Convidado: { pitch: 168, mouth: 1 },
  Criança: { pitch: 340, mouth: 1.25 },
  Jasmim: { pitch: 214, mouth: 1.02 },
  'Velho Omar': { pitch: 90, mouth: 0.84, rough: 0.5 },
  Pingo: { pitch: 326, mouth: 1.22 },
  Azhar: { pitch: 46, mouth: 0.6, rough: 0.7 },
  'Capitã Marina': { pitch: 186, mouth: 0.94, rough: 0.3 },
  Maresia: { pitch: 288, mouth: 1.12 },
  'Dona Sardinha': { pitch: 242, mouth: 1.1, rough: 0.2 },
  Bolha: { pitch: 368, mouth: 1.32 },
  Duda: { pitch: 356, mouth: 1.26 },
  'Dona Madrepérola': { pitch: 202, mouth: 1.02, rough: 0.3 },
  Nácar: { pitch: 316, mouth: 1.2 },
  'Casa fechada': { pitch: 316, mouth: 0.8, rough: 0.3 },
  'Seu Baiacu': { pitch: 158, mouth: 1.3, rough: 0.2 },
  Pipoca: { pitch: 372, mouth: 1.3 },
  'Vô Cracas': { pitch: 78, mouth: 0.8, rough: 0.6 },
  Pescador: { pitch: 104, mouth: 0.88, rough: 0.45 },
  'Velho Anzol': { pitch: 96, mouth: 0.86, rough: 0.6 },
  Nuri: { pitch: 338, mouth: 1.24 },
  'Velho Samir': { pitch: 88, mouth: 0.8, rough: 0.55 },
  Ameth: { pitch: 232, mouth: 0.98 },
  Faísca: { pitch: 372, mouth: 1.3 },
  Nino: { pitch: 262, mouth: 1.2 },
  Lua: { pitch: 226, mouth: 1.12 },
  Canela: { pitch: 312, mouth: 1.22 },
};
