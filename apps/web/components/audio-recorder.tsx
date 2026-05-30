"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { formatRecordingDuration } from "@jobbersoft/shared/audio";

type AudioRecorderProps = {
  maxMinutes: number;
  onRecordingChange: (file: File | null) => void;
  error?: string;
};

function pickMimeType(): string {
  const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"];
  for (const type of candidates) {
    if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(type)) {
      return type;
    }
  }
  return "audio/webm";
}

function extensionForMime(mime: string): string {
  if (mime.includes("ogg")) return "ogg";
  if (mime.includes("mp4")) return "m4a";
  return "webm";
}

export function AudioRecorder({ maxMinutes, onRecordingChange, error }: AudioRecorderProps) {
  const maxSeconds = maxMinutes * 60;
  const [status, setStatus] = useState<"idle" | "recording" | "recorded">("idle");
  const [seconds, setSeconds] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const mimeTypeRef = useRef("audio/webm");

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const resetRecording = useCallback(() => {
    clearTimer();
    mediaRecorderRef.current = null;
    chunksRef.current = [];
    stopStream();
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setSeconds(0);
    setStatus("idle");
    onRecordingChange(null);
  }, [clearTimer, onRecordingChange, previewUrl, stopStream]);

  useEffect(() => {
    return () => {
      clearTimer();
      stopStream();
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [clearTimer, previewUrl, stopStream]);

  async function startRecording() {
    setMicError(null);
    resetRecording();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = pickMimeType();
      mimeTypeRef.current = mimeType;
      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };

      recorder.onstop = () => {
        clearTimer();
        stopStream();
        const blob = new Blob(chunksRef.current, { type: mimeTypeRef.current });
        const ext = extensionForMime(mimeTypeRef.current);
        const file = new File([blob], `introduction.${ext}`, { type: mimeTypeRef.current });
        const url = URL.createObjectURL(blob);
        setPreviewUrl(url);
        setStatus("recorded");
        onRecordingChange(file);
      };

      recorder.start(250);
      setStatus("recording");
      setSeconds(0);

      timerRef.current = setInterval(() => {
        setSeconds((prev) => {
          const next = prev + 1;
          if (next >= maxSeconds) {
            stopRecording();
          }
          return next;
        });
      }, 1000);
    } catch {
      setMicError("Microphone access is required to record your audio introduction.");
    }
  }

  function stopRecording() {
    clearTimer();
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
    }
  }

  return (
    <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium text-slate-800">
          Record up to {maxMinutes} minute{maxMinutes === 1 ? "" : "s"}
        </p>
        <p className="font-mono text-sm text-slate-600">
          {formatRecordingDuration(seconds)} / {formatRecordingDuration(maxSeconds)}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {status !== "recording" && (
          <button
            type="button"
            onClick={startRecording}
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
          >
            {status === "recorded" ? "Re-record" : "Start recording"}
          </button>
        )}
        {status === "recording" && (
          <button
            type="button"
            onClick={stopRecording}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Stop
          </button>
        )}
        {status === "recorded" && (
          <button
            type="button"
            onClick={resetRecording}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-white"
          >
            Clear
          </button>
        )}
      </div>

      {status === "recording" && (
        <p className="text-xs text-slate-500">Recording… speak clearly into your microphone.</p>
      )}

      {previewUrl && status === "recorded" && (
        <audio controls src={previewUrl} className="w-full" />
      )}

      {micError && <p className="text-sm text-red-600">{micError}</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
