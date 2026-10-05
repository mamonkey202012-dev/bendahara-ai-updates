import os
import sys
import logging

# Direktori dasar & sys.path agar impor modul backend selalu valid dari mana saja
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

DOWNLOAD_DIR = os.path.join(BASE_DIR, "downloads")
os.makedirs(DOWNLOAD_DIR, exist_ok=True)

# Konfigurasi encoding stdout/stderr agar aman di Windows console (mencegah charmap UnicodeEncodeError)
if hasattr(sys.stdout, "reconfigure"):
    try:
        getattr(sys.stdout, "reconfigure")(encoding="utf-8")
    except Exception:
        pass
if hasattr(sys.stderr, "reconfigure"):
    try:
        getattr(sys.stderr, "reconfigure")(encoding="utf-8")
    except Exception:
        pass

from dotenv import load_dotenv
from telegram import Update
from telegram.ext import (
    ApplicationBuilder,
    CommandHandler,
    ContextTypes,
    MessageHandler,
    filters,
)

from database import init_db
from services.db_service import get_summary, get_recent_transactions
from upload.upload_service import process_uploaded_pdf

# Load file .env (prioritas: .env di folder yang sama, lalu .env.example sebagai fallback)
env_file = os.path.join(BASE_DIR, ".env")
if os.path.exists(env_file):
    load_dotenv(env_file)
else:
    load_dotenv(os.path.join(BASE_DIR, ".env.example"))
    load_dotenv()

# Konfigurasi logging
logging.basicConfig(
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
    level=logging.INFO
)
logger = logging.getLogger(__name__)


