"""Penggunaan: python3 studi/ekstrak.py /lokasi/healthcare-dataset.zip"""
import io
import json
import sys
from pathlib import Path
from zipfile import ZipFile

BATAS = 100_000  # ukuran masukan terbesar di aplikasi

with ZipFile(sys.argv[1]) as arsip:
    with arsip.open("healthcare_dataset.csv") as aliran:
        baris = io.TextIOWrapper(aliran, encoding="utf-8-sig").read().splitlines()

# Satu baris CSV asli = satu catatan. Judul kolom tidak ikut, isi baris tidak diubah.
catatan, panjang = [], 0
for b in baris[1:]:
    if panjang >= BATAS:
        break
    catatan.append(b)
    panjang += len(b) + 1

keluaran = Path(__file__).resolve().parents[1] / "data" / "rekam-medis.js"
keluaran.write_text(
    "// Prasad Patil, Healthcare Dataset v2 (CC0). Baris pertama berkas CSV, urutan dan isi asli.\n"
    "// https://www.kaggle.com/datasets/prasad22/healthcare-dataset\n"
    f"// Kolom: {baris[0]}\n"
    "const rekamMedis = [\n"
    + "".join(f"  {json.dumps(b, ensure_ascii=False)},\n" for b in catatan)
    + "].join('\\n') + '\\n';\n"
    "if (typeof module !== 'undefined') module.exports = rekamMedis;\n",
    encoding="utf-8",
)
print(f"{len(catatan)} dari {len(baris) - 1} catatan, {panjang} karakter")
