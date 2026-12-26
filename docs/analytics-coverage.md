# Route and section coverage inventory

Audited from the router and actual page/layout components, not the analytics registry. Each row describes a real rendered content area (not a decorative wrapper). All six marketing pages receive the shared areas. For section visibility and dwell, the source selector is the semantic section ID, the case panel ID, the footer root, or the explicit `data-analytics-section` attribute. Navigation is click-only because a persistent header is not a meaningful dwell surface.

| Page | Source component | Stable section ID | Human-readable section label | Applicable events / state |
| --- | --- | --- | --- | --- |
| home | Index | `intro` | Hero / Core Agentic | view, dwell, actions where applicable |
| home | V5Opening | `problem` | Operating problems | view, dwell, actions where applicable |
| home | V5Opening | `problem-search` | Operating problems / Finding information | view, dwell, actions where applicable |
| home | V5Opening | `problem-reentry` | Operating problems / Re-entering data | view, dwell, actions where applicable |
| home | V5Opening | `problem-reporting` | Operating problems / Preparing reports | view, dwell, actions where applicable |
| home | V5Opening | `problem-baseline` | Operating problems / Monthly time example | view, dwell, actions where applicable |
| home | V5Opening | `system-handoffs` | System handoffs | view, dwell, actions where applicable |
| home | V5Opening | `handoff-order-example` | System handoffs / Order example | view, dwell, actions where applicable |
| home | V5Opening | `handoff-manual-relays` | System handoffs / Manual handoffs | view, dwell, actions where applicable |
| home | V5Opening | `handoff-invoice` | System handoffs / Invoice delay | view, dwell, actions where applicable |
| home | V5Opening | `execution` | AI execution | view, dwell, actions where applicable |
| home | V5Opening | `execution-plan` | AI execution / Reason and plan | view, dwell, actions where applicable |
| home | V5Opening | `execution-workflows` | AI execution / Carry out the work | view, dwell, actions where applicable |
| home | V5Opening | `execution-deliver` | AI execution / Hand off the result | view, dwell, actions where applicable |
| home | V5Opening | `execution-demo` | AI execution / Order and contract example | view, dwell, actions where applicable |
| home | V5Opening | `business-value` | Business value | view, dwell, actions where applicable |
| home | V5Opening | `value-productivity` | Business value / Productivity | view, dwell, actions where applicable |
| home | V5Opening | `value-cost` | Business value / Operating cost | view, dwell, actions where applicable |
| home | V5Outcomes / V5Roles | `roles` | Agent roles | view, dwell, actions where applicable |
| home | V5Outcomes / V5Roles | `role-knowledge` | Agent roles / Knowledge chatbot | view, dwell, actions where applicable |
| home | V5Outcomes / V5Roles | `role-internal` | Agent roles / Internal assistant | view, dwell, actions where applicable |
| home | V5Outcomes / V5Roles | `role-support` | Agent roles / Customer support | view, dwell, actions where applicable |
| home | V5Outcomes / V5Roles | `role-schedule` | Agent roles / Internal operations | view, dwell, actions where applicable |
| home | V5Outcomes / V5Roles | `role-embedded` | Agent roles / Embedded assistant | view, dwell, actions where applicable |
| home | V5Outcomes / V5Roles | `role-prospect` | Agent roles / Prospect research | view, dwell, actions where applicable |
| home | V5Outcomes / V5Roles | `role-finance-report` | Agent roles / Financial reconciliation | view, dwell, actions where applicable |
| home | V5Outcomes / V5Roles | `role-documents` | Agent roles / Documents and legal | view, dwell, actions where applicable |
| home | V5Outcomes / V5Roles | `role-customize` | Agent roles / Configured for your organization | view, dwell, actions where applicable |
| home | V5Outcomes / V5Roles | `role-configuration` | Agent roles / Configuration and examples | view, dwell, actions where applicable |
| home | V5Outcomes / V5Roles | `how-we-work` | Delivery process | view, dwell, actions where applicable |
| home | V5Outcomes / V5Roles | `delivery-pilot-select` | Delivery process / Choose the task | view, dwell, actions where applicable |
| home | V5Outcomes / V5Roles | `delivery-pilot-test` | Delivery process / Test a real scenario | view, dwell, actions where applicable |
| home | V5Outcomes / V5Roles | `delivery-pilot-measure` | Delivery process / Compare results | view, dwell, actions where applicable |
| home | V5Outcomes / V5Roles | `customer-experience` | Customers and partners | view, dwell, actions where applicable |
| home | V5Outcomes / V5Roles | `customers` | Customers and partners / Customers | view, dwell, actions where applicable |
| home | V5Outcomes / V5Roles | `technology-partners` | Customers and partners / Technology partners | view, dwell, actions where applicable |
| home | V5Outcomes / V5Roles | `pricing` | Pricing | view, dwell, actions where applicable |
| home | V5Outcomes / V5Roles | `pricing-setup` | Pricing / Setup | view, dwell, actions where applicable |
| home | V5Outcomes / V5Roles | `pricing-subscription` | Pricing / Subscription | view, dwell, actions where applicable |
| home | V5Outcomes / V5Roles | `pricing-usage` | Pricing / Usage | view, dwell, actions where applicable |
| home | V5Outcomes / V5Roles | `pricing-quote` | Pricing / Quote discussion | view, dwell, actions where applicable |
| home | V5Platform / HomeArchitecture | `architecture` | Architecture and integration | view, dwell, actions where applicable |
| home | V5Platform / HomeArchitecture | `architecture-channels` | Architecture / Work channels | view, dwell, actions where applicable |
| home | V5Platform / HomeArchitecture | `architecture-chat` | Architecture / Chat and applications | view, dwell, actions where applicable |
| home | V5Platform / HomeArchitecture | `architecture-email` | Architecture / Email and API | view, dwell, actions where applicable |
| home | V5Platform / HomeArchitecture | `architecture-events` | Architecture / Schedules and events | view, dwell, actions where applicable |
| home | V5Platform / HomeArchitecture | `architecture-core` | Architecture / Core Agentic | view, dwell, actions where applicable |
| home | V5Platform / HomeArchitecture | `architecture-agents` | Architecture / AI agents | view, dwell, actions where applicable |
| home | V5Platform / HomeArchitecture | `architecture-workflows` | Architecture / Workflows | view, dwell, actions where applicable |
| home | V5Platform / HomeArchitecture | `architecture-connectors` | Architecture / Tools and connectors | view, dwell, actions where applicable |
| home | V5Platform / HomeArchitecture | `architecture-models` | Architecture / AI models | view, dwell, actions where applicable |
| home | V5Platform / HomeArchitecture | `architecture-records` | Architecture / Existing systems | view, dwell, actions where applicable |
| home | V5Platform / HomeArchitecture | `architecture-applications` | Architecture / Business applications | view, dwell, actions where applicable |
| home | V5Platform / HomeArchitecture | `architecture-databases` | Architecture / Databases | view, dwell, actions where applicable |
| home | V5Platform / HomeArchitecture | `architecture-repositories` | Architecture / Files and knowledge repositories | view, dwell, actions where applicable |
| home | V5Platform / HomeArchitecture | `control` | Controls and approvals | view, dwell, actions where applicable |
| home | V5Platform / HomeArchitecture | `control-access` | Controls / Limit access | view, dwell, actions where applicable |
| home | V5Platform / HomeArchitecture | `control-approval` | Controls / Approve actions | view, dwell, actions where applicable |
| home | V5Platform / HomeArchitecture | `control-log` | Controls / Review the log | view, dwell, actions where applicable |
| home | V5Platform / HomeArchitecture | `control-demo` | Controls / Purchase approval example | view, dwell, actions where applicable |
| products | Products / ProductDiagram | `execution` | Core Agentic | view, dwell, actions where applicable |
| products | Products / ProductDiagram | `execution-flow` | Core Agentic / Execution flow | view, dwell, actions where applicable |
| products | Products / ProductDiagram | `roles` | Agent configuration | view, dwell, actions where applicable |
| products | Products / ProductDiagram | `config-customize` | Agent configuration / Task | view, dwell, actions where applicable |
| products | Products / ProductDiagram | `config-internal` | Agent configuration / Data and tools | view, dwell, actions where applicable |
| products | Products / ProductDiagram | `config-approval` | Agent configuration / Permissions and approval | view, dwell, actions where applicable |
| products | Products / ProductDiagram | `architecture` | Architecture and integrations | view, dwell, actions where applicable |
| products | Products / ProductDiagram | `architecture-channels` | Architecture / Work channels | view, dwell, actions where applicable |
| products | Products / ProductDiagram | `architecture-chat` | Architecture / Chat and applications | view, dwell, actions where applicable |
| products | Products / ProductDiagram | `architecture-email` | Architecture / Email and API | view, dwell, actions where applicable |
| products | Products / ProductDiagram | `architecture-events` | Architecture / Schedules and events | view, dwell, actions where applicable |
| products | Products / ProductDiagram | `architecture-core` | Architecture / Core Agentic | view, dwell, actions where applicable |
| products | Products / ProductDiagram | `architecture-agents` | Architecture / AI agent | view, dwell, actions where applicable |
| products | Products / ProductDiagram | `architecture-workflows` | Architecture / Workflow | view, dwell, actions where applicable |
| products | Products / ProductDiagram | `architecture-models` | Architecture / AI model | view, dwell, actions where applicable |
| products | Products / ProductDiagram | `architecture-records` | Architecture / Existing systems | view, dwell, actions where applicable |
| products | Products / ProductDiagram | `architecture-applications` | Architecture / Business applications | view, dwell, actions where applicable |
| products | Products / ProductDiagram | `architecture-databases` | Architecture / Databases | view, dwell, actions where applicable |
| products | Products / ProductDiagram | `architecture-repositories` | Architecture / Files and knowledge repositories | view, dwell, actions where applicable |
| products | Products / ProductDiagram | `specialist-products` | Specialist products | view, dwell, actions where applicable |
| products | Products / ProductDiagram | `visionhub` | Specialist products / VisionHub | view, dwell, actions where applicable |
| products | Products / ProductDiagram | `familyhub` | Specialist products / FamilyHub | view, dwell, actions where applicable |
| products | Products / ProductDiagram | `eduassess` | Specialist products / EduAssess AI | view, dwell, actions where applicable |
| products | Products / ProductDiagram | `specialist-custom-services` | Specialist products / Custom AI services | view, dwell, actions where applicable |
| products | ProductApplications | `applications` | Applications | view, dwell, actions where applicable |
| products | ApplicationCaseContent: materials planning | `order-example` | Materials planning | active case: view, dwell, actions where applicable |
| products | ApplicationCaseContent: materials planning | `order-example-brief` | Materials planning / Request and configuration | active case: view, dwell, actions where applicable |
| products | ApplicationCaseContent: materials planning | `order-example-workflow` | Materials planning / Workflow | active case: view, dwell, actions where applicable |
| products | ApplicationCaseContent: materials planning | `order-example-result` | Materials planning / Result | active case: view, dwell, actions where applicable |
| products | ApplicationCaseContent: project research | `research` | Project research | active case: view, dwell, actions where applicable |
| products | ApplicationCaseContent: project research | `research-brief` | Project research / Request and configuration | active case: view, dwell, actions where applicable |
| products | ApplicationCaseContent: project research | `research-workflow` | Project research / Workflow | active case: view, dwell, actions where applicable |
| products | ApplicationCaseContent: project research | `research-result` | Project research / Result | active case: view, dwell, actions where applicable |
| products | ApplicationCaseContent: stock reconciliation | `warehouse-example` | Stock reconciliation | active case: view, dwell, actions where applicable |
| products | ApplicationCaseContent: stock reconciliation | `warehouse-example-brief` | Stock reconciliation / Request and configuration | active case: view, dwell, actions where applicable |
| products | ApplicationCaseContent: stock reconciliation | `warehouse-example-workflow` | Stock reconciliation / Workflow | active case: view, dwell, actions where applicable |
| products | ApplicationCaseContent: stock reconciliation | `warehouse-example-result` | Stock reconciliation / Result | active case: view, dwell, actions where applicable |
| products | ApplicationCaseContent: company profiling | `company-profile` | Company profiling | active case: view, dwell, actions where applicable |
| products | ApplicationCaseContent: company profiling | `company-profile-brief` | Company profiling / Request and configuration | active case: view, dwell, actions where applicable |
| products | ApplicationCaseContent: company profiling | `company-profile-workflow` | Company profiling / Workflow | active case: view, dwell, actions where applicable |
| products | ApplicationCaseContent: company profiling | `company-profile-result` | Company profiling / Result | active case: view, dwell, actions where applicable |
| products | ApplicationCaseContent: finance | `finance-example` | Receivables report | active case: view, dwell, actions where applicable |
| products | ApplicationCaseContent: finance | `finance-example-brief` | Receivables report / Request and configuration | active case: view, dwell, actions where applicable |
| products | ApplicationCaseContent: finance | `finance-example-workflow` | Receivables report / Workflow | active case: view, dwell, actions where applicable |
| products | ApplicationCaseContent: finance | `finance-example-result` | Receivables report / Result | active case: view, dwell, actions where applicable |
| products | ApplicationCaseContent: buyer screening | `buyer-screening` | Buyer screening | active case: view, dwell, actions where applicable |
| products | ApplicationCaseContent: buyer screening | `buyer-screening-brief` | Buyer screening / Request and configuration | active case: view, dwell, actions where applicable |
| products | ApplicationCaseContent: buyer screening | `buyer-screening-result` | Buyer screening / Result | active case: view, dwell, actions where applicable |
| products | ApplicationCaseContent: buyer screening | `buyer-screening-warning` | Buyer screening / Eligibility warning | active case: view, dwell, actions where applicable |
| products | ApplicationCaseContent: custom case | `your-use-case` | Custom use case | active case: view, dwell, actions where applicable |
| products | ApplicationCaseContent: custom case | `your-use-case-brief` | Custom use case / Request and configuration | active case: view, dwell, actions where applicable |
| products | ApplicationCaseContent: custom case | `your-use-case-workflow` | Custom use case / Workflow | active case: view, dwell, actions where applicable |
| products | ApplicationCaseContent: custom case | `your-use-case-result` | Custom use case / Result | active case: view, dwell, actions where applicable |
| services | Services | `service-intro` | Custom AI development | view, dwell, actions where applicable |
| services | Services | `service-project-brief` | Custom AI development / First working session | view, dwell, actions where applicable |
| services | Services | `service-paths` | Platform or custom solution | view, dwell, actions where applicable |
| services | Services | `path-platform` | Platform or custom solution / Configure Core Agentic | view, dwell, actions where applicable |
| services | Services | `path-custom` | Platform or custom solution / Develop custom AI | view, dwell, actions where applicable |
| services | Services | `capabilities` | Service capabilities | view, dwell, actions where applicable |
| services | Services | `capability-chat` | Service capabilities / AI agent development | view, dwell, actions where applicable |
| services | Services | `capability-workflows` | Service capabilities / AI workflow automation | view, dwell, actions where applicable |
| services | Services | `capability-embedded` | Service capabilities / AI API development | view, dwell, actions where applicable |
| services | Services | `capability-plan` | Service capabilities / Model training and fine-tuning | view, dwell, actions where applicable |
| services | Services | `capability-deliver` | Service capabilities / AI product development | view, dwell, actions where applicable |
| services | Services | `capability-search` | Service capabilities / Consulting and strategy | view, dwell, actions where applicable |
| services | Services | `service-process` | Engineering process | view, dwell, actions where applicable |
| services | Services | `process-search` | Engineering process / Discovery | view, dwell, actions where applicable |
| services | Services | `process-plan` | Engineering process / Strategy | view, dwell, actions where applicable |
| services | Services | `process-workflows` | Engineering process / Build | view, dwell, actions where applicable |
| services | Services | `process-deliver` | Engineering process / Deploy | view, dwell, actions where applicable |
| services | Services | `process-pilot-measure` | Engineering process / Optimize | view, dwell, actions where applicable |
| about | Company | `about-intro` | Founder and company | view, dwell, actions where applicable |
| about | Company | `founder` | Founder and company / Founder profile | view, dwell, actions where applicable |
| about | Company | `journey` | Company journey | view, dwell, actions where applicable |
| about | Company | `founding-conviction` | Company journey / Founding conviction | view, dwell, actions where applicable |
| about | Company | `milestone-founded` | Company journey / Founded in 2023 | view, dwell, actions where applicable |
| about | Company | `milestone-visionhub` | Company journey / VisionHub | view, dwell, actions where applicable |
| about | Company | `milestone-supporthub` | Company journey / SupportHub | view, dwell, actions where applicable |
| about | Company | `milestone-knowledgehub` | Company journey / KnowledgeHub | view, dwell, actions where applicable |
| about | Company | `milestone-custom-ai` | Company journey / Custom AI development | view, dwell, actions where applicable |
| about | Company | `milestone-specialist-products` | Company journey / LegalHub, FamilyHub and EduAssess | view, dwell, actions where applicable |
| about | Company | `milestone-core-agentic` | Company journey / Core Agentic | view, dwell, actions where applicable |
| about | Company | `principles` | Working principles | view, dwell, actions where applicable |
| about | Company | `principle-chat` | Working principles / Customer first | view, dwell, actions where applicable |
| about | Company | `principle-productivity` | Working principles / Excellence | view, dwell, actions where applicable |
| about | Company | `principle-agents` | Working principles / Innovation | view, dwell, actions where applicable |
| about | Company | `principle-policy` | Working principles / Responsibility | view, dwell, actions where applicable |
| updates | Updates | `update-intro` | Updates introduction | view, dwell, actions where applicable |
| updates | Updates | `featured-update` | Updates introduction / Featured update | view, dwell, actions where applicable |
| updates | Updates | `latest-update` | Codex Community Hackathon | view, dwell, actions where applicable |
| updates | Updates | `hackathon-recap` | Codex Community Hackathon / Event recap | view, dwell, actions where applicable |
| updates | Updates | `linkedin-updates` | Updates / Follow Primitive AI on LinkedIn | view, dwell, actions where applicable |
| contact | Contact | `contact-intro` | What happens next | view, dwell, actions where applicable |
| contact | Contact | `contact-next-steps` | What happens next / Next steps | view, dwell, actions where applicable |
| contact | Contact | `contact-step-chat` | What happens next / Understand the work | view, dwell, actions where applicable |
| contact | Contact | `contact-step-options` | What happens next / Explore the options | view, dwell, actions where applicable |
| contact | Contact | `contact-step-plan` | What happens next / Agree on the next step | view, dwell, actions where applicable |
| contact | Contact | `inquiry` | Inquiry and contact details | view, dwell, actions where applicable |
| contact | Contact | `contact-direct` | Contact / Reach our team | view, dwell, actions where applicable |
| contact | Contact | `contact-office-us` | Contact / United States office | view, dwell, actions where applicable |
| contact | Contact | `contact-office-vn` | Contact / Vietnam office | view, dwell, actions where applicable |
| contact | ContactInquiryForm | `inquiry-form` | Inquiry / Form | view, dwell, actions where applicable |
| contact | ContactInquiryForm | `inquiry-context` | Inquiry / Optional context | expanded disclosure: view, dwell |
| contact | ContactInquiryForm: conditional | `inquiry-draft` | Inquiry / Email draft ready | conditional: view, dwell, actions where applicable |
| contact | ContactInquiryForm: conditional | `inquiry-success` | Inquiry / Confirmation | conditional: view, dwell, actions where applicable |
| contact | ContactInquiryForm: conditional | `inquiry-error` | Inquiry / Submission error | conditional: view, dwell, actions where applicable |
| shared | InvitationCTA | `next-step` | Next step / Contact invitation | view, dwell, actions where applicable |
| shared | Footer | `footer` | Footer | view, dwell, actions where applicable |
| shared | Footer | `footer-identity` | Footer / Company | view, dwell, actions where applicable |
| shared | Footer | `footer-explore` | Footer / Explore pages | view, dwell, actions where applicable |
| shared | Footer | `footer-contact` | Footer / Contact | view, dwell, actions where applicable |
| shared | Footer | `footer-links` | Footer / Policy and social links | view, dwell, actions where applicable |
| shared | Header and portal navigation (actions only) | `navigation` | Navigation | actions only |

## Interaction and state coverage

- All routes: allowlisted internal links, anchors, CTA destinations, mailto/tel and known external destinations, from the innermost registered section. Header and mobile menu links, language changes, menu open/close; home scroll cue. Consent controls intentionally excluded.
- Products: all seven case selections via tab, keyboard, previous/next and swipe; automatic rotation measures visibility only; screenshot link in company profiling. Case contents are rendered only for the active panel.
- Contact: first form edit (one event per inquiry form instance, no values or field identities), submit attempts (including invalid attempts), optional context toggle, email draft preparation/reopen, confirmed server success, new inquiry; optional context is visible only when expanded. No tracking of field values, repeated or field-specific edits, or validation message text. Direct links report symbolic contact actions only.
- Updates: the event link, featured-update link and LinkedIn channel. This is the updates listing, not a separate article route. No standalone post routes exist today; future post details are pageview-only by policy.
- Website Policy: pageview-only, even though layout/footer is rendered. Redirect aliases and not-found routes do not count as visits. Decorative visual elements, individual logo images, diagram connectors and individual data-table cells are intentionally not separate sections; the meaningful groups containing them are tracked.
- Scroll depths measure the document, not horizontal table or tab-list scrolling. Nested section duration is overlapping exposure, not additive page time.
