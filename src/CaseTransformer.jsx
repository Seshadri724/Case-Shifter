import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const toTitleCase = (text) =>
  text.replace(/\b([a-zA-Z])([a-zA-Z']*)\b/g, (_, first, rest) => {
    return first.toUpperCase() + rest.toLowerCase();
  });

const toSentenceCase = (text) =>
  text
    .toLowerCase()
    .replace(/(^\s*[a-z])|([.!?]\s+[a-z])/g, (match) => match.toUpperCase());

const toToggleCase = (text) =>
  text
    .split("")
    .map((char) => {
      if (char >= "a" && char <= "z") return char.toUpperCase();
      if (char >= "A" && char <= "Z") return char.toLowerCase();
      return char;
    })
    .join("");

const toAlternatingCase = (text) => {
  let index = 0;
  return text.replace(/[a-zA-Z]/g, (char) => {
    const next = index % 2 === 0 ? char.toLowerCase() : char.toUpperCase();
    index += 1;
    return next;
  });
};

const toCamelCase = (text) => {
  const words = text
    .trim()
    .replace(/[^a-zA-Z0-9\s_-]/g, " ")
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((w) => w.toLowerCase());

  if (!words.length) return "";
  return words[0] + words.slice(1).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join("");
};

const toSnakeCase = (text) =>
  text
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s_-]/g, "")
    .replace(/[\s-]+/g, "_")
    .replace(/_+/g, "_");

const transforms = [
  {
    id: "uppercase",
    label: "ALL CAPS",
    icon: "▲",
    desc: "Every character uppercase",
    fn: (t) => t.toUpperCase(),
    preview: "HELLO WORLD",
    color: "#FF4B4B",
  },
  {
    id: "lowercase",
    label: "all lower",
    icon: "▼",
    desc: "Every character lowercase",
    fn: (t) => t.toLowerCase(),
    preview: "hello world",
    color: "#4B9EFF",
  },
  {
    id: "titlecase",
    label: "Title Case",
    icon: "◆",
    desc: "First letter of each word capitalized",
    fn: toTitleCase,
    preview: "Hello World Example",
    color: "#A855F7",
  },
  {
    id: "sentencecase",
    label: "Sentence case",
    icon: "▶",
    desc: "First letter of each sentence capitalized",
    fn: toSentenceCase,
    preview: "Hello world. Next sentence.",
    color: "#22C55E",
  },
  {
    id: "togglecase",
    label: "tOGGLE cASE",
    icon: "⇅",
    desc: "Swap upper ↔ lower for every character",
    fn: toToggleCase,
    preview: "hELLO wORLD",
    color: "#F59E0B",
  },
  {
    id: "alternating",
    label: "aLtErNaTiNg",
    icon: "≈",
    desc: "Alternates upper/lower per character",
    fn: toAlternatingCase,
    preview: "hElLo wOrLd",
    color: "#EC4899",
  },
  {
    id: "camelcase",
    label: "camelCase",
    icon: "⌇",
    desc: "camelCase for developers",
    fn: toCamelCase,
    preview: "helloWorldExample",
    color: "#06B6D4",
  },
  {
    id: "snakecase",
    label: "snake_case",
    icon: "—",
    desc: "Words joined by underscores",
    fn: toSnakeCase,
    preview: "hello_world_example",
    color: "#84CC16",
  },
];

