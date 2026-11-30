/**
 * AI Detector — client-side heuristic analysis.
 *
 * Explicitly NOT a verdict. Every signal measures a surface pattern common in
 * default LLM output that can also appear in careful human writing. A high
 * score means "this text shows patterns often found in AI output"; a low score
 * means "this text does not match those patterns". It never means "this was
 * written by a bot" or "this is original work".
 *
 * Six signals, capped totals summing to 100:
 *   - Sentence-length variety (15): length uniformity
 *   - LLM-overused phrases (25): dictionary of ~150 default-style phrases
 *   - Transitional openers (15): sentences starting with connectors
 *   - Sentence patterns (20): recognisable AI sentence shapes
 *   - Typography markers (15): em-dashes, rule-of-three, list patterns
 *   - Contractions and informal voice (10): formality signal
 *
 * All logic runs in the browser. No fetch, no storage, no analytics on the
 * text itself.
 */

export interface Signal {
  id:
    | "burstiness"
    | "phrases"
    | "transitions"
    | "patterns"
    | "typography"
    | "contractions";
  label: string;
  points: number;
  max: number;
  detail: string;
  matches?: string[];
}

export interface Report {
  wordCount: number;
  sentenceCount: number;
  score: number; // 0-100
  verdict: "human" | "mixed" | "ai-patterns" | "strong-ai-patterns";
  signals: Signal[];
}

/**
 * ~150 phrases that appear far more often in default-style LLM output than in
 * human writing. Grouped for readability only; order does not affect scoring.
 */
const AI_PHRASES: readonly string[] = [
  // Openers / scene-setters
  "in today's world",
  "in today's rapidly evolving",
  "in today's fast-paced",
  "in today's digital",
  "in the realm of",
  "in the world of",
  "in the heart of",
  "in an era where",
  "in the ever-evolving",
  "in an age where",
  "in a world where",
  "at the forefront of",
  "at the intersection of",
  "at the heart of",
  "imagine a world",
  "imagine if",
  "picture this",
  "envision a",
  // Connective / meta phrases
  "it's important to note",
  "it is important to note",
  "it's worth noting",
  "it is worth noting",
  "it's worth mentioning",
  "worth mentioning",
  "it is crucial to",
  "it's crucial to",
  "crucial to understand",
  "it is paramount",
  "it should be noted",
  "that being said",
  "with that said",
  "that said",
  "in essence",
  "essentially",
  "on the flip side",
  "on the other hand",
  "all things considered",
  "needless to say",
  // Verbs LLMs reach for
  "delve into",
  "delve deeper",
  "delves into",
  "dive into",
  "dives into",
  "dive deep",
  "navigate the complexities",
  "navigate the landscape",
  "shed light on",
  "shed new light",
  "pave the way",
  "set the stage",
  "lay the foundation",
  "forge ahead",
  "orchestrate",
  "spearhead",
  "epitomize",
  "epitomizes",
  "embody",
  "embodies",
  "exemplify",
  "exemplifies",
  "manifest",
  "manifests",
  "culminate",
  "culminates",
  "catalyze",
  "fosters",
  "foster a sense",
  "foster an environment",
  "cultivate",
  "cultivates",
  "nurture",
  "nurtures",
  "harness the power",
  "harnesses the",
  "leverage the power",
  "unlock the potential",
  "unleash the potential",
  "embark on a journey",
  "embark on",
  "set out on",
  // Qualifiers / amplifiers
  "pivotal role",
  "pivotal moment",
  "crucial role",
  "integral role",
  "vital role",
  "paramount importance",
  "quintessential",
  "multifaceted",
  "myriad of",
  "a myriad",
  "plethora of",
  "a plethora",
  "multitude of",
  "a wealth of",
  "a host of",
  "a variety of",
  // Marketing / business buzzwords
  "cutting-edge",
  "state-of-the-art",
  "next-generation",
  "next-level",
  "best-in-class",
  "world-class",
  "end-to-end",
  "holistic approach",
  "comprehensive guide",
  "comprehensive overview",
  "comprehensive understanding",
  "robust solution",
  "robust framework",
  "scalable solution",
  "seamless integration",
  "seamless experience",
  "actionable insights",
  "data-driven",
  "mission-critical",
  "game-changer",
  "game-changing",
  "paradigm shift",
  "paradigm-shifting",
  "revolutionize",
  "revolutionary",
  "transformative",
  "transformational",
  "ever-evolving",
  "ever-changing",
  "fast-paced world",
  "bustling world",
  "rich tapestry",
  "tapestry of",
  "landscape of",
  "testament to",
  "stands as a testament",
  "stands as a",
  "beacon of",
  "intricate dance",
  "delicate balance",
  "fine line between",
  // Adjectives LLMs love
  "vibrant",
  "dynamic",
  "innovative",
  "groundbreaking",
  "unparalleled",
  "unprecedented",
  "remarkable",
  "extraordinary",
  "phenomenal",
  "immersive",
  "captivating",
  "mesmerizing",
  "breathtaking",
  "striking",
  "awe-inspiring",
  "meticulously",
  "thoughtfully",
  // "Elevate your X" family
  "elevate your",
  "transform your",
  "optimize your",
  "streamline your",
  "enhance your",
  "boost your",
  "supercharge your",
  "take it to the next level",
  // Closings
  "in conclusion,",
  "in summary,",
  "to summarize",
  "ultimately,",
  "the bottom line",
  "at the end of the day",
  "and beyond",
];

