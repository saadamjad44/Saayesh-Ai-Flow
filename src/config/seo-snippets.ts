/**
 * The SEO snippet registry — the one place every page's search-result metadata
 * is written and reviewed, in the spirit of a snippet editor.
 *
 * Why this file exists, and why the metadata is not simply written in the MDX:
 * on this site a content entry's `title` and `description` are *page furniture*
 * as well as metadata. `title` is the <h1>, the breadcrumb label, every article
 * card, the search-index entry, and `Article.headline`, and it must byte-match
 * the registry title (see src/lib/content.ts). `description` is printed as the
 * visible lead paragraph (EntryLayout passes it as `intro`), and is reused as
 * card copy, related-page copy and schema `description`.
 *
 * So a search title tuned for a result page cannot be written in frontmatter
 * without rewriting what the reader sees. The overrides below are read by the
 * <head> and nowhere else, which means a snippet can be rewritten freely while
 * the page itself — headings, intro, cards, breadcrumbs, structured data —
 * stays exactly as authored.
 *
 * Every field is optional. Omit one and the page keeps the value it passes to
 * BaseLayout today, so adding a page here is always additive.
 *
 * `primaryKeyword`, `supportingKeywords` and `intent` are editorial planning
 * fields. They are read by the dev-only snippet preview and, for matching only,
 * by the local search index. They are NEVER rendered into the page: there is no
 * meta keywords tag on this site and must not be one — the tag has been ignored
 * by search engines for well over a decade.
 *
 * Validated by assertValidSeoSnippets() on every build (astro.config.ts), and
 * the rendered HTML is re-checked afterwards by src/lib/seo-audit.ts.
 */
import { PAGES, type PageId, type SitePage } from "./pages";
import { SITE } from "./site";

/** Editorial search-intent label, for prioritization. Never rendered. */
export type SearchIntent =
  | "Commercial"
  | "Commercial investigation"
  | "Informational"
  | "Transactional"
  | "Info / Commercial";

/** Whether the brand suffix is appended to this page's <title>. */
export type BrandMode = "append" | "omit";

export interface PageSnippet {
  /**
   * The <title> text, before the brand suffix. Overrides whatever the page
   * passes to BaseLayout. Required for pages with no content entry behind them
   * (see assertValidSeoSnippets).
   */
  title?: string;
  /**
   * Whether to append the brand suffix. Defaults to "append", which is the
   * behaviour every page had before this registry existed. "omit" is for titles
   * that are strong on their own and would otherwise truncate: Google renders
   * the site name beside the result for an established site, and og:site_name
   * plus the WebSite schema still carry the brand.
   */
  brand?: BrandMode;
  /** The meta description. Does not change the page's visible intro. */
  description?: string;
  /** og:title / twitter:title, where social should read differently from search. */
  ogTitle?: string;
  /** og:description / twitter:description, same. */
  ogDescription?: string;
  /** The one query this page is written for. Editorial only. */
  primaryKeyword?: string;
  /** Close variants and secondary queries this page should also serve. Editorial only. */
  supportingKeywords?: readonly string[];
  /** Search intent, for prioritization. Editorial only. */
  intent?: SearchIntent;
  /** Why this snippet is written the way it is, for the next editor. */
  note?: string;
}

/**
 * Per-page snippets, in page-registry order. A key that is not a registered
 * page id fails the build, so this file can never drift from the site's URLs.
 */
