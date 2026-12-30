import { ITEM } from './items';
/** Ikan kolam pemancingan. kg = berat umum per ekor, eceran = harga pasar per kg. */
export interface Ikan { id: string; kg: number; min: number; max: number; eceran: number; w: number; kuat: number; badan: string; sirip: string; tinggi: number; kumis?: boolean; }
export const IKAN: Ikan[] = [
  { id: 'nila', kg: .3, min: .18, max: .7, eceran: 34000, w: 46, kuat: .35, badan: '#8d969b', sirip: '#6b7378', tinggi: .42 },
  { id: 'lele', kg: .18, min: .1, max: .5, eceran: 26000, w: 26, kuat: .45, badan: '#3c3f3d', sirip: '#2b2d2c', tinggi: .24, kumis: true },
  { id: 'mas', kg: .5, min: .3, max: 1.4, eceran: 38000, w: 20, kuat: .65, badan: '#c8772c', sirip: '#a4541f', tinggi: .36 },
  { id: 'gurame', kg: .6, min: .35, max: 1.6, eceran: 58000, w: 8, kuat: .85, badan: '#77705f', sirip: '#575143', tinggi: .56 },
];
export const IK = Object.fromEntries(IKAN.map(i => [i.id, i])) as Record<string, Ikan>; export const namaIkan = (k: string) => ITEM[k].name;
/** pedagang ikan membeli sekitar tiga perempat harga pasar */
export const beliIkan = (k: string) => Math.round(IK[k].eceran * .75 / 500) * 500;
