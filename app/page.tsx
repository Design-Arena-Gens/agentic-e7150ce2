/* eslint-disable @next/next/no-img-element */
"use client";

import { useMemo, useState, useTransition } from "react";
import { inputPackSchema, type InputPack, type RunArtifact } from "@/lib/types";
import clsx from "clsx";

type RunState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: RunArtifact }
  | { status: "error"; error: string };

interface FormState {
  objective: string;
  constraints: string;
  sourceTitle: string;
  sourceBody: string;
  audience: string;
  successCriteria: string;
  outputFormat: InputPack["outputFormat"];
}

const defaultForm: FormState = {
  objective: "Design a production-ready AI agent system that follows planner → worker → critic with Notion integration.",
  constraints: "Must be deterministic; Single-responsibility agents; Needs repair loop",
  sourceTitle: "Existing Ops Workflow",
  sourceBody: `Current process uses ad-hoc chatbots for planning and execution. Operators spend time re-running prompts, results are inconsistent, and there's no metrics tracking.`,
  audience: "Operations leadership & automation engineers",
  successCriteria: "Planner outputs JSON plan; Critic enforces acceptance criteria; Notion-ready deliverable",
  outputFormat: "markdown-summary"
};

async function fetchRun(input: InputPack) {
  const response = await fetch("/api/run", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input)
  });

  if (!response.ok) {
    throw new Error("Run failed");
  }

  return (await response.json()) as RunArtifact;
}

