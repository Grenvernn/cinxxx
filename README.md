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
- R membalik arah bangunan atau dekorasi. V memilih variasi desain jika tersedia.
- Gunakan + dan − di panel alat atau tombol [ dan ] untuk mengatur ukuran kuas dari 1 sampai 5. Seret untuk mengecat jalan, mengubah tanah, menanam, atau menghapus. Tahan spasi saat menyeret untuk menggeser kamera.
- Raise dan Lower mengubah ketinggian tanah satu tingkat. Flatten meratakan area mengikuti tinggi petak pertama dalam sapuan.
- E mengaktifkan penghapus. Ketuk nama alat di atas toolbar atau tekan Esc untuk kembali menjelajah.
- Ctrl+Z dan Ctrl+Y membatalkan atau mengulangi perubahan. Di Mac gunakan Cmd.
- T membuka pengaturan waktu, cuaca, dan musim. Auto mengganti cuaca berkala. Pilih cuaca tertentu untuk menguncinya.
- M menyalakan atau mematikan suara hutan atau hujan. P menyimpan tampilan sebagai PNG.
- Ikon pulau membuka opsi untuk kembali ke kuil, menyimpan file JSON, membuka file, dan memulai ulang.

Perubahan otomatis disimpan di penyimpanan lokal browser jika tersedia. Gunakan file JSON untuk memindahkan pulau ke browser atau perangkat lain.

## Berkas

- art.js dan details.js menggambar objek pixel art.
- terrain.js mengatur ketinggian dan permukaan petak.
- editor.js menangani kuas, penempatan objek, serta undo dan redo.
- island.js membentuk pantai, sungai, vegetasi, jalan, dan susunan objek.
- render.js mengatur kamera, cahaya, cuaca, dan animasi.
- ui.js menangani kontrol, riwayat perubahan, dan penyimpanan.
- style.css mengatur toolbar dan menu.
- forest.mp3 dan rain.mp3 berisi suasana hutan dan hujan yang dibuat dengan Sound.
- Pixelify Sans menggunakan SIL Open Font License. Lihat OFL.txt.

