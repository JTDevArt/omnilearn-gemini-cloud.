# Staging OmniLearn untuk PR #11

Targetnya layanan `omnilearn-staging` di project Google Cloud/Firebase terpisah, dengan Identity-Aware Proxy (IAP) dan akses untuk penguji terdaftar. Deploy manual memakai SHA dari draft PR #11. Identitas pengguna IAP memberi akses ke host. Tombol **Masuk dengan Google** membuat sesi Firebase OmniLearn yang terpisah.

## Konfigurasi untuk pemilik

| Isi di | Nilai yang diperlukan |
| --- | --- |
| Google Cloud dan Firebase | ID project khusus staging yang sama di kedua konsol, billing aktif, dan satu region Cloud Run |
| Cloud Run IAM | Runtime service account `omnilearn-staging@STAGING_PROJECT_ID.iam.gserviceaccount.com`. Beri `roles/secretmanager.secretAccessor` hanya pada secret staging di bawah |
| Secret Manager | `omnilearn-staging-gemini` berisi Gemini API key staging. `omnilearn-staging-firebase-web-key` berisi Firebase Web API key dari project staging |
| Firebase Authentication | Aktifkan provider Google, isi support email, dan tambahkan hostname Cloud Run staging ke **Authorized domains** |
| Google Auth Platform | OAuth client bertipe **Web application** untuk OmniLearn staging. Catat client ID. Untuk audience **External** dalam mode **Testing**, tambahkan akun penguji |
| Firebase provider Google dan Secret Manager | Cocokkan konfigurasi Web client ID/secret Firebase dengan OAuth client staging. Simpan secret yang sama di `omnilearn-staging-google-client-secret` |
| IAP | Beri `roles/iap.httpsResourceAccessor` ke pengguna/grup penguji. OAuth client IAP dikelola terpisah dari OAuth client aplikasi |

Masukkan nilai secret di Secret Manager. Script hanya menerima nomor versi secret, dengan default `1`. Jika akan menguji sinkronisasi pustaka juga, siapkan Firestore di project staging dan terapkan `firestore.rules` khusus di sana.

Rujukan pemilik: [Gemini API key](https://ai.google.dev/gemini-api/docs/api-key), [Firebase Google Sign-In](https://firebase.google.com/docs/auth/web/google-signin), [IAP Cloud Run](https://docs.cloud.google.com/run/docs/securing/identity-aware-proxy-cloud-run), [Cloud Run Secret Manager](https://docs.cloud.google.com/run/docs/configuring/services/secrets).

## Jalankan staging

1. Siapkan Cloud Run, Cloud Build, Artifact Registry, Secret Manager, IAP, dan Firebase Authentication di project staging. Ikuti [izin deploy dari source](https://docs.cloud.google.com/run/docs/deploying-source-code#required_roles) untuk deployer dan build service account. Jika IAP CLI meminta setup awal untuk project tanpa organisasi, selesaikan melalui konsol atau konfigurasi OAuth client IAP sesuai panduan IAP resmi.
2. Buka checkout bersih cabang review pada SHA yang sudah lulus CI. Dari root repo, isi variabel PowerShell berikut. Bootstrap menjalankan container dengan Gemini dan Firebase. Google Sign-In di aplikasi tetap nonaktif hingga langkah berikutnya.

   ```powershell
   $stageProject = 'ISI_PROJECT_ID_STAGING'
   $stageRegion = 'ISI_REGION'
   $stageCommit = 'ISI_SHA_40_KARAKTER_DARI_PR_11'
   ./scripts/deploy-staging.ps1 -Bootstrap -StagingProject $stageProject -Region $stageRegion -ExpectedCommit $stageCommit
   ```

3. Dari URL hasil deploy, tambahkan URI persis `https://HOST-STAGING.run.app/api/account/google/callback` ke **Authorized redirect URIs** pada OAuth Web client aplikasi. Gunakan hostname Cloud Run yang dicetak oleh script, dengan seluruh label hostname. Ikuti panduan IAP untuk memberi `roles/run.invoker` ke service agent IAP dan mengizinkan penguji. Pastikan akun yang tidak diizinkan berhenti di IAP. [Panduan redirect OAuth](https://developers.google.com/identity/protocols/oauth2/web-server).
4. Aktifkan Google Sign-In. Script mengambil URL staging dari layanan yang sama dan memasang secret yang dipin.

   ```powershell
   $stageGoogleClient = 'ISI_CLIENT_ID_APLIKASI.apps.googleusercontent.com'
   ./scripts/deploy-staging.ps1 -StagingProject $stageProject -Region $stageRegion -ExpectedCommit $stageCommit -GoogleClientId $stageGoogleClient
   ```

5. Buka `/api/health` setelah melewati IAP. Cocokkan `environment: "staging"`, `sourceCommit` dengan SHA PR, dan `ready: true`. Buka `/api/account/status` dan cari `configured: true` serta `googleSignIn: true`. Status ini hanya membuktikan konfigurasi tersedia.

## Bukti uji live

- **Gemini berbasis sumber.** Di Home, tempel materi sintetis berikut sebagai sumber. Pilih **Berdasarkan materi**, lalu tanyakan diameter dalam contoh beserta halaman sumber. Gate lulus jika jawaban menyebut 14 cm dengan penanda halaman 1, tanpa `INVALID_BLUEPRINT`, dan riwayat tetap terkait dengan materi tersebut setelah reload. Catat SHA, model yang dilaporkan, HTTP status dan request ID untuk `/api/source/analyze` dan `/api/chat`. Kutipan dan rumus literal tetap diperiksa oleh server.

  ```text
  [Page 1]
  Dalam geometri, jari-jari adalah ruas garis dari pusat lingkaran ke titik pada keliling. Diameter melalui pusat dan panjangnya dua kali jari-jari. Pada contoh ini, jari-jari 7 sentimeter. Maka diameternya 14 sentimeter.
  ```

- **Google Sign-In.** Pada `/dashboard?view=account`, mulai login dan batalkan sekali. Periksa pesan pembatalan. Ulangi dan pilih akun uji. Periksa `GET /api/account/me` mengembalikan akun itu. Reload, verifikasi sesi tetap aktif, lalu pilih **Keluar dari akun di perangkat ini** dan pastikan `/api/account/me` kembali 401. Ulangi dengan akun kedua di profil browser terpisah dan pastikan materi lokal serta data sinkronisasi, jika diaktifkan, tidak terbagi antar akun. Catat hasil dan status tanpa menyalin cookie, token, atau query callback.
- **Rollback staging.** Kembalikan traffic Cloud Run ke revisi staging sebelumnya dari tab **Revisions**. Pertahankan IAP dan project yang sama. Pengujian ini tidak mengubah izin merge ke `main` atau rilis produksi.