export default function Home() {
  const [formState, setFormState] = useState<FormState>(defaultForm);
  const [runState, setRunState] = useState<RunState>({ status: "idle" });
  const [isPending, startTransition] = useTransition();

  const constraints = useMemo(
    () =>
      formState.constraints
        .split(/\n|,|;/g)
        .map((item) => item.trim())
        .filter(Boolean),
    [formState.constraints]
  );

  const successCriteria = useMemo(
    () =>
      formState.successCriteria
        .split(/\n|,|;/g)
        .map((item) => item.trim())
        .filter(Boolean),
    [formState.successCriteria]
  );

  const sourceMaterial = useMemo(() => {
    if (!formState.sourceTitle && !formState.sourceBody) return [];
    return [
      {
        title: formState.sourceTitle || "Source Document 1",
        contents: formState.sourceBody
      }
    ];
  }, [formState.sourceBody, formState.sourceTitle]);

  const inputPack: InputPack = {
    objective: formState.objective,
    constraints,
    sourceMaterial,
    audience: formState.audience,
    outputFormat: formState.outputFormat,
    successCriteria,
    metadata: {
      trigger: "ui-demo"
    }
  };

  const isValid = inputPackSchema.safeParse(inputPack).success;

  const handleRun = () => {
    setRunState({ status: "loading" });
    startTransition(() => {
      fetchRun(inputPack)
        .then((data) => {
          setRunState({ status: "success", data });
        })
        .catch((error: Error) => {
          setRunState({ status: "error", error: error.message });
        });
    });
  };

  return (
    <main>
      <header className="grid two-col panel" style={{ marginBottom: "1.5rem" }}>
        <div>
          <span className="badge">Planner → Workers → Critic</span>
          <h1 style={{ fontSize: "2.4rem", marginTop: "0.75rem" }}>
            Agentic Production Orchestrator
          </h1>
          <p className="subtle" style={{ marginTop: "0.5rem" }}>
            Convert ambiguous objectives into deterministic, auditable automation runs. One agent per responsibility,
            critic-enforced quality gates, and Notion-native artifacts.
          </p>
          <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.2rem", alignItems: "center" }}>
            <button onClick={handleRun} disabled={!isValid || isPending}>
              {isPending ? "Executing…" : "Run Agentic Flow"}
            </button>
            {runState.status === "success" && (
              <span className={clsx("status", "success")}>
                <span aria-hidden>●</span>
                Passed critic validation
              </span>
            )}
            {runState.status === "loading" && <span className="status pending">Running deterministic workflow…</span>}
            {runState.status === "error" && (
              <span className={clsx("status", "error")}>Run failed — check console</span>
            )}
          </div>
        </div>
        <div className="panel" style={{ background: "rgba(15, 23, 42, 0.45)" }}>
          <h3>Execution Contract</h3>
          <ul style={{ paddingLeft: "1.2rem", marginTop: "0.6rem" }}>
            <li>Strict JSON schemas for planner, workers, critic</li>
            <li>Repair loop limited to 3 critic iterations</li>
            <li>Publisher emits metrics + deliverable</li>
            <li>Deterministic outputs suitable for automation</li>
          </ul>
        </div>
      </header>

      <section className="grid two-col" style={{ marginBottom: "2rem" }}>
        <div className="panel">
          <h2>Input Pack</h2>
          <div style={{ display: "grid", gap: "1rem", marginTop: "1rem" }}>
            <label>
              <span className="subtle">Objective</span>
              <textarea
                value={formState.objective}
                onChange={(event) => setFormState((state) => ({ ...state, objective: event.target.value }))}
              />
            </label>
            <label>
              <span className="subtle">Constraints (comma, newline, or semicolon separated)</span>
              <textarea
                value={formState.constraints}
                onChange={(event) => setFormState((state) => ({ ...state, constraints: event.target.value }))}
              />
            </label>
            <label>
              <span className="subtle">Source Material Title</span>
              <input
                value={formState.sourceTitle}
                onChange={(event) => setFormState((state) => ({ ...state, sourceTitle: event.target.value }))}
                placeholder="Living SOP reference"
              />
            </label>
            <label>
              <span className="subtle">Source Material Body</span>
              <textarea
                value={formState.sourceBody}
                onChange={(event) => setFormState((state) => ({ ...state, sourceBody: event.target.value }))}
              />
            </label>
            <label>
              <span className="subtle">Audience</span>
              <input
                value={formState.audience}
                onChange={(event) => setFormState((state) => ({ ...state, audience: event.target.value }))}
              />
            </label>
            <label>
              <span className="subtle">Success Criteria</span>
              <textarea
                value={formState.successCriteria}
                onChange={(event) => setFormState((state) => ({ ...state, successCriteria: event.target.value }))}
              />
            </label>
            <label>
              <span className="subtle">Output Format</span>
              <select
                value={formState.outputFormat}
                onChange={(event) =>
                  setFormState((state) => ({
                    ...state,
                    outputFormat: event.target.value as InputPack["outputFormat"]
                  }))
                }
              >
                <option value="markdown-summary">Markdown Summary</option>
                <option value="json-brief">JSON Brief</option>
                <option value="notion-blocks">Notion Blocks</option>
              </select>
            </label>
          </div>
        </div>

        <div className="panel" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <h2>Planner Output Schema</h2>
          <pre className="mono" style={{ flex: 1, maxHeight: 420, overflowY: "auto" }}>
            {JSON.stringify(
              {
                runId: "uuid",
                createdAt: "iso",
                strategy: "deterministic",
                tasks: [
                  {
                    id: "extract-context",
                    worker: "extractor",
                    dependsOn: []
                  }
                ]
              },
              null,
              2
            )}
          </pre>
          <span className="subtle">
            Planner never executes work. It emits strict contracts consumed by workers and the critic.
          </span>
        </div>
      </section>

      {runState.status === "success" && (
        <section className="grid" style={{ gap: "2rem" }}>
          <PlanSection artifact={runState.data} />
          <WorkerTimeline artifact={runState.data} />
          <CriticSection artifact={runState.data} />
          <DeliverableSection artifact={runState.data} />
        </section>
      )}
    </main>
  );
}

