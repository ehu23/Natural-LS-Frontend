"use client";
import React from "react";

export type SearchResult = {
  id: string;
  upload_id: string;
  text: string;
  start_time: number;
  end_time: number;
  thumbnail_path?: string | null;
  score?: number | null;
};

type Props = {
  r: SearchResult;
  apiBase: string;
  onSeek: (t: number) => void;
};

export default function ResultCard({ r, apiBase, onSeek }: Props) {
  const thumbnail = r.thumbnail_path
    ? r.thumbnail_path.startsWith("http")
      ? r.thumbnail_path
      : apiBase + r.thumbnail_path
    : null;

  function fmtTime(s?: number | null) {
    if (s == null) return "--:--";
    const sec = Math.max(0, Math.floor(s));
    const mm = Math.floor(sec / 60)
      .toString()
      .padStart(2, "0");
    const ss = (sec % 60).toString().padStart(2, "0");
    return `${mm}:${ss}`;
  }

  return (
    <div className="flex gap-4 p-4 rounded-lg bg-neutral-50 border border-neutral-100 items-center">
      <div className="w-36 h-20 bg-gray-100 rounded overflow-hidden flex items-center justify-center">
        {thumbnail ? (
          <img
            src={thumbnail}
            alt="thumbnail"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="text-gray-400">No thumbnail</div>
        )}
      </div>

      <div className="flex-1">
        <div className="text-sm font-semibold text-neutral-800">
          {fmtTime(r.start_time)} — {fmtTime(r.end_time)}
        </div>
        <div className="text-gray-700 mt-2 text-sm">{r.text}</div>
      </div>

      <div className="flex flex-col gap-2 text-gray-700">
        <button
          className="btn btn-sm btn-outline"
          onClick={() => onSeek(r.start_time)}
        >
          Seek & Play
        </button>
        <button
          className="btn btn-sm btn-outline"
          onClick={() => navigator.clipboard?.writeText(fmtTime(r.start_time))}
        >
          Copy time
        </button>
      </div>
    </div>
  );
}
