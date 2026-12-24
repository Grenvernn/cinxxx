# Komorebi

Pulau pixel art interaktif yang digambar dengan JavaScript dan Canvas 2D. Semua aset ada di folder ini.

## Menjalankan web

Buka index.html di browser modern. Untuk menjalankannya lewat server lokal, jalankan perintah ini dari folder proyek.

```sh
python -m http.server 3000
```

Buka http://localhost:3000. Untuk hosting statis, unggah isi folder ini dengan index.html di direktori utama.

## Kontrol

- Geser peta dengan mouse atau satu jari. Gunakan roda mouse, dua jari, atau tombol + dan − untuk zoom.
- B membuka daftar objek. Pilih salah satu, lalu klik atau ketuk peta untuk menaruhnya.
- E mengaktifkan penghapus. Ketuk nama alat di atas toolbar atau tekan Esc untuk kembali menjelajah.
- Ctrl+Z dan Ctrl+Y membatalkan atau mengulangi perubahan. Di Mac gunakan Cmd.
- T membuka pengaturan waktu, cuaca, dan musim.
- M menyalakan atau mematikan suara hutan. P menyimpan tampilan sebagai PNG.
- Ikon pulau membuka opsi untuk kembali ke kuil, menyimpan file JSON, membuka file, dan memulai ulang.

Perubahan otomatis disimpan di penyimpanan lokal browser jika tersedia. Gunakan file JSON untuk memindahkan pulau ke browser atau perangkat lain.

## Berkas

- art.js menggambar objek pixel art.
- island.js membentuk pantai, sungai, vegetasi, jalan, dan susunan objek.
- render.js mengatur kamera, cahaya, cuaca, dan animasi.
- ui.js menangani kontrol, riwayat perubahan, dan penyimpanan.
- style.css mengatur toolbar dan menu.
- forest.mp3 berisi suasana hutan yang dibuat dengan Sound.
- Pixelify Sans menggunakan SIL Open Font License. Lihat OFL.txt.

