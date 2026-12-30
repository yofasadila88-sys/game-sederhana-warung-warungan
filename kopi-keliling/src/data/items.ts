import type { T3 } from './i18n';
export interface Item { id: string; name: T3; desc: T3; price: number; cat: 'usaha' | 'alat' | 'pribadi'; icon: string; size: number; pack: number; }
const I = (id: string, icon: string, cat: Item['cat'], price: number, pack: number, size: number, name: T3, desc: T3): Item => ({ id, icon, cat, price, pack, size, name, desc });
/** price = harga per kemasan, pack = jumlah satuan per kemasan, size = ruang simpan per kemasan */
export const ITEMS: Item[] = [
  I('biji', '🫘', 'usaha', 18000, 20, 2, ['Biji Kopi', 'Siki Kopi', 'Coffee Beans'], ['20 porsi kopi', '20 porsi kopi', '20 coffee servings']),
  I('gula', '🧂', 'usaha', 8000, 25, 2, ['Gula Pasir', 'Gula Pasir', 'Sugar'], ['25 takar', '25 takeran', '25 scoops']),
  I('aren', '🍯', 'usaha', 14000, 14, 1, ['Gula Aren Cair', 'Gula Kawung', 'Palm Sugar Syrup'], ['14 porsi', '14 porsi', '14 servings']),
  I('susu', '🥛', 'usaha', 16000, 12, 2, ['Susu', 'Susu', 'Milk'], ['12 porsi', '12 porsi', '12 servings']),
  I('teh', '🍃', 'usaha', 7000, 25, 1, ['Teh', 'Entéh', 'Tea'], ['25 porsi', '25 porsi', '25 servings']),
  I('coklat', '🍫', 'usaha', 15000, 12, 1, ['Cokelat Bubuk', 'Coklat Bubuk', 'Cocoa Powder'], ['12 porsi, untuk mocha', '12 porsi, keur mocha', '12 servings, for mocha']),
  I('air', '💧', 'usaha', 6000, 40, 3, ['Air Galon', 'Cai Galon', 'Water Gallon'], ['40 gelas', '40 gelas', '40 cups']),
  I('es', '🧊', 'usaha', 5000, 15, 2, ['Es Batu', 'És Batu', 'Ice Cubes'], ['15 porsi. Mencair besok pagi bila tanpa kulkas', '15 porsi. Leeh isukan mun teu aya kulkas', '15 servings. Melts overnight without a fridge']),
  I('gelas', '🥤', 'usaha', 7000, 25, 1, ['Gelas', 'Gelas', 'Cups'], ['25 buah', '25 siki', '25 pieces']),
  I('sedotan', '🥢', 'usaha', 3000, 50, 1, ['Sedotan', 'Sedotan', 'Straws'], ['50 buah', '50 siki', '50 pieces']),
  I('tisu', '🧻', 'usaha', 5000, 40, 1, ['Tisu', 'Tisu', 'Tissue'], ['40 lembar. Pelanggan lebih puas', '40 lambar. Nu mésér leuwih sugema', '40 sheets. Happier customers']),
  I('gas', '🔥', 'usaha', 20000, 60, 3, ['Isi Tabung Gas', 'Eusi Tabung Gas', 'Gas Refill'], ['60 kali seduh', '60 kali seduh', '60 brews']),
  I('kompor', '🍳', 'alat', 85000, 1, 3, ['Kompor', 'Kompor', 'Stove'], ['Wajib untuk menyeduh', 'Wajib pikeun nyeduh', 'Required for brewing']),
  I('termos', '🫖', 'alat', 60000, 1, 2, ['Termos', 'Térmos', 'Thermos'], ['Hemat gas 50%', 'Hémat gas 50%', 'Saves 50% gas']),
  I('meja', '🪑', 'alat', 90000, 1, 4, ['Meja Lipat', 'Méja Tilep', 'Folding Table'], ['Pelanggan lebih sabar', 'Nu mésér leuwih sabar', 'Customers wait longer']),
  I('sabun', '🧼', 'pribadi', 4000, 8, 1, ['Sabun', 'Sabun', 'Soap'], ['8 kali mandi', '8 kali mandi', '8 showers']),
  I('sampo', '🧴', 'pribadi', 9000, 10, 1, ['Sampo', 'Sampo', 'Shampoo'], ['Mandi lebih bersih', 'Mandi leuwih beresih', 'Cleaner showers']),
  I('odol', '🪥', 'pribadi', 6000, 15, 1, ['Pasta Gigi', 'Odol', 'Toothpaste'], ['Mood naik saat mandi', 'Haté naék basa mandi', 'Better mood on showers']),
  I('bahan', '🥚', 'pribadi', 12000, 3, 2, ['Bahan Dapur', 'Bahan Dapur', 'Groceries'], ['3 kali masak', '3 kali masak', '3 meals to cook']),
  I('nasi', '🍱', 'pribadi', 13000, 1, 1, ['Nasi Bungkus', 'Sangu Bungkus', 'Packed Rice'], ['Kenyang +45, langsung makan', 'Seubeuh +45', 'Fullness +45, eat right away']),
  I('roti', '🍞', 'pribadi', 5000, 1, 1, ['Roti', 'Roti', 'Bread'], ['Kenyang +18', 'Seubeuh +18', 'Fullness +18']),
  I('obat', '💊', 'pribadi', 10000, 1, 1, ['Obat', 'Ubar', 'Medicine'], ['Kesehatan +35', 'Kaséhatan +35', 'Health +35']),
  I('vitamin', '🍊', 'pribadi', 8000, 1, 1, ['Vitamin', 'Vitamin', 'Vitamin'], ['Energi +15, Kesehatan +8', 'Tanaga +15, Kaséhatan +8', 'Energy +15, Health +8']),
  I('sapu', '🧹', 'pribadi', 15000, 1, 2, ['Alat Kebersihan', 'Parabot Beberesih', 'Cleaning Tools'], ['Untuk membersihkan gerobak dan rumah', 'Pikeun ngaberesihan gerobak jeung imah', 'For cleaning the cart and home']),
];
export const ITEM: Record<string, Item> = Object.fromEntries(ITEMS.map(i => [i.id, i]));
export interface Outfit { id: string; name: T3; price: number; desc: T3; acc: string[]; hideJacket?: boolean; tint?: string; }
/** Pakaian dasar buatan Anda selalu tersedia; pilihan lain hanya aksesori di atas model asli. */
export const OUTFITS: Outfit[] = [
  { id: 'kasual', name: ['Kasual (asli)', 'Kasual (asli)', 'Casual (original)'], price: 0, desc: ['Jaket hijau khas Egi', 'Jakét héjo has Egi', "Egi's signature green jacket"], acc: [] },
  { id: 'celemek', name: ['Celemek Barista', 'Celemek Barista', 'Barista Apron'], price: 45000, desc: ['Reputasi jualan sedikit naik', 'Ngaran jualan rada naék', 'Slightly better reputation'], acc: ['luar_celemek_egi'] },
  { id: 'muslim', name: ['Sarung & Peci', 'Sarung & Peci', 'Sarong & Peci'], price: 0, desc: ['Untuk ke masjid', 'Pikeun ka masigit', 'For the mosque'], acc: ['rok_sarung_egi', 'topi_peci_egi'] },
  { id: 'juragan', name: ['Juragan Kopi', 'Juragan Kopi', 'Coffee Boss'], price: 120000, desc: ['Celemek dan peci', 'Celemek jeung peci', 'Apron and peci'], acc: ['luar_celemek_egi', 'topi_peci_egi'] },
];
export interface Drink { id: string; name: T3; base: number; steps: string[]; use: Record<string, number>; cold: boolean; color: string; milk?: string; menu?: 'mesin' | 'menu1'; }
export const DRINKS: Drink[] = [
  { id: 'hitam', name: ['Kopi Hitam', 'Kopi Hideung', 'Black Coffee'], base: 5000, steps: ['gelas', 'biji', 'air', 'gula'], use: { gelas: 1, biji: 1, air: 1, gula: 1 }, cold: false, color: '#2b160c' },
  { id: 'susu', name: ['Kopi Susu', 'Kopi Susu', 'Milk Coffee'], base: 8000, steps: ['gelas', 'biji', 'air', 'susu'], use: { gelas: 1, biji: 1, air: 1, susu: 1 }, cold: false, color: '#8a5a38' },
  { id: 'es', name: ['Es Kopi', 'És Kopi', 'Iced Coffee'], base: 8000, steps: ['gelas', 'es', 'biji', 'air', 'gula'], use: { gelas: 1, es: 1, biji: 1, air: 1, gula: 1, sedotan: 1 }, cold: true, color: '#3b2013' },
  { id: 'aren', name: ['Kopi Gula Aren', 'Kopi Gula Kawung', 'Palm Sugar Latte'], base: 11000, steps: ['gelas', 'aren', 'es', 'susu', 'biji'], use: { gelas: 1, aren: 1, es: 1, susu: 1, biji: 1, sedotan: 1 }, cold: true, color: '#a06a40' },
  { id: 'teh', name: ['Teh Manis', 'Entéh Amis', 'Sweet Tea'], base: 4000, steps: ['gelas', 'teh', 'air', 'gula'], use: { gelas: 1, teh: 1, air: 1, gula: 1 }, cold: false, color: '#a3521c' },
  { id: 'cappuccino', name: ['Cappuccino', 'Cappuccino', 'Cappuccino'], base: 14000, steps: ['gelas', 'biji', 'air', 'susu', 'gula'], use: { gelas: 1, biji: 1, air: 1, susu: 1, gula: 1 }, cold: false, color: '#b98a5e', menu: 'mesin' },
  { id: 'mocha', name: ['Mocha', 'Mocha', 'Mocha'], base: 16000, steps: ['gelas', 'coklat', 'biji', 'air', 'susu'], use: { gelas: 1, coklat: 1, biji: 1, air: 1, susu: 1 }, cold: false, color: '#5e3523', menu: 'menu1' },
];
export const DRINK: Record<string, Drink> = Object.fromEntries(DRINKS.map(d => [d.id, d]));
export const unitCost = (d: Drink) => Object.entries(d.use).reduce((a, [k, n]) => a + ITEM[k].price / ITEM[k].pack * n, 0) + 330;
export interface Upgrade { id: string; group: 'kendaraan' | 'usaha' | 'rumah'; icon: string; name: T3; levels: { name: T3; price: number; level?: number; rep?: number; ch?: number; own?: boolean; desc: T3 }[]; }
/** levels[0] = tingkat awal */
export const UPGRADES: Upgrade[] = [
  { id: 'kendaraan', group: 'kendaraan', icon: '🚲', name: ['Kendaraan', 'Tutumpakan', 'Vehicle'], levels: [
    { name: ['Belum punya', 'Can boga', 'None'], price: 0, desc: ['', '', ''] },
    { name: ['Sepeda Kopi', 'Sapédah Kopi', 'Coffee Bike'], price: 150000, desc: ['Dibeli di bengkel Pak Darmo', 'Dibeuli di béngkél Pak Darmo', "Bought at Pak Darmo's workshop"] },
    { name: ['Sepeda Lebih Besar', 'Sapédah Leuwih Gedé', 'Bigger Bike'], price: 600000, level: 3, ch: 6, desc: ['Kapasitas +20, pelanggan +10%', 'Kapasitas +20', 'Capacity +20, customers +10%'] },
    { name: ['Motor Kopi', 'Motor Kopi', 'Coffee Motorbike'], price: 2000000, level: 5, ch: 7, desc: ['Lebih cepat, pelanggan +22%', 'Leuwih gancang, nu mésér +22%', 'Faster, customers +22%'] },
    { name: ['Motor Roda Tiga', 'Motor Roda Tilu', 'Three-Wheeler'], price: 5000000, level: 7, ch: 7, desc: ['Kapasitas +60, pelanggan +36%', 'Kapasitas +60', 'Capacity +60, customers +36%'] },
    { name: ['Coffee Truck', 'Coffee Truck', 'Coffee Truck'], price: 12000000, level: 10, ch: 8, desc: ['Puncak usaha juragan kopi', 'Puncak usaha juragan kopi', 'The coffee boss dream'] }] },
  { id: 'gerobak', group: 'usaha', icon: '🛒', name: ['Gerobak', 'Gerobak', 'Cart'], levels: [{ name: ['Standar', 'Standar', 'Standard'], price: 0, desc: ['', '', ''] }, { name: ['Rapi', 'Rapih', 'Tidy'], price: 120000, level: 2, desc: ['Antrean maksimal +1', 'Antrian +1', 'Queue +1'] }, { name: ['Profesional', 'Profésional', 'Professional'], price: 380000, level: 4, desc: ['Antrean maksimal +2', 'Antrian +2', 'Queue +2'] }] },
  { id: 'mesin', group: 'usaha', icon: '☕', name: ['Mesin Kopi', 'Mesin Kopi', 'Coffee Machine'], levels: [{ name: ['Seduh manual', 'Seduh manual', 'Manual brew'], price: 0, desc: ['', '', ''] }, { name: ['Mesin Portabel', 'Mesin Portabel', 'Portable Machine'], price: 450000, level: 3, desc: ['Membuka Cappuccino, seduh lebih cepat', 'Muka Cappuccino', 'Unlocks Cappuccino, faster brewing'] }, { name: ['Mesin Espresso', 'Mesin Espresso', 'Espresso Machine'], price: 1400000, level: 6, desc: ['Kualitas rasa jauh lebih baik', 'Rasa leuwih alus', 'Much better taste'] }] },
  { id: 'grinder', group: 'usaha', icon: '⚙️', name: ['Grinder', 'Panggiling', 'Grinder'], levels: [{ name: ['Kopi giling biasa', 'Kopi giling biasa', 'Pre-ground'], price: 0, desc: ['', '', ''] }, { name: ['Grinder Tangan', 'Panggiling Leungeun', 'Hand Grinder'], price: 180000, level: 2, desc: ['Rasa kopi +10', 'Rasa kopi +10', 'Taste +10'] }, { name: ['Grinder Listrik', 'Panggiling Listrik', 'Electric Grinder'], price: 520000, level: 5, desc: ['Rasa kopi +20', 'Rasa kopi +20', 'Taste +20'] }] },
  { id: 'simpan', group: 'usaha', icon: '📦', name: ['Penyimpanan', 'Panyimpenan', 'Storage'], levels: [{ name: ['Rak kecil', 'Rak leutik', 'Small rack'], price: 0, desc: ['', '', ''] }, { name: ['Rak sedang', 'Rak sedeng', 'Medium rack'], price: 100000, desc: ['Kapasitas +25', 'Kapasitas +25', 'Capacity +25'] }, { name: ['Gudang mini', 'Gudang leutik', 'Mini warehouse'], price: 300000, level: 4, desc: ['Kapasitas +60', 'Kapasitas +60', 'Capacity +60'] }] },
  { id: 'hias', group: 'usaha', icon: '✨', name: ['Tampilan Gerobak', 'Tampilan Gerobak', 'Cart Look'], levels: [{ name: ['Polos', 'Polos', 'Plain'], price: 0, desc: ['', '', ''] }, { name: ['Lampu Hias', 'Lampu Hias', 'String Lights'], price: 90000, level: 2, desc: ['Pelanggan +6%', 'Nu mésér +6%', 'Customers +6%'] }, { name: ['Bunga & Bendera', 'Kembang & Bandéra', 'Flowers & Flags'], price: 220000, level: 4, desc: ['Pelanggan +12%', 'Nu mésér +12%', 'Customers +12%'] }] },
  { id: 'menu', group: 'usaha', icon: '📋', name: ['Menu Baru', 'Menu Anyar', 'New Menu'], levels: [{ name: ['Menu dasar', 'Menu dasar', 'Basic menu'], price: 0, desc: ['', '', ''] }, { name: ['Resep Mocha', 'Resép Mocha', 'Mocha Recipe'], price: 250000, level: 5, desc: ['Membuka Mocha', 'Muka Mocha', 'Unlocks Mocha'] }] },
  { id: 'kasur', group: 'rumah', icon: '🛏️', name: ['Kasur', 'Kasur', 'Bed'], levels: [{ name: ['Kasur tipis', 'Kasur ipis', 'Thin mattress'], price: 0, desc: ['', '', ''] }, { name: ['Kasur Nyaman', 'Kasur Ngeunah', 'Comfy Bed'], price: 250000, desc: ['Tidur memulihkan lebih banyak', 'Saré leuwih pulih', 'Better sleep recovery'] }, { name: ['Springbed', 'Springbed', 'Spring Bed'], price: 700000, level: 4, desc: ['Pemulihan maksimal', 'Pulih maksimal', 'Best recovery'] }] },
  { id: 'lemari', group: 'rumah', icon: '🚪', name: ['Lemari', 'Lomari', 'Wardrobe'], levels: [{ name: ['Lemari kecil', 'Lomari leutik', 'Small wardrobe'], price: 0, desc: ['', '', ''] }, { name: ['Lemari Besar', 'Lomari Gedé', 'Large Wardrobe'], price: 220000, desc: ['Kapasitas +10', 'Kapasitas +10', 'Capacity +10'] }] },
  { id: 'kipas', group: 'rumah', icon: '🌀', name: ['Kipas Angin', 'Kipas Angin', 'Fan'], levels: [{ name: ['Belum ada', 'Can aya', 'None'], price: 0, desc: ['', '', ''] }, { name: ['Kipas Berdiri', 'Kipas Nangtung', 'Standing Fan'], price: 130000, desc: ['Mood saat bangun +8', 'Haté +8', 'Morning mood +8'] }] },
  { id: 'kulkas', group: 'rumah', icon: '🧊', name: ['Kulkas', 'Kulkas', 'Fridge'], levels: [{ name: ['Belum ada', 'Can aya', 'None'], price: 0, desc: ['', '', ''] }, { name: ['Kulkas Dua Pintu', 'Kulkas Dua Panto', 'Two-door Fridge'], price: 650000, level: 3, desc: ['Es batu tidak mencair', 'És batu teu leeh', 'Ice no longer melts'] }] },
  { id: 'tv', group: 'rumah', icon: '📺', name: ['Televisi', 'Televisi', 'Television'], levels: [{ name: ['Belum ada', 'Can aya', 'None'], price: 0, desc: ['', '', ''] }, { name: ['TV LED', 'TV LED', 'LED TV'], price: 550000, level: 3, desc: ['Bisa menonton TV', 'Bisa lalajo TV', 'You can watch TV'] }] },
  { id: 'perabot', group: 'rumah', icon: '🪴', name: ['Perabotan', 'Parabotan', 'Furnishings'], levels: [{ name: ['Seadanya', 'Saayana', 'Basic'], price: 0, desc: ['', '', ''] }, { name: ['Rak buku & tanaman', 'Rak buku & pepelakan', 'Shelf & plants'], price: 160000, desc: ['Mood turun lebih lambat', 'Haté teu gancang turun', 'Mood drops slower'] }] },
  { id: 'rumah', group: 'rumah', icon: '🏡', name: ['Tempat Tinggal', 'Pangumbaraan', 'Residence'], levels: [{ name: ['Kontrakan Kamar 01', 'Kontrakan Kamar 01', 'Rented Room 01'], price: 0, desc: ['', '', ''] }, { name: ['Rumah Sendiri', 'Imah Sorangan', 'Own House'], price: 6000000, level: 8, ch: 8, desc: ['Rumah Pak Haji Umar di timur kampung. Bebas bayar kontrakan', 'Imah Pak Haji Umar beulah wétan', "Pak Haji Umar's house. No more rent"] }] },
];
export const UPG: Record<string, Upgrade> = Object.fromEntries(UPGRADES.map(u => [u.id, u]));
