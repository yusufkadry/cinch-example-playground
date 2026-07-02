"use client";

import { useState } from "react";

type Language = "python" | "javascript";

const SAMPLES: Record<Language, string> = {
  python: `# Runs in a Cinch sandbox
nums = [n * n for n in range(1, 11)]
print("squares:", nums)
print("sum:", sum(nums))`,
  javascript: `// Runs in a Cinch sandbox
const nums = Array.from({ length: 10 }, (_, i) => (i + 1) ** 2);
console.log("squares:", nums);
console.log("sum:", nums.reduce((a, b) => a + b, 0));`,
};

interface RunResult {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  timedOut: boolean;
  durationMs: number;
  error?: string;
}

export default function Playground() {
  const [language, setLanguage] = useState<Language>("python");
  const [code, setCode] = useState(SAMPLES.python);
  const [result, setResult] = useState<RunResult | null>(null);
  const [running, setRunning] = useState(false);

  function switchLanguage(lang: Language) {
    setLanguage(lang);
    // only replace the editor if it still holds the other sample
    if (code === SAMPLES.python || code === SAMPLES.javascript || code.trim() === "") {
      setCode(SAMPLES[lang]);
    }
    setResult(null);
  }

  async function run() {
    setRunning(true);
    setResult(null);
    try {
      const res = await fetch("/api/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, language }),
      });
      setResult(await res.json());
    } catch {
      setResult({
        stdout: "", stderr: "", exitCode: null, timedOut: false, durationMs: 0,
        error: "Network error",
      });
    } finally {
      setRunning(false);
    }
  }

  return (
    <main className="wrap">
      <header className="head">
        <h1>Cinch Playground</h1>
        <p>
          Write code, hit Run. It executes in a disposable{" "}
          <a href="https://cinch.codes" target="_blank" rel="noreferrer">Cinch</a>{" "}
          sandbox — isolated from everything.
        </p>
      </header>

      <div className="toolbar">
        <div className="langs">
          {(["python", "javascript"] as Language[]).map((l) => (
            <button
              key={l}
              className={l === language ? "lang active" : "lang"}
              onClick={() => switchLanguage(l)}
            >
              {l === "python" ? "Python" : "JavaScript"}
            </button>
          ))}
        </div>
        <button className="run" onClick={run} disabled={running}>
          {running ? "Running…" : "▶ Run"}
        </button>
      </div>

      <textarea
        className="editor"
        spellCheck={false}
        value={code}
        onChange={(e) => setCode(e.target.value)}
      />

      <section className="output">
        <div className="output-head">
          Output
          {result && !result.error && (
            <span className="meta">
              {result.timedOut
                ? "timed out"
                : `exit ${result.exitCode} · ${result.durationMs} ms`}
            </span>
          )}
        </div>
        <pre className="console">
          {!result && <span className="dim">Run your code to see output.</span>}
          {result?.error && <span className="err">{result.error}</span>}
          {result && !result.error && (
            <>
              {result.stdout}
              {result.stderr && <span className="err">{result.stderr}</span>}
              {!result.stdout && !result.stderr && (
                <span className="dim">(no output)</span>
              )}
            </>
          )}
        </pre>
      </section>

      <footer className="foot">
        Built with{" "}
        <a href="https://www.npmjs.com/package/@cinch-codes/pangolin" target="_blank" rel="noreferrer">
          @cinch-codes/pangolin
        </a>{" "}
        · <a href="https://cinch.codes/docs" target="_blank" rel="noreferrer">docs</a>
      </footer>
    </main>
  );
}
