#!/usr/bin/env bash
set -e
echo "Menjalankan Dashboard Streamlit Face Wash Pria Lazada..."
if [ -f ".venv/bin/python" ]; then
  .venv/bin/python -m streamlit run app.py
else
  streamlit run app.py
fi
