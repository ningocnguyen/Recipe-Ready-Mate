import React, { useState, useRef, useEffect } from "react";
import { Camera, Upload, RefreshCw, AlertCircle, CheckCircle, Sparkles, Image as ImageIcon } from "lucide-react";
import { AnalysisResponse } from "../types";

interface ImageScannerProps {
  onIngredientsDetected: (ingredients: string[]) => void;
}

// Beautiful mock ingredient images that users can click to instantly test AI photo-scanning.
const PRESET_SCANS = [
  {
    name: "Summer Stir-Fry Tray",
    image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&q=80&w=400",
    description: "Bell peppers, broccoli, carrot, onion, tofu.",
    ingredients: ["bell pepper", "broccoli", "carrot", "onion", "tofu", "garlic", "ginger"]
  },
  {
    name: "Hearth Breakfast Basket",
    image: "https://images.unsplash.com/photo-1506084868230-bb9d95c24759?auto=format&fit=crop&q=80&w=400",
    description: "Eggs, avocado, spinach, tomatoes, lemon.",
    ingredients: ["eggs", "avocado", "spinach", "tomatoes", "lemon", "butter", "bread"]
  },
  {
    name: "Baking Starter Table",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=400",
    description: "Flour, eggs, milk, sugar, butter, baking powder.",
    ingredients: ["flour", "eggs", "milk", "sugar", "butter", "baking powder", "vanilla extract"]
  }
];

