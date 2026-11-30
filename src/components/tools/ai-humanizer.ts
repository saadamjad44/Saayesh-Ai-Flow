/**
 * AI Humanizer — client-side text transformer.
 *
 * Takes default-style LLM output and applies deterministic transformations
 * that reduce the markers the AI Detector flags: phrase replacement, safe
 * contraction injection, redundant-transition removal, and em-dash reduction.
 *
 * Explicitly NOT a tool for passing AI work off as human writing. It cannot
 * fool a careful reader and should not fool a teacher or an employer. What it
 * does well is strip the most generic markers so your own voice can come
 * through in a second edit — the use case this tool is built for.
 *
 * All transformations run in the browser. No fetch, no storage.
 */

export type ChangeCategory = "phrase" | "contraction" | "transition" | "typography";

export interface Change {
  from: string;
  to: string;
  count: number;
  category: ChangeCategory;
}

export interface HumanizeResult {
  original: string;
  output: string;
  changes: Change[];
  stats: {
    phrases: number;
    contractions: number;
    transitions: number;
    typography: number;
    totalEdits: number;
  };
}

/**
 * Meaning-preserving phrase swaps. From-side is the LLM default; to-side is
 * a plainer human version. Empty to-string means delete the phrase entirely
 * (handled by the replacer, which also tidies surrounding whitespace and
 * punctuation).
 */
const PHRASE_REPLACEMENTS: readonly { from: string; to: string }[] = [
  // Verbs LLMs reach for
  { from: "delve into", to: "look at" },
  { from: "delve deeper into", to: "look closer at" },
  { from: "delves into", to: "looks at" },
  { from: "dive into", to: "look at" },
  { from: "dives into", to: "looks at" },
  { from: "dive deep into", to: "look closer at" },
  { from: "navigate the complexities of", to: "work through" },
  { from: "navigate the landscape of", to: "work out" },
  { from: "shed light on", to: "explain" },
  { from: "pave the way for", to: "make room for" },
  { from: "set the stage for", to: "prepare for" },
  { from: "lay the foundation for", to: "start" },
  { from: "orchestrate", to: "run" },
  { from: "spearhead", to: "lead" },
  { from: "epitomize", to: "show" },
  { from: "epitomizes", to: "shows" },
  { from: "embodies", to: "shows" },
  { from: "exemplifies", to: "shows" },
  { from: "manifests", to: "shows" },
  { from: "culminates in", to: "ends in" },
  { from: "fosters", to: "builds" },
  { from: "cultivates", to: "builds" },
  { from: "harness the power of", to: "use" },
  { from: "harnesses the power of", to: "uses" },
  { from: "leverage the power of", to: "use" },
  { from: "leveraging", to: "using" },
  { from: "leverage", to: "use" },
  { from: "unlock the potential of", to: "get the most out of" },
  { from: "unleash the potential of", to: "release" },
  { from: "embark on a journey", to: "start" },
  { from: "embark on", to: "start" },

  // Meta phrases
  { from: "it is important to note that", to: "" },
  { from: "it's important to note that", to: "" },
  { from: "it is important to note", to: "note" },
  { from: "it's important to note", to: "note" },
  { from: "it is worth noting that", to: "" },
  { from: "it's worth noting that", to: "" },
  { from: "it is worth mentioning that", to: "" },
  { from: "it's worth mentioning that", to: "" },
  { from: "it is crucial to understand that", to: "" },
  { from: "it is crucial to", to: "" },
  { from: "it's crucial to", to: "" },
  { from: "it is paramount that", to: "" },
  { from: "it should be noted that", to: "" },
  { from: "needless to say", to: "" },
  { from: "all things considered", to: "overall" },
  { from: "that being said", to: "but" },
  { from: "with that said", to: "but" },
  { from: "in essence", to: "basically" },

  // Qualifiers
  { from: "pivotal role", to: "key role" },
  { from: "pivotal moment", to: "key moment" },
  { from: "paramount importance", to: "most important" },
  { from: "paramount", to: "most important" },
  { from: "pivotal", to: "key" },
  { from: "quintessential", to: "classic" },
  { from: "multifaceted", to: "many-sided" },
  { from: "a myriad of", to: "many" },
  { from: "myriad of", to: "many" },
  { from: "myriad", to: "many" },
  { from: "a plethora of", to: "lots of" },
  { from: "plethora of", to: "lots of" },
  { from: "plethora", to: "lots" },
  { from: "a multitude of", to: "many" },
  { from: "multitude of", to: "many" },
  { from: "a wealth of", to: "lots of" },
  { from: "a host of", to: "several" },

  // Buzzwords
  { from: "cutting-edge", to: "new" },
  { from: "state-of-the-art", to: "modern" },
  { from: "next-generation", to: "newer" },
  { from: "next-level", to: "stronger" },
  { from: "best-in-class", to: "top" },
  { from: "world-class", to: "excellent" },
  { from: "holistic approach", to: "whole-picture approach" },
  { from: "comprehensive guide", to: "guide" },
  { from: "comprehensive overview", to: "overview" },
  { from: "comprehensive understanding", to: "clear picture" },
  { from: "robust solution", to: "solid option" },
  { from: "robust framework", to: "solid framework" },
  { from: "seamless integration", to: "smooth fit" },
  { from: "seamless experience", to: "smooth experience" },
  { from: "actionable insights", to: "useful points" },
  { from: "game-changer", to: "big shift" },
  { from: "game-changing", to: "big" },
  { from: "paradigm shift", to: "shift" },
  { from: "paradigm-shifting", to: "major" },
  { from: "revolutionize", to: "change" },
  { from: "revolutionary", to: "new" },
  { from: "transformative", to: "big" },
  { from: "transformational", to: "big" },
  { from: "ever-evolving", to: "changing" },
  { from: "ever-changing", to: "changing" },

  // Expression / scene-setting
  { from: "in today's rapidly evolving", to: "today's" },
  { from: "in today's fast-paced world", to: "today" },
  { from: "in today's digital world", to: "today" },
  { from: "in today's world", to: "today" },
  { from: "in the realm of", to: "in" },
  { from: "in the world of", to: "in" },
  { from: "at the forefront of", to: "leading" },
  { from: "at the intersection of", to: "where" },
  { from: "in an era where", to: "now that" },
  { from: "in an age where", to: "now that" },
  { from: "in a world where", to: "when" },
  { from: "picture this:", to: "" },
  { from: "picture this", to: "" },
  { from: "imagine a world where", to: "imagine if" },
  { from: "stands as a testament to", to: "shows" },
  { from: "testament to", to: "shows" },
  { from: "rich tapestry of", to: "mix of" },
  { from: "tapestry of", to: "mix of" },
  { from: "landscape of", to: "" },
  { from: "beacon of", to: "sign of" },

  // "Elevate your X" family
  { from: "elevate your", to: "improve your" },
  { from: "supercharge your", to: "boost your" },
  { from: "take it to the next level", to: "make it better" },

  // Closings
  { from: "in conclusion,", to: "so," },
  { from: "in summary,", to: "so," },
  { from: "to summarize,", to: "so," },
  { from: "ultimately,", to: "" },
  { from: "the bottom line is that", to: "bottom line:" },
  { from: "at the end of the day,", to: "" },
];

