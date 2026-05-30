export const AUDIO_RECORDING_LENGTHS = [1, 2, 3] as const;
export type AudioRecordingLength = (typeof AUDIO_RECORDING_LENGTHS)[number];

export const AUDIO_INTRODUCTION_LABEL = "Record audio introduction";

export const DEFAULT_AUDIO_RECORDING_INSTRUCTIONS =
  "Please record a brief audio introduction. Share who you are, your relevant experience, and why you are interested in this role.";

export const ALLOWED_AUDIO_MIMES = [
  "audio/webm",
  "audio/ogg",
  "audio/mp4",
  "audio/mpeg",
  "audio/wav",
  "video/webm",
] as const;

const MB_PER_MINUTE = 2;

export function maxAudioBytesForMinutes(minutes: number): number {
  return minutes * MB_PER_MINUTE * 1024 * 1024;
}

function isAllowedAudioMime(mime: string, filename: string): boolean {
  const normalized = mime.toLowerCase().split(";")[0]?.trim() ?? "";
  if (ALLOWED_AUDIO_MIMES.includes(normalized as (typeof ALLOWED_AUDIO_MIMES)[number])) {
    return true;
  }
  const ext = filename.toLowerCase().split(".").pop();
  return ext === "webm" || ext === "ogg" || ext === "mp4" || ext === "m4a" || ext === "mp3" || ext === "wav";
}

export function validateAudioRecording(
  file: File | null | undefined,
  required: boolean,
  maxMinutes: number | null | undefined,
): { ok: true; value: File | null } | { ok: false; message: string } {
  if (!file || file.size === 0) {
    if (required) {
      return { ok: false, message: "Audio introduction recording is required" };
    }
    return { ok: true, value: null };
  }

  if (!isAllowedAudioMime(file.type, file.name)) {
    return { ok: false, message: "Upload a valid audio recording (WebM, OGG, MP4, MP3, or WAV)" };
  }

  const minutes = maxMinutes ?? 3;
  const maxBytes = maxAudioBytesForMinutes(minutes);
  if (file.size > maxBytes) {
    return {
      ok: false,
      message: `Audio file is too large for a ${minutes}-minute recording`,
    };
  }

  return { ok: true, value: file };
}

export function formatRecordingDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}
