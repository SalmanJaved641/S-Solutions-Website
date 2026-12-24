import { siteConfig } from "@/config/site";
import type {
  DeploymentHistoryItem,
  DeploymentOverallStatus,
  DeploymentStatusResponse,
  GithubCommitInfo,
  VercelDeploymentInfo,
} from "@/lib/deployment-types";

export const dynamic = "force-dynamic";

const VERCEL_API = "https://api.vercel.com";
const GITHUB_API = "https://api.github.com";
const FETCH_TIMEOUT_MS = 8000;

type VercelDeploymentItem = {
  uid?: string;
  url?: string;
  state?: string;
  target?: string | null;
  createdAt?: number;
  ready?: number | null;
  meta?: Record<string, string> | null;
};

function shortSha(sha: string | null | undefined): string | null {
  return typeof sha === "string" && sha.length >= 7 ? sha.slice(0, 7) : (sha ?? null);
}

function shaEqual(a: string | null | undefined, b: string | null | undefined): boolean {
  if (!a || !b) return false;
  return a.toLowerCase() === b.toLowerCase();
}

function isoOrNull(ms: number | null | undefined): string | null {
  return typeof ms === "number" && ms > 0 ? new Date(ms).toISOString() : null;
}

function deploymentSha(item: VercelDeploymentItem): string | null {
  const sha = item.meta?.githubCommitSha ?? item.meta?.gitSourceCommitSha ?? null;
  return typeof sha === "string" && sha.trim() ? sha.trim() : null;
}

