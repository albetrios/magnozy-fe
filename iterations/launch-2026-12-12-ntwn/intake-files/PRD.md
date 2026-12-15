# PRD: magnozy (v4 "Conversations")

- Product: **magnozy**, Instagram DM automation for creators and small businesses
- Source design: prototype "Magnozy v4 Conversations" (`index.html` + `support.js`)
- Date: 12 Dec 2026 · Status: design complete, ready for implementation planning

## 1. Who uses it

| Persona | Role in the app | Setting | What they need |
| ------- | --------------- | ------- | -------------- |
| **Creator / solo seller** (for example "Nora Atelier", 1–5k followers) | Owner | On a phone between posts, or at a laptop when planning a launch | Replies to "LINK" comments and story replies that go out on their own, so no lead is missed and they don't spend hours in DMs |
| **Small-business team member** | Admin / Editor | At a desk, managing one to several Instagram accounts for a brand | Building and adjusting automations, answering the conversations automations hand over, sending broadcasts |
| **Stakeholder / client** | Viewer (read-only) | Checking in occasionally | Seeing what is live and how it performs, without being able to break anything |
| **Agency / multi-brand operator** | Owner or Admin in several workspaces | Switching between client workspaces and accounts | One login with fast switching between workspaces and Instagram accounts, and clear status per account |

## 2. The problem

- Instagram growth runs on comments ("comment LINK and I'll DM you"), story replies and DMs. Answering each one by hand is slow, so leads go cold and creators burn out.
- Meta enforces strict rules: a 24-hour reply window (7 days for ads), one private reply per comment, and per-account tokens that expire. Generic tools hide these rules, so messages fail silently.
- Once an automation stops working (post deleted, account disconnected, messages refused), nobody notices until followers complain.
- Collected leads (emails, phones, tags) end up scattered, with no simple way to message a segment later.

**magnozy's answer:** plain-language automations ("when they comment *link* on this reel → send the guide"), a health system that surfaces problems with a one-click fix, an inbox where people take over from automations, an audience built from every conversation, and broadcasts to tagged segments, all within Meta's rules.

## 3. Goals and success metrics

| Goal | Metric (target) |
| ---- | --------------- |
| Time to first live automation | Median under 5 minutes from sign-up (onboarding builds the first one) |
| Reliability awareness | 100% of stopped or degraded automations show in the "need you" panel within one sync cycle |
| Engagement | Live automations per active workspace ≥ 2 (the prototype home headline: "2 automations are answering for you") |
| Lead capture | Share of runs that tap the link ("tapped" %), shown on every card (seed data: 51–54%) |
| Monetisation | Free → Creator / Studio upgrade rate. Free has no DM cap; upgrades are driven by features (contact capture, human-like replies, priority support, audit log). |

Non-goals in v4: custom roles ("Custom roles aren't part of this prototype"), channels other than Instagram (Messenger and WhatsApp marks exist only as brand glyphs), visual flow-chart builder, and in-app analytics dashboards beyond per-automation and per-broadcast counts.

## 4. Main features

### 4.1 Automations (core)
- **Triggers grouped by where they start** (7 places): Reel or post · Collabs · Stories · Live · Ad (not on your profile) · DMs · Other.
  - Posts: comment on a post or reel; @mention in a caption or comment. Collabs: comment on a collab post the user owns. Stories: story reply, story mention, story repost. Live: Live comment. Ads: ad comment, "Send message" tap. DMs: keyword, first-ever message, your post sent to you, starter questions (up to 4), link / QR referral, fallback ("No other automation answered"). Other: tag added, tag removed, new follower.
- **Keywords** with a match mode (contains or exact), a test field, and scope: any post, a specific post, or a post from now onwards.
- **Messages:** an opening message with buttons, an optional follow gate ("I'm following" / "Visit profile"), the main DM with up to several link buttons, optional public comment replies (a pool of variants), optional email and phone capture, follow-up sequence with waits, and an optional schedule (active hours).
- **Live phone preview** and a **dry run** that plays the conversation step by step.
- **Statuses:** Draft, Live, Paused. **Health:** Healthy, Needs attention, Stopped, each with problems that have a fix action (Retry failed, Choose another post, Reconnect).
- List with a filter (All / Live / Paused / Draft / Stopped), a health filter, sort (Newest / Name / Last triggered) and search. Each card shows runs, followers gained and % tapped. Swipe actions on phones. Pause dialog with "Keep sending follow-ups already on the way". Confetti when the first automation goes live.
- "Worth adding next": suggestions for trigger types the account does not use yet.

### 4.2 Inbox
- Conversations per Instagram account, including system events (commented, replied publicly, hid a spam comment, Live comment, caption mention). Filters, search, assignee ("you"), unread state, attachments, reply composer. The composer closes outside Meta's reply window.

### 4.3 Audience
- Contacts collected from automations: handle, email, phone, tags, last-active time, last automation, custom properties (list or number). Filter rules, column picker, tag manager with colours, bulk select (long-press on phones), and a contact detail drawer.

### 4.4 Broadcasts
- One-off messages to everyone or to tagged segments. Timing: now, scheduled (date + time), or on open. Statuses: Draft, Scheduled, Sending, Sent, Cancelled. A per-recipient report shows sent, queued, skipped (for example "outside the reply window") and failed, plus who replied and who tapped.

### 4.5 Workspaces, team and accounts
- Several workspaces per user, each with its own Instagram accounts grouped under Meta businesses. Switching from the identity menu; invitations with 7 states.
- Roles: **Owner, Admin, Editor, Viewer** (Viewer is read-only; billing is limited to Owners and Admins).
- Connected accounts: connect, reconnect, expired or wrong-business handling, ad-account access for ad triggers.

