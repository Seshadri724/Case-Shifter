import { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "case-shifter-protocol-presets";

function getWords(text) {
  return text
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

function capitalize(word) {
  return word ? word.charAt(0).toUpperCase() + word.slice(1).toLowerCase() : "";
}

function titleCase(text) {
  return text.replace(/\b([a-zA-Z])([a-zA-Z']*)\b/g, (_, first, rest) => {
    return first.toUpperCase() + rest.toLowerCase();
  });
}

function sentenceCase(text) {
  return text
    .toLowerCase()
    .replace(/(^\s*[a-z])|([.!?]\s+[a-z])/g, (match) => match.toUpperCase());
}

function camelCase(text) {
  const words = getWords(text).map((word) => word.toLowerCase());
  if (!words.length) return "";
  return words[0] + words.slice(1).map(capitalize).join("");
}

function pascalCase(text) {
  return getWords(text).map(capitalize).join("");
}

function snakeCase(text) {
  return getWords(text).map((word) => word.toLowerCase()).join("_");
}

function kebabCase(text) {
  return getWords(text).map((word) => word.toLowerCase()).join("-");
}

function constantCase(text) {
  return getWords(text).map((word) => word.toUpperCase()).join("_");
}

function dotCase(text) {
  return getWords(text).map((word) => word.toLowerCase()).join(".");
}

function slugify(text) {
  return kebabCase(text).replace(/-+/g, "-").replace(/^-|-$/g, "");
}

function normalizeSpaces(text) {
  return text.replace(/[ \t]+/g, " ").replace(/\s+\n/g, "\n").replace(/\n\s+/g, "\n");
}

function removeEmptyLines(text) {
  return text
    .split(/\r?\n/)
    .filter((line) => line.trim())
    .join("\n");
}

function dedupeLines(text) {
  const seen = new Set();
  return text
    .split(/\r?\n/)
    .filter((line) => {
      const key = line.trim();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .join("\n");
}

function sortLines(text) {
  return text
    .split(/\r?\n/)
    .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }))
    .join("\n");
}

function reverseLines(text) {
  return text.split(/\r?\n/).reverse().join("\n");
}

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function unescapeHtml(text) {
  const parser = new DOMParser();
  return parser.parseFromString(text, "text/html").documentElement.textContent || "";
}

function encodeBase64(text) {
  return btoa(unescape(encodeURIComponent(text)));
}

function decodeBase64(text) {
  return decodeURIComponent(escape(atob(text)));
}

function formatJson(text) {
  return JSON.stringify(JSON.parse(text), null, 2);
}

function minifyJson(text) {
  return JSON.stringify(JSON.parse(text));
}

const transforms = [
  { id: "upper", group: "Case", name: "UPPERCASE", detail: "Convert every letter to uppercase.", run: (text) => text.toUpperCase() },
  { id: "lower", group: "Case", name: "lowercase", detail: "Convert every letter to lowercase.", run: (text) => text.toLowerCase() },
  { id: "title", group: "Case", name: "Title Case", detail: "Capitalize each word.", run: titleCase },
  { id: "sentence", group: "Case", name: "Sentence case", detail: "Capitalize sentence starts.", run: sentenceCase },
  { id: "camel", group: "Developer", name: "camelCase", detail: "Create JavaScript style names.", run: camelCase },
  { id: "pascal", group: "Developer", name: "PascalCase", detail: "Create class/component names.", run: pascalCase },
  { id: "snake", group: "Developer", name: "snake_case", detail: "Create underscore identifiers.", run: snakeCase },
  { id: "kebab", group: "Developer", name: "kebab-case", detail: "Create dash separated text.", run: kebabCase },
  { id: "constant", group: "Developer", name: "CONSTANT_CASE", detail: "Create environment-style names.", run: constantCase },
  { id: "dot", group: "Developer", name: "dot.case", detail: "Create dotted identifiers.", run: dotCase },
  { id: "slug", group: "Web", name: "URL slug", detail: "Create clean URL-safe slugs.", run: slugify },
  { id: "trim", group: "Cleanup", name: "Trim edges", detail: "Remove leading and trailing space.", run: (text) => text.trim() },
  { id: "spaces", group: "Cleanup", name: "Normalize spaces", detail: "Collapse repeated spaces.", run: normalizeSpaces },
  { id: "empty-lines", group: "Cleanup", name: "Remove empty lines", detail: "Keep only meaningful lines.", run: removeEmptyLines },
  { id: "dedupe", group: "Lines", name: "Dedupe lines", detail: "Remove repeated non-empty lines.", run: dedupeLines },
  { id: "sort", group: "Lines", name: "Sort lines", detail: "Sort lines alphabetically.", run: sortLines },
  { id: "reverse-lines", group: "Lines", name: "Reverse lines", detail: "Flip line order.", run: reverseLines },
  { id: "url-encode", group: "Encoding", name: "URL encode", detail: "Encode text for URLs.", run: encodeURIComponent },
  { id: "url-decode", group: "Encoding", name: "URL decode", detail: "Decode URL encoded text.", run: decodeURIComponent },
  { id: "base64-encode", group: "Encoding", name: "Base64 encode", detail: "Encode Unicode text.", run: encodeBase64 },
  { id: "base64-decode", group: "Encoding", name: "Base64 decode", detail: "Decode Base64 text.", run: decodeBase64 },
  { id: "html-escape", group: "Web", name: "HTML escape", detail: "Escape HTML-sensitive symbols.", run: escapeHtml },
  { id: "html-unescape", group: "Web", name: "HTML unescape", detail: "Restore escaped HTML symbols.", run: unescapeHtml },
  { id: "json-format", group: "Data", name: "JSON format", detail: "Pretty-print valid JSON.", run: formatJson },
  { id: "json-minify", group: "Data", name: "JSON minify", detail: "Compress valid JSON.", run: minifyJson },
];

const transformMap = Object.fromEntries(transforms.map((item) => [item.id, item]));
const groups = [...new Set(transforms.map((item) => item.group))];
const popularTransformIds = ["title", "slug", "camel", "spaces", "dedupe", "url-encode", "json-format", "base64-encode"];
const categories = ["Popular", ...groups];

const starterPresets = [
  { name: "Blog slug", steps: ["trim", "lower", "slug"] },
  { name: "Git branch", steps: ["trim", "lower", "kebab"] },
  { name: "Clean pasted notes", steps: ["spaces", "empty-lines", "trim"] },
  { name: "API constant", steps: ["trim", "constant"] },
];

function runPipeline(text, stepIds) {
  return stepIds.reduce(
    (state, stepId) => {
      if (state.error) return state;
      const transform = transformMap[stepId];
      if (!transform) return state;

      try {
        return { value: transform.run(state.value), error: "" };
      } catch (error) {
        return {
          value: state.value,
          error: `${transform.name} failed. Check the input format.`,
        };
      }
    },
    { value: text, error: "" }
  );
}

function countWords(text) {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

function readPresets() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) && saved.length ? saved : starterPresets;
  } catch {
    return starterPresets;
  }
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textArea = document.createElement("textarea");
  textArea.value = text;
  textArea.setAttribute("readonly", "");
  textArea.style.position = "fixed";
  textArea.style.left = "-9999px";
  document.body.appendChild(textArea);
  textArea.select();
  document.execCommand("copy");
  document.body.removeChild(textArea);
}