export const PAGE_SNIPPETS: Partial<Record<PageId, PageSnippet>> = {
  // ---- Core pages --------------------------------------------------------
  home: {
    /**
     * Four nouns in the old title — tools, automation, workflows, small
     * business — competed for the same 50 characters and left none for what
     * separates this site from the fifty others answering the query. The two
     * that matter keep their place at the front, "workflows" moves into the
     * tail where it still reads, and the characters that opens up go to the
     * free interactive tools, which are the one thing on the site no
     * competitor for this query has.
     *
     * Still a hub's title, not the cluster's: the plural "Guides" says this
     * page is the index, so it is not written to outrank the use-case guide
     * that owns the head term. See the keyword note below.
     */
    title: "AI Tools for Small Business: Guides, Workflows & Free Tools",
    brand: "omit",
    /**
     * The description sells the method rather than the breadth. "Independent"
     * and "research-based" were both in the old one and both are abstract; a
     * dated price check is the specific, checkable version of the same promise
     * and the thing the pricing dataset actually delivers.
     *
     * No counts. A description that says "42 guides across 8 categories" is
     * wrong the week a guide is published, and this file holds static strings —
     * the page's own counted colophon is where live figures belong.
     */
    description:
      "Independent guides to AI tools, automation and prompts for small business. Verified list prices with the date each was checked, plus free calculators.",
    /**
     * Social gets the brand back: a shared link has no site-name line beside it
     * the way a search result does, so the name has to be in the title itself.
     */
    ogTitle: "Saayesh AI Flow: AI Tools & Automation for Small Business",
    /**
     * Deliberately no primaryKeyword. Every head term this site can realistically
     * win is already owned by a page written for it — "AI tools for small
     * business" by the use-case guide, "best AI tools for small business owners"
     * by the roundup, "how much does AI cost…" by the pricing guide. Giving the
     * homepage one of those would put it in competition with its own cluster,
     * which it would lose: a hub page is a worse answer to a specific query than
     * the page that answers it. The supporting terms below are positioning, so
     * the title and description stay in the right territory.
     */
    supportingKeywords: [
      "AI tools for solopreneurs",
      "AI automation for small business",
      "AI tool reviews",
    ],
    intent: "Info / Commercial",
    note: "A brand-led title spends the highest-value characters on a term only returning visitors search. Keyword-led here; the brand is still carried by og:site_name, the WebSite schema, and Google's own site-name line.",
  },
  about: {
    title: "About Us and Our Editorial Process",
    description:
      "Who runs Saayesh AI Flow, how we research AI tools, how we label testing, and how the site makes money.",
    intent: "Informational",
    note: "A trust page, not a keyword target: it is written for a reader checking who is behind a recommendation, so no primary keyword is assigned. Metadata unchanged.",
  },
  contact: {
    title: "Contact Us",
    description:
      "Contact Saayesh AI Flow with general questions, tool submissions, corrections, or business inquiries.",
    intent: "Informational",
    note: "Navigational page. Metadata unchanged.",
  },

  // ---- Utility pages (noindex; metadata is not a search surface) ----------
  "privacy-policy": {
    title: "Privacy Policy",
    description:
      "How Saayesh AI Flow collects, uses, and protects information when you visit the site or contact us.",
    note: "Noindexed in the page registry and excluded from the sitemap. Metadata unchanged.",
  },
  terms: {
    title: "Terms of Service",
    description:
      "The terms that apply when you use the Saayesh AI Flow website, including disclaimers and affiliate links.",
    note: "Noindexed. Metadata unchanged.",
  },
  "affiliate-disclosure": {
    title: "Affiliate Disclosure",
    description:
      "How Saayesh AI Flow earns money through affiliate links, and why commissions don't decide our recommendations.",
    note: "Noindexed. Metadata unchanged.",
  },

  // ---- AI Writing cluster ------------------------------------------------
  "ai-writing-tools": {
    title: "AI Writing Tools: Types, Limits & How to Choose",
    brand: "omit",
    primaryKeyword: "AI writing tools",
    supportingKeywords: ["types of AI writing tools", "how to choose an AI writing tool"],
    intent: "Info / Commercial",
    note: 'The hub <h1> stays "AI Writing Tools"; the search title adds what the hub actually answers, which a bare category label cannot signal.',
  },
  "best-ai-writing-tools": {
    title: "6 Best AI Writing Tools for 2026, Compared by Use Case",
    brand: "omit",
    primaryKeyword: "best AI writing tools",
    supportingKeywords: [
      "AI writing tools 2026",
      "AI writing tools comparison",
      "free AI writing tools",
    ],
    intent: "Commercial",
    note: 'Every page ranking for this query leads with a count ("The 6 Best…", "8 AI writing tools compared", "10 Best…"), and the old title led with nothing — the brand suffix took the characters a number would have. Six is the real number of tools on the page and "Compared by Use Case" is what the page does. "free AI writing tools" is a high-demand variant the page already answers in its own FAQ (ChatGPT, Claude and Grammarly free plans, Notion AI trial), so it needs no page of its own.',
  },
  "jasper-vs-claude-vs-chatgpt": {
    title: "Jasper vs Claude vs ChatGPT: Which Is Best for Business?",
    brand: "omit",
    primaryKeyword: "Jasper vs Claude vs ChatGPT for business",
    supportingKeywords: [
      "jasper vs chatgpt",
      "claude vs jasper",
      "best AI writing tool for business",
    ],
    intent: "Commercial",
    note: 'A bare three-way "X vs Y vs Z" names the contenders but not the question. The page has a "Which should you choose?" section with an explicit verdict, so the title now promises what it delivers. Description unchanged — it already names the comparison axes.',
  },
  "best-ai-copywriting-tools": {
    title: "AI Copywriting Tools: How to Choose the Right One",
    brand: "omit",
    primaryKeyword: "how to choose an AI copywriting tool",
    supportingKeywords: [
      "best AI copywriting tools",
      "AI copywriting software",
      "AI tools for sales copy",
    ],
    intent: "Info / Commercial",
    /**
     * A deliberate retarget, not a demotion. "best AI copywriting tools" returns
     * ranked listicles end to end — "19 Best … (Ranked & Compared)", "The 10 Best
     * …: Features, Pricing, and Verdicts", "Tested & Ranked" — and this page is
     * not one and must not become one: it gives no scores and no rankings on
     * purpose, because the site has no testing evidence for them. A title
     * promising "best" would win a click and lose the reader. What the page
     * actually delivers is the criteria, the tool categories, and a one-week way
     * to test a shortlist, which is a different and winnable query. The head term
     * stays as a supporting keyword, so the page still serves it.
     */
    note: 'Was targeting "best AI copywriting tools" with a page that has no ranked list; that SERP is all numbered listicles and the page gives no scores by design. Retargeted at the question it does answer, which its own H2s ("The criteria that separate them", "A one-week way to test a shortlist") deliver. The page\'s own title was changed with it, in the registry and in its frontmatter, so the <h1>, the cards, the breadcrumb label and Article.headline stopped claiming "Best" too — headline comes from the registry title, not from this override, so a snippet change alone would have left the claim in the structured data. Inbound anchor text in other entries still reads "best AI copywriting tools" deliberately: that is how the topic is referred to mid-sentence and it keeps the relevance signal for the supporting keyword, which is a different thing from the page calling itself the best.',
  },
  "ai-tools-for-blog-writing": {
    title: "AI Tools for Blog Writing: Workflow, Limits & Refreshes",
    brand: "omit",
    primaryKeyword: "AI tools for blog writing",
    supportingKeywords: ["AI tools for blog posts", "AI blog writing workflow"],
    intent: "Info / Commercial",
    note: 'The old title was the bare keyword plus the brand suffix and promised nothing a competing listicle does not. The three nouns are the page\'s three strongest sections, including the refresh section it calls the highest-value use of AI on an existing blog — and "refreshes" is a promise no competitor in this SERP makes. "AI tools for blog posts" replaces "AI for blog posts": it is the variant that actually autocompletes.',
  },

  // ---- AI Business cluster -----------------------------------------------
  "ai-business-tools": {
    title: "AI Business & Productivity Tools for Small Business",
    brand: "omit",
    primaryKeyword: "AI business tools",
    supportingKeywords: ["AI productivity tools", "AI tools for business admin"],
    intent: "Info / Commercial",
    note: 'The hub <h1> stays "AI Business & Productivity". The search title adds the audience the hub is written for.',
  },
  "best-ai-tools-for-small-business": {
    title: "11 Best AI Tools for Small Business in 2026, by Use Case",
    brand: "omit",
    primaryKeyword: "best AI tools for small business",
    supportingKeywords: [
      "best AI tools for small business owners",
      "AI software for small business",
      "free AI tools for small business",
      "best AI tools for small business automation",
    ],
    intent: "Commercial",
    note: 'Rendered at 77 characters and truncated mid-phrase; the "Best … in 2026" framing also separates it from the task-led use-case guide at /ai-by-industry/ai-tools-for-small-business/. Now leads with the count, because every result on page one of this query does ("10 best", "12 Best", "15 Best", "18 best", "25 Best") and a title without one reads as the shorter list. Eleven is the real number of tools, already stated in the description. The two added keywords are both answered on the page — a free-plans FAQ naming eight tools with free tiers, and a "Connecting everything" section for automation — so neither needs a page of its own.',
  },
  "ai-tools-vs-virtual-assistant": {
    primaryKeyword: "AI tools vs hiring a virtual assistant",
    supportingKeywords: ["AI vs virtual assistant", "should I hire a VA or use AI"],
    intent: "Informational",
    note: 'Title 47 characters, description 154. No change. The snippet preview flags that the title does not say "hiring" — accepted: "AI Tools vs Virtual Assistant" is the clearer headline, and the description carries the hiring comparison in full.',
  },
  "how-much-does-ai-cost-small-business": {
    title: "How Much Does AI Cost a Small Business? 2026 Prices",
    brand: "omit",
    description:
      "What AI software costs a small business at three budget levels: free, $20 to $50, and $100+ a month, with named tools, checked list prices and hidden costs.",
    primaryKeyword: "how much does AI cost for a small business",
    supportingKeywords: [
      "how much does ai cost a small business",
      "ai software pricing",
      "AI pricing for small business",
      "how much does AI cost per month",
    ],
    intent: "Transactional",
    note: 'Dropping "for" matches the observed Search Console query verbatim and reads identically. "2026 Prices" signals the freshness this query wants and is accurate: every price on the page is vendor-checked and dated. "AI software" in the description serves the ai-software-pricing query without a second page. "per month" is the strongest autocomplete variant of the head term and the description already answers it in those words ("$100+ a month"), so the page needs no change to serve it.',
  },
  "claude-for-small-business": {
    title: "Claude for Small Business: 8 Workflows, Limits & Pricing",
    brand: "omit",
    description:
      "What Claude for Small Business can and cannot do: eight practical workflows, the integrations each one needs, current pricing, and where approval still matters.",
    primaryKeyword: "claude for small business",
    supportingKeywords: [
      "claude for small businesses",
      "claude small business pricing",
      "claude business workflows",
      "claude for small business owners",
    ],
    intent: "Info / Commercial",
    note: 'The old description opened on "Explore", spending the first word on nothing, and repeated the keyword mid-sentence. The page has dedicated sections for limits and for cost that the old title never advertised. Also covers the plural query variant without a second page.',
  },
  "claude-vs-chatgpt-for-small-business": {
    brand: "omit",
    description:
      "Claude vs ChatGPT for small business in 2026, compared across real daily workflows: documents, support, spreadsheets, integrations, team plans and pricing.",
    primaryKeyword: "claude vs chatgpt for small business",
    supportingKeywords: [
      "claude or chatgpt for business",
      "claude vs chatgpt pricing",
      "claude vs chatgpt which is better",
    ],
    intent: "Commercial",
    /**
     * The year goes in the description, not the title. Every result on page one
     * of this query carries 2026 in its title, so the freshness cue is worth
     * having — but the title is already 54 characters and "Which Is Better?" is
     * the part that matches the question being asked. Adding the year there
     * would push it to 62 and put the answer-promise in the truncation zone,
     * which trades the stronger signal for the weaker one.
     */
    note: 'Title wording is good; it only truncated at 72 characters because of the brand suffix, and dropping the suffix fixes it with no copy change. The description now carries "in 2026" — accurate (published and price-checked in October 2026) and the freshness cue this SERP is saturated with — at the cost of "current" before "pricing", which the date already implies.',
  },
  /**
   * Added 2026-10-27. A dated migration deadline, so the title carries the date
   * rather than the year: "11 December" is the single most useful thing in the
   * result for someone who has just seen OpenAI's banner, and no competing
   * result leads with it. The brand suffix is dropped to keep the date out of
   * the truncation zone.
   *
   * The keyword set spans the two ways people arrive — "are custom GPTs going
   * away" (panic, from the banner) and "custom GPT to plugin migration"
   * (already accepted it, wants the steps). Both are answered on one page
   * because they are the same decision minutes apart, not two intents.
   */
  "custom-gpts-retiring": {
    brand: "omit",
    description:
      "OpenAI is retiring custom GPTs on 11 December 2026. What a plugin is, what migrates and what does not, and how to pick between a plugin, a Project and a Skill.",
    primaryKeyword: "custom GPTs retiring",
    supportingKeywords: [
      "OpenAI retiring custom GPTs",
      "custom GPT to plugin migration",
      "what replaces custom GPTs",
      "are custom GPTs going away",
      "how to migrate a custom GPT to a plugin",
      "ChatGPT plugins vs custom GPTs",
      "ChatGPT Projects vs custom GPTs",
    ],
    intent: "Informational",
    note: "Review on 11 December 2026: the title's deadline and the page's present tense both expire that day. If the page is kept past it, the title becomes the explanation of what replaced GPTs rather than a countdown to it.",
  },
  /**
   * Added 2026-10-27. Purely commercial intent — somebody with a card in hand
   * deciding between two line items — and the whole page one is personal
   * blogs, so the title's job is simply to match the comparison exactly and
   * promise the decision rather than a feature dump.
   *
   * "which ChatGPT plan for small business" sits in the supporting set rather
   * than being its own page: it is the same question asked without knowing the
   * tier names, and splitting them would put two pages of ours on one SERP.
   */
  "chatgpt-business-vs-plus": {
    brand: "omit",
    description:
      "ChatGPT Business vs Plus for a small business: what each tier buys you, how the training default differs, and the one rule that settles which to pay for.",
    primaryKeyword: "ChatGPT Business vs Plus",
    supportingKeywords: [
      "ChatGPT Plus vs Business",
      "which ChatGPT plan for small business",
      "is ChatGPT Business worth it",
      "ChatGPT Business plan features",
      "ChatGPT workspace vs personal account",
    ],
    intent: "Commercial",
  },
  /**
   * Added 2026-12-10. Three-way ladder companion, scoped away from the
   * two-way page above: the 2-way owns "chatgpt business vs plus" and its
   * mirror (12 imp, 11 imp, pos 43), which it ranks for; this page owns the
   * Enterprise-involved variants - "chatgpt plus vs enterprise" (pos 29),
   * "chatgpt plus vs chatgpt enterprise" (pos 50), "is chatgpt business
   * better than plus" (pos 27) - where the existing page's title does not
   * match the query. The two near-page-1 positions are the reason the new
   * page exists: a dedicated 3-way title is a stronger match than the 2-way
   * for those exact SERPs. Supporting keywords deliberately avoid the raw
   * "chatgpt business vs plus" phrase so the two pages do not compete.
   */
  "chatgpt-plus-vs-business-vs-enterprise": {
    title: "ChatGPT Plus vs Business vs Enterprise: Which Plan (2026)",
    brand: "omit",
    description:
      "Where ChatGPT Business is already enough, when Enterprise earns its contract, and the Plus and Pro cases most comparisons get backwards.",
    primaryKeyword: "ChatGPT Plus vs Business vs Enterprise",
    supportingKeywords: [
      "ChatGPT Plus vs Enterprise",
      "ChatGPT Business vs Enterprise",
      "ChatGPT Enterprise for small business",
      "difference between ChatGPT plans",
      "which ChatGPT plan should I buy",
    ],
    intent: "Commercial",
    note: "Deliberately does NOT list \"ChatGPT Business vs Plus\" as a supporting keyword - that query is owned by the 2-way page above and is its highest-impression search variant. This page targets the Enterprise-involved end of the cluster, where the 2-way title is a weak SERP match and the queries sit at position 27-50. Title uses the full 3-way phrase as the primary match and adds (2026) for freshness; description leads with a decision angle rather than a feature dump, because a feature dump is the dominant pattern on this SERP and one more will not win.",
  },
  /**
   * Added 2026-10-27. The site's first disclosure-and-obligations page, and the
   * first to target a question phrased in the first person — so the title keeps
   * the question form rather than converting it to a noun phrase, because that
   * is what both the query and the AI Overview above it look like.
   *
   * No year, no "2026": this answer is not a product that reprices. The one
   * dated thing on the page is the EU AI Act timing, which belongs in the body.
   */
  "ai-disclosure-to-clients": {
    brand: "omit",
    description:
      "Whether you have to disclose AI use to clients: what the law actually requires, why your contract matters more, and how to word it without losing the work.",
    primaryKeyword: "do I have to tell clients I use AI",
    supportingKeywords: [
      "AI disclosure to clients",
      "should freelancers disclose AI use",
      "do I need to disclose AI use",
      "telling clients you use AI",
      "AI disclosure statement example",
    ],
    intent: "Informational",
  },
  /**
   * Added 2026-10-28. A template query, which means the SERP is full of
   * gated-download pages and the reader's real fear is a twelve-page document
   * written for a company with a compliance team. So the title keeps
   * "template" — it is what they searched — and the description promises the
   * thing the downloads do not: the wording, on the page, one page long.
   */
  "ai-use-policy-template": {
    brand: "omit",
    description:
      "A one-page AI use policy for a small business, with wording to copy: approved tools, what data may go in, who reviews output, and who owns the grey cases.",
    primaryKeyword: "AI use policy template for small business",
    supportingKeywords: [
      "AI acceptable use policy template",
      "small business AI policy",
      "AI policy for employees",
      "how to write an AI policy",
      "AI usage policy example",
    ],
    intent: "Informational",
  },
  /**
   * Added 2026-10-28. The query is asked in fear ("am I allowed to do this"),
   * so the title answers the permission question rather than describing the
   * subject. "Consent" has to be in it because it is the word the law turns
   * on and the word the competing results use.
   */
  "ai-notetaker-consent": {
    brand: "omit",
    description:
      "When you need consent to use an AI notetaker, which states require everyone on the call to agree, and the line to say at the start to stay on the safe side.",
    primaryKeyword: "AI notetaker consent",
    supportingKeywords: [
      "is it legal to use an AI notetaker without consent",
      "do you need consent to record a meeting with AI",
      "AI meeting notes consent law",
      "are AI notetakers legal",
      "AI notetaker privacy",
    ],
    intent: "Informational",
  },
  /**
   * Added 2026-10-28. The one page on the site whose title is a negative, and
   * deliberately so: every competing result on this query is a thin listicle,
   * and the differentiator is that this site is willing to write the limits
   * down as a page rather than as a disclaimer at the bottom of a roundup.
   */
  "what-ai-cannot-do": {
    brand: "omit",
    description:
      "The jobs AI will not do for a small business, why the honest list beats the feature list, and what to keep human deliberately rather than by accident.",
    primaryKeyword: "what AI cannot do for a small business",
    supportingKeywords: [
      "what AI can and cannot do",
      "AI limitations for business",
      "what AI is bad at",
      "can AI replace a small business owner",
      "AI limitations small business",
    ],
    intent: "Informational",
  },
  "what-is-mcp-model-context-protocol": {
    title: "What Is MCP? Plain-English Guide for Small Business",
    brand: "omit",
    description:
      "MCP lets your AI talk directly to your business tools. What it is, who should care, and the 3 free servers worth setting up this week. Updated Nov 2026.",
    primaryKeyword: "what is MCP model context protocol",
    supportingKeywords: [
      "MCP for small business",
      "MCP explained simply",
      "how to use MCP Claude",
      "MCP server list",
      "MCP vs Zapier",
    ],
    intent: "Informational",
    note: "Targets the explainer search. Most MCP content is developer-focused; this page owns the small-business angle. Update the 3 recommended servers quarterly as the ecosystem evolves.",
  },
  "best-ai-browser-small-business": {
    title: "Best AI Browser 2026: Comet vs Dia vs ChatGPT Compared",
    brand: "omit",
    description:
      "Perplexity Comet, Dia, and ChatGPT desktop compared for small business. Pricing, agent features, privacy, and which one saves time. Nov 2026.",
    primaryKeyword: "best AI browser 2026",
    supportingKeywords: [
      "ChatGPT Atlas vs Perplexity Comet",
      "AI browser for small business",
      "is Perplexity Comet worth it",
      "Dia browser vs Arc",
      "AI browser for freelancers",
    ],
    intent: "Commercial investigation",
    note: "Atlas is dead (Aug 2026). Comparison pivoted to Comet vs Dia vs ChatGPT desktop+extension. Update with 30-day testing data when available. Recheck Dia Windows support and pricing tiers quarterly.",
  },
  "small-language-models-solopreneurs": {
    title: "Small Language Models: Save 70% on AI Without Losing Quality",
    brand: "omit",
    description:
      "You are overpaying for GPT-4o. The 4 smaller models that handle 80% of business tasks at a fraction of the cost, and how to start free. Nov 2026.",
    primaryKeyword: "small language models vs LLM",
    supportingKeywords: [
      "cheapest AI model for small business",
      "Llama 3.2 vs GPT-4o cost",
      "Groq vs OpenAI pricing",
      "local AI model for business",
      "SLM use cases small business",
    ],
    intent: "Commercial investigation",
    note: "Cost angle differentiates from developer-focused SLM content. Groq pricing changed Aug 2026 — recheck model availability on free tier quarterly. Update model list as new SLMs release.",
  },
  "ai-voice-agents-small-business-honest-review": {
    title: "AI Voice Agents for Small Business: Honest 2026 Review",
    brand: "omit",
    description:
      "AI voice agents promise to replace your receptionist. The real costs, where they work, where they fail, and 5 platforms compared. Nov 2026.",
    primaryKeyword: "AI voice agent small business",
    supportingKeywords: [
      "best AI receptionist for small business",
      "is AI voice agent worth it",
      "AI voice agent vs human receptionist cost",
      "AI voice agent problems",
      "Retell AI vs Synthflow vs Bland AI",
    ],
    intent: "Commercial investigation",
    note: "Framework article with TO REPLACE markers for interview data. Update with real quotes and testing data as Saad completes the 30-business survey. Recheck all vendor pricing quarterly.",
  },
  "vibe-coding-non-developers-30-day-experiment": {
    title: "Vibe Coding for Non-Developers: Build a SaaS in 30 Days?",
    brand: "omit",
    description:
      "A non-developer tries building a real SaaS with Lovable, Bolt.new, and Cursor. What shipped, what broke, and the real cost. Nov 2026.",
    primaryKeyword: "vibe coding for non developers",
    supportingKeywords: [
      "can non developer build SaaS",
      "Lovable vs Bolt.new vs Cursor",
      "is vibe coding worth it",
      "build SaaS without coding 2026",
      "vibe coding problems",
    ],
    intent: "Informational",
    note: "Framework article with TO REPLACE markers for Saad's 30-day experiment. Update with real costs, screenshots, and daily logs. Lovable had security vulnerabilities in 2025 — recheck before publishing.",
  },
  /**
   * Added 2026-10-28. The title names the conversations rather than promising
   * a count, because every result on this SERP promises a count — "25 best",
   * "40 prompts", "90 prompts for $37" — and matching that race is the one way
   * to lose it.
   *
   * "AI prompts for proposals" was removed from the supporting set during the
   * build: chatgpt-prompts-for-small-business already has a proposals and
   * pricing section, and leaving the term here would put two of our own pages
   * on one query. Cross-page supportingKeywords overlap is not blocked by the
   * build, so this separation is editorial discipline rather than something
   * that would have failed.
   */
  "ai-prompts-for-freelancers": {
    brand: "omit",
    description:
      "AI prompts for the freelance conversations that cost money: scope creep, raising your rate, a client who has gone quiet, and saying no without burning it.",
    primaryKeyword: "AI prompts for freelancers",
    supportingKeywords: [
      "ChatGPT prompts for freelancers",
      "AI prompts for client emails",
      "scope creep email template",
      "how to tell a client your rates are going up",
      "AI prompts for freelance writers",
    ],
    intent: "Informational",
  },
  /**
   * Added 2026-10-28. Purely a how-to, on a SERP made entirely of product
   * pages — so the title stays a how-to and never a "best tools", which is
   * the query this page must not drift into. The buying question already has
   * a home at best-ai-automation-tools.
   */
  "automate-invoice-follow-up": {
    brand: "omit",
    description:
      "How to automate invoice follow-up with AI without annoying clients: the daily check that replaces the trigger your accounting app lacks, and what to keep human.",
    primaryKeyword: "how to automate invoice follow-up with AI",
    supportingKeywords: [
      "automate invoice reminders",
      "AI invoice chasing",
      "automate payment reminders Zapier",
      "chase unpaid invoices automatically",
      "late payment reminder automation",
    ],
    intent: "Informational",
  },
  /**
   * Added 2026-10-28. The question form is kept because the competing results
   * all answer it with a single confident number, and the value of this page
   * is that the number is contested. "Actually" earns its place in a title
   * here for once — it is the promise.
   */
  "how-much-time-does-ai-save": {
    brand: "omit",
    description:
      "What the published AI time-savings figures are worth, how a number like 175 hours a year is built, and how to measure your own instead of someone else's.",
    primaryKeyword: "how much time does AI save a small business",
    supportingKeywords: [
      "how much time does AI actually save",
      "AI time savings statistics",
      "does AI really save time",
      "AI productivity gains small business",
      "how many hours does AI save per week",
    ],
    intent: "Informational",
  },
  /**
   * Added 2026-10-28. The query is phrased as a yes/no safety question, so the
   * title keeps the question form rather than converting it to a noun phrase -
   * the AI Overview above this SERP is answering the question, and a page that
   * does not visibly answer it loses the click.
   *
   * No year in the title. The mechanisms (training, retention, abuse
   * monitoring, legal preservation, sharing) are durable; it is the toggles and
   * plan names that date, and those are deliberately described rather than
   * screenshotted.
   *
   * Keyword separation from chatgpt-business-vs-plus is deliberate: every
   * tier-and-pricing phrase stays there, and nothing here bids on "which
   * ChatGPT plan". The two pages answer different questions about the same
   * product and must not compete.
   */
  "is-chatgpt-safe-for-business-data": {
    brand: "omit",
    description:
      "What really happens to company data you paste into ChatGPT - training, retention, deleted chats, share links, personal accounts - and what should never go in.",
    primaryKeyword: "is ChatGPT safe for business data",
    supportingKeywords: [
      "is ChatGPT safe to use for work",
      "does OpenAI keep my chats",
      "ChatGPT data privacy for business",
      "is it safe to put client data in ChatGPT",
      "does ChatGPT store your data",
    ],
    intent: "Informational",
  },
  /**
   * Added 2026-10-20. The commercial end of the support topic, and the page the
   * /ai-agents/ cluster sends its strongest use case to. Every result currently
   * ranking for this query is published by a chatbot vendor, so the angle here
   * is the one they cannot take: that the work is mostly writing your help
   * centre, and the software is the easy part.
   */
  "ai-chatbot-for-small-business": {
    title: "AI Chatbot for Small Business: What It Can Do",
    brand: "omit",
    primaryKeyword: "AI chatbot for small business",
    supportingKeywords: [
      "best AI chatbot for small business",
      "AI chatbot for website",
      "free AI chatbot for website",
      "how to add an AI chatbot to your website",
      "how much does an AI chatbot cost",
      "chatbot for small business website",
    ],
    intent: "Commercial",
    note: 'Rendered at 45 characters. "What It Can Do" rather than a number or a ranking, because the page has no hands-on testing behind it and sets expectations instead. All six supporting terms have their own section on the page — the website-embed question, the free tiers and their caps, and the cost models are each answered directly — so none of them is a promise the page cannot keep. "AI chatbot" alone is deliberately not the primary: that query is dominated by consumer chat apps and developer frameworks, neither of which this page serves.',
  },
  "small-business-ai-cost-calculator": {
    title: "Free Small Business AI Cost Calculator: Monthly & Annual",
    brand: "omit",
    description:
      "Free calculator for your monthly, annual and first-year AI software costs across tools, seats and usage fees, plus cost per employee and business unit.",
    primaryKeyword: "small business AI cost calculator",
    supportingKeywords: [
      "ai cost per business unit",
      "AI cost per employee",
      "AI software cost calculator",
      "first-year AI cost",
    ],
    intent: "Informational",
    note: 'Rendered at 79 characters, the longest on the site. "Free" leads because it is the first thing a searcher decides and it is factually true — no sign-up, runs in the browser. The description now surfaces cost per business unit and per employee, both answered by their own H2s on the page and both observed Search Console queries.',
  },
  "ai-tool-pricing-tracker": {
    title: "AI Tool Pricing Tracker: List Prices, Checked and Dated",
    brand: "omit",
    description:
      "Monthly and annual list prices for AI tools and the AI features in business software, each with the date we checked it. Sort, filter, or download as JSON.",
    primaryKeyword: "AI tool pricing",
    supportingKeywords: [
      "AI tools pricing comparison",
      "AI software pricing list",
      "how much do AI tools cost",
      "AI tools with free plans",
      "AI pricing dataset",
    ],
    intent: "Info / Commercial",
    /**
     * The one page on the site whose selling point is a date. Competing pages
     * for this query are vendor-roundup listicles with undated prices, which is
     * exactly the weakness a reader discovers only after acting on one — so
     * "Checked and Dated" is both the differentiator and a promise the page
     * keeps structurally, with a check date on every row.
     *
     * Deliberately not "Best AI Tool Pricing" or any value framing: the page
     * ranks nothing and scores nothing, and a title implying otherwise would
     * over-promise against a table that carries no verdicts.
     */
    note: 'Rendered at 55 characters. The primary is the head term "AI tool pricing"; the page is the only one on the site written for it, so it does not compete with the cost guide (which owns "how much does AI cost for a small business") or the calculator (which owns the calculator query). "Checked and Dated" is the differentiator against undated vendor roundups, and the download is surfaced in the description because "AI pricing dataset" intent wants the file, not the article.',
  },

  // ---- AI Automation cluster ---------------------------------------------
  "ai-automation": {
    title: "AI Automation & Workflows for Small Business",
    brand: "omit",
    primaryKeyword: "AI automation for small business",
    supportingKeywords: [
      "AI workflow automation for small business",
      "AI automation tools for small business",
      "AI automation use cases",
    ],
    intent: "Informational",
    /**
     * Retargeted off the bare head term. "AI automation" on its own is a career
     * query — every autocomplete variant is jobs, agency, course, specialist,
     * engineer or certification — and this hub explains what AI automation is
     * and how to build it, which is not what those searchers want. The qualified
     * term was already a supporting keyword here; it is simply the honest
     * primary, and the title has said so since it gained the audience qualifier.
     */
    note: 'Hub title gains the audience qualifier; the visible <h1> is unchanged. Primary moved from "AI automation" to the qualified term: the bare head term is dominated by job and agency intent this hub does not serve, while the qualified term matches both the title and the page.',
  },
  "zapier-ai-automation-examples": {
    title: "8 Zapier AI Automation Examples for Small Business",
    brand: "omit",
    description:
      "Eight Zapier AI automation examples for small business, from email triage to receipt logging, each with its trigger, tools, steps, action and expected benefit.",
    primaryKeyword: "Zapier AI automation examples",
    supportingKeywords: [
      "zapier automation examples",
      "AI automation examples for small business",
      "Zapier AI steps",
    ],
    intent: "Informational",
    note: 'A leading count is the most reliable improvement available on an "examples" query, and eight is the real number of examples on the page. The description trades the abstract "broken down into" for two named examples, so the kind of automation is visible before the click.',
  },
  "best-ai-workflows-for-solopreneurs": {
    title: "7 AI Workflows for Solopreneurs & Freelancers",
    brand: "omit",
    primaryKeyword: "AI workflows for solopreneurs",
    supportingKeywords: [
      "AI workflows for freelancers",
      "AI automation for freelancers",
      "AI tools for freelancers",
      "solopreneur AI setup",
    ],
    intent: "Info / Commercial",
    /**
     * "solopreneur" has almost no autocomplete surface of its own — the phrase
     * returns no suggestions at all, which is as close to a demand signal as a
     * free tool gives. "freelancer" does: AI tools, AI automation and AI agents
     * for freelancers all autocomplete. The page serves both audiences
     * identically — its seven workflows are email, content, invoicing,
     * scheduling, research, social and support, and invoicing in particular is
     * freelancer work — so naming the second audience in the title costs the
     * page nothing and reaches a query that is actually searched.
     */
    note: 'Dropped "best" from the primary keyword rather than from the title, which never claimed it: the page is seven workflows, not a ranked list. The count now leads, and "& Freelancers" reaches the audience term with demand — "solopreneur" autocompletes to nothing.',
  },
  "how-to-automate-email-with-ai": {
    primaryKeyword: "how to automate email responses with AI",
    supportingKeywords: [
      "AI email automation",
      "automate Gmail replies with AI",
      "how to automate Outlook emails with AI",
    ],
    intent: "Informational",
    note: 'Title 57 characters, description 151. No change — the title is already the verbatim autocomplete variant of this query. Outlook added as a supporting keyword because it autocompletes separately from Gmail and the page has a full method for it ("Method 2: Outlook and Power Automate"), which the description already names.',
  },
  /**
   * Added 2026-10-20. Three pages that take over work the pillar was doing in
   * passing. The pillar's "Choosing tools" section has been slimmed to an
   * orientation that links here, so the hub no longer competes with its own
   * cluster on platform-selection queries.
   */
  "ai-customer-service-automation": {
    title: "AI Customer Service Automation: How It Works",
    brand: "omit",
    primaryKeyword: "AI customer service automation",
    supportingKeywords: [
      "how to automate customer service",
      "automate customer support",
      "AI ticket deflection",
      "customer service automation examples",
      "AI support automation",
    ],
    intent: "Informational",
    note: '"How It Works" is the honest framing and the differentiator: the ranking results for this query are vendor pages selling a deflection rate, and none of them explains the mechanism a buyer is actually agreeing to. Deflection is kept as a supporting keyword rather than the primary because it is industry vocabulary — the people searching it already work in support, while the owner this page is written for searches the plainer phrasing.',
  },
  "n8n-vs-zapier-vs-make": {
    title: "n8n vs Zapier vs Make: Which Automation Platform?",
    brand: "omit",
    primaryKeyword: "n8n vs Zapier vs Make",
    supportingKeywords: [
      "Zapier vs Make vs n8n",
      "n8n vs Zapier",
      "Make vs Zapier",
      "best automation platform for small business",
      "n8n self-hosted vs cloud",
      "Zapier alternatives",
    ],
    intent: "Commercial",
    note: "Rendered at 49 characters. The highest commercial intent of anything left in this cluster, and the site already has standing on the topic through the Zapier examples guide. The word-order variants are listed separately because all three orderings autocomplete and resolve to the same comparison. No prices on the page: all three vendors price on different units and change them often, so the page explains the billing models instead and says why that matters more than the headline figure.",
  },
  "best-ai-automation-tools": {
    title: "Best AI Automation Tools: How to Choose by Category",
    brand: "omit",
    primaryKeyword: "best AI automation tools",
    supportingKeywords: [
      "AI workflow automation tools",
      "AI automation software",
      "best automation tools for small business",
      "AI workflow automation",
    ],
    intent: "Info / Commercial",
    note: 'Rendered at 51 characters. Deliberately a category guide rather than a ranked list, for the same reason as the agents buying guide: no hands-on testing evidence. "AI automation for small business" is absent from the supporting list on purpose — that term belongs to the pillar, and claiming it here would put a cluster page in competition with its own hub.',
  },
  /**
   * Added 2026-10-21. A brand query, which is a different search surface from
   * everything else in this cluster: the people typing it have already heard
   * the product name and want to know what it does, what it costs and whether
   * it is worth it. So the title leads on the brand plus the three things they
   * came for, and the page is written to answer them rather than to rank for a
   * category term it has no standing on.
   */
  "signatoro-email-signature-guide": {
    title: "Signatoro Email Signature: Setup, Pricing & AI Agents",
    brand: "omit",
    primaryKeyword: "Signatoro email signature",
    supportingKeywords: [
      "Signatoro review",
      "Signatoro Gmail setup",
      "Signatoro Zapier integration",
      "email signature for AI agents",
      "AI email automation signature",
      "automated email signature",
      "professional email signature",
    ],
    intent: "Info / Commercial",
    /**
     * The snippet title is 53 characters, which is why the brand suffix is
     * omitted: appending it would push the rendered title past the truncation
     * point for the sake of a word Google already prints beside the result.
     *
     * "Signatoro review" stays a *supporting* keyword and never appears in the
     * title, the <h1> or the description. The site has no hands-on testing
     * evidence for this product, so labelling the page a review would be a
     * claim it cannot support — see the testing rules in AGENTS.md. The page
     * carries no ScoreTable for the same reason.
     *
     * "Professional email signature" is deliberately last and is not the
     * target: that is a head term owned by signature-generator products, and a
     * brand guide would be the wrong result for it. It is listed because the
     * page genuinely explains what a professional signature contains, not
     * because it is trying to win the query.
     */
    note: 'Brand query. Title 53 characters, so the brand suffix is omitted rather than truncated. "Signatoro review" is a supporting keyword only and must never reach the title, heading or description: the page is research-based with no hands-on testing, so it is written and labelled as a guide. Pricing is on the page with a checked date, which is what this query wants; the complimentary-plan offer is disclosed in the body and the two promotional links are marked sponsored at the point of use.',
  },
  "ai-email-time-savings-calculator": {
    title: "AI Email Time Savings Calculator: Free ROI Tool",
    brand: "omit",
    description:
      "Estimate how much time AI email automation could save your business. Compare manual replies, human review time and software costs with our free calculator.",
    primaryKeyword: "ai email time savings calculator",
    supportingKeywords: [
      "email automation time savings calculator",
      "ai email automation roi calculator",
      "email reply time savings calculator",
      "ai email productivity calculator",
      "email automation break-even calculator",
      "hours saved on email per month",
    ],
    intent: "Informational",
    /**
     * "email automation roi for small business" was dropped from the supporting
     * list: its autocomplete surface is email *marketing* ROI — campaign open
     * rates and revenue per send — which is a different product and a different
     * reader. This calculator models reply and triage time, so chasing that
     * query would bring in traffic the page cannot serve. The two replacements
     * are figures the calculator actually returns: a break-even monthly email
     * volume and monthly hours saved.
     */
    note: 'The <h1> is "AI Email Time Savings & ROI Calculator"; the search title drops the ampersand, which search results render inconsistently, and leads on the saving a searcher is looking for. "Free" is factually true — no sign-up, runs in the browser — and is the first thing a searcher decides. The brand suffix is dropped because the title is 46 characters and the suffix would push it to 64. The ROI framing is carried in the title rather than the description so the description can spend its length on the three inputs that make this calculator different from a naive savings estimate: manual reply time, human review time, and software cost.',
  },

  // ---- Free AI Tools pillar -----------------------------------------------
  "free-ai-tools": {
    title: "Free AI Tools: Quiz, Prompt Library & Weekly Radar",
    brand: "omit",
    description:
      "Free interactive tools for small business: an AI tool finder quiz, a searchable prompt library, and a weekly radar of new AI launches and price changes.",
    primaryKeyword: "free AI tools",
    supportingKeywords: [
      "free AI tools for small business",
      "AI tool finder quiz",
      "free AI prompt library",
      "AI tools this week",
    ],
    intent: "Commercial",
    note: "Hub for the interactive utilities that sit outside any single content cluster. Title leads with 'Free' because every searcher on this query filters by price first.",
  },
  "ai-detector": {
    title: "AI Detector: Free Pattern Check for AI-Written Text",
    brand: "omit",
    description:
      "Free in-browser AI detector. 5 transparent signals, shows which markers triggered the score, no sign-up, no uploads. Honest about limits — not a verdict.",
    primaryKeyword: "AI detector",
    supportingKeywords: [
      "AI content detector",
      "ChatGPT detector",
      "AI writing detector",
      "free AI detector",
      "check if text is AI",
    ],
    intent: "Commercial investigation",
    note: "The head term 'AI detector' is extremely competitive and dominated by tools that overclaim accuracy. Title leads with 'Free' (price filter) and 'Pattern Check' rather than 'detector', which signals the editorial stance: a transparent heuristic, not a verdict. Description names the five-signal breakdown and privacy stance because those are the two real differentiators from ZeroGPT/GPTZero-style classifiers that return a single confidence percentage.",
  },
  "ai-humanizer": {
    title: "AI Humanizer: Strip Generic Markers from AI Writing (Free)",
    brand: "omit",
    description:
      "Free in-browser AI humanizer. Swaps ~100 LLM-overused phrases, adds safe contractions, thins transitions, halves em-dashes. Every change shown.",
    primaryKeyword: "AI humanizer",
    supportingKeywords: [
      "AI to human text",
      "humanize AI writing",
      "free AI humanizer",
      "ChatGPT humanizer",
      "make AI writing sound human",
    ],
    intent: "Commercial investigation",
    note: "Pairs with the AI Detector page: the detector shows which patterns a text has, the humanizer strips them. Title avoids 'bypass detector' phrasing because that framing attracts the fraud use case we deliberately will not serve (see the page's ethics section). Description leads with the concrete transformations (~100 phrases, contractions, transitions, em-dashes) because the honest differentiator is that we show every change rather than returning a rewritten blob.",
  },
  "ai-tool-finder-quiz": {
    title: "AI Tool Finder Quiz: Which AI Tool Is Right for You?",
    brand: "omit",
    description:
      "Answer 4 quick questions about your role, budget and experience. Get a personalised AI tool recommendation with alternatives and honest trade-offs.",
    primaryKeyword: "which AI tool should I use",
    supportingKeywords: [
      "AI tool finder quiz",
      "AI tool recommendation quiz",
      "best AI tool for me",
      "AI tool quiz",
      "find the right AI tool",
    ],
    intent: "Commercial investigation",
    note: "The quiz format targets navigational-commercial intent: the searcher knows they want a tool but not which one. Title is a question-answer pair because that is what the SERP shows for this query shape.",
  },
  "prompt-library": {
    title: "Free AI Prompt Library: Ready-Made Prompts by Category",
    brand: "omit",
    description:
      "Browse and copy free AI prompts for writing, marketing, business, and more. Each prompt is tagged by task and difficulty, with a one-click copy button.",
    primaryKeyword: "free AI prompt library",
    supportingKeywords: [
      "AI prompts copy paste",
      "ChatGPT prompts library",
      "free prompts for AI tools",
      "AI prompt templates",
      "ready-made AI prompts",
    ],
    intent: "Informational",
    note: "Leads on 'Free' and 'Ready-Made' because the SERP is dominated by paid prompt packs. The differentiator is that every prompt is free, copyable, and links to the relevant guide.",
  },
  "ai-weekly-radar": {
    title: "AI Weekly Radar: New Tools, Price Changes & Feature Launches",
    brand: "omit",
    description:
      "A curated weekly digest of AI tool launches, pricing updates, and notable feature changes. Skimmable, honest, and written for small business owners.",
    primaryKeyword: "AI tools this week",
    supportingKeywords: [
      "new AI tools weekly",
      "AI tool news this week",
      "AI weekly update",
      "latest AI tools launched",
      "AI tool price changes",
    ],
    intent: "Informational",
    note: "Freshness-driven page. The title leads on the cadence (weekly) and the three things the page tracks. No count claims — the page has no archive yet.",
  },

  // ---- AI Agents cluster -------------------------------------------------
  /**
   * The newest cluster, and the one whose SERP is least trustworthy: on the
   * head term and on every commercial variant of it, the ranking results are
   * published by companies selling an agent. That shapes the metadata here. The
   * titles lead on the distinction and the limits rather than on a ranking,
   * because "independent" is the only thing this cluster can offer that the
   * incumbents structurally cannot.
   */
  "ai-agents": {
    title: "AI Agents: What They Are & When to Use One",
    brand: "omit",
    primaryKeyword: "AI agents",
    supportingKeywords: ["what are AI agents", "AI agents explained", "AI agents for business"],
    intent: "Informational",
    note: 'The hub <h1> stays "AI Agents" — 9 characters, and nothing a searcher can act on. The head term is extremely broad and much of it is developer intent (frameworks, SDKs, building one); "When to Use One" points the title at the operator rather than the builder, which is who the page is written for. "what are AI agents" is kept as a supporting keyword rather than given its own page on purpose: the hub answers it in its first section, and a separate definition page would compete with the hub for the same query.',
  },
  "ai-agents-for-small-business": {
    title: "AI Agents for Small Business: What They Do (2026 Guide)",
    brand: "omit",
    description:
      "A plain take on what an AI agent is, the jobs small businesses are handing one in 2026, what it costs, and where the honest answer is still a person.",
    primaryKeyword: "AI agents for small business",
    supportingKeywords: [
      "AI agent for small business",
      "AI agents for small businesses",
      "what are AI agents for small business",
      "how do AI agents help small business",
    ],
    intent: "Info / Commercial",
    note: 'Companion to best-ai-agents-for-small-business, scoped to the earlier informational slice of the head term. The best- page owns the commercial "which product to buy" intent and its snippet sells the framework-over-ranking stance; this page owns the "what is this and do I even need one" intent for searchers who are not yet shopping. Supporting keywords are the plural/singular and interrogative variants, which the best- page does not target. No pricing figures, no rankings, no product-category table in the snippet — those live on the best- page, and separating them lets Google pick the one that matches each query.',
  },
  "best-ai-agents-for-small-business": {
    title: "Best AI Agents for Small Business in 2026: How to Choose",
    brand: "omit",
    description:
      "The 4 AI agent categories, 7 questions that separate a good fit from a costly mistake, and the pricing traps to check before you sign up.",
    primaryKeyword: "best AI agents for small business",
    supportingKeywords: [
      "AI agents for small business",
      "AI agent tools for business",
      "AI agent pricing",
      "AI agents for customer support",
    ],
    intent: "Commercial",
    /**
     * The title deliberately does not promise a ranked list, and the page does
     * not contain one. Every competing result does, and all of them are vendor
     * blogs ranking their own product first. A numbered list here would be
     * either dishonest — this site has no hands-on testing evidence for agent
     * products — or a copy of theirs. Selection criteria plus categories is
     * what the page can actually stand behind, so that is what the snippet
     * sells. It costs some clicks from searchers who wanted a table.
     *
     * Description override: the MDX description reads well as an intro
     * paragraph but is generic as a search result — "the categories that
     * exist, the questions that matter" says what the page does without
     * numbering any of it. The override leads with concrete counts (4
     * categories, 7 questions) and names the consequence (costly mistake,
     * pricing traps), which is specific enough to differentiate in a SERP
     * full of vendor-written descriptions that all say "ranked" or "compared".
     */
    note: 'Rendered at 48 characters. "How to Choose" rather than a number, because the page is criteria and categories rather than a ranking — there is no hands-on testing behind this cluster, and a ranked table would imply there is. The pricing variant is worth keeping: agent products are priced per resolution or per run far more often than per seat, which the page explains and which is the detail that surprises buyers.',
  },
  "ai-agents-vs-automation": {
    title: "AI Agents vs Automation: The Real Difference",
    brand: "omit",
    primaryKeyword: "AI agents vs automation",
    supportingKeywords: [
      "AI agent vs workflow automation",
      "difference between AI agent and automation",
      "AI agents vs RPA",
      "do I need an AI agent or an automation",
    ],
    intent: "Informational",
    note: "Rendered at 44 characters. The most useful page in the cluster and the one most likely to earn links, because the distinction is genuinely muddled in the market and the honest answer — most people searching for an agent want a workflow — is one no vendor will publish. It is also the cluster's main bridge into /ai-automation/, which is where a large share of this traffic should end up.",
  },
  "ai-agent-use-cases": {
    title: "AI Agent Use Cases: 8 Jobs Worth Handing Over",
    brand: "omit",
    primaryKeyword: "AI agent use cases",
    supportingKeywords: [
      "AI agent examples",
      "what can AI agents do",
      "AI agent use cases for business",
      "real world AI agent examples",
    ],
    intent: "Informational",
    note: 'Rendered at 45 characters. Eight is the real count of task sections on the page. "Worth Handing Over" is doing the same filtering job as "for Work" on the prompt-examples page: this query returns a lot of enterprise and developer content, and the page is written for an owner deciding which of their own tasks to delegate. Each section states the supervision the task still needs, which is what separates it from the example lists that dominate this SERP.',
  },
  /**
   * Added 2026-12-10. Function-scoped sibling to best-ai-agents-for-small-business.
   * The near-page-1 signal that justifies the page: "top ai marketing agents
   * for small business growth" sits at position 6.4 with 5 impressions, which
   * for a title Google has not yet seen a strong match for is a loud hint
   * that a dedicated page lands on page 1. The 43-imp "top rated marketing
   * ai agents for small businesses" variant at position 75 is the volume
   * case alongside it.
   *
   * Scoped away from best-ai-agents-for-small-business: that page owns the
   * role-agnostic framework (4 agent categories, 7 questions); this page
   * applies the same no-ranking stance to marketing specifically (4 marketing
   * job categories - content, outreach, social, analytics - with
   * representative vendors in each). Supporting keywords are the marketing-
   * specific variants only - no overlap with the generic best- page.
   */
  "ai-marketing-agents-for-small-business": {
    title: "AI Marketing Agents for Small Business: What They Do (2026)",
    brand: "omit",
    description:
      "The four marketing jobs an AI agent can genuinely help with, who publishes in each category, and when a Zapier automation is the smarter buy.",
    primaryKeyword: "AI marketing agents for small business",
    supportingKeywords: [
      "marketing AI agents for small business",
      "top rated marketing AI agents for small businesses",
      "best AI agents for marketing",
      "AI agents for marketing small business",
      "AI content agent for small business",
    ],
    intent: "Commercial investigation",
    note: "Deliberately no ranked table in the title or on the page - the SERP is dominated by vendor-written ranked lists and one more will not win. Differentiator is the 4-category functional map (content, outreach, social, analytics) plus the no-hands-on-testing stance stated up front. The 2026 suffix is held in the title because the agent category churns product names quarterly; a freshness signal in the snippet beats a generic headline. Description leads with \"four jobs\" rather than \"best tools\" to match the informational intent behind the position-6 query.",
  },
  "claude-duet-vs-openai-dots-vs-meta-muse": {
    title: "Claude Duet vs OpenAI Dots vs Meta Muse",
    brand: "append",
    description:
      "Claude Duet, OpenAI Dots and Meta Muse compared on what you can actually get: who each one is built for, what it connects to, and who is still locked out.",
    primaryKeyword: "Claude Duet vs OpenAI Dots vs Meta Muse",
    supportingKeywords: [
      "Claude Duet vs Meta Muse",
      "OpenAI Dots vs Meta Muse",
      "Claude Duet vs Dots",
      "Dots vs Duet vs Muse",
      "proactive AI agent comparison",
      "best personal AI agent for business",
    ],
    intent: "Info / Commercial",
    note: "Rendered at 39 characters, short enough to take the brand suffix rather than omit it - the three product names are unfamiliar enough that the publisher beside them is doing useful work. The one page in this cluster competing on freshness rather than depth: all three products shipped between 8 September and 21 October 2026, so the SERP is almost entirely launch-day news coverage that answers what each one is and not whether a reader can have it. The eligibility angle is the gap - Duet is a US waitlist, Muse is US and Canada, and Dots excludes Pro users in the EEA, the UK and Switzerland - and it is also why there is no ranked winner on the page: nobody can honestly rank three products they cannot all use. Review this one on a schedule rather than when something breaks; the access rules are the whole value and every one of them is temporary.",
  },
  "what-is-claude-duet": {
    title: "What Is Claude Duet? Anthropic's Proactive AI Agent",
    brand: "omit",
    description:
      "Claude Duet explained: what Anthropic's proactive agent does, what it connects to, what it refuses to do, who can get it, and whether it is worth the waitlist.",
    primaryKeyword: "what is Claude Duet",
    supportingKeywords: [
      "Claude Duet",
      "Claude Duet explained",
      "how to get Claude Duet",
      "Claude Duet waitlist",
      "Claude Duet features",
      "Claude Duet for small business",
      "is Claude Duet worth it",
    ],
    intent: "Informational",
    note: "Rendered at 50 characters, so the brand suffix is omitted rather than truncated. The only page on the site built on the owner's validated Semrush volume for a single product query, and it exists because the intent is genuinely separate from the three-way comparison beside it: this reader has heard the name and wants to know what it is, not which of three rivals they qualify for. The question mark is kept because the query is phrased as one and the H1 answers it in the first line. Scope discipline matters more here than usual - the comparison owns eligibility across the category, this owns Duet's own mechanics, and the operational detail (shared plan usage limits, the approval boundaries, the named SMB connectors) is deliberately unique to this page so the two never converge into near-duplicates.",
  },

  // ---- AI News -----------------------------------------------------------
  /**
   * The one hub on the site that is not written for a head term, because its
   * head term is not available: "AI news" and every near variant of it is held
   * by the trade press, which publishes more in a day than this site does in a
   * month and has the domain history to match. Competing there would be a
   * straightforward waste of the hub's title.
   *
   * So the hub is targeted at the qualified query it can answer — what a recent
   * development means for a small business — and the individual stories are
   * each targeted at their own named subject, where a specific, honest page has
   * a real chance against generalist wire coverage.
   */
  "ai-news": {
    title: "AI News for Small Business: What Changed & What to Do",
    brand: "omit",
    description:
      "Recent AI developments explained for people running a business: what is actually confirmed, what was overclaimed, and what it changes for you in practice.",
    primaryKeyword: "AI news for small business",
    supportingKeywords: ["latest AI news", "AI news today", "AI industry news", "what's new in AI"],
    intent: "Informational",
    note: 'The <h1> stays "AI News" — 7 characters, and a label rather than a promise. The bare head term is not a realistic target here and is deliberately kept as a supporting keyword only: TechCrunch, The Verge and the security press own it on volume and freshness, and a weekly hub cannot out-publish a newsroom. The qualified primary is the gap, because almost nobody covering an AI story writes the paragraph a small business owner actually needs, which is whether it affects them and what to do about it. Review this hub\'s snippet if the publishing cadence ever changes: the copy promises recency, and a hub that goes quiet for a quarter should say less.',
  },
  "php2shell-ai-found-php-flaw": {
    title: "PHP2Shell Explained: The AI-Found PHP Flaw & What to Do",
    brand: "omit",
    description:
      "AI models found two critical PHP flaws hiding for a decade. What PHP2Shell is, which claims were retracted, and the versions to upgrade to if you run PHP.",
    primaryKeyword: "PHP2Shell explained",
    supportingKeywords: [
      "PHP2Shell",
      "CVE-2026-109618",
      "CVE-2026-109619",
      "PHP2Shell WordPress",
      "AI found PHP vulnerability",
      "is my website affected by PHP2Shell",
      "PHP2Shell patched versions",
    ],
    intent: "Informational",
    /**
     * The bare entity term is a supporting keyword rather than the primary for
     * the same reason as the hub above: Wiz published the research, and the
     * security press, the distro vendors and half the scanner companies all
     * covered it within 48 hours. What none of them wrote is the version aimed
     * at someone who runs one WordPress site and does not know whether "PHP
     * 8.2.35" is something they have. That reader is the target, and the
     * practical variants below are how they ask.
     */
    note: 'Rendered at 54 characters. A dated story, which makes this the one page on the site where the snippet should age out: if the exploitation picture changes materially, rewrite the description rather than leaving a promise about "retracted" claims that the page no longer explains. The retraction is in the description on purpose — Unit 42 pulled its agentic-AI post-exploitation claim on 2026-10-25 and most of the coverage still carries it, so the correction is the single most useful thing this page offers a searcher who has already read two other articles about it.',
  },
  "jensen-huang-nvidia-spy-scandal-explained": {
    title: "Jensen Huang Nvidia Spy Scandal Explained (Nov 2026)",
    brand: "omit",
    description:
      "U.S. intelligence believes Nvidia CEO Jensen Huang was targeted by a Chinese spy operation. What is confirmed, what is alleged, and what it means for AI chips.",
    primaryKeyword: "Jensen Huang spy scandal",
    supportingKeywords: [
      "Jensen Huang Chinese spy",
      "Nvidia CEO scandal",
      "Jensen Huang affair",
      "Nvidia spy scandal explained",
      "Jensen Huang Congress",
      "Nvidia stock drop spy",
    ],
    intent: "Informational",
    note: "A breaking-news explainer. The story is developing, so update the description and body as congressional testimony (Nov 18) and investigation outcomes emerge. Primary keyword targets the explainer intent; the bare-name searches belong to NYT and Bloomberg.",
  },
  "who-is-alice-huang-nvidia-spy": {
    title: "Who Is Alice Huang? Nvidia Spy Scandal Explained",
    brand: "omit",
    description:
      "Alice Huang is the Megaspeed executive at the center of the Nvidia spy scandal. Who she is, what Megaspeed does, and what is alleged versus confirmed.",
    primaryKeyword: "who is Alice Huang",
    supportingKeywords: [
      "Alice Huang Nvidia",
      "Alice Huang Megaspeed",
      "Alice Huang spy",
      "Megaspeed Nvidia chips China",
      "honeypot operation Nvidia",
    ],
    intent: "Informational",
    note: "Targets the person-search intent that news outlets satisfy with a paragraph inside a longer article. A standalone profile page has room to explain Megaspeed and the honeypot allegation in full, which is what the searcher actually wants.",
  },

  // ---- Getting Started cluster -------------------------------------------
  "getting-started": {
    title: "Getting Started with AI: A Small Business Guide",
    brand: "omit",
    primaryKeyword: "how to start using AI in a small business",
    supportingKeywords: [
      "getting started with AI",
      "how to start using AI",
      "AI basics for business",
    ],
    intent: "Informational",
    /**
     * "getting started with AI" is a navigational collision, not a topic: its
     * autocomplete is almost entirely other products that begin with the same
     * letters — Airbnb, Airtable, Airflow, AirPods — plus "AI agents", which is
     * a different subject. The hub is a first-month guide for a small business
     * owner, so the primary is the qualified query it can actually answer. The
     * bare term stays supporting; the title already carries both.
     */
    note: 'Hub title gains the audience qualifier; the visible <h1> is unchanged. Primary moved to the qualified query: the bare "getting started with AI" autocompletes mostly to unrelated "air…" products and to AI agents, so it is not a term this hub should be measured against.',
  },
  "how-to-use-ai-tools": {
    brand: "omit",
    primaryKeyword: "how to use AI tools",
    supportingKeywords: [
      "how to use AI tools effectively",
      "how to use AI tools at work",
      "how to use AI for work",
      "AI tools beginner guide",
    ],
    intent: "Informational",
    note: "Title and description are both good; the page only truncated at 71 characters because of the brand suffix. Dropping it fixes the title with no copy change. The two added keywords are the strongest autocomplete variants of the head term and both describe this page exactly — it is a working process for using AI on real work tasks, not a tool list.",
  },
  "how-to-write-effective-ai-prompts": {
    brand: "omit",
    primaryKeyword: "how to write effective AI prompts",
    supportingKeywords: [
      "how to write good AI prompts",
      "how to write AI prompts",
      "prompt writing guide",
    ],
    intent: "Informational",
    note: 'Same as above: 75 characters rendered, entirely from the suffix. Copy unchanged. "good" rather than "effective" is the variant people actually type — it autocompletes where "effective" barely does — and the page answers the identical question, so it is a supporting keyword rather than a retarget.',
  },
  "ai-tools-for-beginners": {
    primaryKeyword: "AI tools for beginners",
    supportingKeywords: [
      "best AI tools for beginners",
      "AI tools for beginners 2026",
      "free AI tools for beginners",
      "first AI tool to try",
    ],
    intent: "Info / Commercial",
    note: 'Title 56 characters, description 153. No change. Both added keywords are already answered on the page — it has a "Free versus paid" section, and the description names free versus paid explicitly — so neither is a promise the page cannot keep.',
  },

  // ---- AI by Industry cluster --------------------------------------------
  "ai-by-industry": {
    title: "AI by Industry: Tools & Use Cases by Sector",
    brand: "omit",
    primaryKeyword: "AI tools by industry",
    supportingKeywords: ["AI use cases by industry", "industry-specific AI tools"],
    intent: "Informational",
    note: 'The hub <h1> stays "AI by Industry", which says nothing on its own in a list of results.',
  },
  "ai-tools-for-marketing": {
    title: "AI Tools for Marketing: Use Cases & Workflows",
    brand: "omit",
    primaryKeyword: "AI tools for marketing",
    supportingKeywords: [
      "AI for marketing teams",
      "AI tools for marketing teams",
      "AI tools for marketing research",
      "AI tools for marketing content creation",
      "AI marketing workflows",
    ],
    intent: "Informational",
    note: 'Rendered at 75 characters. Shortening "Practical Use Cases and Workflows" to "Use Cases & Workflows" keeps the meaning at 45 characters. The marketing head term has an unusually deep modifier set in autocomplete; the three added here are the ones with their own H2s on the page ("Research", "Drafting copy", "Repurposing content"). "and sales" and "agencies" autocomplete too and are deliberately absent: the page covers neither.',
  },
  "ai-tools-for-ecommerce": {
    title: "AI Tools for E-commerce: Practical Use Cases",
    brand: "omit",
    primaryKeyword: "AI tools for e-commerce",
    supportingKeywords: [
      "AI tools for ecommerce business",
      "AI tools for ecommerce marketing",
      "AI for online stores",
      "AI ecommerce use cases",
    ],
    intent: "Informational",
    note: 'Rendered at 67 characters. "Practical Ways to Use AI" duplicates what "AI Tools for E-commerce" already says; "Practical Use Cases" is shorter and clearer. Both added keywords use the unhyphenated "ecommerce", which is how autocomplete returns every variant of this query and how the URL slug is already written; the hyphenated form stays in the title because it reads better and Google treats the two as the same word.',
  },
  "ai-tools-for-small-business": {
    title: "AI Tools for Small Business: 7 Everyday Tasks",
    brand: "omit",
    primaryKeyword: "AI tools for small business",
    supportingKeywords: ["AI use cases for small business", "what can AI do for my business"],
    intent: "Informational",
    note: "Rendered at 66 characters, and its old title read almost identically to the buying roundup at /ai-business-tools/best-ai-tools-for-small-business/. The two have genuinely different intents — learn what AI is for, versus choose what to buy — and the titles now say so. Seven is the real number of task sections on the page.",
  },
  "ai-tools-for-dentists": {
    title: "AI Tools for Dentists: A 2026 Buying Guide",
    brand: "omit",
    description:
      "Which AI tools genuinely help a dental practice, the four categories they fall into, what to ask about HIPAA and pricing, and where most practices should start.",
    primaryKeyword: "AI tools for dentists",
    supportingKeywords: [
      "AI tools for dental practice",
      "AI for dentists",
      "AI dental software",
      "HIPAA compliant AI tools for dentists",
      "dental AI scribe",
    ],
    intent: "Info / Commercial",
    note: 'Title 42 characters, description 160. The head term "ai tools for dentists" is held by AI-generated spam and LinkedIn posts, so the title leads with the head term and adds "A 2026 Buying Guide" to signal editorial intent against the listicles. "dental practice" is the near-equal variant autocomplete returns and lands the same page without a word of change; "AI for dentists" is the shorter sibling. The HIPAA and scribe keywords are lifted from the H2s that carry them, both observed autocomplete tails.',
  },
  "ai-tools-for-therapists": {
    title: "AI Tools for Therapists: What Is and Is Not Safe",
    brand: "omit",
    description:
      "Which AI tools genuinely help a therapy practice, where the ethical line sits, how to handle HIPAA and consent, and what AI should never do in a session.",
    primaryKeyword: "AI tools for therapists",
    supportingKeywords: [
      "AI for therapists",
      "AI tools for therapy practice",
      "AI for mental health professionals",
      "HIPAA compliant AI for therapists",
      "AI therapy notes",
    ],
    intent: "Info / Commercial",
    note: "The therapy SERP is held by vendor pages selling scribes and chatbots, none of which treats the ethics question seriously. The title adds the compliance framing that none of the incumbents carry, and the supporting keywords include both the clinician-facing variant (therapists) and the practice-wide variant (therapy practice, mental health professionals).",
  },
  "ai-tools-for-accountants-pakistan": {
    title: "AI Tools for Accountants in Pakistan (2026)",
    brand: "omit",
    description:
      "Which AI tools a Pakistani accounting practice can actually buy and use, where FBR and SBP rules bite, and where general assistants beat specialised software.",
    primaryKeyword: "AI tools for accountants in Pakistan",
    supportingKeywords: [
      "AI accounting software Pakistan",
      "AI for Pakistani accountants",
      "ChatGPT for accountants Pakistan",
      "AI tools for Pakistani accounting firms",
    ],
    intent: "Info / Commercial",
    note: "Geo-specific head term with weak competition - only ICT.edu.pk and vendor blogs rank for it, with no editorial coverage of the access and payment questions that dominate real Pakistani adoption. The title names the year to signal a current-market read, and the supporting keywords cover the two common variants (Pakistan vs Pakistani).",
  },
  "ai-tools-for-coaches": {
    title: "AI Tools for Coaches: What Helps, What Crosses the Line",
    brand: "omit",
    description:
      "Which AI tools genuinely help a coaching practice, where the ethical line sits, how to handle client data, and the admin wins that start paying off in weeks.",
    primaryKeyword: "AI tools for coaches",
    supportingKeywords: [
      "AI for coaches",
      "AI tools for coaching business",
      "AI for life coaches",
      "AI for business coaches",
      "AI for executive coaches",
    ],
    intent: "Info / Commercial",
    note: "Head term with high commercial intent and a SERP split between vendor demos and generic coach-productivity blog posts. The title's second clause signals the ethics angle none of the incumbents cover. Supporting keywords include life/business/executive coach variants, all of which land the same page because the ethical framework applies across coaching modalities.",
  },
  "ai-tools-for-cleaning-businesses": {
    title: "AI Tools for Cleaning Businesses: What Earns Its Cost",
    brand: "omit",
    description:
      "Where AI fits in a cleaning business: quotes, scheduling, Google reviews and invoicing. Plus the common AI tools that are overkill for this trade.",
    primaryKeyword: "AI tools for cleaning businesses",
    supportingKeywords: [
      "AI for cleaning companies",
      "AI tools for cleaning services",
      "AI for residential cleaning business",
      "AI for commercial cleaning",
      "AI software for cleaning businesses",
    ],
    intent: "Info / Commercial",
    note: "Very low competition in the SERP - no established authority covers this specifically, and vendor pages are all either generic service-business roundups or field-service platforms. The title refuses the listicle framing and leads with the test the content applies - does the tool earn its cost? Supporting keywords cover the residential/commercial split autocomplete returns.",
  },
  "ai-prompts-for-accountants": {
    title: "AI Prompts for Accountants: The Conversations",
    brand: "omit",
    description:
      "AI prompts for the accounting conversations that waste the most hours: plain-English tax explanations, chasing records, scope changes, and advisory messages.",
    primaryKeyword: "AI prompts for accountants",
    supportingKeywords: [
      "ChatGPT prompts for accountants",
      "AI prompts for CPAs",
      "AI prompts for accounting firms",
      "best AI prompts for accountants",
    ],
    intent: "Informational",
    note: "The prompts pillar's second profession-specific set after the freelancers page. SERP for the head term is held by prompt packs for sale and generic listicles, so the page differentiates on scope (conversations that cost money, not content prompts) and keeps the overlap with the freelancer set to zero - freelancer page owns scope/rate conversations, this one owns technical-position explanations and record chases.",
  },
  "ai-prompts-for-real-estate-agents": {
    title: "AI Prompts for Real Estate Agents: Listings & Follow-Ups",
    brand: "omit",
    description:
      "AI prompts for the real estate work that eats a week: listing descriptions, showing follow-ups, cold leads, price-reduction conversations, and lowball offers.",
    primaryKeyword: "AI prompts for real estate agents",
    supportingKeywords: [
      "ChatGPT prompts for real estate",
      "AI prompts for realtors",
      "AI prompts for real estate business",
      "best AI prompts for real estate agents",
    ],
    intent: "Informational",
    note: "The prompts pillar's third profession-specific set. The real estate SERP has larger search volume than accountants or freelancers and is held by prompt-pack vendors - differentiator is the specific conversations between a listing and a close, and the honest listing-description workflow that does not pretend to game portal algorithms.",
  },
  "make-ai-writing-sound-human": {
    title: "How to Make AI Writing Sound More Human",
    brand: "omit",
    description:
      "The specific edits that make AI writing sound like a person wrote it: voice samples, banned words, the one-paragraph rewrite rule, and when to stop editing.",
    primaryKeyword: "how to make AI writing sound more human",
    supportingKeywords: [
      "make AI writing sound human",
      "humanize AI writing",
      "how to make ChatGPT sound more human",
      "make AI content sound human",
      "AI writing tells",
    ],
    intent: "Informational",
    note: "The head term is high-volume and held by vendor content from AI humanizer products, none of which teach the editing discipline that actually works. The title is the verbatim head term - no room for a modifier. Supporting keywords include the ChatGPT-specific variant, which autocompletes for a large share of this traffic and lands the same page.",
  },
  "make-writing-sound-professional": {
    title: "Make This Sound Professional: AI Prompts That Work (2026)",
    brand: "omit",
    description:
      "AI prompts that make a message sound professional without the corporate slop, with 15 copy-paste prompts, before-and-after examples, and when to skip this.",
    primaryKeyword: "make this sound professional",
    supportingKeywords: [
      "make this sound more professional",
      "make it sound more professional",
      "make this sound better",
      "make sound more professional",
      "how to make writing sound professional",
      "prompt to make writing professional",
    ],
    intent: "Informational",
    note: "Inverse-direction companion to make-ai-writing-sound-human. The humanizer page targets searchers who already got AI output and want it less generic; this page targets searchers who have their own draft and want it more professional - a surprisingly different intent that the SERP today splits between prompt-pack sellers and generic listicles. The title keeps the verbatim head-phrase plus a differentiator (\"that work\") so the snippet reads as a direct answer rather than another listicle. No pricing or tool-selling angle - the content is prompts and examples, so the result-page copy is prompts and examples.",
  },
  "best-free-ai-agents-for-small-business": {
    title: "Best Free AI Agents for Small Business (What Free Means)",
    brand: "omit",
    description:
      "What free AI agents can actually do for a small business, where the free tier ends, the trial-dressed-as-free traps, and when a paid plan is cheaper than free.",
    primaryKeyword: "best free AI agents for small business",
    supportingKeywords: [
      "free AI agents for small business",
      "free AI agent tools",
      "best free AI agents",
      "open source AI agents for small business",
    ],
    intent: "Info / Commercial",
    note: "Companion to best-ai-agents-for-small-business, deliberately scoped to the free-tier question so the two do not cannibalise - the paid page owns the full category framework; this page owns the free-tier arithmetic and the trial-dressed-as-free trap. Supporting keywords include the open-source variant, which is the one category where free is literal and indefinite.",
  },
  "chatgpt-agent-mode-for-small-business": {
    title: "ChatGPT Agent Mode for Small Business: What It Does",
    brand: "omit",
    description:
      "What ChatGPT Agent Mode does for a small business, where it earns its cost, the safety settings to keep on, and when a plain prompt is the better answer.",
    primaryKeyword: "ChatGPT Agent Mode for small business",
    supportingKeywords: [
      "ChatGPT Agent Mode",
      "how to use ChatGPT Agent Mode",
      "ChatGPT agent for business",
      "ChatGPT agents for small business",
    ],
    intent: "Info / Commercial",
    note: 'Fresh-feature keyword - SERP competition is still soft because the feature set has moved since launch and few editorial pages have caught up. Title keeps the product name verbatim. Supporting keywords cover the "how to use" intent variant, which autocompletes for about a third of this traffic.',
  },
  "ai-prompt-token-cost-calculator": {
    title: "AI Prompt Cost Calculator: Tokens, Price per Model",
    brand: "omit",
    description:
      "Paste a prompt, pick an output length, and see the cost per run across ten AI models. Free, in-browser, no signup. Includes 100, 1K and 10K volume math.",
    primaryKeyword: "AI prompt cost calculator",
    supportingKeywords: [
      "AI token cost calculator",
      "GPT token price calculator",
      "ChatGPT API cost calculator",
      "Claude cost calculator",
      "LLM cost calculator",
      "token counter cost",
    ],
    intent: "Info / Commercial",
    note: "Utility-tool keyword with strong commercial intent and a SERP currently held by vendor playgrounds and single-model counters. The page's differentiator is the ten-model side-by-side with honest 'when it is worth it' notes and volume math. Supporting keywords cover the per-model variants that autocomplete alongside the head term.",
  },
  "chatgpt-plus-vs-api-calculator": {
    title: "ChatGPT Plus vs API Calculator: Which Is Cheaper?",
    brand: "omit",
    description:
      "Enter your daily prompts and model. See which is cheaper: ChatGPT Plus, Claude Pro, Gemini Advanced, or the OpenAI API. Honest break-even math. No signup.",
    primaryKeyword: "ChatGPT Plus vs API calculator",
    supportingKeywords: [
      "ChatGPT Plus vs API",
      "ChatGPT Plus vs API break even",
      "is ChatGPT Plus worth it",
      "ChatGPT API vs subscription",
      "OpenAI API vs ChatGPT Plus cost",
    ],
    intent: "Info / Commercial",
    note: 'The calculator companion to ai-prompt-token-cost-calculator: that one is per-prompt, this one is per-month. Primary keyword is the exact long-tail the SERP is held by vendor blog posts for, with no interactive tool in the top 10. Supporting keywords cover the question-form variant ("is ChatGPT Plus worth it") that autocompletes alongside the head term and lands the same intent.',
  },

  // ---- AI Prompts cluster ------------------------------------------------
  "ai-prompts": {
    title: "AI Prompts: How to Write Them & Examples by Task",
    brand: "omit",
    primaryKeyword: "AI prompts",
    supportingKeywords: ["AI prompt writing", "AI prompts by task"],
    intent: "Informational",
    note: 'The hub <h1> stays "AI Prompts" — 10 characters, and nothing a searcher can act on.',
  },
  "ai-prompt-examples": {
    title: "AI Prompt Examples for Work: 10 Tasks, Before & After",
    brand: "omit",
    primaryKeyword: "AI prompt examples",
    supportingKeywords: ["AI prompts for business", "example AI prompts", "good AI prompts"],
    intent: "Informational",
    /**
     * The one case on this site where the title has to filter the SERP rather
     * than win all of it. "ai prompt examples" autocompletes almost entirely to
     * image generation — for images, for photo editing, for video, for portraits
     * — and this page is text prompts for office work, which its own first
     * section says ("Who this is for, and who it is not"). The term is still the
     * right primary: the page is a genuine answer for the text half of the
     * query, and no other page here owns it. But "for Work" in the title lets
     * the wrong half of the traffic self-select out before the click, which is
     * worth more than the impressions it costs.
     */
    note: 'Was the bare keyword plus the brand suffix at 36 characters, the shortest title on the site, with nothing in it a searcher could act on. "for Work" disambiguates from the image-generation intent that dominates this query; "10 Tasks" is the real count of numbered examples; "Before & After" is what the page shows for each one, already described as the thin version and the rewritten version.',
  },
  "chatgpt-prompts-for-small-business": {
    primaryKeyword: "ChatGPT prompts for small business",
    supportingKeywords: [
      "best ChatGPT prompts for small business",
      "ChatGPT prompts for business owners",
      "business ChatGPT prompts",
    ],
    intent: "Info / Commercial",
    note: 'Title 58 characters, description 147. No change — the title is the verbatim head term and there is no room for a modifier. "best …" is added as a supporting keyword because it autocompletes alongside the head term and resolves to the same page; the title does not claim it, which is correct for a task-grouped set of prompts rather than a ranked list.',
  },
  "ai-prompts-for-content-writing": {
    primaryKeyword: "AI prompts for content writing",
    supportingKeywords: [
      "AI prompts for article writing",
      "best AI prompts for content writing",
      "AI prompts for writers",
      "AI editing prompts",
    ],
    intent: "Informational",
    note: 'Title 60 characters, description 144. No change. "article writing" is a near-equal autocomplete sibling of "content writing" on this query and the page serves both without a word of change; adding it here records that rather than inviting a second, near-duplicate page.',
  },

  // ---- Phase 2 core pages ------------------------------------------------
  blog: {
    title: "AI Tool Guides, Prompts & Automation Workflows",
    brand: "omit",
    description:
      "Every published guide on Saayesh AI Flow, newest first: AI writing tools, business and productivity tools, automation workflows, prompts, and beginner guides.",
    primaryKeyword: "AI tool guides",
    supportingKeywords: ["AI guides for small business", "AI workflow guides"],
    intent: "Informational",
    note: 'Rendered at 74 characters, and the old "Blog:" prefix spent the lead on a word nobody searches. The brand suffix is dropped for the same reason as the category hubs: at 64 characters with it, the suffix is the part Google would cut. NOTE: unlike every other page, this `description` is also the archive\'s visible lead paragraph — src/pages/blog/index.astro reads it from here for both — so editing it changes on-page copy as well as the snippet.',
  },
  "author-saad-amjad": {
    title: "Saad Amjad, Author at Saayesh AI Flow",
    description:
      "Saad Amjad writes every guide on Saayesh AI Flow: AI tools, automation, prompts and small business workflows, with his research approach and published work.",
    intent: "Informational",
    note: "The old description was 172 characters and truncated — it was built by template literal in the .astro page, so it bypassed the 50–160 rule that MDX pages are validated against. This file is validated, so that cannot happen again. The title already names the brand, so no suffix is appended.",
  },
};

