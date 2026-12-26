# Primitive AI website analytics

The [Primitive AI - GA4 property](https://analytics.google.com/analytics/web/#/a124514162p570270046/reports/intelligenthome) and Primitive AI Website stream were created on December 16, 2026. The public web measurement ID is `G-JK305P8FT3`, configured in `.env.production`. Vietnam Time (UTC+7), VND, and lead/engagement reporting were selected. Enhanced measurement is disabled in this new stream to avoid accidental collection and duplicate automatic history pageviews. No advertising links or API secrets were created.

As of December 26, 2026, GA4 starts automatically on the first recognized page in production on primitive-ai.com, www.primitive-ai.com, prai.tech and www.prai.tech. Local previews, unknown pages and redirects do not initialize the tag. The website no longer asks for an analytics preference. The old `prai-analytics-preference-v1` value is ignored, including a saved denial. The footer links to the [analytics disclosure](https://primitive-ai.com/privacy#analytics) in all five languages.

The tag enables analytics storage by default and disables advertising storage, advertising user data, Google signals and ad personalization. Custom events use fixed page, section and action labels. They omit inquiry contents, email addresses, phone numbers, URL query values and private link text. Sanitized page URLs may reduce campaign attribution.

The disclosure describes the configuration and does not collect individual consent. Review applicable cookie requirements and [Google's user consent policy](https://www.google.com/about/company/user-consent-policy/) for the regions served.

## Events and reports

| GA event | Visitor activity |
| --- | --- |
| page_view | Page visited |
| section_view | Section viewed |
| section_engagement | Time spent viewing section |
| section_click | Link or button clicked |
| page_scroll_depth | Scroll depth reached |
| contact_form_start | Inquiry form started (first edit only, no field identity or contents) |
| contact_submit_attempt | Contact form submitted (attempt, including invalid submission) |
| contact_email_draft | Contact email draft prepared (not sent) |
| generate_lead | Inquiry received (only after API-confirmed acceptance) |

The default mailto workflow never reports an inquiry as received merely because it prepared a draft. No contact data is included in analytics events.

## Detailed coverage audit

The complete route/section inventory is in [analytics-coverage.md](analytics-coverage.md), including the actual source component, selector/ID, readable label, conditional state and applicable events. The six marketing pages have 208 page-specific tracked areas (including repeated shared content); 202 are visibility/dwell areas, and six are navigation interaction areas.

| Page | Expected areas | Instrumented | Rendered markup verified (visibility areas only) | Live browser verified |
| --- | ---: | ---: | ---: | ---: |
| Home | 67 | 67 | 66 | 66 visibility markers, sampled engagement; nav click |
| Products | 60 | 60 | 59 (all seven active case states) | 59 visibility markers across seven active case states; all case selections exercised |
| Services | 25 | 25 | 24 | 24 visibility markers; route navigation |
| About | 23 | 23 | 22 | 22 visibility markers; route navigation |
| Updates | 12 | 12 | 11 | 11 visibility markers; route navigation |
| Contact | 21 | 21 | 17 | 17 visibility markers; inquiry start confirmed |
| Website Policy | 0 (pageview only) | 0 | 0 | Route rendered; page view seen in GA4 |
| Total | 208 | 208 | 199 | 199 rendered visibility markers; sampled event delivery |

The difference between rendered markup and instrumented coverage is the six interaction-only navigation areas plus three conditional form states (draft, accepted, and submission error), whose explicit source bindings and mock emission are verified but not browser-rendered. The optional context section is present in initial markup and should only qualify while expanded. Desktop/mobile navigation selection uses the same allowlisted destinations; portal behavior and mobile CSS visibility still require live-browser testing. There are no separate article detail routes today; future individual posts should be pageview-only.

The six marketing pages also measure footer visibility, allowed navigation/CTA clicks, language selection and scroll thresholds (25, 50, 75, 90, 100%). Page views are canonical and ignore anchor/query-only changes and legacy redirects. Language switches update subsequent event context without another page view. Automatic carousel rotations may qualify as visible case impressions; only manual selections generate the corresponding interaction events. A section must remain at least half-visible (relative to the smaller of the viewport and section) for about one second, in the foreground. Hidden panels, closed disclosures and content clipped by scrolling/overflow ancestors do not qualify. Dwell increments flush on exit/hide/route change or periodically; overlapping parent/child times are not total page duration.

The following event-scoped dimensions and metric were registered and verified in the property on December 16:

| Friendly label | Parameter |
| --- | --- |
| Visitor activity | activity_name |
| Website page | page_label |
| Website section | section_name |
| Clicked item | interaction_name |
| Website language | language_name |
| Scroll depth | scroll_depth_label |
| Section viewing time (seconds) | section_visible_seconds |

Use Explorations with Website page and Website section, filtering Visitor activity to Section viewed (event count/users) or Time spent viewing section (incremental seconds). Use Clicked item for interactions; compare site languages or device types. Keep attempts, drafts and actual received inquiries separate.

## Verification

On a production host, check that a fresh tab loads the configured tag once, without a prompt. Repeat with the legacy preference set to `denied`. Visit `/privacy#analytics` through the footer and check the translated disclosure and links. The policy page only sends a page view. On a marketing page, confirm section events and verify that inquiry text stays out of analytics.

### Historical checks before the December 26 change

December 16, 2026 re-audit: 27 website tests and 7 deployment-discovery tests passed, including actual React server-rendered markup for every canonical page and each of the seven application case states, independent inventory reconciliation, and mock Google tag transport for all 202 visibility areas. Typecheck, quiet lint and the production build passed. SSR is not a substitute for browser visibility/interaction checks; the SSR test server uses middleware without a WebSocket or live HTTP listener. Build reported an existing large-chunk warning; the rendered test reports an existing React fetchPriority warning. SSH preflight failed with Operation not permitted, with no production files changed. This was the state before the owner published.

December 17, 2026 (~00:15 ICT), after the owner published: live Chrome verification loaded the public HTTPS site, with the exact local build's entry asset `/assets/index-BK430K-t.js`. All seven canonical routes rendered, the six detailed marketing routes exposed their expected markup, and each of the seven product case tabs displayed its three detail markers. The live tag was absent before consent and after declining; allowing analytics loaded the intended `G-JK305P8FT3` tag. Revoking and reloading again left the tag absent. Contact form start was exercised using temporary nonsensitive test text (cleared, never submitted); no real lead was sent.

The [Realtime overview](https://analytics.google.com/analytics/web/#/a124514162p570270046/realtime/overview) showed the following last-30-minutes counts at the initial inspection: 23 `section_view`, 18 `section_engagement`, 13 `section_click`, 8 `page_scroll_depth`, 7 `page_view`, and 1 `contact_form_start`. These include verification traffic and are not a business-performance baseline. Subsequent section-engagement drill-down showed 38 events with `section_visible_seconds`, including values 4.254, 6.509 and 15.008. The `section_name` drill-down showed e.g. Contact — Contact / Vietnam office, Contact — Inquiry / Form and Contact — Contact / United States office. Website Policy also appeared in the realtime page-view card.

Remaining scope: sampled end-to-end events, not all 208 areas individually scrolled and checked in Realtime. Full responsive/mobile browsing, the optional contact disclosure's expanded state (marker present, expansion not confirmed in this run), form submission/receipt states and per-route exclusion event isolation were not end-to-end tested; no actual inquiry was submitted. Standard reporting/custom definitions can take 24–48 hours to populate. Shell network access remained restricted; the browser matched the content-hashed entry asset name, not an independently fetched remote byte-by-byte digest.