export default function CaseTransformer() {
  const [input, setInput] = useState("");
  const [pipeline, setPipeline] = useState(["trim", "lower", "slug"]);
  const [presets, setPresets] = useState(readPresets);
  const [presetName, setPresetName] = useState("");
  const [activeCategory, setActiveCategory] = useState("Popular");
  const [notice, setNotice] = useState("Local protocol ready. Text stays in this browser.");

  const result = useMemo(() => runPipeline(input, pipeline), [input, pipeline]);
  const output = result.value;

  const stats = useMemo(
    () => ({
      inputChars: input.length,
      inputWords: countWords(input),
      outputChars: output.length,
      outputWords: countWords(output),
      steps: pipeline.length,
    }),
    [input, output, pipeline.length]
  );

  const visibleTransforms = useMemo(() => {
    if (activeCategory === "Popular") {
      return popularTransformIds.map((id) => transformMap[id]).filter(Boolean);
    }

    return transforms.filter((transform) => transform.group === activeCategory);
  }, [activeCategory]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(presets));
  }, [presets]);

  useEffect(() => {
    if (result.error) {
      setNotice(result.error);
    }
  }, [result.error]);

  const applySingle = (id) => {
    setPipeline([id]);
    setNotice(`${transformMap[id].name} selected.`);
  };

  const addStep = (id) => {
    setPipeline((current) => [...current, id]);
    setNotice(`${transformMap[id].name} added to the protocol.`);
  };

  const removeStep = (index) => {
    setPipeline((current) => current.filter((_, itemIndex) => itemIndex !== index));
    setNotice("Step removed.");
  };

  const moveStep = (index, direction) => {
    setPipeline((current) => {
      const next = [...current];
      const target = index + direction;
      if (target < 0 || target >= next.length) return current;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const savePreset = () => {
    const cleanName = presetName.trim();
    if (!cleanName || !pipeline.length) return;
    setPresets((current) => [{ name: cleanName, steps: pipeline }, ...current.filter((item) => item.name !== cleanName)]);
    setPresetName("");
    setNotice(`${cleanName} saved locally.`);
  };

  const loadPreset = (preset) => {
    setPipeline(preset.steps);
    setNotice(`${preset.name} loaded.`);
  };

  const deletePreset = (name) => {
    setPresets((current) => current.filter((preset) => preset.name !== name));
    setNotice(`${name} removed.`);
  };

  const handleCopy = async () => {
    if (!output) return;
    try {
      await copyText(output);
      setNotice("Output copied.");
    } catch {
      setNotice("Copy failed. Select the output manually.");
    }
  };

  const useAsInput = () => {
    setInput(output);
    setNotice("Output moved into input.");
  };

  const clearAll = () => {
    setInput("");
    setNotice("Workspace cleared.");
  };

  return (
    <main className="app-shell">
      <section className="topbar" aria-label="Product status">
        <div className="brand-lockup">
          <div className="brand-mark" aria-hidden="true">
            Cs
          </div>
          <div>
            <p className="eyebrow">CASE SHIFTER</p>
            <h1>Clean, convert, and ship text faster.</h1>
            <p className="intro-copy">
              A no-AI workspace for case conversion, cleanup, encoding, JSON formatting, and saved local workflows.
            </p>
          </div>
        </div>
        <div className="trust-strip" aria-label="Privacy promises">
          <span>No AI</span>
          <span>No upload</span>
          <span>No account</span>
          <span>Offline-ready</span>
        </div>
      </section>

      <section className="workflow-bar" aria-label="Quick workflow presets">
        {starterPresets.map((preset) => (
          <button type="button" key={preset.name} onClick={() => loadPreset(preset)}>
            <span>{preset.name}</span>
            <small>{preset.steps.map((step) => transformMap[step]?.name).filter(Boolean).join(" + ")}</small>
          </button>
        ))}
      </section>

      <section className="workspace-grid" aria-label="Text workspace">
        <div className="panel editor-panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">INPUT</p>
              <h2>Paste text</h2>
            </div>
            <button className="ghost-button" type="button" onClick={clearAll} disabled={!input}>
              Clear
            </button>
          </div>
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Paste text, code, notes, lists, URLs, JSON, headings, or identifiers..."
            spellCheck={false}
          />
          <div className="meta-row">
            <span>{stats.inputChars} chars</span>
            <span>{stats.inputWords} words</span>
          </div>
        </div>

        <div className="panel editor-panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">OUTPUT</p>
              <h2>Ready to copy</h2>
            </div>
            <div className="button-row">
              <button className="ghost-button" type="button" onClick={useAsInput} disabled={!output}>
                Use as input
              </button>
              <button className="primary-button" type="button" onClick={handleCopy} disabled={!output}>
                Copy
              </button>
            </div>
          </div>
          <pre className={result.error ? "output-box has-error" : "output-box"}>{output || "Choose a tool or workflow to see the result."}</pre>
          <div className="meta-row">
            <span>{stats.outputChars} chars</span>
            <span>{stats.outputWords} words</span>
          </div>
        </div>
      </section>

      <section className="control-grid">
        <aside className="panel protocol-panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">PROTOCOL</p>
              <h2>{stats.steps} workflow steps</h2>
            </div>
            <button className="ghost-button" type="button" onClick={() => setPipeline([])} disabled={!pipeline.length}>
              Reset
            </button>
          </div>

          <div className="step-list">
            {pipeline.length ? (
              pipeline.map((stepId, index) => {
                const step = transformMap[stepId];
                return (
                  <div className="step-card" key={`${stepId}-${index}`}>
                    <span className="step-index">{String(index + 1).padStart(2, "0")}</span>
                    <div>
                      <strong>{step.name}</strong>
                      <small>{step.group}</small>
                    </div>
                    <div className="step-actions">
                      <button type="button" onClick={() => moveStep(index, -1)} disabled={index === 0} aria-label="Move step up">
                        Up
                      </button>
                      <button type="button" onClick={() => moveStep(index, 1)} disabled={index === pipeline.length - 1} aria-label="Move step down">
                        Down
                      </button>
                      <button type="button" onClick={() => removeStep(index)} aria-label="Remove step">
                        X
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="empty-state">Add tools to build a repeatable local workflow.</p>
            )}
          </div>

          <div className="save-row">
            <input
              value={presetName}
              onChange={(event) => setPresetName(event.target.value)}
              placeholder="Preset name"
              aria-label="Preset name"
            />
            <button className="primary-button" type="button" onClick={savePreset} disabled={!presetName.trim() || !pipeline.length}>
              Save
            </button>
          </div>

          <div className="notice" role="status">
            {notice}
          </div>
        </aside>

        <section className="panel library-panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">TRANSFORM LIBRARY</p>
              <h2>Choose a tool</h2>
            </div>
          </div>

          <div className="category-tabs" role="tablist" aria-label="Transform categories">
            {categories.map((category) => (
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === category}
                className={activeCategory === category ? "is-active" : ""}
                key={category}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="tool-grid">
            {visibleTransforms.map((transform) => (
              <article className="tool-card" key={transform.id}>
                <div>
                  <span>{transform.group}</span>
                  <strong>{transform.name}</strong>
                  <p>{transform.detail}</p>
                </div>
                <div className="tool-actions">
                  <button type="button" onClick={() => applySingle(transform.id)}>
                    Use now
                  </button>
                  <button type="button" onClick={() => addStep(transform.id)}>
                    Add step
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <aside className="panel preset-panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">PRESETS</p>
              <h2>Saved locally</h2>
            </div>
          </div>
          <div className="preset-list">
            {presets.map((preset) => (
              <div className="preset-card" key={preset.name}>
                <button type="button" onClick={() => loadPreset(preset)}>
                  <strong>{preset.name}</strong>
                  <small>{preset.steps.map((step) => transformMap[step]?.name).filter(Boolean).join(" / ")}</small>
                </button>
                <button className="delete-button" type="button" onClick={() => deletePreset(preset.name)} aria-label={`Delete ${preset.name}`}>
                  X
                </button>
              </div>
            ))}
          </div>
        </aside>
      </section>

      <section className="protocol-statement" aria-label="Protocol principles">
        <div>
          <p className="eyebrow">THE STANDARD</p>
          <h2>Built for the daily paste, clean, copy loop.</h2>
        </div>
        <p>
          The interface keeps common actions visible, gives immediate feedback, and runs every
          transformation inside the browser. No AI, no upload, no account, no hidden server step.
        </p>
      </section>
    </main>
  );
}