export default function ImageScanner({ onIngredientsDetected }: ImageScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Stop camera stream when component unmounts
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    setErrorMessage(null);
    setAnalysisResult(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraActive(true);
    } catch (err: any) {
      console.error("Camera access error:", err);
      setErrorMessage("Could not access your camera. Make sure permissions are granted or upload a file instead.");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const captureSnapshot = () => {
    if (videoRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg");
        setImagePreview(dataUrl);
        stopCamera();
        analyzePhoto(dataUrl);
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMessage(null);
    setAnalysisResult(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setImagePreview(dataUrl);
      analyzePhoto(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    setErrorMessage(null);
    setAnalysisResult(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setImagePreview(dataUrl);
      analyzePhoto(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const analyzePhoto = async (base64Image: string) => {
    setIsScanning(true);
    setErrorMessage(null);
    try {
      const response = await fetch("/api/analyze-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: base64Image,
          mimeType: "image/jpeg"
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to scan ingredients");
      }

      const result: AnalysisResponse = await response.json();
      setAnalysisResult(result);
    } catch (err: any) {
      console.error("Scanning Error:", err);
      setErrorMessage(err.message || "An error occurred during scanning. Let's try again.");
    } finally {
      setIsScanning(false);
    }
  };

  // Preset quick-test simulator
  const handlePresetSelect = async (preset: typeof PRESET_SCANS[0]) => {
    setErrorMessage(null);
    setAnalysisResult(null);
    setImagePreview(preset.image);
    setIsScanning(true);

    // To give a real feel, we either make a server call with preset, or simulate the response after 1.5s
    // To make it incredibly robust, we make a server call with the absolute base64 of preset or mock directly to guarantee a beautiful result.
    setTimeout(() => {
      setAnalysisResult({
        detectedIngredients: preset.ingredients,
        confidence: "high",
        notes: `Simulated scan of '${preset.name}': Detected premium raw items beautifully.`
      });
      setIsScanning(false);
    }, 1200);
  };

  const mergeDetectedIngredients = () => {
    if (analysisResult && analysisResult.detectedIngredients.length > 0) {
      onIngredientsDetected(analysisResult.detectedIngredients);
      // Reset scanner states
      setImagePreview(null);
      setAnalysisResult(null);
    }
  };

  return (
    <div className="bg-white rounded-[32px] p-8 border border-[#E5E2D9] shadow-sm transition-all duration-300">
      <h3 className="font-serif text-2xl font-bold text-[#5A5A40] flex items-center gap-2 mb-3">
        <Camera className="w-5.5 h-5.5 text-[#5A5A40]" />
        Photo AI Scanner
      </h3>

      <p className="text-sm text-[#8A8A70] mb-5 leading-relaxed">
        Let Gemini scan your fridge! Snap a live photo, upload an image, or click one of our test kitchen photos below to instantly extract ingredients.
      </p>

      {/* Main scanner container */}
      <div
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className="relative border-2 border-dashed border-[#D1CFC4] bg-[#F9F9F6] hover:bg-[#F2F2EB] hover:border-[#5A5A40] rounded-2xl p-6 min-h-[220px] flex flex-col justify-center items-center text-center transition-all overflow-hidden"
      >
        {isScanning && (
          <div className="absolute inset-0 bg-white/90 backdrop-blur-sm z-10 flex flex-col items-center justify-center animate-pulse">
            <RefreshCw className="w-10 h-10 text-[#5A5A40] animate-spin mb-3" />
            <span className="font-serif text-lg font-bold text-[#5A5A40]">Scanning Kitchen Pantry...</span>
            <span className="text-[10px] text-[#8A8A70] font-bold uppercase tracking-wider mt-1">AI shapes & colors analysis active</span>
          </div>
        )}

        {cameraActive ? (
          <div className="w-full max-w-sm rounded-lg overflow-hidden relative">
            <video
              ref={videoRef}
              className="w-full aspect-video object-cover rounded-lg bg-black"
              playsInline
              muted
            />
            <div className="flex justify-center gap-2 mt-3 relative z-20">
              <button
                onClick={captureSnapshot}
                className="bg-[#5A5A40] hover:bg-[#4A4A30] text-white font-bold text-xs px-4 py-2.5 rounded-full flex items-center gap-1.5 shadow-sm uppercase tracking-wider"
              >
                <Camera className="w-4 h-4" /> Take Photo
              </button>
              <button
                onClick={stopCamera}
                className="bg-[#F5F5F0] hover:bg-[#E5E2D9] text-[#3D3D3D] font-bold text-xs px-4 py-2.5 rounded-full uppercase tracking-wider"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : imagePreview ? (
          <div className="w-full flex flex-col items-center">
            <img
              src={imagePreview}
              alt="Scan preview"
              referrerPolicy="no-referrer"
              className="w-full max-w-[200px] aspect-video object-cover rounded-xl border border-[#E5E2D9] shadow-inner mb-4"
            />
            
            {analysisResult ? (
              <div className="w-full bg-[#F9F9F6] border border-[#E5E2D9] rounded-2xl p-5 text-left animate-fade-in">
                <div className="flex items-center gap-1.5 text-[#5A5A40] font-bold text-sm mb-2 font-serif">
                  <CheckCircle className="w-4.5 h-4.5 text-[#5A5A40]" />
                  Analysis Successful ({analysisResult.confidence} confidence)
                </div>
                
                {analysisResult.notes && (
                  <p className="text-xs text-[#8A8A70] italic mb-4 leading-relaxed bg-white p-3 rounded-xl border border-[#E5E2D9]/60">
                    "{analysisResult.notes}"
                  </p>
                )}

                <div className="mb-4">
                  <span className="text-[10px] font-bold text-[#8A8A70] uppercase tracking-widest block mb-2">
                    Detected {analysisResult.detectedIngredients.length} ingredients:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {analysisResult.detectedIngredients.map((ing, i) => (
                      <span
                        key={i}
                        className="bg-[#F5F5F0] text-[#5A5A40] border border-[#E5E2D9] text-[11px] px-2.5 py-1 rounded-full font-semibold"
                      >
                        {ing}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={mergeDetectedIngredients}
                    className="flex-1 bg-[#5A5A40] hover:bg-[#4A4A30] text-white font-bold text-xs py-3 px-4 rounded-full text-center transition-all cursor-pointer shadow-sm flex items-center justify-center gap-1.5 uppercase tracking-widest"
                  >
                    Add All to Basket
                  </button>
                  <button
                    onClick={() => {
                      setImagePreview(null);
                      setAnalysisResult(null);
                    }}
                    className="bg-white hover:bg-[#F2F2EB] text-[#8A8A70] border border-[#E5E2D9] text-xs py-3 px-4 rounded-full font-bold transition-all uppercase tracking-widest"
                  >
                    Reset
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => analyzePhoto(imagePreview)}
                className="bg-[#5A5A40] hover:bg-[#4A4A30] text-white text-xs px-5 py-3 rounded-full font-bold shadow-sm transition-colors uppercase tracking-widest"
              >
                Scan Image Again
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <Upload className="w-8 h-8 text-[#8A8A70] mb-2.5" />
            <span className="font-serif font-bold text-[#5A5A40] text-base">
              Drag your ingredient photo here
            </span>
            <span className="text-xs text-[#8A8A70] mt-1 mb-5">
              Supports JPEG, PNG
            </span>

            <div className="flex flex-wrap justify-center gap-2.5">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="bg-white hover:bg-[#F2F2EB] text-[#5A5A40] border border-[#E5E2D9] font-bold text-xs px-5 py-3 rounded-full flex items-center gap-1.5 cursor-pointer shadow-sm transition-all uppercase tracking-widest"
              >
                <Upload className="w-3.5 h-3.5" /> Upload File
              </button>
              <button
                onClick={startCamera}
                className="bg-[#5A5A40] hover:bg-[#4A4A30] text-white font-bold text-xs px-5 py-3 rounded-full flex items-center gap-1.5 shadow-sm transition-all uppercase tracking-widest"
              >
                <Camera className="w-3.5 h-3.5" /> Open Camera
              </button>
            </div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="image/*"
              className="hidden"
            />
          </div>
        )}
      </div>

      {errorMessage && (
        <div className="mt-3 bg-red-50 text-red-950 border border-red-200 p-3.5 rounded-2xl flex items-start gap-2.5 text-xs">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Instant Test Preset scans */}
      {!imagePreview && !cameraActive && (
        <div className="mt-6 border-t border-[#E5E2D9] pt-5">
          <span className="text-[10px] font-bold text-[#8A8A70] uppercase tracking-widest block mb-3.5 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-[#5A5A40] animate-pulse" />
            Test Chef presets (Click to scan instantly)
          </span>
          <div className="grid grid-cols-3 gap-3">
            {PRESET_SCANS.map((preset, i) => (
              <button
                key={i}
                onClick={() => handlePresetSelect(preset)}
                className="group flex flex-col text-left border border-[#E5E2D9] hover:border-[#5A5A40] rounded-2xl p-2 bg-white hover:bg-[#F9F9F6] transition-all overflow-hidden cursor-pointer shadow-sm"
              >
                <img
                  src={preset.image}
                  alt={preset.name}
                  referrerPolicy="no-referrer"
                  className="w-full aspect-[4/3] object-cover rounded-xl mb-2 group-hover:scale-105 transition-transform duration-300"
                />
                <span className="font-serif font-bold text-[#5A5A40] text-xs truncate block w-full leading-tight">
                  {preset.name}
                </span>
                <span className="text-[10px] text-[#8A8A70] line-clamp-1 mt-0.5">
                  {preset.description}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
