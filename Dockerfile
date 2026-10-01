# Multi-stage build for Bendahara AI Pro
# ==============================================================================
# Tahap 1: Build Frontend UI (React + Vite)
# ==============================================================================
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend

# Salin definisi dependensi frontend terlebih dahulu untuk Docker layer caching
COPY frontend/package*.json ./
RUN npm install --no-audit --no-fund

# Salin kode sumber frontend dan build aset produksi ke frontend/dist
COPY frontend/ ./
RUN npm run build

# ==============================================================================
# Tahap 2: Runtime Backend Python + Static Files
# ==============================================================================
FROM python:3.11-slim

# Pengaturan environment Python
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    FLASK_ENV=production \
    PORT=5000 \
    BENDAHARA_DB_PATH=/app/data/bendahara.db \
    LAPORAN_DB_PATH=/app/data/laporan_referensi.db

WORKDIR /app

# Install dependensi sistem dasar & pembersihan cache
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Install dependensi Python backend
COPY backend/requirements.txt ./backend/
RUN pip install --no-cache-dir -r backend/requirements.txt

# Salin kode sumber backend, launcher root, dan script entrypoint
COPY backend/ ./backend/
COPY app.py ./
COPY docker-entrypoint.sh ./

# Salin aset frontend hasil kompilasi dari Tahap 1
COPY --from=frontend-builder /app/frontend/dist /app/frontend/dist

# Siapkan direktori data & beri izin eksekusi entrypoint (pastikan bebas CRLF)
RUN mkdir -p /app/data /app/backend/downloads /app/backend/laporan && \
    sed -i 's/\r$//' /app/docker-entrypoint.sh && \
    chmod +x /app/docker-entrypoint.sh

# Expose port tunggal untuk REST API & Web Dashboard
EXPOSE 5000

# Pemeriksaan kesehatan kontainer otomatis berkala
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:5000/api/health')" || exit 1

ENTRYPOINT ["/app/docker-entrypoint.sh"]

# Jalankan server WSGI Gunicorn
CMD ["gunicorn", "--bind", "0.0.0.0:5000", "--workers", "2", "--timeout", "120", "backend.api:app"]