async def start_command(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """
    Handler perintah /start.
    """
    if not update.message:
        return

    welcome_text = (
        "👋 *Halo! Saya Bot Bendahara AI* 🤖\n\n"
        "Silakan kirimkan dokumen `.pdf` Buku Kas Umum (BKU) atau Buku Kas Pembantu langsung ke chat ini.\n\n"
        "Data transaksi akan otomatis diunduh, diekstrak, dan disimpan ke database lokal agar dapat dilihat langsung melalui antarmuka frontend laptop Anda."
    )
    await update.message.reply_text(welcome_text, parse_mode="Markdown")


async def help_command(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """
    Handler perintah /help.
    """
    if not update.message:
        return

    help_text = (
        "📖 *Panduan Penggunaan Bendahara AI:*\n\n"
        "1. Kirim file dokumen berformat PDF (Buku Kas Umum / Buku Kas Pembantu).\n"
        "2. Sistem akan memindai baris tabel transaksi secara otomatis menggunakan regex.\n"
        "3. Data tanggal, uraian, penerimaan, dan pengeluaran akan disimpan ke database SQLite.\n"
        "4. Gunakan /rekap untuk mengecek total saldo kapan saja."
    )
    await update.message.reply_text(help_text, parse_mode="Markdown")


def format_rupiah(val: float) -> str:
    """
    Format angka desimal/float menjadi format mata uang Rupiah Indonesia (titik sebagai ribuan).
    Contoh: 24063600.0 -> 'Rp 24.063.600'
    """
    if val is None:
        return "Rp 0"
    formatted = f"{float(val):,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")
    if formatted.endswith(",00"):
        formatted = formatted[:-3]
    return f"Rp {formatted}"


async def rekap_command(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """
    Handler perintah /rekap untuk melihat ringkasan keuangan Buku Kas Umum (BKU).
    """
    if not update.message:
        return

    try:
        summary = get_summary()
        text = (
            "📊 *Ringkasan Kas Buku Kas Umum (BKU)*\n"
            "━━━━━━━━━━━━━━━━━━━━━━\n"
            f"📝 Total Transaksi : `{summary['total_transaksi']} baris`\n"
            f"🟢 Total Penerimaan : `{format_rupiah(summary['total_penerimaan'])}`\n"
            f"🔴 Total Pengeluaran: `{format_rupiah(summary['total_pengeluaran'])}`\n"
            "──────────────────────\n"
            f"💰 *Saldo Kas Akhir*: `{format_rupiah(summary['saldo_akhir'])}`"
        )
        await update.message.reply_text(text, parse_mode="Markdown")
    except Exception as e:
        logger.error(f"Error saat mengambil rekap: {e}")
        await update.message.reply_text(f"⚠️ Gagal mengambil rekap: {str(e)}")


async def riwayat_command(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """
    Handler perintah /riwayat untuk melihat beberapa transaksi terakhir sesuai struktur tabel BKU.
    Menampilkan 8 kolom: Tanggal, Kode Kegiatan, Kode Rekening, No Bukti, Uraian, Penerimaan, Pengeluaran, Saldo.
    """
    if not update.message:
        return

    try:
        rows = get_recent_transactions(limit=5)
        if not rows:
            await update.message.reply_text("Belum ada data transaksi yang tercatat.")
            return

        text = "📋 *5 Transaksi Terakhir (Sesuai Kolom BKU)*\n━━━━━━━━━━━━━━━━━━━━━━\n"
        for idx, r in enumerate(rows, 1):
            text += f"🔹 *Transaksi #{idx}*\n"
            text += f"📅 *Tanggal*: `{r.get('tanggal') or '-'}`\n"
            
            if r.get('no_bukti'):
                text += f"🔖 *No. Bukti*: `{r['no_bukti']}`\n"
            if r.get('kode_kegiatan'):
                text += f"📌 *Kode Kegiatan*: `{r['kode_kegiatan']}`\n"
            if r.get('kode_rekening'):
                text += f"🏷️ *Kode Rekening*: `{r['kode_rekening']}`\n"
                
            text += f"📝 *Uraian*: {r.get('uraian') or '-'}\n"
            
            penerimaan_val = r.get('penerimaan', 0.0)
            pengeluaran_val = r.get('pengeluaran', 0.0)
            saldo_val = r.get('saldo', 0.0)

            if penerimaan_val > 0:
                text += f"🟢 *Penerimaan*: `{format_rupiah(penerimaan_val)}`\n"
            if pengeluaran_val > 0:
                text += f"🔴 *Pengeluaran*: `{format_rupiah(pengeluaran_val)}`\n"
            
            text += f"💰 *Saldo*: `{format_rupiah(saldo_val)}`\n"
            text += "──────────────────────\n"

        await update.message.reply_text(text, parse_mode="Markdown")
    except Exception as e:
        logger.error(f"Error saat mengambil riwayat: {e}")
        await update.message.reply_text(f"⚠️ Gagal mengambil riwayat: {str(e)}")


async def handle_document(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """
    Handler dokumen PDF yang diunggah pengguna.
    """
    if not update.message:
        return

    document = update.message.document
    if not document:
        await update.message.reply_text("⚠️ Mohon kirimkan file dokumen PDF.")
        return

    filename = document.file_name or "document.pdf"

    if not filename.lower().endswith(".pdf"):
        await update.message.reply_text("⚠️ Mohon kirimkan file berformat PDF.")
        return

    progress_msg = await update.message.reply_text("⏳ Mengunduh dan memproses dokumen PDF...")
    saved_path = os.path.join(DOWNLOAD_DIR, filename)

    try:
        # Mengunduh file dari Telegram ke direktori downloads
        file = await context.bot.get_file(document.file_id)
        await file.download_to_drive(saved_path)

        # Proses menggunakan modul upload terpadu (parsing, deduplikasi, dan auto-delete PDF)
        result = process_uploaded_pdf(saved_path, filename=filename)

        if not result.get("success"):
            warning = result.get("warning") or "File terbaca, namun tidak ditemukan baris belanja yang sesuai format BKU."
            await progress_msg.edit_text(f"⚠️ {warning}")
        else:
            inserted = result.get("inserted", 0)
            updated = result.get("updated", 0)

            msg = f"✅ *Data Transaksi Berhasil Disimpan!*\n\n" \
                  f"📄 File: `{filename}`\n" \
                  f"📥 Baris belanja baru: *{inserted}*\n"
            if updated > 0:
                msg += f"🔄 Baris tertumpuk diperbaiki: *{updated}*\n"
            msg += "\n🗑️ Berkas PDF fisik telah otomatis dihapus setelah data tersimpan ke database."

            await progress_msg.edit_text(msg, parse_mode="Markdown")
    except Exception as e:
        logger.error(f"Error saat memproses PDF: {e}")
        await progress_msg.edit_text(f"❌ Terjadi kesalahan saat memproses PDF: {str(e)}")
    finally:
        # Memastikan file PDF terhapus dari disk jika belum terhapus
        if os.path.exists(saved_path):
            try:
                os.remove(saved_path)
            except OSError:
                pass


def main():
    """
    Titik masuk utama untuk menjalankan bot Telegram.
    """
    # Inisialisasi database SQLite (bendahara.db)
    init_db()

    try:
        from telegram_service import get_telegram_token
        token = get_telegram_token()
    except Exception:
        token = os.getenv("TELEGRAM_BOT_TOKEN", "").strip()

    if not token or token.lower() in ("your_telegram_bot_token_here", "none", ""):
        print("\n" + "=" * 60)
        print("INFO: TELEGRAM_BOT_TOKEN belum diatur atau masih default.")
        print("Bot Telegram dilewati. Server Web API tetap berjalan normal.")
        print("=" * 60 + "\n")
        return

    application = ApplicationBuilder().token(token).build()

    # Registrasi handler perintah
    application.add_handler(CommandHandler("start", start_command))
    application.add_handler(CommandHandler("help", help_command))
    application.add_handler(CommandHandler("rekap", rekap_command))
    application.add_handler(CommandHandler("riwayat", riwayat_command))

    # Registrasi handler dokumen PDF
    application.add_handler(MessageHandler(filters.Document.ALL, handle_document))

    print("🤖 Bot Bendahara AI siap berjalan...")
    application.run_polling()


if __name__ == "__main__":
    main()
