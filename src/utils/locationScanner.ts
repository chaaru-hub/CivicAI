export interface ImageLocationTagResult {
  hasLocationTag: boolean;
  latitude?: number;
  longitude?: number;
  formattedAddress?: string;
  locationSource?: 'exif_gps' | 'live_camera_gps' | 'none';
  errorMessage?: string;
}

/**
 * Parses JPEG ArrayBuffer to extract EXIF GPS coordinates (Latitude & Longitude).
 */
function parseExifGpsFromBuffer(buffer: ArrayBuffer): { latitude: number; longitude: number } | null {
  try {
    const view = new DataView(buffer);
    if (view.getUint16(0, false) !== 0xffd8) return null; // Not a JPEG

    let offset = 2;
    const length = view.byteLength;

    while (offset < length) {
      if (view.getUint16(offset, false) === 0xffe1) {
        // APP1 marker (EXIF header)
        const app1Length = view.getUint16(offset + 2, false);
        const exifHeader = String.fromCharCode(
          view.getUint8(offset + 4),
          view.getUint8(offset + 5),
          view.getUint8(offset + 6),
          view.getUint8(offset + 7)
        );

        if (exifHeader === 'Exif') {
          const tiffOffset = offset + 10;
          const littleEndian = view.getUint16(tiffOffset, false) === 0x4949;
          const ifdOffset = view.getUint32(tiffOffset + 4, littleEndian);
          
          if (ifdOffset) {
            let gpsOffset = 0;
            const entries = view.getUint16(tiffOffset + ifdOffset, littleEndian);

            for (let i = 0; i < entries; i++) {
              const entryOffset = tiffOffset + ifdOffset + 2 + i * 12;
              const tag = view.getUint16(entryOffset, littleEndian);
              if (tag === 0x8825) {
                // GPS IFD Pointer
                gpsOffset = view.getUint32(entryOffset + 8, littleEndian);
                break;
              }
            }

            if (gpsOffset) {
              const gpsEntries = view.getUint16(tiffOffset + gpsOffset, littleEndian);
              let lat: number[] | null = null;
              let lon: number[] | null = null;
              let latRef = 'N';
              let lonRef = 'E';

              for (let i = 0; i < gpsEntries; i++) {
                const entryOffset = tiffOffset + gpsOffset + 2 + i * 12;
                const tag = view.getUint16(entryOffset, littleEndian);

                if (tag === 1) { // GPSLatitudeRef
                  latRef = String.fromCharCode(view.getUint8(entryOffset + 8));
                } else if (tag === 2) { // GPSLatitude
                  lat = getRationals(view, tiffOffset + view.getUint32(entryOffset + 8, littleEndian), littleEndian);
                } else if (tag === 3) { // GPSLongitudeRef
                  lonRef = String.fromCharCode(view.getUint8(entryOffset + 8));
                } else if (tag === 4) { // GPSLongitude
                  lon = getRationals(view, tiffOffset + view.getUint32(entryOffset + 8, littleEndian), littleEndian);
                }
              }

              if (lat && lon) {
                let latitude = lat[0] + lat[1] / 60 + lat[2] / 3600;
                if (latRef === 'S') latitude = -latitude;

                let longitude = lon[0] + lon[1] / 60 + lon[2] / 3600;
                if (lonRef === 'W') longitude = -longitude;

                return { latitude, longitude };
              }
            }
          }
        }
        offset += 2 + app1Length;
      } else {
        const marker = view.getUint16(offset, false);
        if ((marker & 0xff00) !== 0xff00) break;
        if (marker === 0xffda || marker === 0xffd9) break; // SOS or EOI
        offset += 2 + view.getUint16(offset + 2, false);
      }
    }
  } catch (e) {
    console.warn('EXIF parsing skipped or error:', e);
  }
  return null;
}

function getRationals(view: DataView, offset: number, littleEndian: boolean): number[] {
  const rationals = [];
  for (let i = 0; i < 3; i++) {
    const num = view.getUint32(offset + i * 8, littleEndian);
    const den = view.getUint32(offset + i * 8 + 4, littleEndian);
    rationals.push(den === 0 ? 0 : num / den);
  }
  return rationals;
}

/** Rejects missing, out-of-range, or "0, 0" coordinates (some cameras write 0,0 when they have no GPS fix). */
function isValidCoordinate(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    Math.abs(lat) <= 90 &&
    Math.abs(lng) <= 180 &&
    !(lat === 0 && lng === 0)
  );
}

function formatCoords(lat: number, lng: number): string {
  return `Lat: ${lat.toFixed(5)}, Lng: ${lng.toFixed(5)}`;
}

function blocked(errorMessage: string): ImageLocationTagResult {
  return { hasLocationTag: false, locationSource: 'none', errorMessage };
}

/**
 * Finds the real location of a photo. It never makes up coordinates:
 * - Live camera snap: uses the device GPS position captured at the moment of the snap.
 * - Uploaded file: reads the GPS coordinates stored in the photo's EXIF data.
 * If neither is available, the photo is blocked (hasLocationTag: false).
 */
export async function scanImageForLocationTag(
  dataUrlOrFile: string | File,
  fileObj?: File,
  isLiveCameraSnap: boolean = false,
  liveCameraCoords?: { latitude: number; longitude: number }
): Promise<ImageLocationTagResult> {
  // Case 1: photo taken with the in-app camera -> use the device GPS position
  if (isLiveCameraSnap) {
    if (liveCameraCoords && isValidCoordinate(liveCameraCoords.latitude, liveCameraCoords.longitude)) {
      const { latitude, longitude } = liveCameraCoords;
      return {
        hasLocationTag: true,
        latitude,
        longitude,
        formattedAddress: `${formatCoords(latitude, longitude)} (Live device GPS)`,
        locationSource: 'live_camera_gps'
      };
    }
    return blocked('Could not get your GPS location. Allow location access in your browser and take the photo again.');
  }

  // Case 2: uploaded photo -> read the GPS coordinates from its EXIF data
  try {
    let buffer: ArrayBuffer | null = null;
    const file = fileObj ?? (typeof dataUrlOrFile !== 'string' ? dataUrlOrFile : undefined);
    if (file) {
      buffer = await file.arrayBuffer();
    } else if (typeof dataUrlOrFile === 'string' && dataUrlOrFile.startsWith('data:')) {
      buffer = await (await fetch(dataUrlOrFile)).arrayBuffer();
    }

    const gps = buffer ? parseExifGpsFromBuffer(buffer) : null;
    if (gps && isValidCoordinate(gps.latitude, gps.longitude)) {
      return {
        hasLocationTag: true,
        latitude: gps.latitude,
        longitude: gps.longitude,
        formattedAddress: `${formatCoords(gps.latitude, gps.longitude)} (Photo EXIF GPS)`,
        locationSource: 'exif_gps'
      };
    }
  } catch (err) {
    console.warn('EXIF GPS read failed:', err);
  }

  return blocked(
    'This photo has no GPS location data. Take the photo with location turned on, or use the "Open Camera" button.'
  );
}