/** The brand suffix, written here and nowhere else. */
const BRAND_SUFFIX = ` | ${SITE.name}`;

/**
 * Applies the brand suffix. A title that already names the brand never gets a
 * second copy — the author page's title reads "… at Saayesh AI Flow" and must
 * not become "… at Saayesh AI Flow | Saayesh AI Flow".
 */
export function applyBrand(title: string, mode: BrandMode = "append"): string {
  if (mode === "omit" || title.includes(SITE.name)) return title;
  return `${title}${BRAND_SUFFIX}`;
}

export interface ResolvedSnippet {
  /** The finished <title>, brand suffix already applied. */
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  /** Editorial planning fields, for the snippet preview. Never rendered. */
  primaryKeyword?: string;
  supportingKeywords: readonly string[];
  intent?: SearchIntent;
  note?: string;
  /** Which values this registry supplied rather than the page itself. */
  overridden: { title: boolean; description: boolean };
}

export interface SnippetInput {
  /** Omitted for pages outside the registry (only the 404 page). */
  pageId?: PageId;
  /** The page's own title, used when this registry declares none. */
  title?: string;
  /** The page's own description, used when this registry declares none. */
  description?: string;
}

/**
 * The final <head> values for a page: this registry first, then whatever the
 * page passed in. Called once per page, by BaseLayout.
 */
