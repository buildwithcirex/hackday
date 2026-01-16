export interface User {
  id: string;
  email: string;
  role: 'ADMIN' | 'TEAM' | 'JUDGE';
  team?: Team | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface Team {
  id: string;
  name: string;
  leaderId: string;
  track?: 'AGENTIC_AI' | 'OPEN_INNOVATION' | null;
  customTechStack?: string | null;
  tags?: string[];
  status: 'PENDING' | 'TRACK_SELECTED' | 'SUBMITTED' | 'EVALUATED';
  createdAt: string;
  updatedAt: string;
  submissions?: Submission[];
  scores?: Score[];
}

export interface ProblemStatement {
  id: string;
  title: string;
  description: string;
  trackType: 'AGENTIC_AI' | 'OPEN_INNOVATION';
  createdAt: string;
  updatedAt: string;
}

export interface Submission {
  id: string;
  teamId: string;
  problemStatementId?: string | null;
  githubLink?: string | null;
  demoLink?: string | null;
  description: string;
  pptUrl?: string | null;
  videoUrl?: string | null;
  submittedAt: string;
  updatedAt: string;
  problemStatement?: ProblemStatement | null;
}

export interface Score {
  id: string;
  judgeId: string;
  teamId: string;
  criteriaScores: Record<string, number>;
  totalScore: number;
  feedback?: string | null;
  createdAt: string;
  updatedAt: string;
  judge?: { email: string };
  team?: Team;
}

export interface LeaderboardEntry {
  teamId: string;
  teamName: string;
  track: 'AGENTIC_AI' | 'OPEN_INNOVATION';
  avgScore: number;
  judgeCount: number;
  status?: string;
  submission?: Submission | null;
}

export interface SystemConfig {
  id: string;
  submissionsOpen: boolean;
  leaderboardVisible: boolean;
  updatedAt: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
}
