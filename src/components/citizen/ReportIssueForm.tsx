import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { IssueCategory, SeverityLevel, PriorityLevel, CivicIssue, AIDetectionResult } from '../../types';
import { analyzeIssueImage, AI_CONFIDENCE_THRESHOLD, ModelUnavailableError } from '../../utils/aiSimulator';
import { DEFAULT_AVATAR_ANONYMOUS } from '../../utils/avatarUtils';
import { scanImageForLocationTag, ImageLocationTagResult } from '../../utils/locationScanner';
import {
  UploadCloud,
  Camera,
  MapPin,
  Send,
  X,
  FileText,
  AlertTriangle,
  Building2,
  CheckCircle2,
  Image as ImageIcon,
  Sparkles,
  EyeOff,
  ShieldCheck,
  Compass,
  Navigation
} from 'lucide-react';

const CATEGORY_OPTIONS: { id: IssueCategory; label: string; department: string; defaultSeverity: SeverityLevel }[] = [
  { id: 'fallen_tree', label: 'Fallen Tree / Road Block', department: 'Parks & Forestry Department', defaultSeverity: 'high' },
  { id: 'pothole', label: 'Pothole & Surface Damage', department: 'Roads & Infrastructure', defaultSeverity: 'high' },
  { id: 'garbage', label: 'Uncollected Garbage / Dump', department: 'Solid Waste Management', defaultSeverity: 'medium' },
  { id: 'water_leak', label: 'Water Leakage / Pipe Burst', department: 'Water Supply & Sewage (MWSSB)', defaultSeverity: 'high' },
  { id: 'manhole', label: 'Open Drain / Uncovered Manhole', department: 'Water Supply & Sewage (MWSSB)', defaultSeverity: 'critical' },
  { id: 'streetlight', label: 'Streetlight Outage', department: 'Electricity & Lighting (TANGEDCO)', defaultSeverity: 'medium' },
  { id: 'electrical_hazard', label: 'Exposed Electrical Wires', department: 'Electricity & Lighting (TANGEDCO)', defaultSeverity: 'critical' },
  { id: 'drainage', label: 'Drainage Overflow', department: 'Water Supply & Sewage (MWSSB)', defaultSeverity: 'high' },
  { id: 'traffic_signal', label: 'Traffic Signal Issue', department: 'Traffic & Infrastructure', defaultSeverity: 'high' }
];