export function resolveSnippet({ pageId, title, description }: SnippetInput): ResolvedSnippet {
  const snippet = pageId ? PAGE_SNIPPETS[pageId] : undefined;

  const baseTitle = snippet?.title ?? title;
  const baseDescription = snippet?.description ?? description;

  if (!baseTitle) {
    throw new Error(
      `No SEO title for "${pageId ?? "(unregistered page)"}": add a \`title\` to ` +
        "PAGE_SNIPPETS in src/config/seo-snippets.ts, or pass one to BaseLayout.",
    );
  }
  if (!baseDescription) {
    throw new Error(
      `No meta description for "${pageId ?? "(unregistered page)"}": add a \`description\` to ` +
        "PAGE_SNIPPETS in src/config/seo-snippets.ts, or pass one to BaseLayout.",
    );
  }

  const fullTitle = applyBrand(baseTitle, snippet?.brand);

  return {
    title: fullTitle,
    description: baseDescription,
    // Social falls back to the search values, which is what every page did before.
    ogTitle: snippet?.ogTitle ?? fullTitle,
    ogDescription: snippet?.ogDescription ?? baseDescription,
    primaryKeyword: snippet?.primaryKeyword,
    supportingKeywords: snippet?.supportingKeywords ?? [],
    intent: snippet?.intent,
    note: snippet?.note,
    overridden: {
      title: snippet?.title !== undefined,
      description: snippet?.description !== undefined,
    },
  };
}

