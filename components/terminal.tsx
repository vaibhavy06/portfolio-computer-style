"use client";

/**
 * Simulated terminal for Vaibhav's site.
 *
 * React only, inline styles only — retro green-on-charcoal CRT look.
 * All content is imported from ../lib/data so the terminal can never
 * drift out of sync with the rest of the site.
 *
 * Features: command history (↑/↓), Tab autocomplete, unknown-command
 * handling, clickable links, auto-scroll, mobile-friendly input.
 */

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { sfx } from "../lib/sound";
import {
  achievements,
  books,
  musicInterests,
  playlistCards,
  profile,
  projects,
  researchAreas,
  skills,
} from "../lib/data";

/* ------------------------------------------------------------------ */
/* Commands                                                            */
/* ------------------------------------------------------------------ */

const COMMANDS = [
  "help",
  "about",
  "projects",
  "research",
  "skills",
  "education",
  "achievements",
  "github",
  "linkedin",
  "leetcode",
  "contact",
  "books",
  "music",
  "clear",
  "date",
  "whoami",
] as const;

type Command = (typeof COMMANDS)[number];

/** Not listed in help — hinted only as `???`. */
const EASTER_EGG = "sudo make-me-a-sandwich";

const PROMPT = "vaibhav@universe:~$";

/* ------------------------------------------------------------------ */
/* Styles (inline only)                                                */
/* ------------------------------------------------------------------ */

const GREEN = "#33ff66";
const GREEN_DIM = "#1fae4a";
const CHARCOAL = "#0c0f0d";

const styles: Record<string, CSSProperties> = {
  shell: {
    position: "relative",
    backgroundColor: CHARCOAL,
    color: GREEN,
    fontFamily:
      "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace",
    fontSize: 14,
    lineHeight: 1.55,
    borderRadius: 10,
    border: "1px solid #1d2b21",
    boxShadow:
      "0 0 0 1px rgba(51,255,102,0.08), 0 18px 50px rgba(0,0,0,0.55), inset 0 0 90px rgba(51,255,102,0.06)",
    overflow: "hidden",
    textShadow: "0 0 6px rgba(51,255,102,0.45)",
    maxWidth: "100%",
    boxSizing: "border-box",
  },
  titleBar: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "10px 14px",
    borderBottom: "1px solid #1d2b21",
    backgroundColor: "#111613",
    userSelect: "none",
  },
  dot: {
    width: 11,
    height: 11,
    borderRadius: "50%",
    flexShrink: 0,
  },
  title: {
    marginLeft: 6,
    fontSize: 12,
    color: GREEN_DIM,
    letterSpacing: 0.4,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  body: {
    position: "relative",
    height: 420,
    maxHeight: "70vh",
    overflowY: "auto",
    padding: "14px 16px 10px",
    boxSizing: "border-box",
    cursor: "text",
    WebkitOverflowScrolling: "touch",
  },
  scanlines: {
    position: "absolute",
    inset: 0,
    pointerEvents: "none",
    backgroundImage:
      "repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0px, rgba(0,0,0,0.22) 1px, transparent 1px, transparent 3px)",
  },
  line: {
    whiteSpace: "pre-wrap",
    wordBreak: "break-word",
    margin: "0 0 2px",
  },
  block: {
    margin: "2px 0 12px",
  },
  prompt: {
    color: GREEN,
    fontWeight: 700,
  },
  dim: {
    color: GREEN_DIM,
  },
  error: {
    color: "#ff6b6b",
    textShadow: "0 0 6px rgba(255,107,107,0.4)",
  },
  link: {
    color: "#8affc1",
    textDecoration: "underline",
    textUnderlineOffset: 3,
    wordBreak: "break-all",
  },
  form: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "10px 16px 14px",
    borderTop: "1px solid #16211a",
    boxSizing: "border-box",
  },
  input: {
    flex: 1,
    minWidth: 0,
    background: "transparent",
    border: "none",
    outline: "none",
    color: GREEN,
    caretColor: GREEN,
    fontFamily: "inherit",
    // 16px prevents iOS Safari from auto-zooming on focus.
    fontSize: 16,
    lineHeight: 1.4,
    padding: "6px 0",
    textShadow: "inherit",
  },
};

/* ------------------------------------------------------------------ */
/* Small render helpers                                                */
/* ------------------------------------------------------------------ */

function TermLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      style={styles.link}
      onClick={(event) => event.stopPropagation()}
    >
      {children}
    </a>
  );
}

function Line({
  children,
  dim = false,
  error = false,
}: {
  children: ReactNode;
  dim?: boolean;
  error?: boolean;
}) {
  const style: CSSProperties = {
    ...styles.line,
    ...(dim ? styles.dim : null),
    ...(error ? styles.error : null),
  };
  return <div style={style}>{children}</div>;
}

