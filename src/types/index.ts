export interface Member {
  id: string;        // Unique uppercase initials, e.g. "S", "S2", "B"
  name: string;      // Full name of the team member
  score: number;     // Total Kudos score
  lane: number;      // Assigned horizontal track lane (0-indexed rank)
  prevScore: number; // Previous score, useful for animations/counters
}

export interface KudosLog {
  id: string;        // Unique action id
  memberId: string;  // Initials of the receiver
  memberName: string;// Full name of the receiver
  amount: number;    // Kudos amount (integer 1-9)
  timestamp: number; // Unix timestamp
}

export interface RaceStats {
  totalMembers: number;
  totalKudos: number;
  currentLeader: string; // Member name or 'None'
  averageKudos: number;
  highestScore: number;
}