/** Safe contractions — never ambiguous. */
const CONTRACTIONS: readonly { from: string; to: string }[] = [
  { from: "do not", to: "don't" },
  { from: "does not", to: "doesn't" },
  { from: "did not", to: "didn't" },
  { from: "cannot", to: "can't" },
  { from: "can not", to: "can't" },
  { from: "will not", to: "won't" },
  { from: "would not", to: "wouldn't" },
  { from: "should not", to: "shouldn't" },
  { from: "could not", to: "couldn't" },
  { from: "is not", to: "isn't" },
  { from: "are not", to: "aren't" },
  { from: "was not", to: "wasn't" },
  { from: "were not", to: "weren't" },
  { from: "has not", to: "hasn't" },
  { from: "have not", to: "haven't" },
  { from: "had not", to: "hadn't" },
];

/** Transition openers eligible for removal from sentence starts. */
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
  "importantly,",
  "notably,",
  "crucially,",
  "indeed,",
  "specifically,",
];

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Replace a phrase while preserving sentence-start capitalisation. An empty
 * `to` deletes the phrase and tidies the join (removes duplicate spaces,
 * fixes orphaned commas, re-capitalises the following word).
 */
function replacePhrase(text: string, from: string, to: string): { text: string; count: number } {
  const re = new RegExp(`\\b${escapeRegex(from)}\\b`, "gi");
  let count = 0;

  const result = text.replace(re, (match, offset: number) => {
    count += 1;
    if (to === "") {
      // Deletion; cleanup is a second pass at the end.
      return "\u0000DEL\u0000";
    }
    // Preserve capitalisation of the original match's first letter.
    const firstCharUpper = match[0] === match[0].toUpperCase();
    // Preserve sentence-start capitalisation of the replacement.
    const needsCap = firstCharUpper || isSentenceStart(text, offset);
    return needsCap ? to[0].toUpperCase() + to.slice(1) : to;
  });

  // Clean deletions: trim orphaned punctuation and whitespace.
  const cleaned = result
    .replace(/\u0000DEL\u0000\s*,\s*/g, "") // "DEL, " → ""
    .replace(/\s*,\s*\u0000DEL\u0000/g, "") // ", DEL" → ""
    .replace(/\u0000DEL\u0000/g, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([.,!?;:])/g, "$1")
    .replace(/([.!?])\s*([a-z])/g, (_, p, c: string) => `${p} ${c.toUpperCase()}`);

  return { text: cleaned, count };
}