/* ------------------------------------------------------------------ */
/* Command output                                                      */
/* ------------------------------------------------------------------ */

function helpOutput(): ReactNode {
  const rows: Array<[string, string]> = [
    ["help", "show this list"],
    ["about", "who is Vaibhav?"],
    ["projects", "things he has built"],
    ["research", "research interests & open questions"],
    ["skills", "tools of the trade"],
    ["education", "degree & college"],
    ["achievements", "hackathons, open source, problem counts"],
    ["github", "open his GitHub"],
    ["linkedin", "open his LinkedIn"],
    ["leetcode", "open his LeetCode"],
    ["contact", "all the ways to reach him"],
    ["books", "the bookshelf (sample entries for now)"],
    ["music", "what's playing"],
    ["whoami", "a fair question"],
    ["date", "what day is it?"],
    ["clear", "clear the screen"],
    ["???", "something is hidden here…"],
  ];
  return (
    <div style={styles.block}>
      <Line dim>Available commands — Tab completes, ↑/↓ walk history:</Line>
      {rows.map(([command, description]) => (
        <Line key={command}>
          {"  "}
          <span style={{ fontWeight: 700 }}>{command.padEnd(14)}</span>
          <span style={styles.dim}>{description}</span>
        </Line>
      ))}
    </div>
  );
}

function aboutOutput(): ReactNode {
  return (
    <div style={styles.block}>
      <Line>
        <span style={{ fontWeight: 700 }}>{profile.name}</span>
        <span style={styles.dim}>
          {"  ·  "}
          {profile.degree}, {profile.year} ({profile.semester})
        </span>
      </Line>
      <Line dim>
        {profile.college} · graduating {profile.graduating} ·{" "}
        {profile.location}
      </Line>
      <Line>{profile.intro}</Line>
    </div>
  );
}

function projectsOutput(): ReactNode {
  return (
    <div style={styles.block}>
      {projects.map((project) => (
        <div key={project.id} style={{ marginBottom: 12 }}>
          <Line>
            <span style={{ fontWeight: 700 }}>{project.name}</span>
            <span style={styles.dim}>{"  ·  "}{project.category}</span>
          </Line>
          <Line>{project.tagline}</Line>
          <Line dim>stack: {project.stack.join(", ")}</Line>
          <Line dim>status: {project.status}</Line>
          {(project.github || project.demo) && (
            <Line>
              {project.github && (
                <>
                  {"github: "}
                  <TermLink href={project.github}>{project.github}</TermLink>
                </>
              )}
              {project.github && project.demo && <span>{"   "}</span>}
              {project.demo && (
                <>
                  {"demo: "}
                  <TermLink href={project.demo}>{project.demo}</TermLink>
                </>
              )}
            </Line>
          )}
        </div>
      ))}
    </div>
  );
}

function researchOutput(): ReactNode {
  return (
    <div style={styles.block}>
      <Line dim>
        Interests being explored — not published research, and labelled as
        such.
      </Line>
      {researchAreas.map((area) => (
        <div key={area.id} style={{ marginTop: 10 }}>
          <Line>
            <span style={{ fontWeight: 700 }}>{area.title}</span>
            <span style={styles.dim}>{"  ["}{area.stage}{"]"}</span>
          </Line>
          <Line>{area.summary}</Line>
          <Line dim>topics: {area.topics.join(" · ")}</Line>
          <Line dim>open questions:</Line>
          {area.questions.map((question) => (
            <Line key={question}>{"  ? "}{question}</Line>
          ))}
        </div>
      ))}
    </div>
  );
}

function skillsOutput(): ReactNode {
  return (
    <div style={styles.block}>
      {skills.map((category) => (
        <Line key={category.id}>
          <span style={{ fontWeight: 700 }}>
            {category.title.padEnd(24)}
          </span>
          <span>{category.skills.join(", ")}</span>
        </Line>
      ))}
    </div>
  );
}

function educationOutput(): ReactNode {
  return (
    <div style={styles.block}>
      <Line>
        <span style={{ fontWeight: 700 }}>{profile.degree}</span>
      </Line>
      <Line>
        {profile.college} ({profile.location})
      </Line>
      <Line dim>
        {profile.year}, {profile.semester} · graduating {profile.graduating}
      </Line>
    </div>
  );
}

function achievementsOutput(): ReactNode {
  return (
    <div style={styles.block}>
      {achievements.map((achievement) => (
        <div key={achievement.id} style={{ marginBottom: 8 }}>
          <Line>
            <span style={{ fontWeight: 700 }}>{"★ "}{achievement.title}</span>
          </Line>
          <Line dim>{"  "}{achievement.detail}</Line>
        </div>
      ))}
    </div>
  );
}

