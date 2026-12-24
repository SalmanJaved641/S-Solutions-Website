// Shared types for the Admin deployment monitoring feature.
// Used by the server route (src/app/api/admin/deployment-status/route.ts)
// and the client component (src/components/admin/DeploymentStatus.tsx).

export type DeploymentOverallStatus =
  | "up-to-date"
  | "deployment-in-progress"
  | "waiting-for-deployment"
  | "production-outdated"
  | "deployment-failed"
  | "configuration-required"
  | "unable-to-verify";

export interface GithubCommitInfo {
  branch: string;
  sha: string;
  shortSha: string;
  message: string;
  author: string | null;
  date: string | null;
  url: string;
}

export interface VercelDeploymentInfo {
  state: string;
  commitSha: string | null;
  shortCommitSha: string | null;
  commitMessage: string | null;
  createdAt: string | null;
  readyAt: string | null;
  url: string | null;
  urlHref: string | null;
  target: string | null;
}

export interface DeploymentHistoryItem {
  sha: string | null;
  shortSha: string | null;
  message: string | null;
  state: string;
  createdAt: string | null;
  target: string | null;
  urlHref: string | null;
}

export interface DeploymentStatusResponse {
  checkedAt: string;
  status: DeploymentOverallStatus;
  match: boolean | null;
  github: GithubCommitInfo | null;
  githubError: string | null;
  vercel: VercelDeploymentInfo | null;
  vercelError: string | null;
  history: DeploymentHistoryItem[];
  missingEnv: string[];
}
