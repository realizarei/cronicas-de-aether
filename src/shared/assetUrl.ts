/** Muda quando qualquer desenho muda. Definida em vite.config.ts. */
declare const __ASSETS_VERSION__: string;

/**
 * Põe a versão no endereço do desenho. Sem ela, o navegador mistura a folha antiga, que ele
 * guardou, com o código novo, e os quadros saem cortados no lugar errado.
 */
export const versioned = (url: string): string => `${url}?v=${__ASSETS_VERSION__}`;

/** Endereço de um arquivo de public/, para usar fora do Phaser. */
export const assetUrl = (path: string): string => versioned(`${import.meta.env.BASE_URL}${path}`);