function linkOutput(label: string, href: string): ReactNode {
  return (
    <div style={styles.block}>
      <Line>
        {label}: <TermLink href={href}>{href}</TermLink>
      </Line>
    </div>
  );
}

function contactOutput(): ReactNode {
  const rows: Array<[string, string]> = [
    ["github  ", profile.links.github],
    ["linkedin", profile.links.linkedin],
    ["leetcode", profile.links.leetcode],
    ["resume  ", profile.links.resume],
  ];
  return (
    <div style={styles.block}>
      <Line dim>The fastest way to reach Vaibhav is through any of these:</Line>
      {rows.map(([label, href]) => (
        <Line key={label}>
          {"  "}
          <span style={{ fontWeight: 700 }}>{label}</span>
          {"  "}
          <TermLink href={href}>{href}</TermLink>
        </Line>
      ))}
    </div>
  );
}

function booksOutput(): ReactNode {
  return (
    <div style={styles.block}>
      <Line dim>
        The bookshelf is still being stocked — these are sample entries
        awaiting real titles.
      </Line>
      {books.map((book) => (
        <Line key={book.id}>
          {"  "}
          <span style={{ fontWeight: 700 }}>{book.category.padEnd(12)}</span>
          {book.title} — {book.author}{" "}
          <span style={styles.dim}>[{book.status}]</span>
        </Line>
      ))}
    </div>
  );
}

function musicOutput(): ReactNode {
  return (
    <div style={styles.block}>
      {musicInterests.map((interest) => (
        <Line key={interest.id}>
          {"  ♪ "}
          <span style={{ fontWeight: 700 }}>{interest.title}</span>
          <span style={styles.dim}>
            {"  ("}
            {interest.kind}
            {") — "}
            {interest.note}
          </span>
        </Line>
      ))}
      <Line dim>playlists:</Line>
      {playlistCards.map((playlist) => (
        <Line key={playlist.id}>
          {"  ▸ "}
          <span style={{ fontWeight: 700 }}>{playlist.title}</span>
          <span style={styles.dim}>
            {" — "}
            {playlist.mood} ({playlist.basedOn.join(", ")})
          </span>
        </Line>
      ))}
    </div>
  );
}

function runCommand(command: Command): ReactNode {
  switch (command) {
    case "help":
      return helpOutput();
    case "about":
      return aboutOutput();
    case "projects":
      return projectsOutput();
    case "research":
      return researchOutput();
    case "skills":
      return skillsOutput();
    case "education":
      return educationOutput();
    case "achievements":
      return achievementsOutput();
    case "github":
      return linkOutput("github", profile.links.github);
    case "linkedin":
      return linkOutput("linkedin", profile.links.linkedin);
    case "leetcode":
      return linkOutput("leetcode", profile.links.leetcode);
    case "contact":
      return contactOutput();
    case "books":
      return booksOutput();
    case "music":
      return musicOutput();
    case "date":
      return (
        <div style={styles.block}>
          <Line>{new Date().toString()}</Line>
        </div>
      );
    case "whoami":
      return (
        <div style={styles.block}>
          <Line>
            {profile.name.toLowerCase().replace(/\s+/g, "-")} — a curious
            engineer in the making. (And you? A visitor with excellent
            taste in terminals.)
          </Line>
        </div>
      );
    case "clear":
      // Handled by the component before output is appended.
      return null;
  }
}

/* ------------------------------------------------------------------ */
/* Terminal component                                                  */
/* ------------------------------------------------------------------ */

interface Entry {
  id: number;
  kind: "input" | "output" | "error";
  content: ReactNode;
}

const WELCOME: ReactNode = (
  <div style={styles.block}>
    <Line>
      <span style={{ fontWeight: 700 }}>vaibhav-universe</span>
      <span style={styles.dim}> — interactive shell, v1.0</span>
    </Line>
    <Line dim>
      Type <span style={{ color: GREEN, fontWeight: 700 }}>help</span> to
      see what this thing can do. Tab completes commands; ↑/↓ walk your
      history.
    </Line>
  </div>
);

