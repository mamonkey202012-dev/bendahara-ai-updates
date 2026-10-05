import os
import sys
import re
import json
import ssl
import logging
import asyncio
import threading
import urllib.request
import urllib.error
from typing import Optional, Tuple, Dict, Any

# Pastikan sys.path memuat direktori backend
BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(BACKEND_DIR)
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

try:
    from database import get_setting, set_setting
except ImportError:
    from backend.database import get_setting, set_setting

logger = logging.getLogger("TelegramService")

ENV_BACKEND_PATH = os.path.join(BACKEND_DIR, ".env")
ENV_ROOT_PATH = os.path.join(ROOT_DIR, ".env")


def get_telegram_token() -> str:
    """
    Mengambil token bot Telegram saat ini dengan urutan prioritas:
    1. Tabel SQLite 'system_settings' (key: 'telegram_bot_token')
    2. Environment variable 'TELEGRAM_BOT_TOKEN'
    3. File backend/.env
    """
    # 1. Cek dari database SQLite
    token = get_setting("telegram_bot_token")
    if token and token.strip() and token.strip().lower() not in ("your_telegram_bot_token_here", "none"):
        return token.strip()

    # 2. Cek dari os.environ
    env_token = os.getenv("TELEGRAM_BOT_TOKEN", "").strip()
    if env_token and env_token.lower() not in ("your_telegram_bot_token_here", "none"):
        return env_token

    # 3. Cek dari file .env secara langsung
    for env_path in [ENV_BACKEND_PATH, ENV_ROOT_PATH]:
        if os.path.exists(env_path):
            try:
                with open(env_path, "r", encoding="utf-8", errors="ignore") as f:
                    for line in f:
                        line = line.strip()
                        if line.startswith("TELEGRAM_BOT_TOKEN="):
                            val = line.split("=", 1)[1].strip().strip('"\'')
                            if val and val.lower() not in ("your_telegram_bot_token_here", "none"):
                                return val
            except Exception:
                pass

    return ""


def mask_token(token: str) -> str:
    """
    Menyamarkan token bot agar aman ditampilkan di UI (misal: 712345...89ab).
    """
    if not token:
        return ""
    clean = token.strip()
    if len(clean) <= 12:
        return "********"
    return f"{clean[:6]}...{clean[-4:]}"


def _get_ssl_context():
    """
    Mendapatkan konteks SSL yang toleran terhadap sertifikat enterprise/corporate proxy.
    """
    try:
        import certifi
        return ssl.create_default_context(cafile=certifi.where())
    except Exception:
        pass
    try:
        return ssl.create_default_context()
    except Exception:
        pass
    return ssl._create_unverified_context()


def test_telegram_token(token: str) -> Tuple[bool, Any]:
    """
    Menguji validitas token dengan memanggil endpoint getMe dari Telegram API.
    Mengembalikan (True, bot_info_dict) jika valid, atau (False, error_message) jika gagal.
    """
    if not token or not token.strip():
        return False, "Token tidak boleh kosong."

    clean_token = token.strip()
    if clean_token.lower() in ("your_telegram_bot_token_here", "none"):
        return False, "Token masih berupa teks placeholder bawaan."

    # Format dasar token Telegram: biasanya angka:string (contoh: 123456789:ABCdefGhIjk...)
    if ":" not in clean_token:
        return False, "Format token tidak valid. Token Telegram harus memuat tanda titik dua (contoh: 123456789:ABCdef...)."

    url = f"https://api.telegram.org/bot{clean_token}/getMe"

    # Percobaan 1: Coba dengan konteks SSL default / certifi
    # Percobaan 2: Coba dengan unverified context jika terdeteksi SSL inspection / proxy
    contexts_to_try = [_get_ssl_context(), ssl._create_unverified_context()]

    last_error = ""
    for ctx in contexts_to_try:
        try:
            req = urllib.request.Request(
                url,
                headers={
                    "User-Agent": "BendaharaAI-Pro/2.1 (Windows)",
                    "Accept": "application/json"
                }
            )
            with urllib.request.urlopen(req, timeout=7, context=ctx) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                if data.get("ok"):
                    result = data.get("result", {})
                    return True, {
                        "id": result.get("id"),
                        "first_name": result.get("first_name", ""),
                        "username": result.get("username", ""),
                        "can_join_groups": result.get("can_join_groups", False),
                        "can_read_all_group_messages": result.get("can_read_all_group_messages", False),
                        "supports_inline_queries": result.get("supports_inline_queries", False)
                    }
                else:
                    return False, data.get("description", "Token ditolak oleh Telegram.")
        except urllib.error.HTTPError as e:
            try:
                err_data = json.loads(e.read().decode("utf-8"))
                desc = err_data.get("description", f"HTTP {e.code}: {e.reason}")
                if "Unauthorized" in desc:
                    return False, "Token tidak sah (Unauthorized). Mohon periksa kembali token dari @BotFather."
                return False, desc
            except Exception:
                return False, f"HTTP Error {e.code}: {e.reason}"
        except urllib.error.URLError as e:
            last_error = f"Gagal menghubungi server Telegram: {e.reason}"
            continue
        except Exception as e:
            last_error = f"Kesalahan koneksi: {str(e)}"
            continue

    return False, last_error or "Gagal menghubungi Telegram API. Pastikan perangkat terhubung ke internet."


