# Directed pickup on Android

On December 22, 2026, an Android 16 emulator running a private SIP client build completed directed pickup against FreeSWITCH 1.11.5. Two other software endpoints generated SIP traffic. No UniFi console, carrier, physical phone or production credentials were involved.

## What happened

1. Three SIP extensions registered with individual credentials. Caller 100 sent an INVITE for 101. Desk 101 returned 180 Ringing.
2. The operator entered **101** on phone 102. The dialer displayed **Pick up** alongside **Call**. Tapping **Pick up** sent the internal destination `*8101`. The user never typed a star code.
3. The dialplan matched authenticated user 102 and invoked the native pickup application with the same key used by the waiting bridge. Desk 101 received CANCEL and stopped ringing. Caller 100 received 200 OK.
4. The switch reported a single active bridge between 100 and 102 using PCMU. After hangup, 100 received BYE and the switch returned to zero channels.

## Media observations

The first attempt established the bridge but the switch advertised an internal container address to Android. The caller received no RTP during its sample. After limiting the local network classification to the in-container endpoints and advertising the emulator-accessible host address to Android, the second run showed traffic in both directions.

| Switch channel | Received media packets | Sent media packets |
| --- | ---: | ---: |
| Caller 100 | 249 | 678 |
| Android 102 | 852 | 248 |

Counters were read sequentially during an active call. They do not measure packet loss. Caller 100 transmitted 250 synthetic frames and received 226 RTP packets during its initial sample. Host audio input and output were disabled. Speech intelligibility and perceived latency remain untested.

## Product implications

The [FreeSWITCH pickup application](https://developer.signalwire.com/freeswitch/dialplan/dptools/#call-pickup) supports a waiting bridge leg and a matching claim key. Our dialplan scoped the key to one synthetic desk and allowed only one authenticated picker. It did not expose a generic intercept operation.

The Android button depended on registration and the entered extension. It did not query live ringing state. The display retained the selected desk number during the call. A product implementation should show original caller identity, deliver authorized ringing events, recheck access on pickup and resolve competing answers. Test multiple eligible targets before treating T03 as complete.

[Ubiquiti documents compatibility with FreeSWITCH](https://help.ui.com/hc/en-us/articles/29247192941335-UniFi-Talk-Relay-FAQs) for third-generation phones with a third-party PBX. This does not establish support for this action inside the managed Talk application. An official integration would require Ubiquiti to validate the controller, call history, permissions and handset interfaces.

The public automated suites reproduce the policy and native switch experiments separately. This report describes an additional private client test. Its APK, source, credentials and raw network records are excluded.
