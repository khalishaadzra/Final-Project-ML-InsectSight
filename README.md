# InsectSight

Smart Insect Identifier & AI Insights

InsectSight adalah aplikasi web berbasis Artificial Intelligence yang dapat mengidentifikasi spesies serangga dari gambar dan memberikan informasi ekologis secara otomatis. Sistem ini menggabungkan model Deep Learning berbasis EfficientNetB3 dengan Gemini 2.5 Flash untuk menghasilkan informasi seperti nama ilmiah, status ekologis, habitat, morfologi, dan fakta unik serangga.

## Deskripsi Proyek

Proyek ini dikembangkan sebagai tugas akhir Praktikum Pembelajaran Mesin. Sistem dibangun menggunakan arsitektur full-stack yang terdiri dari:

- Frontend menggunakan Next.js dan Tailwind CSS
- Backend menggunakan FastAPI
- Model klasifikasi gambar menggunakan PyTorch (EfficientNetB3)
- AI Insight menggunakan Google Gemini 2.5 Flash

Pengguna dapat mengunggah gambar serangga, kemudian sistem akan melakukan klasifikasi dan menampilkan informasi tambahan yang dihasilkan oleh Gemini.

## Fitur

- Identifikasi 118 spesies serangga pertanian
- Upload gambar dan preview langsung
- Menampilkan probabilitas hasil prediksi
- AI Insight menggunakan Gemini 2.5 Flash
- Informasi nama ilmiah dan nama umum
- Status ekologis (Hama, Bermanfaat, atau Netral)
- Riwayat identifikasi menggunakan Local Storage
- Fallback mechanism saat Gemini API tidak tersedia
- Tampilan responsif untuk desktop dan mobile

## Arsitektur Sistem

```text
User
 │
 ▼
Frontend (Next.js)
 │
 ▼
Backend (FastAPI)
 │
 ├── EfficientNetB3 (PyTorch)
 └── Gemini 2.5 Flash
 │
 ▼
Prediction Result + AI Insight
```

## Dataset

Dataset yang digunakan adalah Agricultural Insect Dataset dari Kaggle.

- Total kelas: 118 spesies
- Total gambar: 112.677
- Domain: Serangga pertanian

## Model Machine Learning

| Komponen | Nilai |
|-----------|--------|
| Arsitektur | EfficientNetB3 |
| Framework | PyTorch |
| Input Size | 300 × 300 |
| Jumlah Kelas | 118 |
| Metode | Transfer Learning & Fine-Tuning |
| Format Deployment | TorchScript |

### Hasil Evaluasi

| Metrik | Nilai |
|---------|---------|
| Test Accuracy | 79.41% |
| Macro Precision | 72.01% |
| Macro Recall | 62.73% |
| Macro F1-Score | 64.75% |
| Weighted F1-Score | 78.31% |

## Teknologi yang Digunakan

### Backend

- FastAPI
- PyTorch
- Pillow
- Google GenAI SDK
- Python Dotenv

### Frontend

- Next.js
- TypeScript
- Tailwind CSS
- React Markdown

## Struktur Proyek

```text
Final-ML-Lab-2026
│
├── backend
│   ├── artifacts
│   ├── main.py
│   ├── ml_service.py
│   ├── gemini_service.py
│   ├── requirements.txt
│   └── .env.example
│
├── frontend
│   ├── app
│   ├── package.json
│   ├── tailwind.config.ts
│   └── next.config.ts
│
└── README.md
```

## Instalasi

### Backend

Masuk ke folder backend:

```bash
cd backend
```

Buat virtual environment:

```bash
python -m venv env
```

Aktifkan virtual environment:

Windows:

```bash
env\Scripts\activate
```

Install dependency:

```bash
pip install -r requirements.txt
```

Buat file `.env`:

```env
GEMINI_API_KEY=YOUR_API_KEY
```

Jalankan backend:

```bash
uvicorn main:app --reload
```

Backend akan berjalan pada:

```text
http://127.0.0.1:8000
```

### Frontend

Masuk ke folder frontend:

```bash
cd frontend
```

Install dependency:

```bash
npm install
```

Jalankan frontend:

```bash
npm run dev
```

Frontend akan berjalan pada:

```text
http://localhost:3000
```

## Author

Khalisha Adzraini Arif
Program Studi Informatika  
Universitas Syiah Kuala
