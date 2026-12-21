# Architecture / integration contract (draft)

## MVP
Server-side pickup policy, default disabled. Separate pickup groups from ring groups. Membership may overlap; group pickup resolves only eligible ringing calls, deterministically oldest eligible first (validate ordering in actual FreeSWITCH implementation). Group auto-selection must not allow cross-group or cross-site retrieval.
Example feature codes (configurable; collision validation required): *8 group pickup, *8<extension> directed pickup. Restrict to authenticated internal extensions; never route these codes to a public SIP trunk. Reject if codes conflict with other features, emergency numbers, or extension routing.

## Engine
Native FreeSWITCH pickup endpoint can be bridged alongside the intended SIP endpoint to register a ringing call with a scoped key; the pickup application claims a waiting call. A directed key should identify the target in its authenticated site/domain. Prefer native atomic claiming; test its concurrency behavior and verify cleanup of losing branches. Avoid a naive last-call UUID cache. If intercept is required, strictly verify ringing/unanswered state and eligibility atomically before claim, since intercept can also operate on held channels; never use it to seize an ongoing conversation. No generic intercept endpoint exposed to clients.
Use real authenticated SIP identity, not caller ID supplied by the device. Match target membership against server-owned policy. On answer, cancellation, timeout, voicemail or forwarding transition remove or invalidate waiting call entries; race outcomes must be tested. No call already answered may be picked up.
Reference configuration and code must be verified against actual installed FreeSWITCH version before use.

## Concept data model
- PickupPolicy: enabled, groupCode, directedCodePrefix, directedEnabled, revision.
- PickupGroup: id, name, siteId, memberUserIds, enabled.
- RingingCandidate: callId, targetUserId, siteId, ringingSince, state.
- PickupResult: success | disabled | forbidden | no_eligible_call | already_claimed | conflict; actor/target audit references.

## Proposed UI integration
Call Handling → Call Pickup module:
global enable, code config with conflict validation, group CRUD, existing team import as separate pickup membership, optional directed pickup, explicit authorization summaries. Group edit permissions must be restricted to admins. No secret SIP credentials displayed. Concept is not connected to UniFi or FreeSWITCH.
Phone interface: after a teammate enters an extension, show **Call** and **Pick up** side by side. Keep the entered digits unchanged. Use authorized ringing notifications to highlight an eligible extension. Clear stale badges on answer, timeout, cancellation or loss of subscription. Never substitute a normal call when pickup fails. An internal feature code may implement the action behind the button. Phone firmware and presence integration require vendor support.

## Acceptance
No cross-site or cross-group access; no ongoing call interception; no double pickup. Original target stops ringing promptly; two-way audio and original caller identity preserved. Correct call history, audit attribution, voicemail/queue behavior, existing routing and transfers. Evaluate performance and failure/restart behavior with real lab measurements. Exact Ubiquiti backend schema, phone firmware API and CDR integration are unknown; this is a standalone proposal, not a drop-in patch.
