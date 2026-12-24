"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ExternalLink, RefreshCw, Rocket } from "lucide-react";
import type { DeploymentStatusResponse } from "@/lib/deployment-types";

const TOKEN_STORAGE_KEY = "admin_deploy_token";
const POLL_INTERVAL_MS = 25000;

const statusLabels: Record<string, string> = {
  "up-to-date": "Up to date",
  "deployment-in-progress": "Deployment in progress",
  "waiting-for-deployment": "Waiting for deployment",
  "production-outdated": "Production outdated",
  "deployment-failed": "Deployment failed",
  "configuration-required": "Configuration required",
  "unable-to-verify": "Unable to verify",
};

const statusStyles: Record<string, string> = {
  "up-to-date": "bg-green-500/20 text-green-300",
  "deployment-in-progress": "bg-blue-500/20 text-blue-300",
  "waiting-for-deployment": "bg-yellow-500/15 text-yellow-300",
  "production-outdated": "bg-orange-500/20 text-orange-300",
  "deployment-failed": "bg-red-500/20 text-red-300",
  "configuration-required": "bg-yellow-500/15 text-yellow-300",
  "unable-to-verify": "bg-white/10 text-white/65",
};

function formatDate(value: string | null): string {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleString();
  } catch {
    return value;
  }
}

