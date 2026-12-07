# Panduan upload ke Supabase dan Vercel

Siapkan akun GitHub, Supabase, dan Vercel. Ekstrak ZIP ini lebih dulu.

## A. Supabase (database, login, dan file)

1. Buka https://supabase.com/dashboard, klik **New project**. Isi nama, buat database password, pilih region **Singapore**, lalu tunggu sampai siap.
2. Buka **SQL Editor → New query**. Salin seluruh isi `supabase/schema.sql`, tempel, klik **Run**.
   Ini membuat semua tabel, aturan keamanan, dan bucket `portfolio-assets`.
3. Buat akun admin: **Authentication → Users → Add user → Create new user**.
   Isi email dan password, centang **Auto Confirm User** jika ada.
4. Salin **UID** user tersebut dari daftar Users. Di SQL Editor jalankan (ganti UID-nya):

   ```sql
   insert into public.portfolio_admins (user_id)
   values ('TEMPEL-UID-DI-SINI');
   ```

5. Matikan pendaftaran umum: di pengaturan Authentication, nonaktifkan **Allow new users to sign up**.
6. Ambil dua nilai ini:
   - **Project URL** (tombol **Connect** di atas), bentuknya `https://xxxx.supabase.co`
   - **Publishable key** (**Settings → API Keys**), diawali `sb_publishable_`

   Jangan pernah memakai **secret key** atau `service_role`.

## B. GitHub (tempat kode)

1. Di https://github.com/new buat repository baru, misalnya `portofolio`.
2. Klik **uploading an existing file**, lalu seret **isi** folder `portofolio-bento`
   (bukan folder luarnya). `package.json` dan `vercel.json` harus berada di halaman utama repository.
3. Klik **Commit changes**. Jangan unggah file `.env.local`.

## C. Vercel (hosting)

1. Buka https://vercel.com/new, hubungkan GitHub, lalu **Import** repository tadi.
2. **Framework Preset**: `Other`. Perintah build sudah diatur oleh `vercel.json`.
3. Buka **Environment Variables**, tambahkan:

   | Key | Value |
   |---|---|
   | `SUPABASE_URL` | Project URL |
   | `SUPABASE_PUBLISHABLE_KEY` | Publishable key |

4. Klik **Deploy**.
5. Domain sendiri (opsional): **Settings → Domains** di project Vercel, lalu ikuti catatan DNS yang ditampilkan.
6. Di Supabase **Authentication → URL Configuration**, isi **Site URL** dengan alamat website Anda.

## D. Mengisi konten

1. Buka `https://alamat-anda.vercel.app/admin/` dan masuk dengan akun admin.
2. Isi **Profil Website** lebih dulu. Kolom teks berjalan tampil di kotak kuning.
3. Tambah data di tiap modul, lalu aktifkan **Tampilkan di website publik**. Data draft tidak tampil.

Mengubah konten tidak perlu deploy ulang. File yang diunggah (maks. 10 MB) bisa dibuka siapa saja,
jadi jangan unggah KTP atau dokumen rahasia.

## Jika ada masalah

| Gejala | Solusi |
|---|---|
| "Supabase belum terhubung" | Periksa nama dan nilai Environment Variables, lalu **Redeploy** |
| "belum terdaftar sebagai admin" | Ulangi langkah A4 |
| "relation does not exist" | Jalankan ulang `schema.sql` di project yang benar |
| Data tidak muncul | Pastikan sudah dipublikasikan, lalu refresh |