def _write_env_file(filepath: str, key: str, value: str):
    """Menulis atau memperbarui baris key=value di file .env."""
    lines = []
    if os.path.exists(filepath):
        try:
            with open(filepath, "r", encoding="utf-8", errors="ignore") as f:
                lines = f.readlines()
        except Exception:
            lines = []

    pattern = re.compile(rf"^\s*{re.escape(key)}\s*=")
    found = False
    new_lines = []

    for line in lines:
        if pattern.match(line):
            new_lines.append(f"{key}={value}\n")
            found = True
        else:
            new_lines.append(line)

    if not found:
        if new_lines and not new_lines[-1].endswith("\n"):
            new_lines.append("\n")
        new_lines.append(f"{key}={value}\n")

    try:
        os.makedirs(os.path.dirname(os.path.abspath(filepath)), exist_ok=True)
        with open(filepath, "w", encoding="utf-8") as f:
            f.writelines(new_lines)
    except Exception as e:
        logger.warning(f"Gagal menulis file .env di {filepath}: {e}")


class TelegramBotRunner:
    """
    Manajer layanan Bot Telegram di latar belakang.
    Mendukung start, stop, dan restart dinamis saat token diperbarui pengguna di UI.
    """
    def __init__(self):
        self._thread: Optional[threading.Thread] = None
        self._loop: Optional[asyncio.AbstractEventLoop] = None
        self._app = None
        self._is_running = False
        self._bot_info: Optional[Dict[str, Any]] = None
        self._last_error: Optional[str] = None
        self._lock = threading.Lock()

    @property
    def is_running(self) -> bool:
        return self._is_running

    @property
    def bot_info(self) -> Optional[Dict[str, Any]]:
        return self._bot_info

    @property
    def last_error(self) -> Optional[str]:
        return self._last_error

    def start(self, token: Optional[str] = None):
        """Menjalankan bot Telegram di latar belakang."""
        with self._lock:
            self.stop()
            current_token = (token or get_telegram_token()).strip()
            if not current_token or current_token.lower() in ("your_telegram_bot_token_here", "none"):
                self._last_error = "Token belum disetel."
                self._is_running = False
                return False, "Token belum disetel."

            # Validasi token ke Telegram sebelum memulai thread
            ok, info_or_err = test_telegram_token(current_token)
            if not ok:
                self._last_error = str(info_or_err)
                self._is_running = False
                return False, self._last_error

            self._bot_info = info_or_err
            self._last_error = None

            def _thread_target():
                try:
                    self._loop = asyncio.new_event_loop()
                    asyncio.set_event_loop(self._loop)

                    # Import handler dari app.py
                    from app import (
                        start_command,
                        help_command,
                        rekap_command,
                        riwayat_command,
                        handle_document,
                    )
                    from telegram.ext import (
                        ApplicationBuilder,
                        CommandHandler,
                        MessageHandler,
                        filters,
                    )

                    # Buat Telegram Application
                    app_builder = ApplicationBuilder().token(current_token)
                    self._app = app_builder.build()

                    self._app.add_handler(CommandHandler("start", start_command))
                    self._app.add_handler(CommandHandler("help", help_command))
                    self._app.add_handler(CommandHandler("rekap", rekap_command))
                    self._app.add_handler(CommandHandler("riwayat", riwayat_command))
                    self._app.add_handler(MessageHandler(filters.Document.ALL, handle_document))

                    logger.info("Memulai polling Bot Telegram di latar belakang...")
                    self._is_running = True

                    # Jalankan polling non-blocking via lifecycle application
                    self._loop.run_until_complete(self._async_start())
                    self._loop.run_forever()
                except Exception as e:
                    logger.error(f"Telegram Bot runner error: {e}")
                    self._last_error = str(e)
                finally:
                    self._is_running = False
                    try:
                        if self._loop and not self._loop.is_closed():
                            self._loop.run_until_complete(self._async_stop())
                            self._loop.close()
                    except Exception:
                        pass
                    logger.info("Bot Telegram runner thread dihentikan.")

            self._thread = threading.Thread(target=_thread_target, daemon=True, name="TelegramBotThread")
            self._thread.start()
            return True, "Bot Telegram berhasil dijalankan."

    async def _async_start(self):
        if self._app:
            await self._app.initialize()
            await self._app.start()
            await self._app.updater.start_polling()

    async def _async_stop(self):
        if self._app:
            try:
                if self._app.updater and self._app.updater.running:
                    await self._app.updater.stop()
                await self._app.stop()
                await self._app.shutdown()
            except Exception:
                pass

    def stop(self):
        """Menghentikan bot Telegram jika sedang berjalan."""
        if self._loop and self._loop.is_running():
            try:
                # Stop updater dan loop secara threadsafe
                asyncio.run_coroutine_threadsafe(self._async_stop(), self._loop)
            except Exception:
                pass
            try:
                self._loop.call_soon_threadsafe(self._loop.stop)
            except Exception:
                pass
            if self._thread and self._thread.is_alive():
                self._thread.join(timeout=3)

        self._is_running = False
        self._thread = None
        self._loop = None
        self._app = None


