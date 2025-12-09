import axios from "axios";
import { useState } from "react";

export function useFacialRecognition() {
  const [isProcessing, setIsProcessing] = useState(false);

  const detectFace = async (snapshotBase64: string) => {
    setIsProcessing(true);

    try {
      const response = await axios.post("http://127.0.0.1:8000/detect-face/", {
        image_base64: snapshotBase64,
      });

      setIsProcessing(false);
      return response.data.personDetails;

    } catch (error) {
      console.error(error);
      setIsProcessing(false);
      return null;
    }
  };

  return { detectFace, isProcessing };
}