/** Sentence-opening connectors common in LLM prose. */
const TRANSITIONS: readonly string[] = [
  "however,",
  "additionally,",
  "furthermore,",
  "moreover,",
  "nevertheless,",
  "nonetheless,",
  "consequently,",
  "subsequently,",
  "therefore,",
  "thus,",
  "hence,",
  "firstly,",
  "secondly,",
  "thirdly,",
  "lastly,",
  "finally,",
  "in addition,",
  "on the other hand,",
  "in contrast,",
  "in summary,",
  "in conclusion,",
  "that said,",
  "importantly,",
  "notably,",
  "crucially,",
  "indeed,",
  "ultimately,",
  "specifically,",
];

/**
 * Recognisable sentence shapes LLMs default to. Each entry is a regex; a
 * match adds to the pattern score and is shown verbatim (first capture group)
 * so the reader can see what triggered.
 */
const SENTENCE_PATTERNS: readonly { label: string; regex: RegExp }[] = [
  { label: "Not just X, but Y", regex: /\bnot (?:just|only|merely) [\w\s-]{2,30}, but(?: also)? [\w\s-]{2,30}/gi },
  { label: "It's not about X, it's about Y", regex: /\bit'?s? (?:not )?about [\w\s-]{2,30}, it'?s? about [\w\s-]{2,30}/gi },
  { label: "Whether you're X or Y", regex: /\bwhether you(?:'re| are) [\w\s-]{2,30}, or [\w\s-]{2,30}/gi },
  { label: "From X to Y (rule-of-two)", regex: /\bfrom [\w\s-]{3,25} to [\w\s-]{3,25}/gi },
  { label: "What does this mean…", regex: /\bwhat does this mean (?:for you|in practice|for your business)/gi },
  { label: "Let's dive into…", regex: /\blet'?s (?:dive|delve|take a (?:deep )?look) (?:into|at)/gi },
  { label: "Think of X as Y", regex: /\bthink of [\w\s-]{3,20} as [\w\s-]{3,20}/gi },
  { label: "X, Y, and Z (rule-of-three)", regex: /\b([a-z]+(?:\w+)?), ([a-z]+(?:\w+)?),? and ([a-z]+(?:\w+)?)\b/gi },
  { label: "The X is clear:", regex: /\bthe [\w\s-]{3,20} (?:is|are) clear:/gi },
  { label: "Here's the thing:", regex: /\bhere'?s the (?:thing|catch|deal|truth):/gi },
  { label: "Enter X.", regex: /\benter [a-z][\w-]+\. /gi },
];

/** Contractions as a formality signal. */
const CONTRACTIONS = /\b(?:don't|can't|won't|didn't|isn't|aren't|wasn't|weren't|haven't|hasn't|hadn't|wouldn't|shouldn't|couldn't|it's|that's|there's|here's|what's|let's|i'm|you're|we're|they're|i've|you've|we've|they've|i'll|you'll|we'll|they'll|he'd|she'd|we'd|they'd|y'all|ain't)\b/gi;

function splitSentences(text: string): string[] {
  return text
    .split(/[.!?]+(?=\s|$)/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

function wordsOf(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}'\-\s]+/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length > 0);
}

function countOccurrences(haystack: string, needle: string): number {
  if (!needle) return 0;
  const safe = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`\\b${safe}\\b`, "gi");
  const matches = haystack.match(re);
  return matches ? matches.length : 0;
}

/** Signal 1: sentence-length uniformity. */
function scoreBurstiness(sentences: string[]): Signal {
  const lengths = sentences.map((s) => wordsOf(s).length).filter((n) => n > 0);
  if (lengths.length < 3) {
    return {
      id: "burstiness",
      label: "Sentence-length variety",
      points: 0,
      max: 15,
      detail: "Not enough sentences to judge rhythm — paste at least a few paragraphs.",
    };
  }
  const mean = lengths.reduce((a, b) => a + b, 0) / lengths.length;
  const variance = lengths.reduce((s, x) => s + (x - mean) ** 2, 0) / lengths.length;
  const stdev = Math.sqrt(variance);
  const cov = mean > 0 ? stdev / mean : 0;

  let points: number;
  if (cov >= 0.7) points = 0;
  else if (cov >= 0.55) points = 4;
  else if (cov >= 0.45) points = 8;
  else if (cov >= 0.35) points = 12;
  else points = 15;

  const detail =
    cov >= 0.55
      ? `Sentence lengths vary naturally (CoV ${cov.toFixed(2)}). Humans and AI both do this.`
      : cov >= 0.35
        ? `Lengths are somewhat uniform (CoV ${cov.toFixed(2)}). Common in edited prose, more common in LLM output.`
        : `Lengths are very uniform (CoV ${cov.toFixed(2)}). Strong rhythm pattern of default LLM output.`;

  return { id: "burstiness", label: "Sentence-length variety", points, max: 15, detail };
}

/** Signal 2: LLM-overused phrases from the dictionary. */
function scorePhrases(text: string, wordCount: number): Signal {
  const matches: string[] = [];
  let total = 0;
  for (const phrase of AI_PHRASES) {
    const count = countOccurrences(text, phrase);
    if (count > 0) {
      matches.push(count > 1 ? `${phrase} (×${count})` : phrase);
      total += count;
    }
  }
  const per500 = wordCount > 0 ? (total / wordCount) * 500 : 0;
  let points: number;
  if (per500 >= 6) points = 25;
  else if (per500 >= 4) points = 21;
  else if (per500 >= 2.5) points = 17;
  else if (per500 >= 1.5) points = 12;
  else if (per500 >= 0.5) points = 6;
  else points = 0;

  const detail =
    total === 0
      ? "No high-frequency LLM phrases found."
      : total === 1
        ? "1 LLM-associated phrase found."
        : `${total} LLM-associated phrases found (${per500.toFixed(1)} per 500 words).`;

  return { id: "phrases", label: "LLM-overused phrases", points, max: 25, detail, matches };
}

/** Signal 3: transitional openers. */
function scoreTransitions(sentences: string[]): Signal {
  if (sentences.length < 3) {
    return {
      id: "transitions",
      label: "Transitional openers",
      points: 0,
      max: 15,
      detail: "Need a few more sentences to judge transition use.",
    };
  }
  const matches: string[] = [];
  let hits = 0;
  for (const s of sentences) {
    const lower = s.toLowerCase().trim();
    for (const t of TRANSITIONS) {
      if (lower.startsWith(t)) {
        hits += 1;
        matches.push(t);
        break;
      }
    }
  }
  const ratio = hits / sentences.length;
  let points: number;
  if (ratio >= 0.25) points = 15;
  else if (ratio >= 0.18) points = 12;
  else if (ratio >= 0.12) points = 8;
  else if (ratio >= 0.07) points = 4;
  else points = 0;

  const detail =
    hits === 0
      ? "Sentences rarely open with formal connectors."
      : `${hits} of ${sentences.length} sentences (${(ratio * 100).toFixed(0)}%) start with a connector like "However,", "Additionally,", etc.`;

  return {
    id: "transitions",
    label: "Transitional openers",
    points,
    max: 15,
    detail,
    matches: Array.from(new Set(matches)),
  };
}

/** Signal 4: recognisable AI sentence shapes. */
function scorePatterns(text: string, wordCount: number): Signal {
  const matches: string[] = [];
  let total = 0;
  const seenRule3: string[] = [];

  for (const { label, regex } of SENTENCE_PATTERNS) {
    const found = Array.from(text.matchAll(regex));
    if (found.length > 0) {
      if (label === "X, Y, and Z (rule-of-three)") {
        // Rule-of-three is weaker on its own: only count the pattern as a hit
        // when it appears 3+ times in the text (strong habit, not one example).
        if (found.length >= 3) {
          total += 1;
          seenRule3.push(`${label} (×${found.length})`);
        }
        continue;
      }
      total += found.length;
      matches.push(found.length > 1 ? `${label} (×${found.length})` : label);
    }
  }
  matches.push(...seenRule3);

  const per500 = wordCount > 0 ? (total / wordCount) * 500 : 0;
  let points: number;
  if (per500 >= 3) points = 20;
  else if (per500 >= 2) points = 16;
  else if (per500 >= 1) points = 11;
  else if (per500 >= 0.5) points = 6;
  else if (total > 0) points = 3;
  else points = 0;

  const detail =
    total === 0
      ? "No recurring AI sentence constructions found."
      : `${total} AI-style sentence construction${total === 1 ? "" : "s"} found (${per500.toFixed(1)} per 500 words).`;

  return { id: "patterns", label: "AI sentence constructions", points, max: 20, detail, matches };
}

/** Signal 5: typography markers (em-dashes, specific punctuation density). */
function scoreTypography(text: string, wordCount: number): Signal {
  if (wordCount < 50) {
    return {
      id: "typography",
      label: "Typography markers",
      points: 0,
      max: 15,
      detail: "Need at least ~50 words to judge punctuation habits.",
    };
  }

  const emDashes = (text.match(/—/g) || []).length;
  const semicolons = (text.match(/;/g) || []).length;
  const colons = (text.match(/(?<!https?):/g) || []).length;

  const emPer500 = (emDashes / wordCount) * 500;
  const semiPer500 = (semicolons / wordCount) * 500;
  const colonPer500 = (colons / wordCount) * 500;

  const markers: string[] = [];
  let pts = 0;

  if (emPer500 >= 4) {
    pts += 8;
    markers.push(`Em-dash heavy (${emDashes} in ${wordCount} words)`);
  } else if (emPer500 >= 2) {
    pts += 4;
    markers.push(`Noticeable em-dash use (${emDashes})`);
  }

  if (semiPer500 >= 2) {
    pts += 4;
    markers.push(`Semicolons used liberally (${semicolons})`);
  }

  if (colonPer500 >= 4) {
    pts += 3;
    markers.push(`Colons common (${colons})`);
  }

  const points = Math.min(pts, 15);
  const detail =
    points === 0
      ? "No unusual punctuation habits detected."
      : `Punctuation habits that often accompany default LLM output.`;

  return { id: "typography", label: "Typography markers", points, max: 15, detail, matches: markers };
}

/** Signal 6: contractions, as a formality indicator. */
function scoreContractions(text: string, wordCount: number): Signal {
  if (wordCount < 80) {
    return {
      id: "contractions",
      label: "Contractions and informal voice",
      points: 0,
      max: 10,
      detail: "Need at least ~80 words to judge formality.",
    };
  }
  const found = text.match(CONTRACTIONS) || [];
  const per100 = (found.length / wordCount) * 100;
  let points: number;
  if (per100 >= 2) points = 0;
  else if (per100 >= 1) points = 3;
  else if (per100 >= 0.5) points = 6;
  else points = 10;

  const detail =
    found.length === 0
      ? "No contractions — a formality signal common in default LLM prose."
      : `${found.length} contractions (${per100.toFixed(1)} per 100 words). Casual human writing usually has more.`;

  return { id: "contractions", label: "Contractions and informal voice", points, max: 10, detail };
}

export function analyze(text: string): Report {
  const trimmed = text.trim();
  const words = wordsOf(trimmed);
  const sentences = splitSentences(trimmed);
  const wordCount = words.length;
  const sentenceCount = sentences.length;

  const signals: Signal[] = [
    scoreBurstiness(sentences),
    scorePhrases(trimmed, wordCount),
    scoreTransitions(sentences),
    scorePatterns(trimmed, wordCount),
    scoreTypography(trimmed, wordCount),
    scoreContractions(trimmed, wordCount),
  ];

  const score = signals.reduce((acc, s) => acc + s.points, 0);
  let verdict: Report["verdict"];
  if (score <= 25) verdict = "human";
  else if (score <= 50) verdict = "mixed";
  else if (score <= 75) verdict = "ai-patterns";
  else verdict = "strong-ai-patterns";

  return { wordCount, sentenceCount, score, verdict, signals };
}

export const VERDICT_COPY: Record<
  Report["verdict"],
  { headline: string; body: string; tone: "ok" | "warn" | "flag" }
> = {
  human: {
    headline: "Patterns look human",
    body: "No strong signals of default LLM output. This does not prove human authorship — a careful writer who removed obvious markers would score the same.",
    tone: "ok",
  },
  mixed: {
    headline: "Mixed signals",
    body: "Some patterns resemble LLM output, others do not. Could be AI output edited for voice, human writing with academic habits, humanised AI text, or a short sample.",
    tone: "warn",
  },
  "ai-patterns": {
    headline: "Patterns resemble AI output",
    body: "The text shows several markers common in default LLM prose. Not proof — a human can write this way too, and detection tools are wrong often enough that nobody should be accused on a score alone.",
    tone: "flag",
  },
  "strong-ai-patterns": {
    headline: "Strong AI-pattern match",
    body: "Multiple signals that commonly appear together in unedited LLM output. Still not proof — fluent, formal human writing can match these patterns.",
    tone: "flag",
  },
};

/** Sample texts for the Try-a-sample buttons. */
export const SAMPLES: Readonly<Record<"human" | "ai", string>> = {
  human: `My laptop fan started roaring last week. Not during anything heavy — I was writing an email, maybe three tabs open, and suddenly the thing sounded like a hairdryer. Took me an hour to work out what changed: a Chrome extension I'd installed the night before was mining crypto in the background. I nearly threw the machine out the window. Removed the extension, killed the process, fan went quiet again. The lesson, as always: don't install random free stuff on Monday night.`,
  ai: `In today's rapidly evolving technological landscape, it is important to note that artificial intelligence has emerged as a transformative force. Furthermore, businesses must navigate the complexities of this ever-changing environment to leverage cutting-edge solutions. Moreover, the pivotal role of AI cannot be overstated. Additionally, organizations that embrace these state-of-the-art tools will unlock the potential to revolutionize their operations. In conclusion, it is crucial to foster a sense of innovation across every department.`,
};