### 4.6 Account, security and billing
- Passwordless email code sign-in plus Google; 2FA (authenticator + recovery codes, with a 3-try lockout); passkeys; trusted devices; sessions.
- Plans: **Free** ($0), **Creator** ($29/mo or $23/mo billed yearly; ₹2,499 / ₹1,999), **Studio** ($79 / $63; ₹6,499 / ₹5,199). No plan caps DMs. Payment failure starts a grace period (automations keep running), then a lapsed state (automations pause); Free never locks.
- API keys, audit log (Studio), email notification preferences, and appearance (light and dark theme).

## 5. Screens and their goals

| # | Screen (slug) | Goal |
| - | ------------- | ---- |
| 1 | sign-in | Get a returning or new user in with as little friction as possible: email code or Google. The brand carousel explains the value proposition. |
| 2 | two-factor | Finish sign-in securely for 2FA users. Offer a recovery path and "trust this device". |
| 3 | sign-in-error | Recover from a failed Google callback without a dead end. |
| 4 | workspace-invitation | Let an invitee join the right workspace with the right role, and explain every invalid state (expired, revoked, wrong account, signed out, already accepted). |
| 5 | workspaces | Let multi-workspace users pick where to work, or create a workspace. |
| 6 | onboarding | Take a new user to their first live automation: connect Instagram → name → workspace → goal → first automation, with coach marks after. |
| 7 | app-loading | Give clear feedback while the app starts. |
| 8 | page-not-found | Send people who hit a bad URL back to automations. |
| 9 | no-access | Explain that a role lacks permission and point to an admin. |
| 10 | something-went-wrong | Handle unexpected failures with a retry and a way back. |
| 11 | workspace-paused | Explain a suspended workspace and how it gets reactivated. |
| 12 | automations | Show at a glance what is answering, what needs attention, and how it performs, and give fast control (pause, edit, delete, create). |
| 13 | new-automation | Help the user choose the right trigger by where the conversation starts, quickly (keys 1–7, arrow keys) or from a template. |
| 14 | automation-builder | Build a correct, Meta-compliant automation with confidence: live preview, test run, then Go live. |
| 15 | connect-instagram | Connect or reconnect an Instagram professional account through Meta. Explain permissions and errors. |
| 16 | inbox | Let a person step in where an automation can't help, within the reply window. |
| 17 | audience | Turn conversations into a usable, segmentable contact list. |
| 18 | contact-detail | Show everything about one contact and let the user edit tags, properties and notes. |
| 19 | broadcasts | Track every broadcast by status and start new ones. |
| 20 | broadcast-editor | Compose a broadcast to the right segment at the right time, and warn about reply-window limits. |
| 21 | broadcast-report | Show exactly who got the broadcast, who didn't and why, and who acted on it. |
| 22 | settings-profile | Keep personal identity (name, title, avatar) current. |
| 23 | settings-account | Manage sign-in identity and account-level choices. |
| 24 | settings-security | Protect the account: 2FA, passkeys, recovery codes, trusted devices. |
| 25 | settings-sessions | Find and end sessions the user doesn't recognise. |
| 26 | settings-notifications | Control which emails arrive (stopped automation, errors, team, billing, weekly summary and more). |
| 27 | settings-appearance | Personalise the theme. |
| 28 | settings-general | Manage the workspace's identity and lifecycle (rename, colour, logo, transfer ownership, delete). |
| 29 | settings-members | Bring the team in and control who can do what. |
| 30 | settings-roles | Make role permissions transparent. |
| 31 | settings-billing | Choose and pay for a plan, and recover from failed payments. |
| 32 | settings-api-keys | Connect external tools (for example Zapier) safely. |
| 33 | settings-audit-log | Give teams a record of every change (Studio upsell for other plans). |
| 34 | settings-connected-accounts | Keep Instagram and Meta connections healthy and see which business each account belongs to. |

## 6. Cross-cutting requirements

- **Platform rules:** the 24-hour reply window (7 days for ads, and Live comments only while live) must be enforced and explained in copy. One private reply per comment. Mention and repost triggers work only for public profiles. Comments on collab posts can only be automated by the post's owner.
- **Accessibility:** WCAG 2.1 AA. Every popup traps focus and returns focus on close. Esc closes the top-most layer. Focus ring is 2 px ink, offset 2 px. Touch targets are at least 44 px. Every animation has a reduced-motion fallback.
- **Responsive:** desktop top nav ≥ 768 px; phone bottom dock ≤ 767 px; menus become bottom sheets on phones.
- **Theme:** light and dark (see `preset.md`).
- **Locale:** English (en). Dates like `12 Oct 2026`; relative times "Just now / Nm ago / Nh ago / Nd ago"; prices in USD and INR.
- **Persistence:** theme and the current account are remembered on the device.

## 7. Open questions

1. Is INR pricing shown based on locale or chosen by the user? (Prototype comment: "INR prices, decided 2026-12-09".)
2. Global search and in-app notifications have no home in the design; see `shell.md` for the suggested placement.
3. Should WhatsApp and Messenger be on the roadmap? Brand glyphs exist, but no flows use them.

## Assumptions I made

- The persona names and metrics targets are derived from the prototype's sample data and copy; they are not from a research source.
- The success-metric targets (for example "< 5 min to first live automation") are proposed, not taken from the design.
- Routes follow the org-scoped convention required by the intake prompts; the prototype itself has no URLs.
