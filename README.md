# Call Pickup for UniFi Talk · independent proposal

**100 calls desk 101. Only 101 rings. A colleague at 102 enters 101 and taps Pick up.** The proposed policy limits pickup to authorized teammates and protects answered calls.

**Android lab result** · [Directed pickup worked over SIP](docs/ANDROID-LAB.md) with FreeSWITCH 1.11.5. The original desk stopped ringing and the switch carried RTP in both directions. Live presence and UniFi device integration remain open.

This community project proposes an integration for Ubiquiti engineering. It contains original lab code and no UniFi software. It makes no assumptions about access to a Talk console, firmware internals or supported feature codes.

## What has been verified?

| Experiment | Observation | Scope |
| --- | --- | --- |
| [Automated checks](docs/TEST-RESULTS.md) | 15 of 15 passed | 14 policy checks and one local RTP packet test |
| [FreeSWITCH 1.11.5](docs/TEST-RESULTS.md#native-switch) | 101 rang, then only 100 and 102 remained active | Native pickup with virtual channels in an isolated container |
| [Android 16 and SIP](docs/ANDROID-LAB.md) | 101 received CANCEL, 100 received 200 OK, and the switch carried PCMU traffic both ways | One authenticated picker and one ringing desk. The first run exposed a media addressing issue. The repeat passed after correction |
| [Acceptance matrix](docs/TEST-MATRIX.csv) | One partial case and 17 cases awaiting end-to-end testing | The automated checks cover parts of these scenarios. They do not certify a Talk deployment |

During the Android test, the call ended with BYE and the switch returned to zero channels. Host audio was disabled. The test did not assess speech quality. The private Android build showed the action based on the registered account and entered digits. Only the browser demo simulates a live ringing notification.

## Try it in a minute

[Download the project](https://github.com/hknfatih/unifi-talk-call-pickup/archive/refs/heads/main.zip) and extract it. Keep the files in the frontend folder together. Both demos run locally without a server or SIP account.

Open [the phone demo](frontend/phone.html) in your browser. Enter **101** on desk 102 and tap **Pick up** next to **Call**. Repeat with **101 answers** first. The pickup action disappears once the desk answers. No code entry is needed. The ringing notification is simulated.

For the authorization demo, open [the admin concept](frontend/index.html). Click **Ring 101 from 100**, select **103** and try group pickup. The desk keeps ringing. Switch to **102** and try **Directed pickup**. Reset and repeat with pickup disabled. The demo starts enabled for convenience. The model defaults to disabled.

| Model input or event | Expected behavior |
| --- | --- |
| `*8` | Answer the oldest eligible ringing call in a shared pickup group at this site |
| `*8101` | Answer only the eligible call ringing at 101 |
| Answer at 101 first | Block further pickup |

## Reproduce the experiments

- Run `node --test` with Node.js 22+ (no npm dependencies). The policy tests exercise serialized events with synthetic identities, one call per endpoint. The media test sends one synthetic PCMU RTP packet each way over localhost between the selected endpoints. It does not measure audio quality or run through a PBX.
- Run `node lab/run.cjs` with Docker Desktop in Linux container mode. This pulls a pinned [third-party FreeSWITCH image](https://github.com/PatrickBaus/freeswitch-docker). The temporary container has no external network, ports or host mounts. It tests a fixed pickup key independently of the JavaScript policy. The script prints channel data for local inspection.
- Keep the [18 acceptance cases](docs/TEST-MATRIX.csv) separate from automated model results. Audible two-way speech, simultaneous SIP answers and UniFi hardware still need validation. See the [lab guide](docs/LAB.md).

## Request for Talk engineering

Could Call Handling expose an opt-in pickup group independent of ring groups, with an authenticated **Pick up** action beside **Call** when someone enters a ringing extension? Keep the feature code behind the button. Resolve membership on the server, claim only unanswered calls and record the original destination and answering colleague in call history. Please review how the switch should handle voicemail, cancellation and competing answers before enabling it.

The [FreeSWITCH pickup reference](https://developer.signalwire.com/freeswitch/dialplan/dptools/#call-pickup) describes the waiting bridge leg and the matching pickup key. The [proposed design](docs/ARCHITECTURE.md) adds server-side membership checks and a phone action. These are proposed integration points, not documented Talk APIs.

## Community discussion

Users asked for pickup in the [Talk 3.3.4 discussion](https://community.ui.com/releases/UniFi-Talk-Application-3-3-4/cf8edb12-80ca-4086-b8d5-ca05f6a8b12e?page=2). UI-Team suggested opening a separate feature request. The release notes describe a call waiting fix. They do not announce directed pickup.

See the [original group pickup request](https://community.ui.com/questions/e1a90589-c1ed-4b42-9022-767aa431fb8c) and [our Android prototype discussion](https://community.ui.com/questions/UniFi-Talk---Call-Pickup-Working-Android-and-FreeSWITCH-Prototype/abf9ff14-5ff7-459e-93c5-a33f146dacf5).

[Contributions welcome](CONTRIBUTING.md) · [Apache-2.0](LICENSE) · Independent project, unaffiliated with Ubiquiti.

On Windows, `PUBLISH.cmd -TestOnly` runs the Node suite. Running the launcher without arguments is reserved for initial publication.
