import { ITEM } from './items';
/** Ikan kolam pemancingan. kg = berat umum per ekor, eceran = harga pasar per kg. */
export interface Ikan { id: string; kg: number; min: number; max: number; eceran: number; w: number; kuat: number; badan: string; sirip: string; tinggi: number; kumis?: boolean; laut?: boolean; }
export const IKAN: Ikan[] = [
  { id: 'nila', kg: .3, min: .18, max: .7, eceran: 34000, w: 46, kuat: .35, badan: '#8d969b', sirip: '#6b7378', tinggi: .42 },
  { id: 'lele', kg: .18, min: .1, max: .5, eceran: 26000, w: 26, kuat: .45, badan: '#3c3f3d', sirip: '#2b2d2c', tinggi: .24, kumis: true },
  { id: 'mas', kg: .5, min: .3, max: 1.4, eceran: 38000, w: 20, kuat: .65, badan: '#c8772c', sirip: '#a4541f', tinggi: .36 },
  { id: 'gurame', kg: .6, min: .35, max: 1.6, eceran: 58000, w: 8, kuat: .85, badan: '#77705f', sirip: '#575143', tinggi: .56 },
  { id: 'kembung', kg: .2, min: .12, max: .4, eceran: 42000, w: 48, kuat: .4, badan: '#5f8592', sirip: '#8c9a72', tinggi: .28, laut: true },
  { id: 'tongkol', kg: .9, min: .5, max: 2.4, eceran: 38000, w: 24, kuat: .75, badan: '#3d5570', sirip: '#26384b', tinggi: .3, laut: true },
  { id: 'kakap', kg: .8, min: .4, max: 2.8, eceran: 78000, w: 16, kuat: .8, badan: '#c25546', sirip: '#96382d', tinggi: .4, laut: true },
  { id: 'kerapuikan', kg: 1, min: .5, max: 3, eceran: 105000, w: 8, kuat: .95, badan: '#8a6b4c', sirip: '#5f4630', tinggi: .42, laut: true },
];
export const IK = Object.fromEntries(IKAN.map(i => [i.id, i])) as Record<string, Ikan>; export const namaIkan = (k: string) => ITEM[k].name;
/** pedagang ikan membeli sekitar tiga perempat harga pasar */
export const beliIkan = (k: string) => Math.round(IK[k].eceran * .75 / 500) * 500;
