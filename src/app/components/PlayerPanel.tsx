"use client";
import React from "react";

type Props = {
  videoUrl: string | null;
  uploadStatus: string;
};

export default function PlayerPanel({ videoUrl, uploadStatus }: Props) {
  return (
    <div className="card bg-base-100 border shadow-sm">
      <div className="card-body">
        <h3 className="card-title text-2xl drop-shadow-[0_1px_2px_rgba(0,0,0,2)]">
          VIDEO Player
        </h3>
        <div className="text-sm text-gray-600 mb-3">{uploadStatus}</div>
        <div className="w-full bg-black rounded">
          {videoUrl ? (
            <video className="w-full" controls src={videoUrl} />
          ) : (
            <div className="p-12 text-center text-gray-400">
              No video loaded — upload and wait until processing completes.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
