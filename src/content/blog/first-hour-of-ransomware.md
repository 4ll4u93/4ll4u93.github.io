---
title: The first hour of a ransomware incident
description: What to disconnect, what to leave running, which evidence disappears first, and the commands that save it.
date: 2026-12-26
tags: [Incident response, Windows]
motif: '.locked README.txt '
---

Somebody opens a shared folder and every file has a new extension. What happens in the next hour decides how much you lose, and whether you ever learn how they got in. This is the order to work in.

## Minutes 0 to 10: cut the network, not the power

Disconnect the affected machines: pull the cable, turn off the wireless, or isolate them from the EDR console. If many are affected, disconnect at the switch.

Leave them running. Memory can hold the attacker's tools, their connections and sometimes key material, and all of it goes when the power does. The [StopRansomware guide](https://www.cisa.gov/stopransomware/ransomware-guide) from CISA, the FBI and the NSA says to power a device down only when you cannot disconnect it any other way.

Write down the time, the machine and who noticed. This is the first line of your timeline.

## Minutes 10 to 25: protect what is still clean

1. Take the backups offline. An attacker who reaches them has removed your best alternative to paying.
2. Check the domain controllers. If they are affected, assume that every account is.
3. Disable the accounts seen in the attack and close remote access from outside.
4. Move the conversation to phones, or to a chat that does not depend on company accounts. The attacker may be reading your email.

## Minutes 25 to 45: save what disappears first

[RFC 3227](https://www.rfc-editor.org/rfc/rfc3227) gives the principle: collect from the most volatile to the least. In practice that means memory first, then connections and processes, then logs, then disks.

Capture memory with a dedicated tool, on a few representative machines. Then run this from an administrator's PowerShell, with an external drive as `E:`:

```powershell
$out = "E:\case\$env:COMPUTERNAME"
New-Item -ItemType Directory -Force $out | Out-Null
Get-Date -Format o | Out-File "$out\collected-at.txt"

Get-NetTCPConnection | Export-Csv "$out\connections.csv" -NoTypeInformation
Get-CimInstance Win32_Process |
  Select-Object ProcessId, ParentProcessId, Name, CommandLine, CreationDate |
  Export-Csv "$out\processes.csv" -NoTypeInformation

foreach ($log in 'Security', 'System', 'Microsoft-Windows-PowerShell/Operational') {
  wevtutil epl $log "$out\$($log -replace '/', '-').evtx"
}

Get-ChildItem $out -File | Get-FileHash | Export-Csv "$out-hashes.csv" -NoTypeInformation
```

The last line records a hash of each file, so that you can show later that nothing was changed. Unplug the drive when you finish.

## The five events to read first

| Event | Log | What it tells you |
| :-- | :-- | :-- |
| 4624 | Security | Who logged in. Type 3 came over the network, type 10 by remote desktop. |
| 4688 | Security | Which programs started. The command line appears only if that policy was already on. |
| 4698 | Security | A scheduled task was created, a common way to start encryption everywhere at once. |
| 7045 | System | A service was installed, which is the trace that PsExec and similar tools leave. |
| 1102 | Security | The log was cleared, and by which account. |

Start before the encryption, not at it. The files changing is the end of the attack, and the way in is usually days or weeks earlier.

## Minutes 45 to 60: decide who decides

Name one person who leads the response and one who keeps the log. Then call the people whose advice changes what you do next: your lawyer, your insurer, and a response team if you have one. Ask the lawyer which authorities and customers you have to notify, and by when.

Do not answer the attacker yet, and do not pay before taking that advice. Payment does not guarantee a working key, and it does not bring back data that has already been copied.

## Four mistakes that cost the most

- **Reinstalling straight away.** It destroys the evidence of how they got in, and they can come back the same way.
- **Logging in as a domain administrator.** On a compromised machine, that hands over the one password they may not have yet.
- **Restoring onto the same network.** If the attacker still has access, the restored servers are next.
- **Uploading samples to public scanners.** Ransom notes and custom tools can carry your company's name, and other people can see them.

## What to prepare this week

Print this page and the phone numbers, because the shared drive will not be there. Make the event logs larger and send a copy to a server that ordinary administrators cannot erase. Test a restore from an offline backup. For the full programme, [NIST SP 800-61 Revision 3](https://csrc.nist.gov/pubs/sp/800/61/r3/final) is the reference, updated in April 2025.
