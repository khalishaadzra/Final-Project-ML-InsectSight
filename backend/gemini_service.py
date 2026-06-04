import os
import json
from google import genai
from dotenv import load_dotenv

load_dotenv()

class GeminiExpert:
    def __init__(self, api_key: str = None):
        """
        Inisialisasi Google GenAI SDK Client dengan argumen api_key atau dari .env.
        """
        self.api_key = api_key or os.getenv("GEMINI_API_KEY")
        if not self.api_key:
            print("⚠️ Peringatan: GEMINI_API_KEY tidak ditemukan di environment variables.")
        
        # Inisialisasi client resmi google-genai
        self.client = genai.Client(api_key=self.api_key)

    def get_insect_info(self, predicted_label: str) -> dict:
        """
        Menghasilkan analisis ekologi, penamaan ilmiah yang benar, 
        dan fakta unik serangga berdasarkan hasil prediksi model.
        """
        prompt = f"""
        Kamu adalah seorang Entomolog (ahli serangga) profesional dan praktisi pertanian modern.
        Tugasmu adalah menganalisis hasil prediksi spesies serangga berikut: "{predicted_label}".
        
        PENTING: Nama hasil prediksi di atas mungkin digabung tanpa spasi (misalnya 'adristyrannus' atau 'brownplanthopper').
        Harap lakukan pembersihan nama ilmiah secara cerdas (misal menjadi 'Adris tyrannus' atau 'Brown plant hopper') sebelum memberikan informasi.

        Harap kembalikan respons Anda murni dalam format JSON dengan struktur kunci (key) berikut:
        {{
            "resolved_name": "Nama ilmiah yang benar dengan spasi dan huruf kapital standar (contoh: Adris tyrannus)",
            "common_name": "Nama umum serangga dalam bahasa Indonesia dan Inggris (contoh: Ngengat Pengisap Buah / Fruit-piercing Moth)",
            "ecological_status": "Pilih salah satu dari kategori: [Hama / Bermanfaat / Netral]",
            "status_reason": "Penjelasan singkat 1-2 kalimat mengapa serangga ini masuk kategori tersebut di pertanian/ekosistem.",
            "description": "Deskripsi kaya menggunakan format markdown. Jelaskan tentang morfologi fisiknya, habitat alami, makanan utamanya, serta fakta unik menarik tentang serangga ini."
        }}
        
        Pastikan respons Anda hanya berupa string JSON mentah yang valid, tanpa tambahan teks pembuka atau penutup markdown seperti ```json ... ```.
        """
        
        try:
            response = self.client.models.generate_content(
                model='gemini-2.5-flash',
                contents=prompt
            )
            
            raw_text = response.text.strip()
            
            # Deteksi & bersihkan jika model mengembalikan pembungkus markdown ```json ... ```
            if raw_text.startswith("```"):
                lines = raw_text.splitlines()
                if lines[0].startswith("```"):
                    lines = lines[1:]
                if lines[-1].startswith("```"):
                    lines = lines[:-1]
                raw_text = "\n".join(lines).strip()
            
            insights = json.loads(raw_text)
            return insights

        except Exception as e:
            print(f"⚠️ Error saat get_insect_info: {str(e)}")
            # Fallback aman agar backend tidak crash
            return {
                "resolved_name": predicted_label.capitalize().replace("_", " "),
                "common_name": "Tidak diketahui",
                "ecological_status": "Netral",
                "status_reason": "Gagal menganalisis klasifikasi ekologis dari AI secara dinamis.",
                "description": f"Gagal memuat detail deskripsi terstruktur dari Gemini. Menggunakan mode fallback. (Error: {str(e)})"
            }