# Call Pickup for UniFi Talk · independent proposal

**100 calls desk 101. Only 101 rings. A colleague at 102 enters 101 and taps Pick up.** The proposed policy limits pickup to authorized teammates and protects answered calls.

**Android lab result** · [Directed pickup worked over SIP](docs/ANDROID-LAB.md) with FreeSWITCH 1.11.5. The original desk stopped ringing and the switch carried RTP in both directions. Live presence and UniFi device integration remain open.

This community project proposes an integration for Ubiquiti engineering. It contains original lab code and no UniFi software. It makes no assumptions about access to a Talk console, firmware internals or supported feature codes.

## Try it in a minute

Open [the phone demo](frontend/phone.html) locally. Enter **101** on desk 102 and tap **Pick up** next to **Call**. Repeat with **101 answers** first. The pickup action disappears once the desk answers. No code entry is needed. The ringing notification is simulated.

For the authorization demo, open [the admin concept](frontend/index.html). Click **Ring 101 from 100**, select **103** and try group pickup. The desk keeps ringing. Switch to **102** and try **Directed pickup**. Reset and repeat with pickup disabled. The demo starts enabled for convenience. The model defaults to disabled.

| Internal route | Behavior |
| --- | --- |
| *8 | Answer the oldest eligible ringing call in a shared pickup group at this site |
| *8101 | Answer only the eligible call ringing at 101 |
| Answer at 101 first | Block further pickup |

## Reproduce the experiments

- Run `node --test` with Node.js 22+ (no npm dependencies). The policy tests exercise serialized events with synthetic identities, one call per endpoint. The media test sends one synthetic PCMU RTP packet each way over localhost between the selected endpoints. It does not measure audio quality or run through a PBX.
- Run `node lab/run.cjs` with Docker Desktop in Linux container mode. This pulls a pinned [third-party FreeSWITCH image](https://github.com/PatrickBaus/freeswitch-docker). The temporary container has no external network, ports or host mounts. It tests a fixed pickup key independently of the JavaScript policy. The script prints channel data for local inspection.
- Keep the [18 acceptance cases](docs/TEST-MATRIX.csv) separate from automated model results. Audible two-way speech, simultaneous SIP answers and UniFi hardware still need validation. See the [lab guide](docs/LAB.md).

## Request for Talk engineering

Could Call Handling expose an opt-in pickup group independent of ring groups, with an authenticated **Pick up** action beside **Call** when someone enters a ringing extension? Keep the feature code behind the button. Resolve membership on the server, claim only unanswered calls and record the original destination and answering colleague in call history. Please review how the switch should handle voicemail, cancellation and competing answers before enabling it.

See the [design](docs/ARCHITECTURE.md), [FreeSWITCH pickup reference](https://developer.signalwire.com/freeswitch/dialplan/dptools/) and [community request](https://community.ui.com/questions/e1a90589-c1ed-4b42-9022-767aa431fb8c).

[Contributions welcome](CONTRIBUTING.md) · [Apache-2.0](LICENSE) · Independent project, unaffiliated with Ubiquiti.

## Lab results · 2026-12-21

On Node.js 24.19.0, all 15 automated checks passed. In a separate network-isolated FreeSWITCH 1.11.5 run, desk 101 entered RINGING. After the native pickup action, the desk legs disappeared and the call list showed a single bridge with 100 and 102 ACTIVE. The test uses null and loopback channels. This establishes switch-level pickup in this fixture only. It does not validate SIP identity, group policy enforcement on the switch, or speech.

To reproduce, run the two commands above. The Windows launcher PUBLISH.cmd -TestOnly runs only the Node suite. Running the launcher without arguments is reserved for initial publication.
