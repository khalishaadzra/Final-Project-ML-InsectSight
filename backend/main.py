from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from ml_service import InsectClassifier
from gemini_service import GeminiExpert
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="InsectSight")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Path model sesuaikan dengan lokasi file di folder artifacts
classifier = InsectClassifier(
    model_path="artifacts/model_torchscript.pt"
)

gemini_expert = GeminiExpert(
    api_key=os.getenv("GEMINI_API_KEY")
)

@app.post("/analyze")
async def analyze_image(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File harus berupa gambar")
    
    try:
        # Baca file gambar
        image_bytes = await file.read()
        
        # Prediksi dari model (mengembalikan format [{'class': '...', 'prob': ...}, ...])
        raw_predictions = classifier.predict(image_bytes, top_k=3)
        
        # Memetakan key dari model agar sesuai dengan tipe data yang diekspektasi frontend Next.js
        predictions = [
            {"label": p["class"], "probability": p["prob"]} 
            for p in raw_predictions
        ]
        
        # Ambil prediksi terbaik
        top_prediction = raw_predictions[0]['class']
        
        # Gemini insight dengan fallback
        try:
            ai_insight = gemini_expert.get_insect_info(top_prediction)
        except Exception as gemini_error:
            print(f"Peringatan Gemini API: {gemini_error}")
            ai_insight = {
                "resolved_name": top_prediction.capitalize().replace("_", " "),
                "common_name": "Unknown",
                "ecological_status": "Netral",
                "status_reason": "Layanan AI (Gemini) sedang mengalami lonjakan permintaan.",
                "description": "Silakan coba beberapa saat lagi untuk memuat fakta unik serangga ini."
            }
        
        return {
            "predictions": predictions,
            "top_prediction": top_prediction,
            "insights": ai_insight  
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))