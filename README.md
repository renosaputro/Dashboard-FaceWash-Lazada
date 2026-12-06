# Dashboard Komparasi RF vs SVM - Face Wash Pria Lazada

Dashboard interaktif berbasis Streamlit untuk membandingkan algoritma Random Forest dan Support Vector Machine (SVM) dalam klasifikasi tingkat kelarisan produk face wash pria di Lazada Indonesia.

## Fitur Utama

- **Ringkasan**: Gambaran umum dataset, metrik utama pasar, dan ringkasan performa model.
- **Eksplorasi Data & Pasar**: Pencarian dan filter produk, distribusi harga, performa merek, kandungan aktif, dan sebaran wilayah penjual.
- **Preprocessing & Training**: Pengaturan batas kelas kelarisan (`Rendah`, `Sedang`, `Tinggi`), rasio data uji, penyeimbangan kelas (`SMOTE`), serta pelatihan model dengan `GridSearchCV`.
- **Perbandingan RF vs SVM**: Komparasi akurasi, presisi, recall, F1-Macro, ROC-AUC, waktu komputasi, dan confusion matrix.
- **Interpretasi & Error Analysis**: Analisis kontribusi fitur menggunakan SHAP dan Permutation Importance, serta inspeksi sampel yang salah diprediksi.
- **Simulasi Prediksi**: Uji kombinasi harga, merek, kandungan, dan atribut listing untuk melihat probabilitas kelas kelarisan.
- **Tanya Jawab Riset**: Ruang tanya jawab seputar penelitian (mendukung Gemini API jika `GEMINI_API_KEY` diisi, serta mode rule-based jika tidak menggunakan API key).

## Struktur Proyek

```
dashboard/
├── app.py                          # Aplikasi utama Streamlit
├── requirements.txt                # Dependensi Python untuk lokal & Streamlit Cloud
├── data_FachWash Pria_Lazada.xlsx  # Dataset produk face wash pria Lazada
├── .streamlit/
│   └── config.toml                 # Konfigurasi tema dan server Streamlit
├── backend/
│   ├── src/
│   │   ├── data_loader.py          # Pemuatan dan parsing dataset
│   │   ├── feature_engineering.py  # Ekstraksi fitur dari nama produk & lokasi
│   │   ├── preprocessing.py        # Pembersihan data, IQR, encoding, scaling
│   │   ├── model.py                # Pelatihan Random Forest & SVM (GridSearchCV)
│   │   ├── explain.py              # SHAP & Permutation Importance
│   │   ├── chatbot.py              # Asisten tanya jawab riset
│   │   └── utils.py                # Parser harga, terjual, dan logging
├── run_all.bat                     # Skrip cepat Windows
└── run_all.sh                      # Skrip cepat Linux/Mac
```

## Cara Menjalankan Secara Lokal

### Windows
Jalankan langsung:
```bat
run_all.bat
```
atau melalui terminal:
```bat
.venv\Scripts\python.exe -m streamlit run app.py
```

### Linux / Mac
```bash
chmod +x run_all.sh
./run_all.sh
```

Setelah berjalan, buka `http://localhost:8501` di browser.

## Deploy Online (Akses dari HP / Device Lain)

Agar dashboard dapat dibuka dari mana saja dan perangkat apa saja:
1. Unggah folder proyek ini ke repository GitHub.
2. Buka [share.streamlit.io](https://share.streamlit.io) dan hubungkan repository GitHub tersebut.
3. Pilih `app.py` sebagai *Main file path* lalu klik **Deploy**.
4. (Opsional) Jika ingin mengaktifkan Gemini API pada menu Tanya Jawab Riset, tambahkan `GEMINI_API_KEY` di menu *Secrets* Streamlit Cloud.
