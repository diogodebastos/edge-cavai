import temml from "temml";

// Turns the LaTeX in a chat reply into MathML, which browsers draw on their
// own. It runs here, in the Worker, so the page loads no maths library.

const MATH =
  /\\\[([\s\S]+?)\\\]|\$\$([\s\S]+?)\$\$|\\\(([\s\S]+?)\\\)|\$(?!\s)([^$\n]+?)(?<!\s)\$(?!\d)/g;

const URL = /https?:\/\/[^\s)<]+/;

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function prose(s: string): string {
  let out = escapeHtml(s);
  const m = out.match(URL);
  if (m) {
    const url = m[0].replace(/[.,;:!?]+$/, "");
    const label = url.replace(/^https?:\/\/(www\.)?/, "");
    out = out.replace(
      url,
      `<a href="${url}" target="_blank" rel="noopener">${label}</a>`,
    );
  }
  return out;
}

// Roughly how many glyphs a piece of LaTeX takes on the page.
function width(tex: string): number {
  const plain = (t: string) =>
    t
      .replace(/\\[dt]?frac\s*(\{[^{}]*\}|\w)\s*(\{[^{}]*\}|\w)/g, "1")
      .replace(/\\(left|right|mathcal|mathrm|mathbf|rm|text|bar|tilde|widetilde|hat|not|big|Big)\b/g, "")
      .replace(/\\[,;!: ]/g, "")
      .replace(/\\[a-zA-Z]+/g, "x")
      .replace(/[{}^_\s&]/g, "").length;
  // Subscripts and superscripts are small, and one sits above the other.
  let scripts = 0;
  const base = tex.replace(/[\^_](\{[^{}]*\}|\\[a-zA-Z]+|.)/g, (_, g: string) => {
    scripts += plain(g) * 0.35;
    return "";
  });
  return plain(base) + scripts;
}

const PHONE = 17; // glyphs that fit on a phone
let LINE = PHONE;
const OPENERS = "=+-({[&^_,";

// Where a formula can be cut: before a plus or minus sign no deeper than
// `maxDepth` brackets in, and where its first top-level equals sign is.
function scan(src: string, maxDepth: number): { cuts: number[]; eq: number } {
  const cuts: number[] = [];
  let depth = 0;
  let eq = -1;
  let prev = "";
  for (let i = 0; i < src.length; i++) {
    const ch = src[i] ?? "";
    if (ch === "\\") {
      const name = src.slice(i).match(/^\\([a-zA-Z]+|.)/)?.[1] ?? "";
      if (name === "left") depth++;
      else if (name === "right") depth--;
      i += name.length;
      // \left( and \right) carry a bracket that must not be counted twice.
      if (name === "left" || name === "right") i++;
      prev = "x";
      continue;
    }
    if ("{([".includes(ch)) {
      // Braces group an argument; nothing inside them may be cut.
      depth += ch === "{" ? 99 : 1;
    } else if ("})]".includes(ch)) depth -= ch === "}" ? 99 : 1;
    else if (depth === 0 && ch === "=" && eq < 0) eq = i;
    else if (depth <= maxDepth && (ch === "+" || ch === "-") && prev && !OPENERS.includes(prev)) cuts.push(i);
    if (ch.trim()) prev = ch;
  }
  return { cuts, eq };
}

function split(src: string, maxDepth: number): string[] {
  const out: string[] = [];
  let from = 0;
  for (const c of scan(src, maxDepth).cuts) {
    out.push(src.slice(from, c));
    from = c;
  }
  out.push(src.slice(from));
  return out.filter((t) => t.trim());
}


// One equation as the rows of an aligned block: "lhs &= first terms", then
// "&\quad more terms". Cut before a plus or minus sign that is not inside
// brackets, so each row fits the page.
function rowsOf(equation: string): string[] {
  const src = equation.replace(/&/g, " ").trim();
  const eq = scan(src, 0).eq;
  const head = eq >= 0 ? src.slice(0, eq) : "";
  const body = eq >= 0 ? src.slice(eq + 1) : src;
  const whole = eq >= 0 ? `${head} &= ${body}` : `& ${body}`;
  if (width(src) <= LINE) return [whole];

  const terms: string[] = [];
  for (const t of split(body, 0)) {
    if (width(t) <= LINE) terms.push(t);
    else {
      // One term wider than the page: break inside its outer bracket too.
      // \left and \right cannot span rows, so they become fixed-size brackets.
      const loose = t.replace(/\\left\b/g, "\\bigl").replace(/\\right\b/g, "\\bigr");
      terms.push(...split(loose, 1));
    }
  }
  const lines: string[] = [];
  let line = "";
  let room = LINE - width(head);
  for (const t of terms) {
    if (line && width(line) + width(t) > room) {
      lines.push(line);
      line = t;
      room = LINE - 1;
    } else line += t;
  }
  if (line) lines.push(line);
  if (lines.length < 2) return [whole];
  const first = eq >= 0 ? `${head} &= ${lines[0]}` : `& ${lines[0]}`;
  return [first, ...lines.slice(1).map((l) => `&\\quad ${l}`)];
}

