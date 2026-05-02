# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:
# 📝 MyToDo - Modern Task & Focus Management App

**MyToDo** adalah aplikasi manajemen tugas (To-Do List) modern yang dirancang untuk produktivitas maksimal. Aplikasi ini mengintegrasikan fitur manajemen tugas, kalender interaktif, dan *focus timer* (Pomodoro) dengan sinkronisasi data *real-time* menggunakan PostgreSQL.

![MyToDo Preview](https://via.placeholder.com/800x400?text=MyToDo+Application+Preview)

## 🚀 Fitur Utama

- **✅ Task Management**: Tambah, selesaikan, dan kelola tugas harian Anda dengan antarmuka yang bersih.
- **📅 Interactive Calendar**: Visualisasikan jadwal Anda dalam tampilan kalender bulanan yang dinamis.
- **⏱️ Focus Timer**: Tingkatkan produktivitas dengan timer fokus yang dapat disesuaikan (15m, 25m, 45m, 60m).
- **🌗 Dark Mode**: Dukungan mode gelap penuh yang tersimpan secara otomatis sesuai preferensi Anda.
- **📊 Real-time Stats**: Pantau jumlah tugas yang selesai dan total waktu fokus Anda langsung di halaman profil.
- **👤 Dynamic Profile**: Kustomisasi profil Anda, termasuk fitur unggah foto profil langsung dari perangkat.
- **☁️ Cloud Persistence**: Seluruh data tersimpan aman di database PostgreSQL melalui **Supabase**.

## 🛠️ Teknologi yang Digunakan

- **Frontend**: React.js, Vite
- **Styling**: Tailwind CSS (Modern Theme)
- **Backend/Database**: PostgreSQL (via Supabase)
- **Icons**: Google Material Symbols
- **Routing**: React Router DOM

## 📦 Instalasi & Persiapan

1.  **Clone repositori ini:**
    ```bash
    git clone https://github.com/Rantypakpahan/ToDo_List_App.git
    cd ToDo_List_App
    ```

2.  **Instal dependensi:**
    ```bash
    npm install
    ```

3.  **Konfigurasi Environment:**
    Buat file `.env` di root direktori dan masukkan kunci API Supabase Anda:
    ```env
    VITE_SUPABASE_URL=YOUR_SUPABASE_URL
    VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
    ```

4.  **Jalankan aplikasi:**
    ```bash
    npm run dev
    ```

## 🗄️ Skema Database

Aplikasi ini menggunakan dua tabel utama di Supabase:
- `tasks`: Menyimpan data tugas (id, text, completed, date, dll).
- `profiles`: Menyimpan data pengguna (name, email, avatar_url, focus_minutes).

---

Dibuat dengan ❤️ oleh [Ranty Insen Pakpahan](https://github.com/Rantypakpahan)
