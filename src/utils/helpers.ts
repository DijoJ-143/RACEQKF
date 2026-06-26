import { Member } from "@/types";

/**
 * Extracts initials from a team/member name.
 * Takes the first letter of the name, uppercase.
 * If initials already exist in members list, appends a counter (e.g., S2, S3).
 */
export function generateUniqueId(name: string, existingMembers: Member[]): string {
  const trimmed = name.trim();
  if (!trimmed) return "M";

  // Take first letter and make uppercase
  const firstLetter = trimmed.charAt(0).toUpperCase();

  let id = firstLetter;
  let counter = 2;

  // Keep checking until we find a unique ID
  while (existingMembers.some((m) => m.id === id)) {
    id = `${firstLetter}${counter}`;
    counter++;
  }

  return id;
}

/**
 * Exports a list of members to a CSV file downloadable in the browser.
 */
export function exportToCSV(members: Member[]) {
  if (typeof window === "undefined") return;

  const headers = ["Rank", "Initials", "Team Name", "Kudos Score"];
  const rows = [...members]
    .sort((a, b) => b.score - a.score)
    .map((m, idx) => [idx + 1, m.id, m.name, m.score]);

  const csvContent =
    "data:text/csv;charset=utf-8," +
    [headers.join(","), ...rows.map((e) => e.map(val => `"${val}"`).join(","))].join("\n");

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `race-queue-leaderboard-${new Date().toISOString().split("T")[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Parses CSV string and returns an array of parsed member data
 */
export function parseCSV(text: string): { name: string; score: number }[] {
  const lines = text.split(/\r?\n/);
  const results: { name: string; score: number }[] = [];

  // Assuming columns might be: Name, Score or Team Name, Kudos Score
  // Let's check headers on line 0
  if (lines.length <= 1) return [];

  const headers = lines[0].split(",").map(h => h.trim().replace(/^["']|["']$/g, "").toLowerCase());
  const nameIdx = headers.findIndex(h => h.includes("name") || h.includes("team"));
  const scoreIdx = headers.findIndex(h => h.includes("score") || h.includes("kudos") || h.includes("count"));

  // If we can't find standard headers, assume Col 0 is Name, Col 1 is Score
  const activeNameIdx = nameIdx !== -1 ? nameIdx : 0;
  const activeScoreIdx = scoreIdx !== -1 ? scoreIdx : 1;

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    // Split taking quotes into account
    const cols = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(c => c.trim().replace(/^["']|["']$/g, ""));
    
    if (cols.length > activeNameIdx) {
      const name = cols[activeNameIdx];
      const scoreStr = cols[activeScoreIdx] || "0";
      const score = parseInt(scoreStr, 10) || 0;
      if (name) {
        results.push({ name, score });
      }
    }
  }

  return results;
}
