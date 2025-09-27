"use client";
import React, { useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import UploadPanel from "./UploadPanel";
import PlayerPanel from "./PlayerPanel";
import SearchPanel from "./SearchPanel";
import { SearchResult } from "./ResultCard";
import { API_BASE } from "../api";

/**
 *  Top-level client component that holds shared state:
 *  - uploadId, videoUrl, uploadStatus, progressPct, etc
 *  and passes handlers/props into child panels.
 */

export default function VideoSearchClient() {
  const [uploadStatus, setUploadStatus] = useState<string>("No Upload yet!");
  const [progressPct, setProgressPct] = useState<number | null>(null);
  const [uploadId, setUploadId] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [readyUploadId, setReadyUploadId] = useState<string | null>(null);

  // Called by UploadPanel when an Upload is accepted
  function onUploadAccepted(uid: string) {
    setUploadId(uid);
    setUploadStatus("Processing started");
    pollUploadInfo(uid);
  }

  // Poll backend for /upload/{id}/info, every 2s until ready/failed, and sets videoUrl
  function pollUploadInfo(uid: string) {
    setUploadStatus("Processing... (polling)");
    let attempts = 0;
    const intervalMs = 2000;
    const maxAttempts = 200;
    const t = setInterval(async () => {
      attempts += 1;
      try {
        const res = await fetch(`${API_BASE}/upload/${uid}/info`);
        if (!res.ok) {
          setUploadStatus(`Failed to get upload info: ${res.statusText}`);
          clearInterval(t);
          return;
        }
        const data = await res.json();
        setUploadStatus(`Status: ${data.status}`);
        if (data.status === "ready" && data.video_url) {
          const full = data.video_url.startsWith("http")
            ? data.video_url
            : API_BASE + data.video_url;
          setVideoUrl(full);
        }
        if (data.status === "ready") {
          clearInterval(t);
          setReadyUploadId(uid);
          setUploadStatus("Processing complete. Video ready!");
        }
        if (data.status === "failed") {
          clearInterval(t);
          setUploadStatus("Processing failed on server.");
        }
      } catch (err) {
        console.error("Polling error: ", err);
        setUploadStatus("Error polling upload info.");
        clearInterval(t);
      }
      if (attempts >= maxAttempts) {
        clearInterval(t);
        setUploadStatus("Processing timed out.");
      }
    }, intervalMs);
  }

  // Called by SearchPanel with query. Performs fetch and returns results (Top 5)
  async function doSearch(q: string) {
    try {
      const res = await fetch(`${API_BASE}/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ upload_id: readyUploadId, query: q }),
      });
      if (!res.ok) {
        console.error("Search failed", await res.text());
        setUploadStatus(`Search failed: ${res.statusText}`);
        return [];
      }
      const data = await res.json();
      const got: SearchResult[] = data.results || [];
      setResults(got.slice(0, 5));
      return got;
    } catch (err) {
      console.error("Search error", err);
      setUploadStatus("Search error, check console for more info.");
      return [];
    }
  }

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <header className="flex items-center gap-3 mb-8">
        {/* Fun icon */}
        <Sparkles className="w-10 h-10 text-yellow-500 animate-pulse" />

        {/* Dynamic gradient text */}
        <h1 className="text-4xl font-extrabold bg-gradient-to-r from-blue-500 via-white-500 to-indigo-300 bg-clip-text text-transparent drop-shadow-[0_1.5px_1px_rgba(0,0,0,1)]">
          Natural-LS
        </h1>
        <div className="text-sm text-gray-500">
          Video Upload & Search — upload, ask, and jump to the right moment
        </div>
      </header>

      <UploadPanel
        onUploadAccepted={onUploadAccepted}
        setUploadStatus={setUploadStatus}
        setProgressPct={setProgressPct}
        progressPct={progressPct}
      />

      <div style={{ height: 10 }} />

      <PlayerPanel videoUrl={videoUrl} uploadStatus={uploadStatus} />

      <div style={{ height: 10 }} />

      <SearchPanel
        uploadId={readyUploadId}
        doSearch={doSearch}
        results={results}
        seek={(t) => {
          // Seek via DOM: find <video> element and set currentTime
          const v = document.querySelector("video");
          if (v) {
            try {
              (v as HTMLVideoElement).currentTime = Math.max(0, t);
              (v as HTMLVideoElement).play();
            } catch (e) {
              console.error("Seek failed...", e);
            }
          }
        }}
      />
    </div>
  );
}
