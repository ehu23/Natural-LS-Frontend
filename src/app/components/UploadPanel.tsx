"use client";
import React, { useRef } from "react";
import { API_BASE } from "../api";

type Props = {
  onUploadAccepted: (uploadId: string) => void;
  setUploadStatus: (s: string) => void;
  setProgressPct: (p: number | null) => void;
  progressPct: number | null;
};

export default function UploadPanel({
  onUploadAccepted,
  setUploadStatus,
  setProgressPct,
  progressPct,
}: Props) {
  const fileRef = useRef<HTMLInputElement | null>(null);

  function handleUpload() {
    const file = fileRef.current?.files?.[0];
    if (!file) {
      alert("Please pick a video file.");
      return;
    }
    setUploadStatus("Uploading...");
    setProgressPct(0);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API_BASE}/upload`, true);

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) {
        const pct = Math.round((ev.loaded / ev.total) * 100);
        setProgressPct(pct);
        setUploadStatus(`Uploading... ${pct}%`);
      }
    };

    xhr.onload = () => {
      setProgressPct(null);
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const resp = JSON.parse(xhr.responseText);
          onUploadAccepted(resp.upload_id);
        } catch (e) {
          console.error("Parse Upload Response: ", e);
          setUploadStatus("Upload succeeded but response is invalid");
        }
      } else {
        console.error("Upload failed", xhr.status, xhr.responseText);
        setUploadStatus("Upload failed");
      }
    };

    xhr.onerror = () => {
      setUploadStatus("Network Error during upload!");
      setProgressPct(null);
    };

    const form = new FormData();
    form.append("file", file, file.name);
    xhr.send(form);
  }

  return (
    <div className="card bg-base-100 border shadow-sm">
      <div className="card-body">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="card-title text-2xl drop-shadow-[0_1px_2px_rgba(0,0,0,2)]">
              Upload that VIDEO
            </h3>
            <p className="text-sm text-gray-500">
              Choose a video (≤ 5 minutes). We'll process it and create
              searchable segments.
            </p>
          </div>
        </div>

        <div className="flex gap-3 mt-4">
          <input
            ref={fileRef}
            type="file"
            accept="video/*"
            className="file-input file-input-bordered w-full max-w-xs bg-base-100/90 transition-colors duration-200 ease-in-out border-indigo-300 hover:border-indigo-400 hover:bg-base-100/80 file:transition-colors file:duration-200 file:ease-in-out hover:file:bg-indigo-300 hover:file:border-indigo-400"
          />
          <button
            onClick={handleUpload}
            className="bg-blue-500 hover:bg-indigo-300 border-indigo-400 btn btn-primary"
          >
            UPLOAD
          </button>
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">Upload %: </div>
            <div className="text-sm text-gray-400">
              {progressPct != null ? `${progressPct}%` : ""}
            </div>
          </div>

          <div className="w-full bg-gray-200 rounded h-2 mt-3 overflow-hidden">
            <div
              style={{ width: progressPct ? `${progressPct}%` : "0%" }}
              className="h-2 bg-gradient-to-r from-primary to-secondary transition-all"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
