import { useLiveQuery } from "dexie-react-hooks";
import { db } from "./storage";
import { useAppStore } from "../store/useAppStore";

export function useActiveArtistId(): string | undefined {
  const artists = useLiveQuery(() => db.artists.toArray()) ?? [];
  const selectedArtistId = useAppStore((s) => s.selectedArtistId);
  return selectedArtistId ?? artists[0]?.id;
}

export function useArtistLinks(artistId: string | undefined) {
  return useLiveQuery(async () => {
    if (!artistId) return [];
    return db.trackedLinks.where({ artistId }).toArray();
  }, [artistId]) ?? [];
}

export function useLinkSnapshots(linkIds: string[]) {
  const key = linkIds.slice().sort().join(",");
  return useLiveQuery(async () => {
    if (linkIds.length === 0) return [];
    return db.metricSnapshots.where("trackedLinkId").anyOf(linkIds).toArray();
  }, [key]) ?? [];
}

export function useArtistCampaigns(artistId: string | undefined) {
  return useLiveQuery(async () => {
    if (!artistId) return [];
    return db.campaigns.where({ artistId }).toArray();
  }, [artistId]) ?? [];
}

export function useArtistReports(artistId: string | undefined) {
  return useLiveQuery(async () => {
    if (!artistId) return [];
    return db.reports.where({ artistId }).reverse().sortBy("generatedAt");
  }, [artistId]) ?? [];
}