function isSentenceStart(text: string, offset: number): boolean {
  if (offset === 0) return true;
  // Walk back past whitespace.
  let i = offset - 1;
  while (i >= 0 && /\s/.test(text[i]!)) i -= 1;
  if (i < 0) return true;
  return /[.!?]/.test(text[i]!);
}

/** Remove a transition opener from the start of a sentence. */
function stripTransition(sentence: string, transition: string): string {
  const re = new RegExp(`^${escapeRegex(transition)}\\s*`, "i");
  const stripped = sentence.replace(re, "");
  if (stripped === sentence) return sentence;
  // Re-capitalise the first letter.
  return stripped[0]!.toUpperCase() + stripped.slice(1);
}

/**
 * Walk the text sentence by sentence; remove transitions from every second
 * transition-opened sentence so the voice feels varied rather than erased.
 */
function reduceTransitions(text: string): { text: string; changes: Change[] } {
  const parts = text.split(/([.!?]+\s+)/); // keep delimiters
  const changes = new Map<string, number>();
  let keepNext = true;

  const out = parts.map((part) => {
    // Odd indices are the delimiters (., !, ? plus whitespace).
    if (/^[.!?]+\s+$/.test(part)) return part;
    const lower = part.toLowerCase().trimStart();
    for (const t of TRANSITIONS) {
      if (lower.startsWith(t)) {
        if (!keepNext) {
          const next = stripTransition(part, t);
          changes.set(t, (changes.get(t) || 0) + 1);
          keepNext = true;
          return next;
        }
        keepNext = false;
        return part;
      }
    }
    return part;
  });

  return {
    text: out.join(""),
    changes: Array.from(changes.entries()).map(([from, count]) => ({
      from,
      to: "—",
      count,
      category: "transition" as const,
    })),
  };
}

/** Halve em-dash density by substituting the second, fourth, sixth em-dash. */
function reduceEmDashes(text: string): { text: string; change: Change | null } {
  let seen = 0;
  let replaced = 0;
  const out = text.replace(/—/g, () => {
    seen += 1;
    if (seen % 2 === 0) {
      replaced += 1;
      return ",";
    }
    return "—";
  });
  return {
    text: out,
    change: replaced > 0 ? { from: "—", to: ",", count: replaced, category: "typography" } : null,
  };
}

export function humanize(text: string): HumanizeResult {
  const original = text;
  let working = text;
  const changes: Change[] = [];

  // 1. Phrase replacements.
  let phraseCount = 0;
  for (const { from, to } of PHRASE_REPLACEMENTS) {
    const { text: next, count } = replacePhrase(working, from, to);
    if (count > 0) {
      working = next;
      phraseCount += count;
      changes.push({ from, to: to === "" ? "(removed)" : to, count, category: "phrase" });
    }
  }

  // 2. Safe contractions.
  let contractionCount = 0;
  for (const { from, to } of CONTRACTIONS) {
    const { text: next, count } = replacePhrase(working, from, to);
    if (count > 0) {
      working = next;
      contractionCount += count;
      changes.push({ from, to, count, category: "contraction" });
    }
  }

  // 3. Transition opener thinning.
  const transResult = reduceTransitions(working);
  working = transResult.text;
  const transitionCount = transResult.changes.reduce((sum, c) => sum + c.count, 0);
  changes.push(...transResult.changes);

  // 4. Em-dash reduction.
  const emResult = reduceEmDashes(working);
  working = emResult.text;
  const typographyCount = emResult.change ? emResult.change.count : 0;
  if (emResult.change) changes.push(emResult.change);

  return {
    original,
    output: working.trim(),
    changes,
    stats: {
      phrases: phraseCount,
      contractions: contractionCount,
      transitions: transitionCount,
      typography: typographyCount,
      totalEdits: phraseCount + contractionCount + transitionCount + typographyCount,
    },
  };
}

/** Sample text that shows meaningful change after humanisation. */
export const SAMPLE_AI_TEXT = `In today's rapidly evolving technological landscape, it is important to note that artificial intelligence has emerged as a transformative force. Furthermore, businesses must navigate the complexities of this ever-changing environment to leverage cutting-edge solutions. Moreover, the pivotal role of AI cannot be overstated. Additionally, organizations that embrace these state-of-the-art tools will unlock the potential to revolutionize their operations. In conclusion, it is crucial to foster a sense of innovation across every department.`;