# Global instance TelegramBotRunner
bot_runner = TelegramBotRunner()


def save_telegram_token(new_token: str, restart_service: bool = True) -> Tuple[bool, str, Optional[Dict[str, Any]]]:
    """
    Menyimpan token Telegram baru ke database SQLite dan file .env,
    memvalidasi token ke API Telegram, serta mengaktifkan bot runner secara otomatis.
    """
    clean_token = new_token.strip() if new_token else ""
    if not clean_token:
        # Jika kosong, berarti pengguna ingin menghapus token
        return clear_telegram_token()

    # 1. Tes validasi koneksi ke Telegram API terlebih dahulu
    is_valid, bot_info = test_telegram_token(clean_token)
    if not is_valid:
        return False, f"Token tidak valid: {bot_info}", None

    # 2. Simpan ke database SQLite terpusat
    set_setting("telegram_bot_token", clean_token)

    # 3. Perbarui variabel environment in-memory
    os.environ["TELEGRAM_BOT_TOKEN"] = clean_token

    # 4. Tulis ke file .env di backend dan root
    _write_env_file(ENV_BACKEND_PATH, "TELEGRAM_BOT_TOKEN", clean_token)
    if os.path.exists(ENV_ROOT_PATH) or os.path.exists(os.path.join(ROOT_DIR, "start_linux.sh")):
        _write_env_file(ENV_ROOT_PATH, "TELEGRAM_BOT_TOKEN", clean_token)

    # 5. Jalankan atau restart bot runner
    bot_started = False
    if restart_service:
        started, msg = bot_runner.start(clean_token)
        bot_started = started

    bot_username = bot_info.get("username", "") if isinstance(bot_info, dict) else ""
    success_msg = f"Token berhasil disimpan! Terhubung ke bot @{bot_username}." if bot_username else "Token berhasil disimpan dan terhubung ke Telegram API."

    return True, success_msg, bot_info


def clear_telegram_token() -> Tuple[bool, str, None]:
    """
    Menghapus token Telegram bot dari database dan file .env, serta mematikan runner bot.
    """
    # 1. Matikan bot runner
    bot_runner.stop()
    bot_runner._bot_info = None

    # 2. Kosongkan di database
    set_setting("telegram_bot_token", "")

    # 3. Kosongkan di environment
    os.environ["TELEGRAM_BOT_TOKEN"] = ""

    # 4. Kosongkan di file .env
    _write_env_file(ENV_BACKEND_PATH, "TELEGRAM_BOT_TOKEN", "")
    if os.path.exists(ENV_ROOT_PATH):
        _write_env_file(ENV_ROOT_PATH, "TELEGRAM_BOT_TOKEN", "")

    return True, "Token bot Telegram berhasil dihapus dan bot dinonaktifkan.", None


def get_telegram_status() -> Dict[str, Any]:
    """
    Mengambil status konfigurasi token dan status aktif bot saat ini.
    """
    token = get_telegram_token()
    has_token = bool(token and token.lower() not in ("your_telegram_bot_token_here", "none"))

    bot_info = bot_runner.bot_info
    # Jika bot_runner belum menyimpan bot_info tapi ada token tersimpan, coba validasi ringan
    if has_token and not bot_info:
        valid, info = test_telegram_token(token)
        if valid and isinstance(info, dict):
            bot_info = info
            bot_runner._bot_info = info

    return {
        "has_token": has_token,
        "token_masked": mask_token(token),
        "is_running": bot_runner.is_running,
        "bot_info": bot_info,
        "last_error": bot_runner.last_error
    }