function countWords(text) {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

function fallbackCopyText(text) {
  const textArea = document.createElement("textarea");
  textArea.value = text;
  textArea.setAttribute("readonly", "");
  textArea.style.position = "fixed";
  textArea.style.top = "-9999px";
  textArea.style.left = "-9999px";
  document.body.appendChild(textArea);
  textArea.select();
  textArea.setSelectionRange(0, text.length);

  const success = document.execCommand("copy");
  document.body.removeChild(textArea);

  if (!success) {
    throw new Error("Copy failed");
  }
}

async function copyText(text) {
  if (typeof navigator !== "undefined" && navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  fallbackCopyText(text);
}

export default function CaseTransformer() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [activeId, setActiveId] = useState(null);
  const [copied, setCopied] = useState(false);
  const [flash, setFlash] = useState(false);
  const [status, setStatus] = useState("Choose a transformation to begin.");

  const flashTimerRef = useRef(null);
  const copyTimerRef = useRef(null);

  const active = useMemo(
    () => transforms.find((t) => t.id === activeId) || null,
    [activeId]
  );

  const inputStats = useMemo(
    () => ({
      chars: input.length,
      words: countWords(input),
    }),
    [input]
  );

  const outputStats = useMemo(
    () => ({
      chars: output.length,
      words: countWords(output),
    }),
    [output]
  );

  const pulseOutput = useCallback(() => {
    if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
    setFlash(true);
    flashTimerRef.current = setTimeout(() => setFlash(false), 250);
  }, []);

  const apply = useCallback((transform) => {
    setActiveId(transform.id);
  }, []);

  useEffect(() => {
    if (!active) {
      setOutput("");
      return;
    }

    const nextOutput = input ? active.fn(input) : "";
    setOutput(nextOutput);
    pulseOutput();

    if (input) {
      setStatus(`${active.label} applied.`);
    } else {
      setStatus(`Selected ${active.label}. Start typing to transform text.`);
    }
  }, [active, input, pulseOutput]);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    if (!output) return;

    try {
      await copyText(output);
      setCopied(true);
      setStatus("Output copied to clipboard.");

      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
      setStatus("Copy failed. Your browser may block clipboard access here.");
    }
  };

  const clear = () => {
    setInput("");
    setOutput("");
    setActiveId(null);
    setCopied(false);
    setStatus("Cleared. Choose a transformation to begin again.");
  };

  const useOutputAsInput = () => {
    if (!output) return;
    setInput(output);
    setStatus("Output moved into input.");
  };

  return (
    <div style={styles.root}>
      <div style={styles.grain} />

      <div style={styles.container}>
        <header style={styles.header}>
          <div style={styles.badge}>TEXT TRANSFORMER</div>
          <h1 style={styles.title}>
            <span style={styles.titleAccent}>Case</span>
            <br />
            Shifter
          </h1>
          <p style={styles.subtitle}>Click any button — instant transformation</p>
        </header>

        <section style={styles.inputWrapper}>
          <label htmlFor="case-transformer-input" style={styles.label}>
            INPUT
          </label>

          <textarea
            id="case-transformer-input"
            style={styles.textarea}
            placeholder="Type or paste your text here…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={6}
            spellCheck={false}
          />

          <div style={styles.inputMeta}>
            <span style={styles.charCount}>
              {inputStats.chars} chars · {inputStats.words} words
            </span>

            <div style={styles.actionRow}>
              {!!input && (
                <button type="button" style={styles.clearBtn} onClick={clear}>
                  ✕ Clear
                </button>
              )}
            </div>
          </div>
        </section>

        <section style={styles.section}>
          <div style={styles.label}>TRANSFORMATIONS</div>

          <div style={styles.grid}>
            {transforms.map((t) => {
              const isActive = activeId === t.id;

              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => apply(t)}
                  style={{
                    ...styles.btn,
                    borderColor: isActive ? t.color : "transparent",
                    background: isActive ? `${t.color}18` : "rgba(255,255,255,0.04)",
                    boxShadow: isActive ? `0 0 20px ${t.color}33` : "none",
                  }}
                >
                  <span style={{ ...styles.btnIcon, color: t.color }}>{t.icon}</span>
                  <span style={styles.btnLabel}>{t.label}</span>
                  <span style={styles.btnDesc}>{t.desc}</span>
                  <span style={{ ...styles.btnPreview, color: t.color, opacity: 0.8 }}>
                    {t.preview}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section style={styles.outputWrapper}>
          <div style={styles.outputHeader}>
            <label htmlFor="case-transformer-output" style={styles.label}>
              OUTPUT
              {active && (
                <span style={{ ...styles.activeBadge, background: active.color }}>
                  {active.label}
                </span>
              )}
            </label>

            <div style={styles.actionRow}>
              <button
                type="button"
                style={{
                  ...styles.secondaryBtn,
                  opacity: output ? 1 : 0.45,
                  cursor: output ? "pointer" : "not-allowed",
                }}
                onClick={useOutputAsInput}
                disabled={!output}
              >
                ↺ Use as input
              </button>

              <button
                type="button"
                style={{
                  ...styles.copyBtn,
                  background: copied ? "#22C55E" : "rgba(255,255,255,0.08)",
                  opacity: output ? 1 : 0.45,
                  cursor: output ? "pointer" : "not-allowed",
                }}
                onClick={handleCopy}
                disabled={!output}
              >
                {copied ? "✓ Copied!" : "⎘ Copy"}
              </button>
            </div>
          </div>

          <div
            id="case-transformer-output"
            aria-live="polite"
            style={{
              ...styles.outputBox,
              borderColor: active ? `${active.color}55` : "#333",
              background: flash ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.3)",
            }}
          >
            {output || "Choose a transform and start typing…"}
          </div>

          <div style={styles.outputMeta}>
            <span style={styles.charCount}>
              {outputStats.chars} chars · {outputStats.words} words
            </span>
            <span style={styles.status}>{status}</span>
          </div>
        </section>
      </div>
    </div>
  );
}

const styles = {
  root: {
    minHeight: "100vh",
    background:
      "radial-gradient(circle at top, rgba(255,75,75,0.08), transparent 30%), #0C0C0F",
    fontFamily: "'JetBrains Mono', 'Courier New', Courier, monospace",
    position: "relative",
    overflow: "hidden",
    color: "#E8E8E0",
  },
  grain: {
    position: "fixed",
    inset: 0,
    backgroundImage:
      `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.035'/%3E%3C/svg%3E")`,
    backgroundRepeat: "repeat",
    backgroundSize: "128px",
    pointerEvents: "none",
    zIndex: 0,
  },
  container: {
    position: "relative",
    zIndex: 1,
    maxWidth: 860,
    margin: "0 auto",
    padding: "48px 24px 80px",
  },
  header: {
    marginBottom: 40,
  },
  badge: {
    display: "inline-block",
    fontSize: 10,
    fontWeight: 700,
    letterSpacing: "0.25em",
    color: "#FF4B4B",
    border: "1px solid #FF4B4B44",
    padding: "4px 12px",
    borderRadius: 2,
    marginBottom: 16,
  },
  title: {
    fontSize: "clamp(48px, 10vw, 80px)",
    fontWeight: 900,
    lineHeight: 0.9,
    margin: "0 0 12px",
    letterSpacing: "-0.03em",
    fontFamily: "Georgia, 'Times New Roman', serif",
    color: "#F0EFE8",
  },
  titleAccent: {
    color: "#FF4B4B",
  },
  subtitle: {
    color: "#7A7A72",
    fontSize: 14,
    letterSpacing: "0.05em",
    margin: 0,
  },
  label: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    fontSize: 10,
    fontWeight: 700,
    letterSpacing: "0.2em",
    color: "#777",
    marginBottom: 10,
  },
  activeBadge: {
    fontSize: 9,
    padding: "3px 8px",
    borderRadius: 2,
    color: "#fff",
    fontWeight: 700,
    letterSpacing: "0.15em",
  },
  inputWrapper: {
    marginBottom: 32,
  },
  textarea: {
    width: "100%",
    background: "rgba(255,255,255,0.03)",
    border: "1px solid #222",
    borderRadius: 8,
    color: "#E8E8E0",
    fontFamily: "'JetBrains Mono', 'Courier New', Courier, monospace",
    fontSize: 15,
    lineHeight: 1.7,
    padding: "16px 18px",
    resize: "vertical",
    boxSizing: "border-box",
    minHeight: 140,
  },
  inputMeta: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    marginTop: 10,
    flexWrap: "wrap",
  },
  outputMeta: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    marginTop: 10,
    flexWrap: "wrap",
  },
  status: {
    fontSize: 11,
    color: "#666",
    letterSpacing: "0.04em",
  },
  charCount: {
    fontSize: 11,
    color: "#555",
    letterSpacing: "0.05em",
  },
  actionRow: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  clearBtn: {
    background: "none",
    border: "1px solid #333",
    color: "#A5A5A0",
    fontSize: 11,
    padding: "6px 10px",
    borderRadius: 4,
    cursor: "pointer",
    letterSpacing: "0.05em",
    fontFamily: "'JetBrains Mono', 'Courier New', Courier, monospace",
  },
  section: {
    marginBottom: 32,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))",
    gap: 10,
  },
  btn: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 4,
    padding: "14px 16px",
    border: "1px solid transparent",
    borderRadius: 8,
    cursor: "pointer",
    textAlign: "left",
    transition: "all 0.18s ease",
    position: "relative",
    overflow: "hidden",
    color: "#E8E8E0",
  },
  btnIcon: {
    fontSize: 16,
    lineHeight: 1,
  },
  btnLabel: {
    fontSize: 13,
    fontWeight: 700,
    color: "#E8E8E0",
    letterSpacing: "0.02em",
  },
  btnDesc: {
    fontSize: 10,
    color: "#777",
    lineHeight: 1.4,
    letterSpacing: "0.03em",
  },
  btnPreview: {
    fontSize: 10,
    marginTop: 2,
    fontStyle: "italic",
  },
  outputWrapper: {
    marginTop: 8,
  },
  outputHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    marginBottom: 10,
    flexWrap: "wrap",
  },
  copyBtn: {
    border: "none",
    color: "#E8E8E0",
    fontSize: 12,
    padding: "8px 14px",
    borderRadius: 6,
    letterSpacing: "0.05em",
    fontFamily: "'JetBrains Mono', 'Courier New', Courier, monospace",
    transition: "all 0.2s",
  },
  secondaryBtn: {
    border: "1px solid #333",
    background: "transparent",
    color: "#D0D0CA",
    fontSize: 12,
    padding: "7px 12px",
    borderRadius: 6,
    letterSpacing: "0.05em",
    fontFamily: "'JetBrains Mono', 'Courier New', Courier, monospace",
  },
  outputBox: {
    background: "rgba(0,0,0,0.3)",
    border: "1px solid #333",
    borderRadius: 8,
    padding: "18px 20px",
    fontSize: 15,
    lineHeight: 1.7,
    minHeight: 100,
    wordBreak: "break-word",
    whiteSpace: "pre-wrap",
    userSelect: "all",
    transition: "background 0.2s ease, border-color 0.2s ease",
  },
};