export const ReportIssueForm: React.FC = () => {
  const { addIssue, user, setPortalView, showToast } = useApp();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // User uploaded photo state - ONLY user uploaded photo will be displayed!
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);

  // Form Fields - empty initially until photo is uploaded & auto-detected!
  const [category, setCategory] = useState<IssueCategory | ''>('');
  const [severity, setSeverity] = useState<SeverityLevel | ''>('');
  const [department, setDepartment] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [address, setAddress] = useState<string>('450 2nd Avenue, Anna Nagar East, Ward 82');
  const [isAnonymous, setIsAnonymous] = useState<boolean>(true);

  // Location Tag AI Scan State
  const [locationTagResult, setLocationTagResult] = useState<ImageLocationTagResult | null>(null);
  const [isScanningLocation, setIsScanningLocation] = useState<boolean>(false);

  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);

  // AI classification result for the current photo
  // 'confident'  -> model is at least AI_CONFIDENCE_THRESHOLD% sure, form auto-filled
  // 'low_confidence' / 'unavailable' -> citizen must choose the category manually
  const [aiResult, setAiResult] = useState<AIDetectionResult | null>(null);
  const [aiStatus, setAiStatus] = useState<'idle' | 'confident' | 'low_confidence' | 'unavailable'>('idle');
  const [aiErrorMessage, setAiErrorMessage] = useState<string>('');
  const needsManualCategory = aiStatus === 'low_confidence' || aiStatus === 'unavailable';

  // Each new photo gets a number, so a slow result from an older photo cannot overwrite a newer one
  const analysisRunRef = useRef(0);

  const resetDetectedFields = () => {
    setLocationTagResult(null);
    setAiResult(null);
    setAiStatus('idle');
    setAiErrorMessage('');
    setCategory('');
    setSeverity('');
    setDepartment('');
    setTitle('');
    setDescription('');
    setAddress(''); // filled again from the new photo's GPS
  };

  // Check the photo's GPS location, then classify it with the AI model
  const runSmartAutoDetect = async (
    dataUrl: string,
    fileObj?: File,
    isCameraSnap: boolean = false,
    liveCoords?: { latitude: number; longitude: number }
  ) => {
    const runId = ++analysisRunRef.current;
    resetDetectedFields();
    setSelectedImage(dataUrl);
    setIsScanningLocation(true);

    // 1. Location check: photos without real GPS coordinates are blocked
    const locResult = await scanImageForLocationTag(dataUrl, fileObj, isCameraSnap, liveCoords);
    if (runId !== analysisRunRef.current) return;
    setLocationTagResult(locResult);
    setIsScanningLocation(false);

    if (!locResult.hasLocationTag) {
      showToast(`🚫 ${locResult.errorMessage || 'Photo has no GPS location.'}`, 'error');
      return; // no need to classify a photo that cannot be submitted
    }
    if (locResult.formattedAddress) {
      setAddress(locResult.formattedAddress);
    }

    // 2. Classify the photo with the Teachable Machine model
    setIsAnalyzing(true);
    try {
      const result = await analyzeIssueImage(dataUrl);
      if (runId !== analysisRunRef.current) return;
      setAiResult(result);

      if (result.confidenceScore >= AI_CONFIDENCE_THRESHOLD) {
        setAiStatus('confident');
        setCategory(result.category);
        setSeverity(result.severity);
        setDepartment(result.suggestedDepartment);
        setTitle(result.detectedIssue);
        setDescription(result.summary);
        showToast(`✨ AI detected: ${result.detectedIssue} (${result.confidenceScore}% confidence)`, 'success');
      } else {
        setAiStatus('low_confidence');
        showToast(`AI is only ${result.confidenceScore}% sure. Please choose the issue category.`, 'warning');
      }
    } catch (err) {
      if (runId !== analysisRunRef.current) return;
      console.error('AI classification error:', err);
      setAiStatus('unavailable');
      setAiErrorMessage(
        err instanceof ModelUnavailableError ? err.message : 'The AI could not analyse this photo.'
      );
      showToast('AI auto-detect is unavailable. Please choose the issue category.', 'warning');
    } finally {
      if (runId === analysisRunRef.current) setIsAnalyzing(false);
    }
  };

  // Handle category change manually if user chooses to override
  const handleCategoryChange = (newCat: IssueCategory) => {
    setCategory(newCat);
    if (aiStatus === 'low_confidence' || aiStatus === 'unavailable') {
      setDescription((prev) => prev || `${CATEGORY_OPTIONS.find((c) => c.id === newCat)?.label || 'Civic issue'} reported by a citizen.`);
    }
    const catObj = CATEGORY_OPTIONS.find((c) => c.id === newCat);
    if (catObj) {
      setDepartment(catObj.department);
      setSeverity(catObj.defaultSeverity);
      if (!title || title.includes('Report') || title.includes('Obstruction') || title.includes('Hazard')) {
        setTitle(`${catObj.label} Report`);
      }
    }
  };

  // Cleanup camera stream when component unmounts
  useEffect(() => {
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [cameraStream]);

  // Handle Upload Photo from device file selector
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const dataUrl = event.target.result as string;
          runSmartAutoDetect(dataUrl, file);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Start Live Webcam Stream
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      setCameraStream(stream);
      setIsCameraActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error('Camera access error:', err);
      showToast('Camera access permission denied or no webcam found on device.', 'warning');
    }
  };

  // Stop Camera Stream
  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach((track) => track.stop());
      setCameraStream(null);
    }
    setIsCameraActive(false);
  };

  // Capture Live Photo from Webcam Viewfinder with Live GPS Location Tag
  const captureCameraPhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;

      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const capturedDataUrl = canvas.toDataURL('image/jpeg', 0.9);
        stopCamera();

        // Real device GPS only. If it fails, no coordinates are passed and the photo is blocked.
        if ('geolocation' in navigator) {
          showToast('Getting your GPS location...', 'info');
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              runSmartAutoDetect(capturedDataUrl, undefined, true, {
                latitude: pos.coords.latitude,
                longitude: pos.coords.longitude
              });
            },
            () => {
              runSmartAutoDetect(capturedDataUrl, undefined, true);
            },
            { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
          );
        } else {
          runSmartAutoDetect(capturedDataUrl, undefined, true);
        }
      }
    }
  };

  // Geolocation lookup helper
  const handleGetCurrentLocation = () => {
    if ('geolocation' in navigator) {
      showToast('Fetching GPS coordinates...', 'info');
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setAddress(`Lat: ${latitude.toFixed(5)}, Lng: ${longitude.toFixed(5)}`);
          showToast('Location updated from device GPS!', 'success');
        },
        () => {
          showToast('Could not retrieve precise location. Using default address.', 'warning');
        }
      );
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedImage) {
      showToast('Please upload or snap a photo of the hazard before submitting.', 'warning');
      return;
    }

    if (
      !locationTagResult?.hasLocationTag ||
      locationTagResult.latitude === undefined ||
      locationTagResult.longitude === undefined
    ) {
      showToast('⛔ Upload Blocked: Photo must contain real GPS location data!', 'error');
      return;
    }

    if (!category) {
      showToast('Please choose the issue category before submitting.', 'warning');
      return;
    }

    const finalCategory: IssueCategory = category;
    const finalSeverity: SeverityLevel =
      severity || CATEGORY_OPTIONS.find((c) => c.id === finalCategory)?.defaultSeverity || 'medium';
    const finalDept = department || CATEGORY_OPTIONS.find((c) => c.id === finalCategory)?.department || '';

    let priority: PriorityLevel = 'P3';
    if (finalSeverity === 'critical') priority = 'P1';
    else if (finalSeverity === 'high') priority = 'P2';
    else if (finalSeverity === 'low') priority = 'P4';

    const finalTitle = title || `${CATEGORY_OPTIONS.find((c) => c.id === finalCategory)?.label || 'Civic Hazard'} Report`;

    const finalCitizenName = isAnonymous ? 'Anonymous Citizen' : user.name;
    const finalCitizenAvatar = isAnonymous ? DEFAULT_AVATAR_ANONYMOUS : user.avatar;
    const finalActorName = isAnonymous ? 'Anonymous Citizen' : user.name;

    const newIssue: CivicIssue = {
      id: `ISS-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      title: finalTitle,
      description: description || 'Civic hazard reported by resident.',
      category: finalCategory,
      severity: finalSeverity,
      priority,
      status: 'submitted',
      department: finalDept,
      ward: user.ward || 'Ward 82 - Anna Nagar',
      address,
      // Real coordinates from the photo's EXIF GPS or the device GPS (never random)
      lat: locationTagResult.latitude,
      lng: locationTagResult.longitude,
      photoUrl: selectedImage,
      // What the AI model predicted, with its real confidence (kept even if the citizen changed the category)
      aiDetection: aiResult ?? undefined,
      citizenId: user.id,
      citizenName: finalCitizenName,
      citizenAvatar: finalCitizenAvatar,
      isAnonymous,
      upvotes: 1,
      upvotedByMe: true,
      comments: [],
      timeline: [
        {
          id: Date.now().toString(),
          status: 'submitted',
          title: 'Report Submitted',
          description: isAnonymous ? 'Anonymous report filed with photo evidence.' : 'Report filed with photo evidence & auto-detected parameters.',
          timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
          actorName: finalActorName,
          actorRole: 'Citizen'
        }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      verificationScore: 100
    };

    addIssue(newIssue);
    showToast('Civic issue complaint filed successfully!', 'success');
    setPortalView('citizen_my_reports');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Hidden File Input & Canvas for Snapshot */}
      <input
        type="file"
        ref={fileInputRef}
        accept="image/*"
        onChange={handleFileUpload}
        className="hidden"
      />
      <canvas ref={canvasRef} className="hidden" />

      {/* Header Title */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-teal-500/10 text-teal-600 dark:text-teal-400 rounded-full text-xs font-bold border border-teal-500/20">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Smart Auto-Fill Citizen Portal</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
          Report a Civic Issue
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Upload your photo. Our system will analyze your picture and auto-fill the category, department, severity, and description!
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Image Upload & Live Preview */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <ImageIcon className="w-4 h-4 text-blue-500" />
              <span>Issue Evidence Photo</span>
            </label>
            <span className="text-[11px] text-slate-400">Select file or take photo</span>
          </div>

          {/* Upload & Camera Action Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="py-3.5 px-4 rounded-xl border-2 border-dashed border-blue-500 bg-blue-50/50 dark:bg-blue-950/30 hover:bg-blue-100/50 text-blue-600 dark:text-blue-400 font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-sm"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Upload Photo File</span>
            </button>

            {!isCameraActive ? (
              <button
                type="button"
                onClick={startCamera}
                className="py-3.5 px-4 rounded-xl border-2 border-dashed border-teal-500 bg-teal-50/50 dark:bg-teal-950/30 hover:bg-teal-100/50 text-teal-600 dark:text-teal-400 font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-sm"
              >
                <Camera className="w-4 h-4" />
                <span>Open Camera</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={stopCamera}
                className="py-3.5 px-4 rounded-xl border-2 border-red-500 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 font-bold text-xs flex items-center justify-center gap-2 transition-all"
              >
                <X className="w-4 h-4" />
                <span>Close Camera</span>
              </button>
            )}
          </div>

          {/* Camera Viewfinder OR Uploaded Image OR Upload Dropzone Placeholder */}
          {isCameraActive ? (
            <div className="relative rounded-2xl bg-slate-950 border-2 border-teal-500 overflow-hidden h-80 shadow-xl flex flex-col items-center justify-center">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-4 inset-x-4 flex justify-center gap-3 z-20">
                <button
                  type="button"
                  onClick={captureCameraPhoto}
                  className="px-6 py-2.5 bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-400 hover:to-blue-500 text-white rounded-full font-bold text-xs shadow-lg flex items-center gap-2"
                >
                  <Camera className="w-4 h-4" />
                  <span>Snap Photo</span>
                </button>
              </div>
            </div>
          ) : selectedImage ? (
            <div className="relative rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden h-80 shadow-xl flex items-center justify-center group">
              <img src={selectedImage} alt="Uploaded Issue Evidence" className="w-full h-full object-cover" />

              {/* Scanning Overlay Animation when Analyzing */}
              {isAnalyzing ? (
                <div className="absolute inset-0 bg-blue-950/40 backdrop-blur-[2px] flex flex-col items-center justify-center gap-2">
                  <Sparkles className="w-6 h-6 text-teal-400 animate-spin" />
                  <span className="px-3 py-1 bg-slate-950/90 text-teal-400 font-bold text-xs rounded-full border border-teal-500/40">
                    {isScanningLocation ? 'Checking photo GPS location...' : 'AI model analysing photo...'}
                  </span>
                </div>
              ) : aiStatus === 'confident' ? (
                <div className="absolute top-3 right-3 px-3 py-1 bg-slate-950/80 backdrop-blur-md text-emerald-400 text-xs font-bold rounded-xl border border-emerald-500/30 flex items-center gap-1.5 shadow-md">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Photo & Details Detected</span>
                </div>
              ) : null}

              <button
                type="button"
                onClick={() => {
                  analysisRunRef.current++; // ignore any result still in progress
                  setSelectedImage('');
                  setIsAnalyzing(false);
                  setIsScanningLocation(false);
                  resetDetectedFields();
                }}
                className="absolute bottom-3 right-3 px-3 py-1.5 bg-red-600/90 hover:bg-red-600 text-white text-xs font-bold rounded-xl shadow-lg flex items-center gap-1 opacity-90 transition-opacity"
              >
                <X className="w-3.5 h-3.5" />
                <span>Remove Photo</span>
              </button>
            </div>
          ) : (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 hover:bg-blue-50/50 dark:hover:bg-slate-800/60 h-80 flex flex-col items-center justify-center p-6 text-center cursor-pointer transition-all space-y-3 group"
            >
              <div className="p-4 rounded-full bg-blue-500/10 text-blue-500 group-hover:scale-110 transition-transform">
                <UploadCloud className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-extrabold text-slate-800 dark:text-slate-200">
                  Upload Location-Tagged Photo
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs">
                  Upload a photo taken with location turned on (GPS in EXIF), or use the camera. The AI model will identify the issue and fill in the form.
                </p>
              </div>
            </div>
          )}

          {/* AI Location Tag Verification Result Card */}
          {selectedImage && locationTagResult && (
            <div className={`p-4 rounded-2xl border text-xs transition-all space-y-2 ${
              locationTagResult.hasLocationTag
                ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-800 dark:text-emerald-300'
                : 'bg-rose-500/10 border-rose-500/40 text-rose-800 dark:text-rose-300'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold">
                  {locationTagResult.hasLocationTag ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>📍 GPS Location Verified</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                      <span>🚫 Upload Blocked: No Location Tag</span>
                    </>
                  )}
                </div>
                <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                  locationTagResult.hasLocationTag
                    ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                    : 'bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/30'
                }`}>
                  {locationTagResult.hasLocationTag ? 'Location Allowed' : 'Submission Blocked'}
                </span>
              </div>

              {locationTagResult.hasLocationTag ? (
                <div className="text-[11px] leading-relaxed space-y-1">
                  <p className="font-semibold">
                    GPS Coordinates: <strong>Lat {locationTagResult.latitude?.toFixed(5)}, Lng {locationTagResult.longitude?.toFixed(5)}</strong>
                  </p>
                  <p className="text-slate-500 dark:text-slate-400 text-[10px]">
                    Source: {locationTagResult.locationSource === 'live_camera_gps' ? 'Live device GPS (camera snap)' : 'Photo EXIF GPS metadata'}
                  </p>
                </div>
              ) : (
                <div className="text-[11px] leading-relaxed space-y-1">
                  <p>{locationTagResult.errorMessage}</p>
                  <p className="text-[10px] opacity-80">
                    Only photos with real GPS coordinates are accepted, to prevent fake or spam reports.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* AI Classification Result Card */}
          {selectedImage && aiStatus !== 'idle' && !isAnalyzing && (
            <div className={`p-4 rounded-2xl border text-xs space-y-2 ${
              aiStatus === 'confident'
                ? 'bg-blue-500/10 border-blue-500/40 text-blue-900 dark:text-blue-200'
                : 'bg-amber-500/10 border-amber-500/40 text-amber-900 dark:text-amber-200'
            }`}>
              <div className="flex items-center gap-2 font-bold">
                {aiStatus === 'confident' ? (
                  <Sparkles className="w-4 h-4 text-blue-500 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                )}
                <span>
                  {aiStatus === 'confident' && 'AI Image Model Result'}
                  {aiStatus === 'low_confidence' && 'AI is not sure: please choose the category'}
                  {aiStatus === 'unavailable' && 'AI unavailable: please choose the category'}
                </span>
              </div>

              {aiResult && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span>
                      {aiStatus === 'confident' ? 'Detected' : 'Best guess'}: <strong>{aiResult.detectedIssue}</strong>
                    </span>
                    <span className="font-extrabold">{aiResult.confidenceScore}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${aiStatus === 'confident' ? 'bg-blue-500' : 'bg-amber-500'}`}
                      style={{ width: `${Math.min(100, aiResult.confidenceScore)}%` }}
                    />
                  </div>
                  <p className="text-[10px] opacity-80">
                    {aiStatus === 'confident'
                      ? `Confidence is at least ${AI_CONFIDENCE_THRESHOLD}%, so the form was filled in automatically. You can still change it.`
                      : `Confidence is below ${AI_CONFIDENCE_THRESHOLD}%, so nothing was auto-filled. Select the correct category in the form.`}
                  </p>
                </div>
              )}

              {aiStatus === 'unavailable' && <p className="text-[11px]">{aiErrorMessage}</p>}
            </div>
          )}
        </div>

        {/* Right Column: Complaint Details Form (Auto-Filled upon Photo Upload) */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Category Dropdown (Auto-filled) */}
          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
              <span>Select Issue Category <span className="text-red-500">*</span></span>
              {isAnalyzing && <span className="text-[10px] text-teal-400 animate-pulse font-bold">Auto-detecting...</span>}
              {!isAnalyzing && needsManualCategory && !category && (
                <span className="text-[10px] text-amber-500 font-bold">Please choose manually</span>
              )}
            </label>
            <select
              value={category}
              required
              onChange={(e) => handleCategoryChange(e.target.value as IssueCategory)}
              className={`w-full px-4 py-3 rounded-xl border bg-white dark:bg-slate-900 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
                needsManualCategory && !category
                  ? 'border-amber-500 ring-2 ring-amber-500/40'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <option value="" disabled>-- Select Issue Category (or upload photo for AI auto-fill) --</option>
              {CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Severity & Department Grid (Auto-filled) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                <span>Severity Level</span>
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as SeverityLevel)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="" disabled>-- Select Severity Level --</option>
                <option value="low">Low - Minor nuisance</option>
                <option value="medium">Medium - Standard issue</option>
                <option value="high">High - Serious hazard</option>
                <option value="critical">Critical - Immediate Emergency</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-blue-500" />
                <span>Target Department</span>
              </label>
              <input
                type="text"
                value={department}
                placeholder="e.g. Roads & Infrastructure"
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Complaint Title (Auto-filled) */}
          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Complaint Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Fallen tree blocking main roadway"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Address & GPS */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Address & GPS Location <span className="text-red-500">*</span>
              </label>
              <button
                type="button"
                onClick={handleGetCurrentLocation}
                className="text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline"
              >
                + Get GPS Location
              </button>
            </div>
            <div className="relative">
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <MapPin className="w-4 h-4 text-blue-500 absolute left-3.5 top-3.5" />
            </div>
          </div>

          {/* Description (Auto-filled) */}
          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Detailed Description <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the hazard location, size, and any immediate risks..."
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Anonymous Reporting Privacy Card */}
          <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-teal-500/10 text-teal-500 border border-teal-500/20">
                <EyeOff className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <span>Report Anonymously</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-teal-500/10 text-teal-500 border border-teal-500/20">
                    Privacy Shield Active
                  </span>
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Your identity is protected. Your name and photo will appear as 'Anonymous Citizen'.
                </p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-500"></div>
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isAnalyzing || isScanningLocation || !selectedImage || !locationTagResult?.hasLocationTag || !category}
            className={`w-full py-4 rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 transition-all ${
              !selectedImage || !locationTagResult?.hasLocationTag || !category
                ? 'bg-slate-300 dark:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-not-allowed border border-slate-300 dark:border-slate-700'
                : 'bg-gradient-to-r from-blue-600 to-teal-500 hover:from-blue-500 hover:to-teal-400 text-white shadow-xl shadow-blue-500/20'
            }`}
          >
            <Send className="w-4 h-4" />
            <span>
              {!selectedImage
                ? 'Upload Location-Tagged Photo First'
                : !locationTagResult?.hasLocationTag
                ? '🚫 Blocked: No GPS Location in Photo'
                : isAnalyzing
                ? 'AI is analysing the photo...'
                : !category
                ? 'Choose the Issue Category First'
                : 'Submit Complaint to Smart City Registry'}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
};
