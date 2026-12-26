export const productionHosts = ["primitive-ai.com", "www.primitive-ai.com", "prai.tech", "www.prai.tech"];
export const pageLabels = {
  home: "Home", products: "Products", services: "Services", about: "About",
  updates: "Updates", contact: "Contact", privacy: "Website Policy",
} as const;
export type TrackedPage = keyof typeof pageLabels;
export const paths: Record<TrackedPage, string> = {
  home: "/", products: "/products", services: "/services", about: "/about",
  updates: "/update", contact: "/contact", privacy: "/privacy",
};
export const languages = { en: "English", vi: "Vietnamese", ja: "Japanese", ko: "Korean", zh: "Simplified Chinese" } as const;
export type Language = keyof typeof languages;
export function languageCode(language: string): Language {
  const code = language.split("-")[0];
  return Object.prototype.hasOwnProperty.call(languages, code) ? code as Language : "en";
}
export function isTrackedPage(id: string): id is TrackedPage {
  return Object.prototype.hasOwnProperty.call(pageLabels, id);
}
const common = { "next-step": "Next step / Contact invitation", footer: "Footer", "footer-identity": "Footer / Company", "footer-explore": "Footer / Explore pages", "footer-contact": "Footer / Contact", "footer-links": "Footer / Policy and social links", navigation: "Navigation" };
export const sections: Record<TrackedPage, Record<string, string>> = {
  home: { intro: "Hero / Core Agentic", problem: "Operating problems", "system-handoffs": "System handoffs", execution: "AI execution", "business-value": "Business value", roles: "Agent roles", architecture: "Architecture and integration", control: "Controls and approvals", "how-we-work": "Delivery process", "customer-experience": "Customers and partners", pricing: "Pricing",
    "problem-search": "Operating problems / Finding information",
    "problem-reentry": "Operating problems / Re-entering data",
    "problem-reporting": "Operating problems / Preparing reports",
    "problem-baseline": "Operating problems / Monthly time example",
    "handoff-order-example": "System handoffs / Order example",
    "handoff-manual-relays": "System handoffs / Manual handoffs",
    "handoff-invoice": "System handoffs / Invoice delay",
    "execution-plan": "AI execution / Reason and plan",
    "execution-workflows": "AI execution / Carry out the work",
    "execution-deliver": "AI execution / Hand off the result",
    "execution-demo": "AI execution / Order and contract example",
    "value-productivity": "Business value / Productivity",
    "value-cost": "Business value / Operating cost",
    "role-knowledge": "Agent roles / Knowledge chatbot",
    "role-internal": "Agent roles / Internal assistant",
    "role-support": "Agent roles / Customer support",
    "role-schedule": "Agent roles / Internal operations",
    "role-embedded": "Agent roles / Embedded assistant",
    "role-prospect": "Agent roles / Prospect research",
    "role-finance-report": "Agent roles / Financial reconciliation",
    "role-documents": "Agent roles / Documents and legal",
    "role-customize": "Agent roles / Configured for your organization",
    "role-configuration": "Agent roles / Configuration and examples",
    "architecture-channels": "Architecture / Work channels",
    "architecture-chat": "Architecture / Chat and applications",
    "architecture-email": "Architecture / Email and API",
    "architecture-events": "Architecture / Schedules and events",
    "architecture-core": "Architecture / Core Agentic",
    "architecture-agents": "Architecture / AI agents",
    "architecture-workflows": "Architecture / Workflows",
    "architecture-connectors": "Architecture / Tools and connectors",
    "architecture-models": "Architecture / AI models",
    "architecture-records": "Architecture / Existing systems",
    "architecture-applications": "Architecture / Business applications",
    "architecture-databases": "Architecture / Databases",
    "architecture-repositories": "Architecture / Files and knowledge repositories",
    "control-access": "Controls / Limit access",
    "control-approval": "Controls / Approve actions",
    "control-log": "Controls / Review the log",
    "control-demo": "Controls / Purchase approval example",
    "delivery-pilot-select": "Delivery process / Choose the task",
    "delivery-pilot-test": "Delivery process / Test a real scenario",
    "delivery-pilot-measure": "Delivery process / Compare results",
    "customers": "Customers and partners / Customers",
    "technology-partners": "Customers and partners / Technology partners",
    "pricing-setup": "Pricing / Setup",
    "pricing-subscription": "Pricing / Subscription",
    "pricing-usage": "Pricing / Usage",
    "pricing-quote": "Pricing / Quote discussion",
    ...common },
  products: { execution: "Core Agentic", architecture: "Architecture and integrations", applications: "Applications", roles: "Agent configuration", "specialist-products": "Specialist products", "order-example": "Materials planning", research: "Project research", "warehouse-example": "Stock reconciliation", "company-profile": "Company profiling", "finance-example": "Receivables report", "buyer-screening": "Buyer screening", "your-use-case": "Custom use case",
    "execution-flow": "Core Agentic / Execution flow",
    "architecture-channels": "Architecture / Work channels",
    "architecture-chat": "Architecture / Chat and applications",
    "architecture-email": "Architecture / Email and API",
    "architecture-events": "Architecture / Schedules and events",
    "architecture-core": "Architecture / Core Agentic",
    "architecture-agents": "Architecture / AI agent",
    "architecture-workflows": "Architecture / Workflow",
    "architecture-models": "Architecture / AI model",
    "architecture-records": "Architecture / Existing systems",
    "architecture-applications": "Architecture / Business applications",
    "architecture-databases": "Architecture / Databases",
    "architecture-repositories": "Architecture / Files and knowledge repositories",
    "config-customize": "Agent configuration / Task",
    "config-internal": "Agent configuration / Data and tools",
    "config-approval": "Agent configuration / Permissions and approval",
    "visionhub": "Specialist products / VisionHub",
    "familyhub": "Specialist products / FamilyHub",
    "eduassess": "Specialist products / EduAssess AI",
    "specialist-custom-services": "Specialist products / Custom AI services",
    "order-example-brief": "Materials planning / Request and configuration",
    "order-example-workflow": "Materials planning / Workflow",
    "order-example-result": "Materials planning / Result",
    "research-brief": "Project research / Request and configuration",
    "research-workflow": "Project research / Workflow",
    "research-result": "Project research / Result",
    "warehouse-example-brief": "Stock reconciliation / Request and configuration",
    "warehouse-example-workflow": "Stock reconciliation / Workflow",
    "warehouse-example-result": "Stock reconciliation / Result",
    "company-profile-brief": "Company profiling / Request and configuration",
    "company-profile-workflow": "Company profiling / Workflow",
    "company-profile-result": "Company profiling / Result",
    "finance-example-brief": "Receivables report / Request and configuration",
    "finance-example-workflow": "Receivables report / Workflow",
    "finance-example-result": "Receivables report / Result",
    "buyer-screening-brief": "Buyer screening / Request and configuration",
    "buyer-screening-result": "Buyer screening / Result",
    "your-use-case-brief": "Custom use case / Request and configuration",
    "your-use-case-workflow": "Custom use case / Workflow",
    "your-use-case-result": "Custom use case / Result",
    "buyer-screening-warning": "Buyer screening / Eligibility warning",
    ...common },
  services: { "service-intro": "Custom AI development", "service-paths": "Platform or custom solution", capabilities: "Service capabilities", "service-process": "Engineering process",
    "service-project-brief": "Custom AI development / First working session",
    "path-platform": "Platform or custom solution / Configure Core Agentic",
    "path-custom": "Platform or custom solution / Develop custom AI",
    "capability-chat": "Service capabilities / AI agent development",
    "capability-workflows": "Service capabilities / AI workflow automation",
    "capability-embedded": "Service capabilities / AI API development",
    "capability-plan": "Service capabilities / Model training and fine-tuning",
    "capability-deliver": "Service capabilities / AI product development",
    "capability-search": "Service capabilities / Consulting and strategy",
    "process-search": "Engineering process / Discovery",
    "process-plan": "Engineering process / Strategy",
    "process-workflows": "Engineering process / Build",
    "process-deliver": "Engineering process / Deploy",
    "process-pilot-measure": "Engineering process / Optimize",
    ...common },
  about: { "about-intro": "Founder and company", journey: "Company journey", principles: "Working principles",
    "founder": "Founder and company / Founder profile",
    "founding-conviction": "Company journey / Founding conviction",
    "milestone-founded": "Company journey / Founded in 2023",
    "milestone-visionhub": "Company journey / VisionHub",
    "milestone-supporthub": "Company journey / SupportHub",
    "milestone-knowledgehub": "Company journey / KnowledgeHub",
    "milestone-custom-ai": "Company journey / Custom AI development",
    "milestone-specialist-products": "Company journey / LegalHub, FamilyHub and EduAssess",
    "milestone-core-agentic": "Company journey / Core Agentic",
    "principle-chat": "Working principles / Customer first",
    "principle-productivity": "Working principles / Excellence",
    "principle-agents": "Working principles / Innovation",
    "principle-policy": "Working principles / Responsibility",
    ...common },
  updates: { "update-intro": "Updates introduction", "latest-update": "Codex Community Hackathon",
    "featured-update": "Updates introduction / Featured update",
    "hackathon-recap": "Codex Community Hackathon / Event recap",
    "linkedin-updates": "Updates / Follow Primitive AI on LinkedIn",
    ...common },
  contact: { "contact-intro": "What happens next", inquiry: "Inquiry and contact details",
    "contact-next-steps": "What happens next / Next steps",
    "contact-step-chat": "What happens next / Understand the work",
    "contact-step-options": "What happens next / Explore the options",
    "contact-step-plan": "What happens next / Agree on the next step",
    "inquiry-form": "Inquiry / Form",
    "inquiry-context": "Inquiry / Optional context",
    "inquiry-draft": "Inquiry / Email draft ready",
    "inquiry-success": "Inquiry / Confirmation",
    "inquiry-error": "Inquiry / Submission error",
    "contact-direct": "Contact / Reach our team",
    "contact-office-us": "Contact / United States office",
    "contact-office-vn": "Contact / Vietnam office",
    ...common },
  privacy: {},
};
export const activities = {
  page_view: "Page visited", section_view: "Section viewed", section_engagement: "Time spent viewing section",
  section_click: "Link or button clicked", page_scroll_depth: "Scroll depth reached",
  contact_form_start: "Inquiry form started", contact_submit_attempt: "Contact form submitted", contact_email_draft: "Contact email draft prepared",
  generate_lead: "Inquiry received",
} as const;
export type EventName = keyof typeof activities;
export type Detail = { section?: string; action?: string; depth?: number; milliseconds?: number };
export const actions: Record<string, string> = {
  "open-navigation": "Open mobile navigation", "close-navigation": "Close mobile navigation", "open-language-menu": "Open language menu", "toggle-context": "Toggle optional inquiry context", "new-inquiry": "Start another inquiry", "reopen-draft": "Open email draft again",
  email: "Open email app", phone: "Call Primitive AI", linkedin: "Visit LinkedIn", event: "View event information",
  asana: "Read Asana research", pubmed: "Read published research", fpa: "Read FP&A Trends research",
  pricing: "Discuss pricing", "custom-development": "Discuss custom AI development", "view-screenshot": "View full Workflow Studio screenshot",
  "start-inquiry": "Start editing inquiry", "submit-inquiry": "Submit inquiry", "prepare-draft": "Prepare email draft", "inquiry-received": "Inquiry accepted by server",
  ...Object.fromEntries(Object.entries(languages).map(([id, label]) => ["language:" + id, "Choose " + label])),
  ...Object.fromEntries(Object.entries(pageLabels).map(([id, label]) => ["page:" + id, "Open " + label])),
  ...Object.fromEntries(Object.entries(sections).flatMap(([page, entries]) => Object.entries(entries).map(([id, label]) => ["section:" + page + ":" + id, "Open " + label]))),
};
export function analyticsConfig(production: boolean, host: string, id: string | undefined) {
  return production && productionHosts.includes(host) && /^G-[A-Z0-9]{10}$/.test(id?.trim() || "") ? id!.trim() : undefined;
}
export function safeReferrer(input: string) {
  try { const url = new URL(input); return ["http:", "https:"].includes(url.protocol) ? url.origin + "/" : ""; } catch { return ""; }
}
export function linkAction(href: string, origin: string): string | undefined {
  try {
    const url = new URL(href, origin);
    if (url.protocol === "mailto:") return "email";
    if (url.protocol === "tel:") return "phone";
    if (!["http:", "https:"].includes(url.protocol)) return;
    if (url.origin !== new URL(origin).origin && !productionHosts.includes(url.hostname)) {
      const known: Record<string, string> = { "www.linkedin.com": "linkedin", "linkedin.com": "linkedin", "luma.com": "event", "lu.ma": "event", "assets.asana.biz": "asana", "pubmed.ncbi.nlm.nih.gov": "pubmed", "fpa-trends.com": "fpa" };
      return Object.prototype.hasOwnProperty.call(known, url.hostname) ? known[url.hostname] : undefined;
    }
    const path = url.pathname.replace(/\/+$/, "") || "/";
    const page = (Object.keys(paths) as TrackedPage[]).find((id) => paths[id] === path);
    if (!page) return;
    const fragment = url.hash.slice(1);
    const section = page === "products" && fragment === "product-applications" ? "applications" : fragment;
    if (Object.prototype.hasOwnProperty.call(sections[page], section)) return "section:" + page + ":" + section;
    if (page === "contact" && ["pricing", "custom-development"].includes(url.searchParams.get("intent") || "")) return url.searchParams.get("intent")!;
    return "page:" + page;
  } catch { return undefined; }
}
export function eventParameters(page: TrackedPage, language: Language, name: EventName, detail: Detail = {}) {
  const params: Record<string, string | number> = { activity_name: activities[name], page_name: page, page_label: pageLabels[page], site_language: language, language_name: languages[language] };
  if (detail.section && Object.prototype.hasOwnProperty.call(sections[page], detail.section)) {
    params.section_id = page + "_" + detail.section.replace(/-/g, "_");
    params.section_name = pageLabels[page] + " — " + sections[page][detail.section];
  }
  if (detail.action && Object.prototype.hasOwnProperty.call(actions, detail.action)) {
    params.action_target = detail.action;
    params.interaction_name = actions[detail.action];
  }
  if (detail.depth && [25, 50, 75, 90, 100].includes(detail.depth)) {
    params.scroll_depth = detail.depth;
    params.scroll_depth_label = detail.depth + "%";
  }
  if (typeof detail.milliseconds === "number" && Number.isFinite(detail.milliseconds) && detail.milliseconds >= 0) {
    params.section_visible_ms = Math.floor(detail.milliseconds);
    params.section_visible_seconds = params.section_visible_ms / 1000;
  }
  return params;
}

