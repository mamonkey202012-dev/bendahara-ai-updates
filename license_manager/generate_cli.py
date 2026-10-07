"""
CLI Generator Kunci Lisensi Bendahara AI (Master Tool)
Gunakan alat ini untuk membuat Kunci Aktivasi bagi klien/sekolah.
"""
import sys
import os

# Tambahkan direktori root dan license_manager ke sys.path
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(BASE_DIR)
for path in (BASE_DIR, ROOT_DIR):
    if path not in sys.path:
        sys.path.insert(0, path)

try:
    from license_manager.license_engine import generate_license_key, get_hardware_machine_id
except ImportError:
    from license_engine import generate_license_key, get_hardware_machine_id  # type: ignore


def copy_to_clipboard(text: str) -> bool:
    """Menyalin teks ke clipboard sistem operasi."""
    try:
        if sys.platform == "win32":
            import subprocess
            subprocess.run("clip", input=text.encode("utf-8"), check=True)
            return True
    except Exception:
        pass
    return False


def main():
    print("=" * 65)
    print("      GENERATOR KUNCI AKTIVASI BENDAHARA AI (MASTER CREATOR)")
    print("=" * 65)
    print(" PERINGATAN: Alat ini HANYA untuk pemilik resmi aplikasi.")
    print(" Jangan berikan folder 'license_manager/' ini ke klien/pembeli!")
    print("=" * 65)
    print()

    # Tampilkan Machine ID komputer saat ini sebagai referensi
    my_machine_id = get_hardware_machine_id()
    print(f" [*] Machine ID Komputer Anda Saat Ini: {my_machine_id}")
    print()

    # 1. Input Kode Mesin Klien
    while True:
        target_machine = input(" [1] Masukkan Kode Mesin Klien (Contoh: BND-882A-91FC-102C): ").strip().upper()
        if target_machine:
            break
        print("     [!] Kode Mesin tidak boleh kosong. Silakan ulangi.")

    # 2. Input Nama Sekolah / Klien
    while True:
        client_name = input(" [2] Masukkan Nama Klien / Sekolah (Contoh: SMPN 1 Maju): ").strip()
        if client_name:
            break
        print("     [!] Nama Klien tidak boleh kosong. Silakan ulangi.")

    # 3. Pilihan Durasi
    print("\n [3] Pilih Masa Berlaku Lisensi:")
    print("     1. 1 Tahun (365 Hari) - Rekomendasi")
    print("     2. 2 Tahun (730 Hari)")
    print("     3. 1 Bulan (30 Hari) - Versi Uji Coba / Trial")
    print("     4. Permanen / Seumur Hidup (Lifetime)")
    print("     5. Kustom Jumlah Hari")

    pilihan = input("     Masukkan pilihan [1-5] (Default: 1): ").strip() or "1"
    
    days_map = {
        "1": 365,
        "2": 730,
        "3": 30,
        "4": 0
    }

    if pilihan in days_map:
        days_valid = days_map[pilihan]
    elif pilihan == "5":
        try:
            days_valid = int(input("     Masukkan jumlah hari aktif: ").strip())
        except ValueError:
            days_valid = 365
    else:
        days_valid = 365

    # Buat Kunci Lisensi
    license_key = generate_license_key(target_machine, client_name, days_valid)

    print("\n" + "=" * 65)
    print("             KUNCI LISENSI BERHASIL DIBUAT!")
    print("=" * 65)
    print(f" Klien / Instansi : {client_name}")
    print(f" Target Mesin     : {target_machine}")
    print(f" Masa Berlaku     : {'Permanen (Seumur Hidup)' if days_valid == 0 else f'{days_valid} Hari'}")
    print("-" * 65)
    print(" KUNCI AKTIVASI RESMI:")
    print(f"\n {license_key}\n")
    print("-" * 65)

    if copy_to_clipboard(license_key):
        print(" [✓] Kunci Aktivasi telah OTOMATIS DISALIN ke Clipboard Anda!")
        print("     Anda cukup tekan Ctrl + V di WhatsApp / Email untuk mengirimkannya.")
    else:
        print(" Silakan salin teks kunci lisensi di atas dan kirimkan ke klien.")

    print("=" * 65)
    print()


if __name__ == "__main__":
    main()
    input("Tekan Enter untuk keluar...")