export default function Terminal() {
  const [entries, setEntries] = useState<Entry[]>([
    { id: 0, kind: "output", content: WELCOME },
  ]);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  // Index into history while browsing with ↑/↓; null = editing a fresh line.
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);
  const draftRef = useRef("");
  const nextIdRef = useRef(1);
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to the newest output.
  useEffect(() => {
    const body = bodyRef.current;
    if (body) body.scrollTop = body.scrollHeight;
  }, [entries]);

  function append(kind: Entry["kind"], content: ReactNode) {
    const id = nextIdRef.current++;
    setEntries((previous) => [...previous, { id, kind, content }]);
  }

  function execute(raw: string) {
    const trimmed = raw.trim();
    const normalized = trimmed.toLowerCase().replace(/\s+/g, " ");

    append(
      "input",
      <Line>
        <span style={styles.prompt}>{PROMPT}</span> {trimmed}
      </Line>,
    );

    if (!trimmed) return;

    if (normalized === "clear") {
      setEntries([]);
      return;
    }

    if (normalized === EASTER_EGG) {
      append(
        "output",
        <div style={styles.block}>
          <Line>Okay.</Line>
          <Line dim>
            {"  🥪  One sandwich, made with root privileges and curiosity."}
          </Line>
          <Line dim>
            {"      (You found the hidden command. There may be snacks in"}
          </Line>
          <Line dim>{"      PRALAY's evacuation routes too — try `projects`.)"}</Line>
        </div>,
      );
      return;
    }

    if ((COMMANDS as readonly string[]).includes(normalized)) {
      append("output", runCommand(normalized as Command));
      return;
    }

    append(
      "error",
      <div style={styles.block}>
        <Line error>
          bash: {trimmed.split(/\s+/)[0]}: command not found
        </Line>
        <Line dim>
          Type <span style={{ color: GREEN }}>help</span> for the list of
          commands — Tab autocompletes, too.
        </Line>
      </div>,
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitted = value;
    if (submitted.trim()) {
      setHistory((previous) =>
        previous[previous.length - 1] === submitted
          ? previous
          : [...previous, submitted],
      );
    }
    setHistoryIndex(null);
    draftRef.current = "";
    setValue("");
    execute(submitted);
  }

  function completeWithTab() {
    const partial = value.trimStart().toLowerCase();
    if (!partial || partial.includes(" ")) return;

    const matches = COMMANDS.filter((command) =>
      command.startsWith(partial),
    );

    if (matches.length === 1) {
      setValue(matches[0]);
      return;
    }

    if (matches.length > 1) {
      // Complete to the longest common prefix, then show the options.
      let prefix: string = matches[0];
      for (const match of matches.slice(1)) {
        while (!match.startsWith(prefix)) prefix = prefix.slice(0, -1);
      }
      if (prefix.length > partial.length) setValue(prefix);
      append(
        "output",
        <Line dim>{matches.join("   ")}</Line>,
      );
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Tab") {
      event.preventDefault();
      completeWithTab();
      return;
    }

    if (event.key === "ArrowUp") {
      if (history.length === 0) return;
      event.preventDefault();
      if (historyIndex === null) {
        draftRef.current = value;
        const index = history.length - 1;
        setHistoryIndex(index);
        setValue(history[index]);
      } else if (historyIndex > 0) {
        const index = historyIndex - 1;
        setHistoryIndex(index);
        setValue(history[index]);
      }
      return;
    }

    if (event.key === "ArrowDown") {
      if (historyIndex === null) return;
      event.preventDefault();
      if (historyIndex < history.length - 1) {
        const index = historyIndex + 1;
        setHistoryIndex(index);
        setValue(history[index]);
      } else {
        setHistoryIndex(null);
        setValue(draftRef.current);
      }
    }
  }

  return (
    <div style={styles.shell}>
      <div style={styles.titleBar} aria-hidden="true">
        <span style={{ ...styles.dot, backgroundColor: "#ff5f57" }} />
        <span style={{ ...styles.dot, backgroundColor: "#febc2e" }} />
        <span style={{ ...styles.dot, backgroundColor: "#28c840" }} />
        <span style={styles.title}>vaibhav@universe: ~ — zsh</span>
      </div>

      <div
        ref={bodyRef}
        style={styles.body}
        onClick={() => inputRef.current?.focus()}
        role="log"
        aria-label="Terminal output"
      >
        {entries.map((entry) => (
          <div key={entry.id}>{entry.content}</div>
        ))}
        <div style={styles.scanlines} aria-hidden="true" />
      </div>

      <form style={styles.form} onSubmit={handleSubmit}>
        <span style={styles.prompt} aria-hidden="true">
          {PROMPT}
        </span>
        <input
          ref={inputRef}
          style={styles.input}
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            if (historyIndex !== null) setHistoryIndex(null);
          }}
          onKeyDown={(e)=>{ if(e.key.length===1||e.key==="Backspace") sfx.key(); if(e.key==="Enter") sfx.pop(); handleKeyDown(e); }}
          placeholder="type 'help' and press Enter"
          aria-label="Terminal command input"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="go"
        />
      </form>
    </div>
  );
}