/** Every planning keyword for a page, primary first. Matching only, never rendered. */
export function snippetKeywords(pageId: PageId): string[] {
  const snippet = PAGE_SNIPPETS[pageId];
  if (!snippet) return [];
  const primary = snippet.primaryKeyword ? [snippet.primaryKeyword] : [];
  return [...primary, ...(snippet.supportingKeywords ?? [])];
}

/**
 * Editorial length guides, not ranking rules. Google truncates on pixel width,
 * not characters, so these are the points at which a snippet is *likely* to be
 * cut — the build audit warns past them and never fails a build for length.
 */
export const SNIPPET_LIMITS = {
  /** Where a <title> typically starts truncating in Google's desktop results. */
  titleWarn: 60,
  /** Hard cap, matching the content schema's own `title` max so the two agree. */
  titleMax: 70,
  descriptionMin: 50,
  descriptionMax: 160,
} as const;

/** Page types whose pages only exist when a content entry is published. */
const CONTENT_BACKED: ReadonlySet<string> = new Set(["pillar", "article", "tool", "review"]);

/**
 * Static checks on this file alone, so it can run in astro.config.ts before
 * anything is built. Cross-page duplicate detection needs the rendered HTML and
 * lives in src/lib/seo-audit.ts.
 */
export function assertValidSeoSnippets(): void {
  const problems: string[] = [];
  const pages = PAGES as readonly SitePage[];
  const pageById = new Map(pages.map((page) => [page.id, page]));
  const primaryOwners = new Map<string, string>();

  for (const [id, snippet] of Object.entries(PAGE_SNIPPETS)) {
    if (!pageById.has(id)) {
      problems.push(`${id}: not a registered page in src/config/pages.ts`);
      continue;
    }
    if (!snippet) continue;

    const { title, description, ogTitle, ogDescription, primaryKeyword } = snippet;

    if (title !== undefined) {
      if (title.trim() !== title || title.length === 0) {
        problems.push(`${id}: title must be non-empty and not padded with whitespace`);
      }
      if (title.length > SNIPPET_LIMITS.titleMax) {
        problems.push(
          `${id}: title is ${title.length} characters, over the ${SNIPPET_LIMITS.titleMax} maximum`,
        );
      }
    }

    if (description !== undefined) {
      if (description.trim() !== description) {
        problems.push(`${id}: description must not be padded with whitespace`);
      }
      if (
        description.length < SNIPPET_LIMITS.descriptionMin ||
        description.length > SNIPPET_LIMITS.descriptionMax
      ) {
        problems.push(
          `${id}: description is ${description.length} characters, outside ` +
            `${SNIPPET_LIMITS.descriptionMin}-${SNIPPET_LIMITS.descriptionMax}`,
        );
      }
    }

    for (const [field, value] of [
      ["ogTitle", ogTitle],
      ["ogDescription", ogDescription],
    ] as const) {
      if (value !== undefined && value.trim().length === 0) {
        problems.push(`${id}: ${field} is empty — omit it instead`);
      }
    }

    /**
     * Two pages written for the same query compete with each other. The
     * registry is where that becomes visible, so it fails the build here.
     */
    if (primaryKeyword !== undefined) {
      if (primaryKeyword.trim().length === 0) {
        problems.push(`${id}: primaryKeyword is empty — omit it instead`);
      }
      const key = primaryKeyword.trim().toLowerCase();
      const owner = primaryOwners.get(key);
      if (owner) {
        problems.push(`${id}: primaryKeyword "${primaryKeyword}" is already claimed by ${owner}`);
      } else {
        primaryOwners.set(key, id);
      }
    }

    const seen = new Set<string>();
    for (const keyword of snippet.supportingKeywords ?? []) {
      const key = keyword.trim().toLowerCase();
      if (key.length === 0) {
        problems.push(`${id}: supportingKeywords contains an empty entry`);
      } else if (key === primaryKeyword?.trim().toLowerCase()) {
        problems.push(`${id}: "${keyword}" repeats the primaryKeyword`);
      } else if (seen.has(key)) {
        problems.push(`${id}: "${keyword}" is listed twice in supportingKeywords`);
      }
      seen.add(key);
    }
  }

  for (const page of pages) {
    const snippet = PAGE_SNIPPETS[page.id as PageId];

    /**
     * Pages with no content entry behind them (the core and utility pages) have
     * no frontmatter to fall back on, so their snippet is the only copy of
     * their metadata and must be complete.
     */
    if (!CONTENT_BACKED.has(page.type)) {
      if (!snippet?.title) {
        problems.push(`${page.id}: needs a title (no content entry to fall back on)`);
      }
      if (!snippet?.description) {
        problems.push(`${page.id}: needs a description (no content entry to fall back on)`);
      }
    }

    /**
     * Replaces the primaryKeyword rule that used to live in
     * assertValidPageRegistry(): every indexable content page is written for
     * one query, and that query is recorded here.
     */
    if (!page.noindex && CONTENT_BACKED.has(page.type) && !snippet?.primaryKeyword) {
      problems.push(`${page.id}: ${page.type} pages need a primaryKeyword`);
    }
  }

  if (problems.length > 0) {
    throw new Error(`Invalid SEO snippet registry:\n- ${problems.join("\n- ")}`);
  }
}
