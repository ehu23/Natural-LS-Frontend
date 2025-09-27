"use client";
import React, { useState } from "react";
import ResultCard, { SearchResult } from "./ResultCard";
import { API_BASE } from "../api";

type Props = {
  uploadId: string | null;
  doSearch: (q: string) => Promise<SearchResult[] | []>;
  results: SearchResult[];
  seek: (t: number) => void;
};

export default function SearchPanel({
  uploadId,
  doSearch,
  results,
  seek,
}: Props) {
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);

  async function handleSearch() {
    if (!uploadId) {
      alert("No upload ready.");
      return;
    }
    if (!query.trim()) {
      alert("Please type a query.");
      return;
    }
    setSearching(true);
    await doSearch(query);
    setSearching(false);
  }

  return (
    <div className="card bg-base-100 border shadow-sm">
      <div className="card-body">
        <h3 className="card-title text-2xl drop-shadow-[0_1px_2px_rgba(0,0,0,2)]">
          Search to your heart's content
        </h3>
        <div className="flex gap-3">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleSearch();
              }
            }}
            className="input input-bordered flex-1"
            placeholder='e.g. "banana phone?"'
          />
          <button
            onClick={handleSearch}
            className="bg-blue-500 btn btn-primary hover:bg-indigo-300 border-indigo-400"
            disabled={searching}
          >
            {searching ? "Searching..." : "Search"}
          </button>
        </div>

        <div className="mt-4 space-y-3">
          {results.length === 0 ? (
            <div className="text-sm text-gray-500">No results yet.</div>
          ) : (
            results.map((r) => (
              <ResultCard key={r.id} r={r} apiBase={API_BASE} onSeek={seek} />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