export function DeploymentStatus() {
  const [token, setToken] = useState(() =>
    typeof window === "undefined" ? "" : window.sessionStorage.getItem(TOKEN_STORAGE_KEY) ?? ""
  );
  const [tokenDraft, setTokenDraft] = useState(() =>
    typeof window === "undefined" ? "" : window.sessionStorage.getItem(TOKEN_STORAGE_KEY) ?? ""
  );
  const [data, setData] = useState<DeploymentStatusResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showFullSha, setShowFullSha] = useState(false);
  const fetchingRef = useRef(false);

  const refresh = useCallback(
    async (activeToken: string) => {
      if (fetchingRef.current || !activeToken) return;
      fetchingRef.current = true;
      setLoading(true);
      setError("");
      try {
        const res = await fetch("/api/admin/deployment-status", {
          headers: { "x-admin-token": activeToken },
          cache: "no-store",
        });
        if (res.status === 401) {
          setError("Monitoring token rejected. Save the correct ADMIN_API_TOKEN value.");
          return;
        }
        const json = (await res.json()) as DeploymentStatusResponse;
        setData(json);
      } catch {
        setError("Network error while checking deployment status.");
      } finally {
        setLoading(false);
        fetchingRef.current = false;
      }
    },
    []
  );

  useEffect(() => {
    if (!token) return;
    const initial = window.setTimeout(() => void refresh(token), 0);
    return () => window.clearTimeout(initial);
  }, [token, refresh]);

  useEffect(() => {
    if (!token || data?.status === "configuration-required") return;
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") void refresh(token);
    }, POLL_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [token, data?.status, refresh]);

  const status = data?.status ?? null;
  const badgeClass = status ? statusStyles[status] ?? statusStyles["unable-to-verify"] : statusStyles["unable-to-verify"];

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="inline-flex items-center gap-2 font-heading text-base font-semibold">
            <Rocket size={16} className="text-primary-400" />
            Production Deployment Status
          </h2>
          <p className="mt-1 text-xs text-white/45">
            Compares the latest commit on GitHub main with the commit deployed to production on Vercel.
          </p>
        </div>
        <button
          type="button"
          disabled={loading || !token}
          onClick={() => void refresh(token)}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-white/15 bg-white/[.05] px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/[.1] disabled:opacity-50"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          {loading ? "Checking…" : "Refresh Deployment Status"}
        </button>
      </div>

      {status && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className={`rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-wider ${badgeClass}`}>
            {statusLabels[status] ?? status}
          </span>
          <span className="text-xs text-white/45">Last checked: {formatDate(data?.checkedAt ?? null)}</span>
        </div>
      )}

      {status === "configuration-required" && (
        <div className="mt-4 space-y-3 rounded-xl border border-yellow-500/25 bg-yellow-500/[.06] p-4 text-xs leading-6 text-white/70">
          <p>
            Add these environment variables in Vercel → Project → Settings → Environment Variables,
            then redeploy:
            <code className="ml-1 rounded bg-white/10 px-1">{(data?.missingEnv ?? ["ADMIN_API_TOKEN", "VERCEL_TOKEN", "VERCEL_PROJECT_ID"]).join(", ")}</code>
          </p>
          <p>
            VERCEL_TOKEN: Vercel dashboard → Settings → Tokens. VERCEL_PROJECT_ID: Project → Settings → General.
            VERCEL_TEAM_ID only if your project belongs to a team. GITHUB_TOKEN is optional (raises API rate limits
            or is required for a private repository).
          </p>
          <p>
            Then paste the ADMIN_API_TOKEN value below. It stays in this browser session and is only sent to the
            protected server route.
          </p>
        </div>
      )}

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input
          type="password"
          value={tokenDraft}
          onChange={(e) => setTokenDraft(e.target.value)}
          placeholder="ADMIN_API_TOKEN"
          className="flex-1 rounded-xl border border-white/10 bg-white/[.04] px-4 py-2.5 text-sm text-white outline-none transition focus:border-primary-400/50"
        />
        <button
          type="button"
          disabled={!tokenDraft.trim()}
          onClick={() => {
            window.sessionStorage.setItem(TOKEN_STORAGE_KEY, tokenDraft.trim());
            setToken(tokenDraft.trim());
            void refresh(tokenDraft.trim());
          }}
          className="shrink-0 rounded-xl bg-gradient-to-r from-primary-600 to-primary-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-50"
        >
          Save Token &amp; Check
        </button>
      </div>

      {error && <p className="mt-3 text-xs text-red-300">{error}</p>}

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-white/[.02] p-4">
          <p className="font-mono text-[10px] uppercase tracking-[.18em] text-secondary-400">
            Latest GitHub Commit
          </p>
          {data?.github ? (
            <div className="mt-3 space-y-1.5 text-sm text-white/80">
              <p className="break-words font-medium text-white">{data.github.message}</p>
              <p className="font-mono text-xs text-white/50">
                {showFullSha ? data.github.sha : data.github.shortSha}
                <button
                  type="button"
                  onClick={() => setShowFullSha((v) => !v)}
                  className="ml-2 rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-white/60 hover:text-white"
                >
                  {showFullSha ? "short" : "full"}
                </button>
              </p>
              <p className="text-xs text-white/50">
                {data.github.author ?? "Unknown author"} · {formatDate(data.github.date)}
              </p>
              <p className="text-xs text-white/50">Branch: {data.github.branch}</p>
              <a
                href={data.github.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-primary-300 hover:underline"
              >
                Open commit on GitHub <ExternalLink size={11} />
              </a>
            </div>
          ) : (
            <p className="mt-3 text-xs text-white/45">
              {data?.githubError ? `GitHub error: ${data.githubError}` : "Commit information not available yet."}
            </p>
          )}
        </div>

        <div className="rounded-xl border border-white/10 bg-white/[.02] p-4">
          <p className="font-mono text-[10px] uppercase tracking-[.18em] text-secondary-400">
            Current Vercel Production Deployment
          </p>
          {data?.vercel ? (
            <div className="mt-3 space-y-1.5 text-sm text-white/80">
              <p className="break-words font-medium text-white">
                {data.vercel.commitMessage ?? "(deployment commit message unavailable)"}
              </p>
              <p className="font-mono text-xs text-white/50">{data.vercel.shortCommitSha ?? "commit SHA unavailable"}</p>
              <p className="text-xs text-white/50">State: {data.vercel.state}</p>
              <p className="text-xs text-white/50">Created: {formatDate(data.vercel.createdAt)}</p>
              <p className="text-xs text-white/50">Ready: {formatDate(data.vercel.readyAt)}</p>
              <p className="text-xs text-white/50">Target: {data.vercel.target ?? "production"}</p>
              {data.vercel.urlHref && (
                <a
                  href={data.vercel.urlHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-primary-300 hover:underline"
                >
                  Open deployment URL <ExternalLink size={11} />
                </a>
              )}
            </div>
          ) : (
            <p className="mt-3 text-xs text-white/45">
              {data?.vercelError ? `Vercel error: ${data.vercelError}` : "No production deployment found yet."}
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-white/10 bg-white/[.02] p-4">
        <p className="font-mono text-[10px] uppercase tracking-[.18em] text-secondary-400">Deployment Comparison</p>
        <p className="mt-2 text-sm">
          {data?.match === true && (
            <span className="text-green-300">
              The deployed production commit matches the latest commit on main.
            </span>
          )}
          {data?.match === false && (
            <span className="text-orange-300">
              The deployed production commit does not match the latest commit on main.
            </span>
          )}
          {data?.match == null && (
            <span className="text-white/50">Commit comparison unavailable.</span>
          )}
        </p>
      </div>

      {data?.history?.length ? (
        <div className="mt-4">
          <p className="font-mono text-[10px] uppercase tracking-[.18em] text-secondary-400">Recent Deployments</p>
          <div className="mt-3 grid gap-2">
            {data.history.map((item, index) => (
              <div
                key={`${item.sha ?? "sha"}-${index}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/[.025] px-4 py-2.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate text-white/85">{item.message ?? "(no commit message)"}</p>
                  <p className="font-mono text-white/45">
                    {item.shortSha ?? "—"} · {formatDate(item.createdAt)} · {item.target === "production" ? "Production" : "Preview"}
                  </p>
                </div>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-white/70">
                  {item.state}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
