# Lab guide

## Goal

100 calls 101. Only 101 rings. An authorized teammate on 102 enters **101** and taps **Pick up** beside **Call**. The caller should speak to 102, and 101 should immediately stop ringing. No feature code should be visible in the phone interface.

## Automated checks

1. Install Node.js 22 or newer and run `node --test`. This checks simulated policy decisions and a separate loopback RTP fixture.
2. With Docker running Linux containers, run `node lab/run.cjs`. The image is pinned by digest. The container has no external network or host mounts. It creates a temporary event socket password.
3. Confirm that the desk channel is ringing before pickup and that the final call list contains 100 and 102 without the original desk leg. This fixture uses FreeSWITCH null and loopback endpoints.

## SIP acceptance plan

Use an isolated network with a dedicated test PBX, no trunks or emergency routes, and unique temporary credentials. A Linux mini PC or a virtual machine works. Bind signaling and media to the test network only. Keep the event socket private. Never reconfigure an enrolled device.

Register synthetic accounts 100 (caller), 101 (desk), 102 (authorized teammate) and 103 (outside group). Verify ordinary 100 to 101 and 100 to 102 calls, bidirectional speech, cancellation and hangup. Then exercise the pickup route and the [acceptance matrix](TEST-MATRIX.csv).

For a directed test, map an internal-only route to a fixed pickup key for desk 101. Require authenticated identity 102. The UI can use that route behind the button. Explicitly block other actors and prevent fallback to ordinary dialing. Do not expose an unrestricted intercept route. An answered or expired call must stay unavailable.

Before implementing a live ringing badge, provide an authorized presence event scoped to site and pickup group. Recheck eligibility at claim time even when the badge is visible. An offline demo or a number typed into the dialer cannot establish that the desk is actually ringing.

## Evidence

Record the build, OS, endpoint type, test ID, expected and actual state, outcome and timestamps. Check SIP 180, CANCEL, 200 and ACK, the bridge, media in both directions and clean termination. Redact network identifiers, phone numbers, credentials and call IDs. Keep captures and private APKs outside the public repository. Report failures as well as successes.
