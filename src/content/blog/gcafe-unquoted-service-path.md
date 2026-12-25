---
title: One missing pair of quotes in GCafé 3.0
description: Why an unquoted service path can hand a local user SYSTEM, when it really does, and how to find and fix it. CVE-2019-25286.
date: 2026-12-23
tags: [Privilege escalation, Windows]
cve: CVE-2019-25286
motif: 'C:\Program Files\GBillingClient '
---

GCafé 3.0 manages computers in internet cafés. Its client installs a Windows service, `gbClientService`, whose path contains a space and is not quoted. I [published it](https://www.exploit-db.com/exploits/47604) in November 2019, and it was assigned CVE-2019-25286 in 2026.

The service configuration shows everything that matters:

```text
SERVICE_NAME: gbClientService
        START_TYPE         : 2   AUTO_START
        BINARY_PATH_NAME   : C:\Program Files\GBillingClient\gbClientService.exe
        SERVICE_START_NAME : LocalSystem
```

It starts with Windows, runs as LocalSystem, and has no quotation marks around its path.

## What Windows does with the space

Without quotes, Windows cannot tell where the program name ends and its arguments begin. It tries each possibility in turn, from left to right:

1. `C:\Program.exe`, with the rest as arguments
2. `C:\Program Files\GBillingClient\gbClientService.exe`

If someone has placed a file at `C:\Program.exe`, it runs first, as LocalSystem, the next time the service starts.

## When it is exploitable

The path alone is not enough. The attacker must also be able to create that file. On a default installation of current Windows, standard users cannot create files in the root of `C:`, and there the flaw stays dormant.

It becomes a real escalation when permissions on the drive have been loosened, or when software is installed under a folder that users can write to. Shared machines, such as those in an internet café, deserve that check more than most.

That is why the path and the permissions belong in the same finding. One without the other either overstates the risk or misses it.

## Finding it

My original advisory used `wmic`, which Microsoft has since deprecated. This does the same in PowerShell:

```powershell
Get-CimInstance Win32_Service | Where-Object {
  $_.PathName -match '^([^"]+?\.exe)' -and $Matches[1] -match '\s'
} | Select-Object Name, StartName, StartMode, PathName
```

For each result, check who can write to the folders along the path:

```powershell
icacls C:\
```

## Fixing it

Add the quotation marks, from an administrator's command prompt:

```text
sc config gbClientService binPath= "\"C:\Program Files\GBillingClient\gbClientService.exe\""
```

If you ship software, quote the path in the installer and run the service under an account with only the rights it needs. LocalSystem is rarely necessary, and it is what turns a small mistake into full control of the machine.
