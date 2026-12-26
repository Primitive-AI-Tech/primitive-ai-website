type Milestone = {
  id: string;
  title: string;
  text: string;
  year?: string;
  image?: {
    src: string;
    alt: string;
    caption: string;
    width: number;
    height: number;
  };
};

export const journey: Milestone[] = [
  {
    year: "2023",
    id: "founded",
    title: "Primitive AI is founded",
    text: "Primitive AI is founded to turn practical AI experience into useful solutions for organizations.",
  },
  {
    id: "visionhub",
    title: "VisionHub",
    text: "Early computer-vision work applies AI to real settings where people need better visibility into operations.",
    image: {
      src: "/vision-hub.png",
      alt: "Factory production line with computer vision detection markers.",
      caption: "Computer vision in an operating environment",
      width: 692,
      height: 494,
    },
  },
  {
    id: "supporthub",
    title: "SupportHub",
    text: "Customer-facing language models raise a central question: how can teams get useful, consistent responses they can trust?",
  },
  {
    id: "knowledgehub",
    title: "KnowledgeHub",
    text: "Work with knowledge and memory explores how an AI system can use relevant organizational information as part of a task.",
  },
  {
    id: "custom-ai",
    title: "Custom AI development",
    text: "Custom AI work connects models and software to the specific workflows, information and constraints of each project.",
  },
  {
    id: "specialist-products",
    title: "LegalHub, FamilyHub and EduAssess",
    text: "Distinct product experiences extend the team's work across documents, family knowledge and English assessment.",
  },
  {
    id: "core-agentic",
    title: "Core Agentic",
    text: "The platform brings knowledge, agents, tools and review together so organizations can shape AI around their work.",
    image: {
      src: "/images/home/editorial/hero-core-agentic-engine.webp",
      alt: "Core Agentic checks a contract, order, and schedule with AI agents, workflows, and connectors. The illustration shows its access, approvals, and logs layer and confirms day-four delivery within the five-day allowance.",
      caption: "Core Agentic",
      width: 1320,
      height: 880,
    },
  },
];

export const companyValues = [
  {
    icon: "chat",
    title: "Customer First",
    text: "Start with a real need and shape the work around the people who will use the result.",
  },
  {
    icon: "productivity",
    title: "Excellence",
    text: "Take care with the quality of the product, engineering and collaboration.",
  },
  {
    icon: "agents",
    title: "Innovation",
    text: "Explore new approaches when they can make a practical difference.",
  },
  {
    icon: "policy",
    title: "Responsibility",
    text: "Build with clear boundaries, thoughtful review and respect for the people affected.",
  },
] as const;
