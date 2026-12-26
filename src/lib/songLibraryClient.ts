"use client";

import { useCallback, useEffect, useState } from "react";
import type { SongMeta } from "@/lib/getSongs";

/**
 * One shared copy of the song list for the pages that only need a few rows of
 * it (Setlist, Favourites). The library page seeds it, so moving between tabs
 * costs no extra download; opened directly, it is fetched once.
 */
let library: SongMeta[] | null = null;
let pending: Promise<SongMeta[]> | null = null;

export function seedSongLibrary(songs: SongMeta[]) {
  library = songs;
}

function loadSongLibrary(): Promise<SongMeta[]> {
  if (library) return Promise.resolve(library);
  pending ??= fetch("/api/library")
    .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
    .then((songs: SongMeta[]) => {
      library = songs;
      return songs;
    })
    .finally(() => {
      pending = null;
    });
  return pending;
}

export function useSongLibrary() {
  const [songs, setSongs] = useState<SongMeta[] | null>(library);
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => {
    loadSongLibrary().then(
      (next) => {
        setSongs(next);
        setFailed(false);
      },
      () => setFailed(true),
    );
  }, []);

  useEffect(load, [load]);

  return { songs, failed, retry: load };
}
