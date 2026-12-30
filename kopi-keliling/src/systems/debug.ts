/** Akses untuk pengujian otomatis (?uji). */
export { SPOTS, interact } from './interaction'; export { answer } from './dialogue'; export { boxes, floorY, roomAt } from '../engine/collision'; export { pt, PT } from '../world/village'; export { HOME, own } from './activities'; export { goal, CH, storyDone } from './story'; export { talkTo } from './talk'; export { findPath } from '../engine/nav'; export { currentPrayer, jamaah } from './prayer'; export { step as brew, serve, pourStart, pourEnd, selectOrder, closeStall } from './business'; export { togglePhone, autosave, toMenu } from './game'; export { skipScene } from './script'; export { skipAll } from '../scenes/intro'; export { inp } from '../engine/input'; export { DRINK, ITEM } from '../data/items'; export * as THREE from 'three';
export * as stock from './stock'; export * as rep from './reputation'; export * as wear from './wear'; export * as cater from './catering'; export * as staff from './staff'; export * as mem from './memory'; export * as stats from './stats'; export * as tut from './tutorial'; export { advance } from './time'; export { boxUp, dropBox } from './activities'; export { cartMenu } from './interaction';
export * as sawah from './sawah'; export * as pancing from './pancing'; export * as kav from './kavling'; export { NPCS } from '../data/npcs';
export * as shops from './shops'; export * as orders from './orders'; export * as crew from './crew'; export * as farm from './farm'; export * as reqs from './requests'; export * as eco from './economy'; export * as chat from './chat'; export * as biz from './business'; export { unlocks } from './unlock';
export { A } from '../engine/assets'; export { makeMoves } from '../engine/moves';
export * as acts from './activities'; export * as wearSys from './wear';
export { openStall, ZONES, testOrder } from './business';
export * as meracik from './meracik';
export { decline } from './business';
export { intip } from './business';
export { caterCart } from './catering';
import { tepiSawah } from '../world/titik'; export const sawahTepi = tepiSawah(0).slice(0, 2);

export * as kws from './kawasan';
export * as ush from './usaha'; export * as krj from './kerja'; export * as blj from './belanja'; export * as kar from './karaoke'; export * as cer2 from './cerita2'; export * as bis from '../data/bisnis';
export * as pgi from './pergi'; export * as lay from './layanan'; export { wilDi, WIL } from '../data/wilayah'; export { mut } from '../state/store'; export * as nia from '../data/niaga';
export * as bank from './bank'; export * as aset from './aset'; export * as pasar from './pasar'; export { ATM, CABANG } from '../data/letakbank'; export { BANKSTAF } from '../data/pegawaibank'; export * as dbank from '../data/bank';
