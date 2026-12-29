"use strict";
// Isi HP: gambar ikon aplikasi dan teks pesan
const ik=(c,b)=>`<svg viewBox="0 0 60 60" aria-hidden="true"><rect width="60" height="60" rx="15" fill="${c}"/><g fill="#fff">${b}</g></svg>`;
const APP={
pesan:['Pesan',ik('#1f9d57','<path d="M12 15h36q4 0 4 4v18q0 4-4 4H28L17 50v-9h-5q-4 0-4-4V19q0-4 4-4z"/><path stroke="#1f9d57" stroke-width="3.500" stroke-linecap="round" d="M18 24h24M18 32h15"/>')],
telepon:['Telepon',ik('#2468b0','<path d="M18 11l8 2 2 11-6 4q4 8 11 12l5-6 10 3 1 9q-3 6-10 5Q15 46 11 20q0-7 7-9z"/>')],
misi:['Misi',ik('#d42a2a','<path d="M15 10h30v42H15z"/><path fill="none" stroke="#d42a2a" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round" d="m20 23 3 3 5-6M33 24h7M20 38l3 3 5-6M33 39h7"/>')],
salat:['Jadwal salat',ik('#0b6e4a','<path d="M30 12q14 9 14 20H16q0-11 14-20zM14 34h32v15H14z"/><path fill="#0b6e4a" d="M25 49v-6q0-4 5-6 5 2 5 6v6z"/><path fill="#ffd034" d="M29 6h2v7h-2z"/>')],
dompet:['Dompet',ik('#8d4a2f','<path d="M10 18h36q4 0 4 4v22q0 4-4 4H14q-4 0-4-4zM12 15l28-6v6z"/><circle cx="42" cy="33" r="4" fill="#8d4a2f"/>')],
grosir:['Grosir',ik('#e07a10','<path d="M9 13h7l3 8h31l-5 17H22l-7-20H9z"/><circle cx="25" cy="46" r="4"/><circle cx="41" cy="46" r="4"/>')],
kisah:['Kisah',ik('#7b3fa0','<path d="M10 14q10-4 19 2v32q-9-6-19-2zM50 14q-10-4-19 2v32q9-6 19-2z"/>')],
atur:['Pengaturan',ik('#46585a','<circle cx="30" cy="30" r="14"/><g stroke="#fff" stroke-width="7" stroke-linecap="round"><path d="M30 12v36M12 30h36M17.500 17.500l25 25M42.500 17.500l-25 25"/></g><circle cx="30" cy="30" r="7" fill="#46585a"/>')]};
const SMS={ibu:['Le, jangan lupa sarapan ya.','Tadi Ibu masak sayur lodeh, jadi ingat kamu.','Hujan terus di sini. Kamu sehat, Le?','Ibu doakan warungmu ramai hari ini.'],
 balas:['Sehat, Bu. Doakan terus ya.','Alhamdulillah. Nanti saya kirim lebih, Bu.','Iya Bu, sudah makan. Ibu jaga kesehatan.'],
 telp:['Warungmu ramai, Le? Yang penting jujur, jangan mengurangi timbangan.','Tetangga menanyakan kabarmu. Ibu bilang, anak Ibu sudah punya warung.','Kalau capek pulang sebentar. Pintu Ibu selalu terbuka.','Bapakmu dulu juga begitu, tidak bisa diam kalau belum subuh.']};
