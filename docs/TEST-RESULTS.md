# Call pickup test results

The public tests passed on December 21 and again on December 22, 2026. The repeat used revision `431930d`, Node.js 24.19.0 and FreeSWITCH 1.11.5. The [Android SIP experiment](ANDROID-LAB.md) used a separate private client and two software endpoints.

## Automated suite

Run `node --test --test-reporter=spec` from the repository root. The repeat completed with 15 passes, zero failures and zero skipped tests. The first check uses [local UDP sockets](../test/media.test.js). The remaining checks use the [policy model](../test/pickup.test.js).

| Check | Observed outcome | Related case | Result |
| --- | --- | --- | --- |
| Local RTP | One synthetic frame arrived intact in each direction between 100 and 102. No packet was observed at 101 | T01, T03 | PASS |
| Group pickup | 102 connected to 100. Desk 101 became available and could not end the call | T02 | PASS |
| Two calls, group route | Selected 101, the older eligible desk | T09 | PASS |
| Two calls, directed route | Selected 105 even though 101 rang first | T03 | PASS |
| Outside group | 103 could not claim either way. Desk 101 could answer | T04 | PASS |
| Different site | 107 could not claim either way. Desk 101 could answer | T05 | PASS |
| Unknown actor | Neither route granted access | T04 | PASS |
| Two pickers | In both serialized orders only the first picker won | T06 | PASS |
| Caller cancellation | Later pickup failed | T07 | PASS |
| Target answered | Later pickup failed | T08 | PASS |
| Timeout | Withdrawal prevented a later claim | T13 | PASS |
| Empty queue | No claim returned | T10 | PASS |
| Default policy | Pickup disabled | T11 | PASS |
| Reserved prefix | Configuration rejected | T12 | PASS |
| Directed mode off | Directed and malformed inputs rejected. Group pickup remained available | T03, T12 | PASS |

## Native switch

Run `node lab/run.cjs` with Docker. The [fixture](../lab/smoke.sh) uses a fixed key and no external network. The original run and repeat both passed.

1. The caller channel at 100 created a bridge with a loopback leg at 101 and a waiting pickup leg.
2. The switch reported 101 as RINGING. Endpoint 102 invoked pickup with the same key.
3. The loopback legs disappeared. Two active channels remained in one call, 100 and 102. The script exited successfully.

The fixture does not register SIP users or enforce team membership. The Android test separately exercised authenticated SIP and directed pickup.

## Reading the acceptance matrix

The [18 cases](TEST-MATRIX.csv) track end-to-end acceptance. A model pass does not change a case to an end-to-end pass. T03 is partial because only one destination was ringing in the SIP test. The next step is to ring two desks and claim the newer call by extension while the older call continues ringing.

The demo also passed a local interaction check. A different extension hid the pickup action, **Call** left the waiting call alone, answering first removed the action, and a fresh pickup connected 102 to 100. This check is separate from the 15 automated tests. Live presence, simultaneous network events, human speech, call records and vendor devices remain unverified.
