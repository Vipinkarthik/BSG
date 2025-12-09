import base64
import io
from fastapi import FastAPI
from pydantic import BaseModel
from deepface import DeepFace
import cv2
import numpy as np
import pickle

app = FastAPI()

# Load your trained embeddings file
with open("embeddings.pkl", "rb") as f:
    persons_list = pickle.load(f)


class FrameRequest(BaseModel):
    image_base64: str   # snapshot from React


def read_image(base64_string):
    """Decode base64 to OpenCV image"""
    img_bytes = base64.b64decode(base64_string.split(",")[1])
    img_array = np.frombuffer(img_bytes, np.uint8)
    img = cv2.imdecode(img_array, cv2.IMREAD_COLOR)
    return img


@app.post("/detect-face/")
async def detect_face(payload: FrameRequest):

    frame = read_image(payload.image_base64)

    try:
        # DeepFace detection
        result = DeepFace.find(
            img_path=frame,
            db_path="D:/SIH25197 - ATS (NSG)/Image Dataset2",
            model_name="Facenet",
            enforce_detection=False
        )

        if len(result) > 0 and len(result[0]) > 0:
            match = result[0].iloc[0]

            person_details = {
                "name": match["identity"].split("\\")[-2],
                "confidence": float(match["distance"]),
                "dob": "Unknown",
                "case_history": "Classified",
                "location": "Database"
            }

            return {
                "status": "success",
                "detected": True,
                "personDetails": person_details
            }

        else:
            return {
                "status": "success",
                "detected": False,
                "personDetails": None
            }

    except Exception as e:
        return {
            "status": "error",
            "message": str(e)
        }