type SectionState = { visible: boolean; seen: boolean; streak: number; pending: number };
export function createSectionAccumulator(emit: (name: EventName, detail: Detail) => void) {
  const states = new Map<string, SectionState>();
  function flushOne(section: string, state: SectionState) {
    const milliseconds = Math.floor(state.pending);
    if (state.seen && milliseconds >= 1000) {
      emit("section_engagement", { section, milliseconds });
      state.pending -= milliseconds;
    }
  }
  function sample(visible: Set<string>, elapsed: number) {
    const delta = Math.max(0, Math.min(elapsed, 500));
    for (const id of visible) if (!states.has(id)) states.set(id, { visible: false, seen: false, streak: 0, pending: 0 });
    for (const [id, state] of states) {
      const next = visible.has(id);
      if (state.visible && next) {
        state.streak += delta;
        if (state.seen) state.pending += delta;
        else if (state.streak >= 1000) {
          state.seen = true; state.pending += state.streak; emit("section_view", { section: id });
        }
        if (state.pending >= 15000) flushOne(id, state);
      } else if (state.visible) {
        flushOne(id, state);
        state.streak = 0;
      }
      state.visible = next;
    }
  }
  return { sample, flush: () => { for (const [id, state] of states) flushOne(id, state); } };
}
export type Bounds = { top: number; bottom: number; left: number; right: number };
export function qualifies(rect: Bounds & Pick<DOMRect, "height" | "width">, width: number, height: number, clip: Bounds = { top: 0, left: 0, bottom: height, right: width }) {
  return rect.height > 0 && rect.width > 0 && width > 0 && height > 0 &&
    Math.min(rect.bottom, height, clip.bottom) - Math.max(rect.top, 0, clip.top) >= Math.min(rect.height, height) / 2 &&
    Math.min(rect.right, width, clip.right) - Math.max(rect.left, 0, clip.left) >= Math.min(rect.width, width) / 2;
}
export function crossedDepths(top: number, max: number, seen: Set<number>) {
  if (max <= 0 || top <= 0) return [];
  const crossed = [25, 50, 75, 90, 100].filter(depth => !seen.has(depth) && (depth === 100 ? max - top <= 2 : 100 * top / max >= depth));
  crossed.forEach(depth => seen.add(depth));
  return crossed;
}
