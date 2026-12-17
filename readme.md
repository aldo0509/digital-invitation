# 💒 Undangan Digital – Intan & Aldo

## Struktur Folder

```
wedding-invitation/
├── index.html                    ← Cover (foto anak + countdown + Open Invitation)
├── pages/
│   └── detail.html               ← Save The Date, Mempelai, Wedding Details, RSVP
├── assets/
│   ├── css/style.css
│   ├── js/
│   │   ├── main.js               ← Nama tamu dari URL + musik toggle
│   │   ├── countdown.js          ← Hitung mundur
│   │   └── rsvp.js               ← Form ucapan
│   ├── audio/
│   │   └── music.mp3             ← TARUH FILE MUSIK DI SINI
│   └── images/
│       ├── floral-tl.png         ← Bunga pojok kiri atas (export dari Canva)
│       ├── floral-tr.png         ← Bunga pojok kanan atas
│       ├── floral-bl.png         ← Bunga pojok kiri bawah
│       ├── floral-br.png         ← Bunga pojok kanan bawah
│       ├── watermark-bg.png      ← Splash/watermark background (opsional)
│       ├── ornament-ring.png     ← Ornamen cincin di atas ilustrasi
│       ├── arrow-ornament.png    ← Ornamen panah
│       ├── ilustrasi-hands.png   ← Ilustrasi tangan + hati (Save The Date)
│       ├── ilustrasi-bride.png   ← Ilustrasi pengantin wanita (line art)
│       ├── ilustrasi-groom.png   ← Ilustrasi pengantin pria (line art)
│       ├── foto-intan-kecil.jpg  ← Foto masa kecil Intan
│       ├── foto-aldo-kecil.jpg   ← Foto masa kecil Aldo
│       ├── foto-intan.jpg        ← Foto Intan (halaman mempelai)
│       └── foto-aldo.jpg         ← Foto Aldo (halaman mempelai)
```

## Cara Export dari Canva

1. Pilih elemen floral/ilustrasi → pindahkan ke halaman baru kosong
2. File → Download → PNG → centang "Transparent background"
3. Simpan dengan nama sesuai tabel di atas ke folder `assets/images/`

## Nama Tamu dari URL

```
https://domainmu.com/?nama=Pak+Budi+Santoso
```

## Ganti Tanggal Countdown

Edit `assets/js/countdown.js` baris:
```js
var TARGET = new Date("2025-07-04T08:00:00");
```