// MathML does not wrap, so a long equation would run off a phone. However
// the model laid the formula out, this pulls out the separate equations and
// breaks each one to fit.
function breakLong(tex: string): string {
  let src = tex.trim();
  // Other ways of writing the same thing: a bare equation wrapper, or the
  // align and split environments, which lay out like aligned.
  src = src
    .replace(/^\\begin\{(equation|multline|gather|gathered)\*?\}([\s\S]*)\\end\{\1\*?\}$/, (_, _n, body: string) =>
      body.replace(/\\\\/g, " \\qquad ").trim(),
    )
    .replace(/\\(begin|end)\{(align\*?|split|alignedat)\}/g, "\\$1{aligned}")
    .replace(/\\(nonumber|notag)\b/g, "");

  const equations: string[] = [];
  const aligned = src.match(/^\\begin\{aligned\}([\s\S]*)\\end\{aligned\}\s*([.,;]?)$/);
  if (aligned) {
    for (const row of (aligned[1] ?? "").split(/\\\\/)) {
      // Equations side by side share a row: every second & starts a new one.
      const cells = row.split("&");
      for (let i = 0; i < cells.length; i += 2) {
        const lhs = (cells[i] ?? "").replace(/\{\}/g, "").trim();
        const rhs = (cells[i + 1] ?? "").trim();
        if (!lhs && !rhs) continue;
        // Nothing before the &, and no equals sign after it: the model was
        // carrying the previous equation onto a new row.
        if (!lhs && !rhs.startsWith("=") && equations.length) equations[equations.length - 1] += " " + rhs;
        else equations.push(`${lhs} ${rhs}`);
      }
    }
    if (aligned[2] && equations.length) equations[equations.length - 1] += aligned[2];
  } else if (/\\begin\{/.test(src)) {
    // A matrix, cases or another layout that must stay as it is.
    return tex;
  } else {
    // Several equations on one line, spaced apart, or just one.
    equations.push(...src.split(/\s*\\q?quad\b\s*/).filter((t) => t.trim()));
    if (equations.length > 1 && width(src) <= LINE) return src;
  }

  const rows = equations.flatMap(rowsOf);
  if (rows.length < 2) return src;
  return `\\begin{aligned}${rows.join(" \\\\ ")}\\end{aligned}`;
}

function toMathML(tex: string, display: boolean): string {
  try {
    return temml.renderToString(tex.trim(), {
      displayMode: display,
      throwOnError: true,
      trust: false,
    });
  } catch {
    // Something Temml cannot read: show the source rather than nothing.
    return `<code>${escapeHtml(tex.trim())}</code>`;
  }
}

/**
 * The reply as HTML when it holds maths; null when it is plain text.
 * `listWidth` is the width of the visitor's message column in pixels, so a
 * wide screen gets longer rows than a phone.
 */
export function renderMath(text: string, listWidth?: number): string | null {
  const bubble = Math.min(704, 0.88 * (listWidth ?? 0)) - 34;
  LINE = Math.max(PHONE, Math.min(40, Math.floor(bubble / 24)));
  MATH.lastIndex = 0;
  if (!MATH.test(text)) return null;
  MATH.lastIndex = 0;

  let html = "";
  let last = 0;
  for (const m of text.matchAll(MATH)) {
    const at = m.index ?? 0;
    const display = m[1] ?? m[2];
    const inline = m[3] ?? m[4];
    let before = text.slice(last, at);
    last = at + m[0].length;
    if (display !== undefined) {
      // The equation sits on its own line; drop the line breaks around it.
      before = before.replace(/\s+$/, "");
      html += prose(before);
      html += `<span class="eq">${toMathML(breakLong(display), true)}</span>`;
      const rest = text.slice(last);
      last += rest.length - rest.replace(/^\s+/, "").length;
    } else {
      html += prose(before) + toMathML(inline ?? "", false);
    }
  }
  html += prose(text.slice(last));
  return html;
}