async function fetchJson<T>(url: string, headers: Record<string, string>): Promise<T> {
  const res = await fetch(url, {
    headers,
    cache: "no-store",
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`${res.status}`);
  return (await res.json()) as T;
}

function configurationPayload(missingEnv: string[]): DeploymentStatusResponse {
  return {
    checkedAt: new Date().toISOString(),
    status: "configuration-required",
    match: null,
    github: null,
    githubError: null,
    vercel: null,
    vercelError: null,
    history: [],
    missingEnv,
  };
}

export async function GET(request: Request) {
  // Read env values dynamically so they are evaluated at request time
  // (literal process.env.X references can be statically replaced at build).
  const env = process.env as Record<string, string | undefined>;
  const adminToken = env.ADMIN_API_TOKEN?.trim() ?? "";
  const vercelToken = env.VERCEL_TOKEN?.trim() ?? "";
  const vercelProjectId = env.VERCEL_PROJECT_ID?.trim() ?? "";
  const vercelTeamId = env.VERCEL_TEAM_ID?.trim() ?? "";
  const githubToken = env.GITHUB_TOKEN?.trim() ?? "";

  const requiredEnv = ["ADMIN_API_TOKEN", "VERCEL_TOKEN", "VERCEL_PROJECT_ID"];
  const missingEnv = requiredEnv.filter((name) => !env[name]?.trim());

  // The endpoint exposes repository and deployment metadata, so it requires a
  // server-side shared secret instead of relying on the client-side login only.
  if (!adminToken) return Response.json(configurationPayload(missingEnv), { status: 503 });

  const provided = request.headers.get("x-admin-token")?.trim() ?? "";
  if (provided !== adminToken) {
    return Response.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }

  const repo = siteConfig.repo;
  const githubHeaders: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    ...(githubToken ? { Authorization: `Bearer ${githubToken}` } : {}),
  };

  type GithubCommit = {
    sha: string;
    html_url: string;
    commit?: {
      message?: string;
      author?: { name?: string; date?: string };
    };
  };

  let github: GithubCommitInfo | null = null;
  let githubError: string | null = null;
  try {
    const commit = await fetchJson<GithubCommit>(
      `${GITHUB_API}/repos/${repo.owner}/${repo.name}/commits/${repo.branch}`,
      githubHeaders
    );
    const firstLine = (commit.commit?.message ?? "").split("\n")[0].trim();
    github = {
      branch: repo.branch,
      sha: commit.sha,
      shortSha: shortSha(commit.sha) ?? commit.sha.slice(0, 7),
      message: firstLine || "(no commit message)",
      author: commit.commit?.author?.name ?? null,
      date: commit.commit?.author?.date ?? null,
      url: commit.html_url,
    };
  } catch (error) {
    githubError = error instanceof Error ? error.message : "GitHub request failed";
  }

  // Without Vercel credentials we can still show the latest commit, but the
  // deployment comparison cannot be verified.
  if (!vercelToken || !vercelProjectId) {
    const payload = configurationPayload(missingEnv);
    payload.github = github;
    payload.githubError = githubError;
    return Response.json(payload, { status: 200 });
  }

  let vercel: VercelDeploymentInfo | null = null;
  let vercelError: string | null = null;
  let history: DeploymentHistoryItem[] = [];
  let items: VercelDeploymentItem[] = [];
  try {
    const teamParam = vercelTeamId ? `&teamId=${encodeURIComponent(vercelTeamId)}` : "";
    const data = await fetchJson<{ deployments?: VercelDeploymentItem[] }>(
      `${VERCEL_API}/v6/deployments?projectId=${encodeURIComponent(vercelProjectId)}&limit=12${teamParam}`,
      { Authorization: `Bearer ${vercelToken}` }
    );
    items = Array.isArray(data.deployments) ? data.deployments : [];
    const sorted = [...items].sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
    const productions = sorted.filter(
      (item) => (item.target ?? "").toLowerCase() === "production"
    );
    const latestProd = productions[0];
    const latestAny = sorted[0];

    const toInfo = (item: VercelDeploymentItem): VercelDeploymentInfo => ({
      state: (item.state ?? "UNKNOWN").toUpperCase(),
      commitSha: deploymentSha(item),
      shortCommitSha: shortSha(deploymentSha(item)),
      commitMessage: item.meta?.githubCommitMessage ?? null,
      createdAt: isoOrNull(item.createdAt),
      readyAt: isoOrNull(item.ready),
      url: item.url ?? null,
      urlHref: item.url ? `https://${item.url}` : null,
      target: item.target ?? null,
    });

    vercel = latestProd ? toInfo(latestProd) : null;

    history = sorted.slice(0, 6).map((item) => ({
      sha: deploymentSha(item),
      shortSha: shortSha(deploymentSha(item)),
      message: item.meta?.githubCommitMessage ?? null,
      state: (item.state ?? "UNKNOWN").toUpperCase(),
      createdAt: isoOrNull(item.createdAt),
      target: item.target ?? "preview",
      urlHref: item.url ? `https://${item.url}` : null,
    }));

    // Honest classification: only READY production deployments whose commit SHA
    // equals the latest main commit count as "up to date".
    const buildingStates = ["QUEUED", "INITIALIZING", "BUILDING", "UPLOADING"];
    let status: DeploymentOverallStatus = "unable-to-verify";
    let match: boolean | null = null;

    if (latestAny && buildingStates.includes((latestAny.state ?? "").toUpperCase())) {
      status = "deployment-in-progress";
    } else if (latestProd && github && shaEqual(deploymentSha(latestProd), github.sha)) {
      const state = (latestProd.state ?? "").toUpperCase();
      match = true;
      status =
        state === "READY"
          ? "up-to-date"
          : buildingStates.includes(state)
          ? "deployment-in-progress"
          : "deployment-failed";
    } else if (github && items.some((item) => shaEqual(deploymentSha(item), github.sha))) {
      status = "production-outdated";
    } else if (latestProd) {
      status =
        (latestProd.state ?? "").toUpperCase() === "READY"
          ? "waiting-for-deployment"
          : "production-outdated";
    } else if (github) {
      status = "waiting-for-deployment";
    }
    if (latestProd && github) match = shaEqual(deploymentSha(latestProd), github.sha);

    return Response.json(
      {
        checkedAt: new Date().toISOString(),
        status,
        match,
        github,
        githubError,
        vercel,
        vercelError,
        history,
        missingEnv,
      } satisfies DeploymentStatusResponse,
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (error) {
    vercelError = error instanceof Error ? error.message : "Vercel request failed";
    return Response.json(
      {
        checkedAt: new Date().toISOString(),
        status: "unable-to-verify",
        match: null,
        github,
        githubError,
        vercel,
        vercelError,
        history,
        missingEnv: [],
      } satisfies DeploymentStatusResponse,
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }
}