function PlanSection({ artifact }: { artifact: RunArtifact }) {
  return (
    <div className="panel">
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
        <span className="badge">Planner</span>
        <h2 style={{ fontSize: "1.4rem" }}>Execution Plan</h2>
        <span className="subtle">Run ID: {artifact.plan.runId}</span>
      </div>
      <div className="timeline">
        {artifact.plan.tasks.map((task) => (
          <div className="timeline-item" key={task.id}>
            <span className="timeline-dot" />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <strong>{task.title}</strong>
              <span className="subtle">{task.worker}</span>
            </div>
            <p className="subtle">{task.description}</p>
            <pre className="mono" style={{ margin: 0 }}>
              {JSON.stringify(
                {
                  dependsOn: task.dependsOn,
                  qualityGate: task.qualityGate ?? "n/a"
                },
                null,
                2
              )}
            </pre>
          </div>
        ))}
      </div>
    </div>
  );
}

function WorkerTimeline({ artifact }: { artifact: RunArtifact }) {
  return (
    <div className="panel">
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
        <span className="badge">Workers</span>
        <h2 style={{ fontSize: "1.4rem" }}>Specialist Outputs</h2>
        <span className="subtle">
          Total Duration: {artifact.metrics.totalDurationMs}ms · Repair Iterations: {artifact.metrics.repairIterations}
        </span>
      </div>
      <div className="timeline">
        {artifact.workerResults.map((worker) => (
          <div className="timeline-item" key={worker.taskId}>
            <span className="timeline-dot" />
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <strong>{worker.worker}</strong>
              <span className={clsx("status", worker.status === "success" ? "success" : "error")}>
                {worker.status.toUpperCase()}
              </span>
            </div>
            <pre className="mono" style={{ margin: "0.5rem 0 0" }}>
              {JSON.stringify(worker.output, null, 2)}
            </pre>
          </div>
        ))}
      </div>
    </div>
  );
}

function CriticSection({ artifact }: { artifact: RunArtifact }) {
  const lastReport = artifact.criticReports.at(-1);
  return (
    <div className="panel">
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
        <span className="badge">Critic</span>
        <h2 style={{ fontSize: "1.4rem" }}>Validation & Repair</h2>
        <span className={clsx("status", lastReport?.status === "approved" ? "success" : "pending")}>
          {lastReport?.status === "approved" ? "Approved" : "Pending"}
        </span>
      </div>
      {artifact.criticReports.map((report) => (
        <div key={report.iteration} style={{ marginBottom: "1rem" }}>
          <strong>Iteration {report.iteration}</strong>
          <span className={clsx("status", report.status === "approved" ? "success" : "error")} style={{ marginLeft: "0.75rem" }}>
            {report.status.toUpperCase()}
          </span>
          {report.findings.length > 0 ? (
            <ul style={{ paddingLeft: "1.2rem", marginTop: "0.5rem" }}>
              {report.findings.map((finding) => (
                <li key={finding.id}>
                  <strong>{finding.severity.toUpperCase()}</strong>: {finding.message} →
                  <code> {finding.fix.worker} </code>
                </li>
              ))}
            </ul>
          ) : (
            <p className="subtle" style={{ marginTop: "0.5rem" }}>
              No findings. Deliverable cleared for publication.
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

function DeliverableSection({ artifact }: { artifact: RunArtifact }) {
  const deliverable = artifact.finalOutput?.deliverable as
    | { format?: string; body?: unknown; structured?: Record<string, unknown> }
    | undefined;

  if (!deliverable || typeof deliverable.format !== "string") {
    return null;
  }

  return (
    <div className="panel">
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
        <span className="badge">Publisher</span>
        <h2 style={{ fontSize: "1.4rem" }}>Final Deliverable</h2>
        <span className="subtle">Format: {deliverable.format ?? "n/a"}</span>
      </div>
      {deliverable.format === "markdown-summary" && (
        <pre className="mono" style={{ whiteSpace: "pre-wrap" }}>
          {String(deliverable.body ?? "")}
        </pre>
      )}
      {deliverable.format === "json-brief" && (
        <pre className="mono">{String(deliverable.body ?? "")}</pre>
      )}
      {deliverable.format === "notion-blocks" && (
        <pre className="mono">{JSON.stringify(deliverable.body, null, 2)}</pre>
      )}
    </div>
  );
}
