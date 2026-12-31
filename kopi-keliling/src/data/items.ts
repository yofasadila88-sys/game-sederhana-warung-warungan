import type { T3 } from './i18n';
export interface Item { id: string; name: T3; desc: T3; price: number; cat: 'usaha' | 'alat' | 'pribadi' | 'kebun'; icon: string; size: number; pack: number; /** satuan yang ditampilkan */ unit?: T3; }
const I = (id: string, icon: string, cat: Item['cat'], price: number, pack: number, size: number, name: T3, desc: T3, unit?: T3): Item => ({ id, icon, cat, price, pack, size, name, desc, unit });
const KG: T3 = ['kg', 'kg', 'kg'], BH: T3 = ['buah', 'siki', 'pcs'], EK: T3 = ['ekor', 'ekor', 'fish'], PP: T3 = ['papan', 'papan', 'pods'];
/** price = harga per kemasan, pack = jumlah satuan per kemasan, size = ruang simpan per kemasan */
export const ITEMS: Item[] = [
  I('biji', '🫘', 'usaha', 26000, 20, 2, ['Biji Kopi', 'Siki Kopi', 'Coffee Beans'], ['20 porsi kopi', '20 porsi kopi', '20 coffee servings']),
  I('gula', '🧂', 'usaha', 7500, 25, 2, ['Gula Pasir', 'Gula Pasir', 'Sugar'], ['25 takar', '25 takeran', '25 scoops']),
  I('aren', '🍯', 'usaha', 16000, 14, 1, ['Gula Aren Cair', 'Gula Kawung', 'Palm Sugar Syrup'], ['14 porsi', '14 porsi', '14 servings']),
  I('susu', '🥛', 'usaha', 20000, 12, 2, ['Susu', 'Susu', 'Milk'], ['12 porsi', '12 porsi', '12 servings']),
  I('teh', '🍃', 'usaha', 7000, 25, 1, ['Teh', 'Entéh', 'Tea'], ['25 porsi', '25 porsi', '25 servings']),
  I('coklat', '🍫', 'usaha', 18000, 12, 1, ['Cokelat Bubuk', 'Coklat Bubuk', 'Cocoa Powder'], ['12 porsi, untuk mocha', '12 porsi, keur mocha', '12 servings, for mocha']),
  I('karamel', '🍮', 'usaha', 28000, 12, 1, ['Sirup Karamel', 'Sirop Karamel', 'Caramel Syrup'], ['12 porsi, untuk caramel latte', '12 porsi, keur caramel latte', '12 servings, for caramel lattes']),
  I('vanila', '🌼', 'usaha', 28000, 12, 1, ['Sirup Vanila', 'Sirop Vanili', 'Vanilla Syrup'], ['12 porsi, untuk vanilla latte', '12 porsi, keur vanilla latte', '12 servings, for vanilla lattes']),
  I('matcha', '🍵', 'usaha', 30000, 12, 1, ['Bubuk Matcha', 'Bubuk Matcha', 'Matcha Powder'], ['12 porsi, untuk matcha latte', '12 porsi, keur matcha latte', '12 servings, for matcha lattes']),
  I('rotijual', '🥐', 'usaha', 16000, 8, 2, ['Roti Manis', 'Roti Amis', 'Sweet Buns'], ['8 buah, untuk dijual di lapak', '8 siki, keur dijual di lapak', '8 pieces to sell at the stall']),
  I('keripik', '🍘', 'usaha', 12000, 10, 2, ['Keripik Singkong', 'Karipik Sampeu', 'Cassava Chips'], ['10 bungkus, untuk dijual di lapak', '10 bungkus, keur dijual di lapak', '10 packs to sell at the stall']),
  I('air', '💧', 'usaha', 6000, 40, 3, ['Air Galon', 'Cai Galon', 'Water Gallon'], ['40 gelas', '40 gelas', '40 cups']),
  I('es', '🧊', 'usaha', 5000, 15, 2, ['Es Batu', 'És Batu', 'Ice Cubes'], ['15 porsi. Mencair besok pagi bila tanpa kulkas', '15 porsi. Leeh isukan mun teu aya kulkas', '15 servings. Melts overnight without a fridge']),
  I('gelas', '🥤', 'usaha', 9000, 25, 1, ['Gelas', 'Gelas', 'Cups'], ['25 buah', '25 siki', '25 pieces']),
  I('sedotan', '🥢', 'usaha', 4000, 50, 1, ['Sedotan', 'Sedotan', 'Straws'], ['50 buah', '50 siki', '50 pieces']),
  I('tisu', '🧻', 'usaha', 5000, 40, 1, ['Tisu', 'Tisu', 'Tissue'], ['40 lembar. Pelanggan lebih puas', '40 lambar. Nu mésér leuwih sugema', '40 sheets. Happier customers']),
  I('gas', '🔥', 'usaha', 21000, 60, 3, ['Isi Tabung Gas', 'Eusi Tabung Gas', 'Gas Refill'], ['60 kali seduh', '60 kali seduh', '60 brews']),
  I('kompor', '🍳', 'alat', 150000, 1, 3, ['Kompor', 'Kompor', 'Stove'], ['Wajib untuk menyeduh', 'Wajib pikeun nyeduh', 'Required for brewing']),
  I('termos', '🫖', 'alat', 75000, 1, 2, ['Termos', 'Térmos', 'Thermos'], ['Hemat gas 50%', 'Hémat gas 50%', 'Saves 50% gas']),
  I('meja', '🪑', 'alat', 140000, 1, 4, ['Meja Lipat', 'Méja Tilep', 'Folding Table'], ['Pelanggan lebih sabar', 'Nu mésér leuwih sabar', 'Customers wait longer']),
  I('sabun', '🧼', 'pribadi', 4500, 8, 1, ['Sabun', 'Sabun', 'Soap'], ['8 kali mandi', '8 kali mandi', '8 showers']),
  I('sampo', '🧴', 'pribadi', 10000, 10, 1, ['Sampo', 'Sampo', 'Shampoo'], ['Mandi lebih bersih', 'Mandi leuwih beresih', 'Cleaner showers']),
  I('odol', '🪥', 'pribadi', 6000, 15, 1, ['Pasta Gigi', 'Odol', 'Toothpaste'], ['Mood naik saat mandi', 'Haté naék basa mandi', 'Better mood on showers']),
  I('bahan', '🥚', 'pribadi', 12000, 3, 2, ['Bahan Dapur', 'Bahan Dapur', 'Groceries'], ['3 kali masak', '3 kali masak', '3 meals to cook']),
  I('nasi', '🍱', 'pribadi', 13000, 1, 1, ['Nasi Bungkus', 'Sangu Bungkus', 'Packed Rice'], ['Kenyang +45, langsung makan', 'Seubeuh +45', 'Fullness +45, eat right away']),
  I('roti', '🍞', 'pribadi', 5000, 1, 1, ['Roti', 'Roti', 'Bread'], ['Kenyang +18', 'Seubeuh +18', 'Fullness +18']),
  I('obat', '💊', 'pribadi', 10000, 1, 1, ['Obat', 'Ubar', 'Medicine'], ['Kesehatan +35', 'Kaséhatan +35', 'Health +35']),
  I('vitamin', '🍊', 'pribadi', 8000, 1, 1, ['Vitamin', 'Vitamin', 'Vitamin'], ['Energi +15, Kesehatan +8', 'Tanaga +15, Kaséhatan +8', 'Energy +15, Health +8']),
  I('sapu', '🧹', 'pribadi', 15000, 1, 2, ['Alat Kebersihan', 'Parabot Beberesih', 'Cleaning Tools'], ['Untuk membersihkan gerobak dan rumah', 'Pikeun ngaberesihan gerobak jeung imah', 'For cleaning the cart and home']),
  I('bibit_jambu', '🌱', 'kebun', 25000, 1, 1, ['Bibit Jambu', 'Binih Jambu', 'Guava Seedling'], ['Berbuah 3 hari', 'Buahan 3 poé', 'Fruits in 3 days']),
  I('bibit_rambutan', '🌱', 'kebun', 35000, 1, 1, ['Bibit Rambutan', 'Binih Rambutan', 'Rambutan Seedling'], ['Berbuah 5 hari', 'Buahan 5 poé', 'Fruits in 5 days']),
  I('bibit_durian', '🌱', 'kebun', 90000, 1, 1, ['Bibit Durian', 'Binih Duren', 'Durian Seedling'], ['Berbuah 7 hari', 'Buahan 7 poé', 'Fruits in 7 days']),
  I('pupuk', '🧺', 'kebun', 12000, 3, 1, ['Pupuk Kandang', 'Gemuk Kandang', 'Manure'], ['3 kali pupuk, tumbuh lebih cepat', '3 kali gemuk, leuwih gancang', '3 uses, faster growth']),
  I('bibit_alpukat', '🌱', 'kebun', 50000, 1, 1, ['Bibit Alpukat', 'Binih Alpuket', 'Avocado Seedling'], ['Berbuah 6 hari', 'Buahan 6 poé', 'Fruits in 6 days']),
  I('bibit_pete', '🌱', 'kebun', 30000, 1, 1, ['Bibit Pete', 'Binih Peuteuy', 'Petai Seedling'], ['Berbuah 5 hari', 'Buahan 5 poé', 'Fruits in 5 days']),
  I('benih_padi', '🌾', 'kebun', 15000, 1, 1, ['Benih Padi', 'Binih Paré', 'Rice Seed'], ['Cukup untuk satu petak sawah', 'Cukup keur sakotak sawah', 'Enough for one rice plot']),
  /* hasil kebun dan sawah: harga eceran pasar per satuan */
  I('jambu', '🍐', 'usaha', 18000, 1, .4, ['Jambu', 'Jambu', 'Guava'], ['Hasil kebun, per kg', 'Hasil kebon, per kg', 'From the farm, per kg'], KG),
  I('rambutan', '🍒', 'usaha', 12000, 1, .4, ['Rambutan', 'Rambutan', 'Rambutan'], ['Hasil kebun, per kg', 'Hasil kebon, per kg', 'From the farm, per kg'], KG),
  I('durian', '🍈', 'usaha', 65000, 1, 1, ['Durian', 'Duren', 'Durian'], ['Hasil kebun, per buah', 'Hasil kebon, per siki', 'From the farm, per fruit'], BH),
  I('alpukat', '🥑', 'usaha', 30000, 1, .4, ['Alpukat', 'Alpuket', 'Avocado'], ['Hasil kebun, per kg', 'Hasil kebon, per kg', 'From the farm, per kg'], KG),
  I('pete', '🫛', 'usaha', 6000, 1, .1, ['Pete', 'Peuteuy', 'Petai'], ['Hasil kebun, per papan', 'Hasil kebon, per papan', 'From the farm, per pod'], PP),
  I('gabah', '🌾', 'kebun', 7000, 1, .15, ['Gabah', 'Gabah', 'Unhusked Rice'], ['Hasil sawah, per kg', 'Hasil sawah, per kg', 'From the rice field, per kg'], KG),
  I('beras', '🍚', 'pribadi', 14500, 1, .2, ['Beras', 'Béas', 'Rice'], ['1 kg, untuk 5 kali masak', '1 kg, keur 5 kali masak', '1 kg, enough for 5 meals'], KG),
  I('minyak', '🛢️', 'pribadi', 18000, 8, 1, ['Minyak Goreng', 'Minyak Goréng', 'Cooking Oil'], ['1 liter, 8 kali menumis', '1 liter, 8 kali numis', '1 liter, 8 uses']),
  I('telur', '🥚', 'pribadi', 15000, 8, 1, ['Telur Ayam', 'Endog Hayam', 'Eggs'], ['½ kg, isi 8 butir', '½ kg, eusi 8 siki', '½ kg, 8 eggs']),
  I('ayam', '🍗', 'pribadi', 20000, 1, .5, ['Ayam Potong', 'Hayam Potong', 'Chicken'], ['½ kg, untuk sekali masak', '½ kg, keur sakali masak', '½ kg, enough for one dish']),
  I('sayur', '🥬', 'pribadi', 4000, 1, .3, ['Sayur Segar', 'Sayur Seger', 'Fresh Greens'], ['Satu ikat, untuk sekali tumis', 'Sabeungkeut, keur sakali numis', 'One bunch, enough to stir-fry once']),
  I('kembung', '🐟', 'pribadi', 9000, 1, .4, ['Ikan Kembung', 'Lauk Kembung', 'Mackerel'], ['Sekitar 2 ons per ekor', 'Kira-kira 2 ons saékor', 'About 200 g each'], EK), I('tongkol', '🐟', 'pribadi', 34000, 1, .9, ['Ikan Tongkol', 'Lauk Tongkol', 'Skipjack'], ['Hampir satu kilo per ekor', 'Ampir sakilo saékor', 'Nearly 1 kg each'], EK), I('kakap', '🐠', 'pribadi', 62000, 1, .9, ['Kakap Merah', 'Kakap Beureum', 'Red Snapper'], ['Sekitar 8 ons per ekor', 'Kira-kira 8 ons saékor', 'About 800 g each'], EK), I('kerapuikan', '🐟', 'pribadi', 105000, 1, 1, ['Ikan Kerapu', 'Lauk Karapu', 'Grouper'], ['Sekitar satu kilo per ekor', 'Kira-kira sakilo saékor', 'About 1 kg each'], EK),
  I('oleh', '🎁', 'pribadi', 28000, 1, 1, ['Dodol Linggarjati', 'Dodol Linggarjati', 'Linggarjati Toffee'], ['Oleh-oleh. Berikan ke keluarga atau tetangga', 'Oléh-oléh. Bikeun ka kulawarga atawa tatangga', 'A souvenir. Give it to family or neighbours']),
  I('nila', '🐟', 'pribadi', 10000, 1, .4, ['Ikan Nila', 'Lauk Nila', 'Tilapia'], ['Sekitar 3 ons per ekor', 'Kira-kira 3 ons saékor', 'About 300 g each'], EK),
  I('lele', '🐟', 'pribadi', 5000, 1, .3, ['Ikan Lele', 'Lauk Lélé', 'Catfish'], ['Sekitar 2 ons per ekor', 'Kira-kira 2 ons saékor', 'About 180 g each'], EK),
  I('mas', '🐠', 'pribadi', 19000, 1, .5, ['Ikan Mas', 'Lauk Emas', 'Carp'], ['Sekitar ½ kg per ekor', 'Kira-kira ½ kg saékor', 'About 500 g each'], EK),
  I('gurame', '🐟', 'pribadi', 35000, 1, .5, ['Ikan Gurame', 'Lauk Guramé', 'Gourami'], ['Sekitar 6 ons per ekor', 'Kira-kira 6 ons saékor', 'About 600 g each'], EK),
  I('ikangoreng', '🍤', 'usaha', 11000, 1, .4, ['Ikan Goreng', 'Lauk Goréng', 'Fried Fish'], ['Kenyang +50, atau dijual di lapak', 'Seubeuh +50, atawa dijual di lapak', 'Fullness +50, or sell at the stall'], EK),
  I('joran', '🎣', 'kebun', 85000, 1, 1, ['Joran Pancing', 'Jeujeur', 'Fishing Rod'], ['Joran lengkap dengan kail dan kumbul', 'Jeujeur lengkep jeung useup', 'Rod with line, hook and float']),
  I('umpan', '🪱', 'kebun', 5000, 10, .5, ['Umpan Pelet', 'Eupan Pélét', 'Fish Bait'], ['10 kali lempar', '10 kali alung', '10 casts']),
];
export const ITEM: Record<string, Item> = Object.fromEntries(ITEMS.map(i => [i.id, i]));
/** jumlah beserta satuannya, dalam tiga bahasa */
export const qty = (id: string, n: number): T3 => { const u = ITEM[id].unit ?? BH, q = String(Math.round(n * 10) / 10); return [`${q.replace('.', ',')} ${u[0]}`, `${q.replace('.', ',')} ${u[1]}`, `${q} ${u[2]}`]; };
export interface Outfit { id: string; name: T3; price: number; desc: T3; acc: string[]; hideJacket?: boolean; tint?: string; }
/** Pakaian dasar buatan Anda selalu tersedia; pilihan lain hanya aksesori di atas model asli. */
export const OUTFITS: Outfit[] = [
  { id: 'kasual', name: ['Kasual (asli)', 'Kasual (asli)', 'Casual (original)'], price: 0, desc: ['Jaket hijau khas Egi', 'Jakét héjo has Egi', "Egi's signature green jacket"], acc: [] },
  { id: 'celemek', name: ['Celemek Barista', 'Celemek Barista', 'Barista Apron'], price: 45000, desc: ['Reputasi jualan sedikit naik', 'Ngaran jualan rada naék', 'Slightly better reputation'], acc: ['luar_celemek_egi'] },
  { id: 'muslim', name: ['Sarung & Peci', 'Sarung & Peci', 'Sarong & Peci'], price: 0, desc: ['Untuk ke masjid', 'Pikeun ka masigit', 'For the mosque'], acc: ['rok_sarung_egi', 'topi_peci_egi'] },
  { id: 'juragan', name: ['Juragan Kopi', 'Juragan Kopi', 'Coffee Boss'], price: 120000, desc: ['Celemek dan peci', 'Celemek jeung peci', 'Apron and peci'], acc: ['luar_celemek_egi', 'topi_peci_egi'] },
];
export interface Drink { id: string; name: T3; base: number; steps: string[]; use: Record<string, number>; cold: boolean; color: string; milk?: string; cat: 'trad' | 'mod' | 'makan' | 'buah'; mesin?: number; menu?: number; }
export const DRINKS: Drink[] = [
  { id: 'hitam', name: ['Kopi Hitam', 'Kopi Hideung', 'Black Coffee'], base: 5000, steps: ['gelas', 'biji', 'air', 'gula'], use: { gelas: 1, biji: 1, air: 1, gula: 1 }, cold: false, color: '#2b160c', cat: 'trad' },
  { id: 'susu', name: ['Kopi Susu', 'Kopi Susu', 'Milk Coffee'], base: 8000, steps: ['gelas', 'biji', 'air', 'susu'], use: { gelas: 1, biji: 1, air: 1, susu: 1 }, cold: false, color: '#8a5a38', cat: 'trad' },
  { id: 'es', name: ['Es Kopi', 'És Kopi', 'Iced Coffee'], base: 8000, steps: ['gelas', 'es', 'biji', 'air', 'gula'], use: { gelas: 1, es: 1, biji: 1, air: 1, gula: 1, sedotan: 1 }, cold: true, color: '#3b2013', cat: 'trad' },
  { id: 'aren', name: ['Kopi Gula Aren', 'Kopi Gula Kawung', 'Palm Sugar Latte'], base: 11000, steps: ['gelas', 'aren', 'es', 'susu', 'biji'], use: { gelas: 1, aren: 1, es: 1, susu: 1, biji: 1, sedotan: 1 }, cold: true, color: '#a06a40', cat: 'trad' },
  { id: 'teh', name: ['Teh Manis', 'Entéh Amis', 'Sweet Tea'], base: 4000, steps: ['gelas', 'teh', 'air', 'gula'], use: { gelas: 1, teh: 1, air: 1, gula: 1 }, cold: false, color: '#a3521c', cat: 'trad' },
  { id: 'cappuccino', name: ['Cappuccino', 'Cappuccino', 'Cappuccino'], base: 14000, steps: ['gelas', 'biji', 'air', 'susu', 'gula'], use: { gelas: 1, biji: 1, air: 1, susu: 1, gula: 1 }, cold: false, color: '#b98a5e', cat: 'mod', mesin: 1 },
  { id: 'mocha', name: ['Mocha', 'Mocha', 'Mocha'], base: 16000, steps: ['gelas', 'coklat', 'biji', 'air', 'susu'], use: { gelas: 1, coklat: 1, biji: 1, air: 1, susu: 1 }, cold: false, color: '#5e3523', cat: 'mod', menu: 1 },
  { id: 'karamel', name: ['Caramel Latte', 'Caramel Latte', 'Caramel Latte'], base: 18000, steps: ['gelas', 'karamel', 'es', 'susu', 'biji'], use: { gelas: 1, karamel: 1, es: 1, susu: 1, biji: 1, sedotan: 1 }, cold: true, color: '#b9783f', cat: 'mod', menu: 2 },
  { id: 'vanila', name: ['Vanilla Latte', 'Vanilla Latte', 'Vanilla Latte'], base: 17000, steps: ['gelas', 'vanila', 'biji', 'air', 'susu'], use: { gelas: 1, vanila: 1, biji: 1, air: 1, susu: 1 }, cold: false, color: '#cfa77a', cat: 'mod', menu: 2 },
  { id: 'matcha', name: ['Matcha Latte', 'Matcha Latte', 'Matcha Latte'], base: 20000, steps: ['gelas', 'matcha', 'es', 'air', 'susu'], use: { gelas: 1, matcha: 1, es: 1, air: 1, susu: 1, sedotan: 1 }, cold: true, color: '#8fae5b', cat: 'mod', menu: 3 },
];
const Fd = (id: string, base: number, cat: 'makan' | 'buah', color: string): Drink => ({ id, name: ITEM[id].name, base, steps: [id], use: { [id]: 1 }, cold: false, color, cat });
/** makanan pendamping dan hasil kebun: cukup diambil lalu disajikan */
export const FOODS: Drink[] = [Fd('rotijual', 4000, 'makan', '#c98a45'), Fd('keripik', 3000, 'makan', '#d8b25a'), Fd('ikangoreng', 15000, 'makan', '#b9722e'), Fd('jambu', 18000, 'buah', '#b9cf6a'), Fd('rambutan', 12000, 'buah', '#b8302a'), Fd('durian', 65000, 'buah', '#8b8f3a'), Fd('alpukat', 30000, 'buah', '#4f6b2f'), Fd('pete', 6000, 'buah', '#5f9a3c')];
export const PRODUCTS = [...DRINKS, ...FOODS]; export const isFood = (d: Drink) => d.cat === 'makan' || d.cat === 'buah';
export const CATN: Record<Drink['cat'], T3> = { trad: ['Tradisional', 'Tradisional', 'Traditional'], mod: ['Modern', 'Modern', 'Modern'], makan: ['Roti & Camilan', 'Roti & Opieun', 'Bread & Snacks'], buah: ['Hasil Kebun', 'Hasil Kebon', 'Farm Fruit'] };
/** lama pembuatan (detik) menurut jumlah langkah; dipakai karyawan dan ditampilkan di daftar menu */
export const makeTime = (d: Drink) => isFood(d) ? 2 : Math.round(d.steps.length * 1.3 + (d.cat === 'mod' ? 2 : .6));
export const DRINK: Record<string, Drink> = Object.fromEntries(PRODUCTS.map(d => [d.id, d]));
/** biaya modal per porsi: bahan ditambah gas, tisu, dan perawatan; hasil kebun dihitung dari biaya bibit dan pupuk */
export const unitCost = (d: Drink) => d.cat === 'buah' ? Math.round(d.base * .2) : Object.entries(d.use).reduce((a, [k, n]) => a + ITEM[k].price / ITEM[k].pack * n, 0) + (d.cat === 'makan' ? 50 : 330);
export interface Upgrade { id: string; group: 'kendaraan' | 'usaha' | 'rumah'; icon: string; name: T3; levels: { name: T3; price: number; level?: number; rep?: number; ch?: number; own?: boolean; desc: T3 }[]; }
/** levels[0] = tingkat awal */
export const UPGRADES: Upgrade[] = [
  { id: 'kendaraan', group: 'kendaraan', icon: '🚲', name: ['Kendaraan', 'Tutumpakan', 'Vehicle'], levels: [
    { name: ['Belum punya', 'Can boga', 'None'], price: 0, desc: ['', '', ''] },
    { name: ['Sepeda Kopi', 'Sapédah Kopi', 'Coffee Bike'], price: 1500000, desc: ['Dibeli di bengkel Pak Darmo', 'Dibeuli di béngkél Pak Darmo', "Bought at Pak Darmo's workshop"] },
    { name: ['Sepeda Lebih Besar', 'Sapédah Leuwih Gedé', 'Bigger Bike'], price: 3500000, level: 3, ch: 6, desc: ['Kapasitas +20, pelanggan +10%', 'Kapasitas +20', 'Capacity +20, customers +10%'] },
    { name: ['Motor Kopi', 'Motor Kopi', 'Coffee Motorbike'], price: 14500000, level: 4, ch: 7, desc: ['Lebih cepat, pelanggan +22%', 'Leuwih gancang, nu mésér +22%', 'Faster, customers +22%'] },
    { name: ['Motor Roda Tiga', 'Motor Roda Tilu', 'Three-Wheeler'], price: 34000000, level: 6, ch: 7, desc: ['Kapasitas +60, pelanggan +36%', 'Kapasitas +60', 'Capacity +60, customers +36%'] },
    { name: ['Coffee Truck', 'Coffee Truck', 'Coffee Truck'], price: 178000000, level: 8, ch: 8, desc: ['Puncak usaha juragan kopi', 'Puncak usaha juragan kopi', 'The coffee boss dream'] }] },
  { id: 'gerobak', group: 'usaha', icon: '🛒', name: ['Gerobak', 'Gerobak', 'Cart'], levels: [{ name: ['Standar', 'Standar', 'Standard'], price: 0, desc: ['', '', ''] }, { name: ['Rapi', 'Rapih', 'Tidy'], price: 350000, level: 2, desc: ['Antrean maksimal +1', 'Antrian +1', 'Queue +1'] }, { name: ['Profesional', 'Profésional', 'Professional'], price: 1250000, level: 4, desc: ['Antrean maksimal +2', 'Antrian +2', 'Queue +2'] }] },
  { id: 'mesin', group: 'usaha', icon: '☕', name: ['Mesin Kopi', 'Mesin Kopi', 'Coffee Machine'], levels: [{ name: ['Seduh manual', 'Seduh manual', 'Manual brew'], price: 0, desc: ['', '', ''] }, { name: ['Mesin Portabel', 'Mesin Portabel', 'Portable Machine'], price: 1350000, level: 3, ch: 5, desc: ['Membuka Cappuccino, seduh lebih cepat', 'Muka Cappuccino', 'Unlocks Cappuccino, faster brewing'] }, { name: ['Mesin Espresso', 'Mesin Espresso', 'Espresso Machine'], price: 4800000, level: 6, desc: ['Kualitas rasa jauh lebih baik', 'Rasa leuwih alus', 'Much better taste'] }] },
  { id: 'grinder', group: 'usaha', icon: '⚙️', name: ['Grinder', 'Panggiling', 'Grinder'], levels: [{ name: ['Kopi giling biasa', 'Kopi giling biasa', 'Pre-ground'], price: 0, desc: ['', '', ''] }, { name: ['Grinder Tangan', 'Panggiling Leungeun', 'Hand Grinder'], price: 260000, level: 2, desc: ['Rasa kopi +10', 'Rasa kopi +10', 'Taste +10'] }, { name: ['Grinder Listrik', 'Panggiling Listrik', 'Electric Grinder'], price: 1400000, level: 5, desc: ['Rasa kopi +20', 'Rasa kopi +20', 'Taste +20'] }] },
  { id: 'simpan', group: 'usaha', icon: '📦', name: ['Penyimpanan', 'Panyimpenan', 'Storage'], levels: [{ name: ['Rak kecil', 'Rak leutik', 'Small rack'], price: 0, desc: ['', '', ''] }, { name: ['Rak sedang', 'Rak sedeng', 'Medium rack'], price: 250000, desc: ['Kapasitas +25', 'Kapasitas +25', 'Capacity +25'] }, { name: ['Gudang mini', 'Gudang leutik', 'Mini warehouse'], price: 680000, level: 4, desc: ['Kapasitas +60', 'Kapasitas +60', 'Capacity +60'] }] },
  { id: 'hias', group: 'usaha', icon: '✨', name: ['Tampilan Gerobak', 'Tampilan Gerobak', 'Cart Look'], levels: [{ name: ['Polos', 'Polos', 'Plain'], price: 0, desc: ['', '', ''] }, { name: ['Lampu Hias', 'Lampu Hias', 'String Lights'], price: 95000, level: 2, desc: ['Pelanggan +6%', 'Nu mésér +6%', 'Customers +6%'] }, { name: ['Bunga & Bendera', 'Kembang & Bandéra', 'Flowers & Flags'], price: 220000, level: 4, desc: ['Pelanggan +12%', 'Nu mésér +12%', 'Customers +12%'] }] },
  { id: 'menu', group: 'usaha', icon: '📋', name: ['Menu Baru', 'Menu Anyar', 'New Menu'], levels: [{ name: ['Menu dasar', 'Menu dasar', 'Basic menu'], price: 0, desc: ['', '', ''] }, { name: ['Resep Mocha', 'Resép Mocha', 'Mocha Recipe'], price: 250000, level: 5, desc: ['Membuka Mocha', 'Muka Mocha', 'Unlocks Mocha'] }, { name: ['Resep Latte', 'Resép Latte', 'Latte Recipes'], price: 350000, level: 6, ch: 6, desc: ['Membuka Caramel & Vanilla Latte', 'Muka Caramel & Vanilla Latte', 'Unlocks Caramel & Vanilla Lattes'] }, { name: ['Resep Matcha', 'Resép Matcha', 'Matcha Recipe'], price: 450000, level: 7, ch: 7, desc: ['Membuka Matcha Latte', 'Muka Matcha Latte', 'Unlocks Matcha Latte'] }] },
  { id: 'kasur', group: 'rumah', icon: '🛏️', name: ['Kasur', 'Kasur', 'Bed'], levels: [{ name: ['Kasur tipis', 'Kasur ipis', 'Thin mattress'], price: 0, desc: ['', '', ''] }, { name: ['Kasur Nyaman', 'Kasur Ngeunah', 'Comfy Bed'], price: 650000, desc: ['Tidur memulihkan lebih banyak', 'Saré leuwih pulih', 'Better sleep recovery'] }, { name: ['Springbed', 'Springbed', 'Spring Bed'], price: 2800000, level: 4, desc: ['Pemulihan maksimal', 'Pulih maksimal', 'Best recovery'] }] },
  { id: 'lemari', group: 'rumah', icon: '🚪', name: ['Lemari', 'Lomari', 'Wardrobe'], levels: [{ name: ['Lemari kecil', 'Lomari leutik', 'Small wardrobe'], price: 0, desc: ['', '', ''] }, { name: ['Lemari Besar', 'Lomari Gedé', 'Large Wardrobe'], price: 850000, desc: ['Kapasitas +10', 'Kapasitas +10', 'Capacity +10'] }] },
  { id: 'kipas', group: 'rumah', icon: '🌀', name: ['Kipas Angin', 'Kipas Angin', 'Fan'], levels: [{ name: ['Belum ada', 'Can aya', 'None'], price: 0, desc: ['', '', ''] }, { name: ['Kipas Berdiri', 'Kipas Nangtung', 'Standing Fan'], price: 280000, desc: ['Mood saat bangun +8', 'Haté +8', 'Morning mood +8'] }] },
  { id: 'kulkas', group: 'rumah', icon: '🧊', name: ['Kulkas', 'Kulkas', 'Fridge'], levels: [{ name: ['Belum ada', 'Can aya', 'None'], price: 0, desc: ['', '', ''] }, { name: ['Kulkas Dua Pintu', 'Kulkas Dua Panto', 'Two-door Fridge'], price: 3200000, level: 3, desc: ['Es batu tidak mencair', 'És batu teu leeh', 'Ice no longer melts'] }] },
  { id: 'tv', group: 'rumah', icon: '📺', name: ['Televisi', 'Televisi', 'Television'], levels: [{ name: ['Belum ada', 'Can aya', 'None'], price: 0, desc: ['', '', ''] }, { name: ['TV LED', 'TV LED', 'LED TV'], price: 2150000, level: 3, desc: ['Bisa menonton TV', 'Bisa lalajo TV', 'You can watch TV'] }] },
  { id: 'perabot', group: 'rumah', icon: '🪴', name: ['Perabotan', 'Parabotan', 'Furnishings'], levels: [{ name: ['Seadanya', 'Saayana', 'Basic'], price: 0, desc: ['', '', ''] }, { name: ['Rak buku & tanaman', 'Rak buku & pepelakan', 'Shelf & plants'], price: 450000, desc: ['Mood turun lebih lambat', 'Haté teu gancang turun', 'Mood drops slower'] }] },
  { id: 'rumah', group: 'rumah', icon: '🏡', name: ['Tempat Tinggal', 'Pangumbaraan', 'Residence'], levels: [{ name: ['Kontrakan Kamar 01', 'Kontrakan Kamar 01', 'Rented Room 01'], price: 0, desc: ['', '', ''] }, { name: ['Rumah Sendiri', 'Imah Sorangan', 'Own House'], price: 166000000, level: 6, ch: 8, desc: ['Rumah Pak Haji Umar di timur kampung. Bebas bayar kontrakan', 'Imah Pak Haji Umar beulah wétan', "Pak Haji Umar's house. No more rent"] }] },
];
export const UPG: Record<string, Upgrade> = Object.fromEntries(UPGRADES.map(u => [u.id, u]));
