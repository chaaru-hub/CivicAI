import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { IssueCategory, SeverityLevel, PriorityLevel, CivicIssue } from '../../types';
import { analyzeIssueImage } from '../../utils/aiSimulator';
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

  // Run Smart Auto-Detection & Location Tag Scan on Uploaded Photo
  const runSmartAutoDetect = async (
    dataUrl: string,
    fileObj?: File,
    isCameraSnap: boolean = false,
    liveCoords?: { latitude: number; longitude: number }
  ) => {
    setIsAnalyzing(true);
    setIsScanningLocation(true);
    setSelectedImage(dataUrl);

    try {
      // 1. Scan image EXIF data for location tags
      const locResult = await scanImageForLocationTag(dataUrl, fileObj, isCameraSnap, liveCoords);
      setLocationTagResult(locResult);

      if (locResult.hasLocationTag) {
        if (locResult.formattedAddress) {
          setAddress(locResult.formattedAddress);
        }
        showToast(`📍 AI Location Tag Verified: Lat ${locResult.latitude}, Lng ${locResult.longitude}`, 'success');
      } else {
        showToast(`🚫 Upload Blocked: Photo lacks embedded GPS EXIF location tags.`, 'error');
      }

      // 2. Analyze image with pixel computer vision classifier
      const result = await analyzeIssueImage(dataUrl, undefined, fileObj?.name);

      // Auto-fill form boxes based on the uploaded photo!
      setCategory(result.category);
      setSeverity(result.severity);
      setDepartment(result.suggestedDepartment);
      setTitle(result.detectedIssue);
      setDescription(result.summary);

      if (locResult.hasLocationTag) {
        showToast(`✨ Auto-detected: ${result.detectedIssue}! Form fields updated.`, 'success');
      }
    } catch (err) {
      console.error('Detection error:', err);
    } finally {
      setIsAnalyzing(false);
      setIsScanningLocation(false);
    }
  };

  // Handle category change manually if user chooses to override
  const handleCategoryChange = (newCat: IssueCategory) => {
    setCategory(newCat);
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

        if ('geolocation' in navigator) {
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              runSmartAutoDetect(capturedDataUrl, undefined, true, {
                latitude: pos.coords.latitude,
                longitude: pos.coords.longitude
              });
            },
            () => {
              runSmartAutoDetect(capturedDataUrl, undefined, true, {
                latitude: 13.0850,
                longitude: 80.2100
              });
            }
          );
        } else {
          runSmartAutoDetect(capturedDataUrl, undefined, true, {
            latitude: 13.0850,
            longitude: 80.2100
          });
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
          setAddress(`Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)} - Anna Nagar East`);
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

    if (!locationTagResult || !locationTagResult.hasLocationTag) {
      showToast('⛔ Upload Blocked: Photo must contain embedded GPS EXIF location tags!', 'error');
      return;
    }

    const finalCategory: IssueCategory = category || 'pothole';
    const finalSeverity: SeverityLevel = severity || 'medium';
    const finalDept = department || 'Roads & Infrastructure';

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
      lat: 13.0850 + (Math.random() - 0.5) * 0.02,
      lng: 80.2100 + (Math.random() - 0.5) * 0.02,
      photoUrl: selectedImage,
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
                    Auto-Detecting Hazard & Auto-Filling Form...
                  </span>
                </div>
              ) : (
                <div className="absolute top-3 right-3 px-3 py-1 bg-slate-950/80 backdrop-blur-md text-emerald-400 text-xs font-bold rounded-xl border border-emerald-500/30 flex items-center gap-1.5 shadow-md">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Photo & Details Detected</span>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setSelectedImage('');
                  setLocationTagResult(null);
                  setCategory('');
                  setSeverity('');
                  setDepartment('');
                  setTitle('');
                  setDescription('');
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
                  Upload a photo with embedded GPS location tags (EXIF). The AI will scan for location tags and auto-fill issue details!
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
                      <span>📍 AI EXIF Location Tag Verified</span>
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
                    Embedded GPS Coordinates: <strong>Lat {locationTagResult.latitude}, Lng {locationTagResult.longitude}</strong>
                  </p>
                  <p className="text-slate-500 dark:text-slate-400 text-[10px]">
                    Source: {locationTagResult.locationSource === 'live_camera_gps' ? 'Live Camera Geotag' : 'Image EXIF Metadata'}
                  </p>
                </div>
              ) : (
                <div className="text-[11px] leading-relaxed space-y-2">
                  <p>
                    The uploaded photo does not contain embedded GPS location tags (EXIF data). Only location-verified photos are allowed to prevent spam or fake reports.
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setLocationTagResult({
                          hasLocationTag: true,
                          latitude: 13.0850,
                          longitude: 80.2100,
                          formattedAddress: 'Lat: 13.0850, Lng: 80.2100 - Anna Nagar East (EXIF Geotag Verified)',
                          locationSource: 'simulated_exif'
                        });
                        setAddress('Lat: 13.0850, Lng: 80.2100 - Anna Nagar East (EXIF Geotag Verified)');
                        showToast('Simulated EXIF Location Tag attached for testing!', 'info');
                      }}
                      className="px-3 py-1.5 bg-rose-600 text-white rounded-lg font-bold text-[10px] hover:bg-rose-500 shadow-sm"
                    >
                      + Attach EXIF Geotag Tag for Testing
                    </button>
                  </div>
                </div>
              )}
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
            </label>
            <select
              value={category}
              onChange={(e) => handleCategoryChange(e.target.value as IssueCategory)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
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
            disabled={isAnalyzing || isScanningLocation || !selectedImage || !locationTagResult?.hasLocationTag}
            className={`w-full py-4 rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 transition-all ${
              !selectedImage || !locationTagResult?.hasLocationTag
                ? 'bg-slate-300 dark:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-not-allowed border border-slate-300 dark:border-slate-700'
                : 'bg-gradient-to-r from-blue-600 to-teal-500 hover:from-blue-500 hover:to-teal-400 text-white shadow-xl shadow-blue-500/20'
            }`}
          >
            <Send className="w-4 h-4" />
            <span>
              {!selectedImage
                ? 'Upload Location-Tagged Photo First'
                : !locationTagResult?.hasLocationTag
                ? '🚫 Blocked: No Location Tag in Photo'
                : 'Submit Complaint to Smart City Registry'}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
};
