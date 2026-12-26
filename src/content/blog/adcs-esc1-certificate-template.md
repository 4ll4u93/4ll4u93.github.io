---
title: One template setting that gives away the domain
description: How a certificate template lets any user log in as an administrator (ESC1), why Microsoft's 2025 update does not stop it, and how to find, detect and fix it.
date: 2026-12-26
tags: [Active Directory, Privilege escalation]
motif: 'ENROLLEE_SUPPLIES_SUBJECT '
---

Active Directory Certificate Services issues certificates that people and machines can use to log in. A template defines each kind. If the template lets the requester write the name on the certificate, an ordinary user can ask for one in the name of a domain administrator, and the certificate authority signs it.

SpecterOps named this ESC1 in [Certified Pre-Owned](https://specterops.io/blog/2021/06/17/certified-pre-owned/) in 2021. It is still one of the first things to check in a Windows domain, because there is nothing to exploit. Every component does what it was configured to do.

## The settings that have to line up

| Setting | Value that makes it dangerous |
| :-- | :-- |
| Subject name | Supplied in the request |
| Purpose (EKU) | Client Authentication, Smart Card Logon, PKINIT Client Authentication, Any Purpose, or none listed |
| Enrolment rights | A broad group such as Domain Users, on both the template and the CA |
| Manager approval | Off |
| Authorised signatures | None required |

All five are needed. Change any one of them and the path closes.

The first setting usually exists for a good reason. A web server needs its host name on the certificate, and Active Directory does not know that name, so somebody has to type it in. The trouble starts when such a template also allows client authentication, and then gets opened to a wide group so that people stop asking for access.

## What the attack looks like

This is a lab domain, with [Certipy](https://github.com/ly4k/Certipy/wiki/06-%E2%80%90-Privilege-Escalation) and an ordinary account called alice:

```bash
certipy req -u alice@corp.local -p "$PASSWORD" -dc-ip 10.0.0.10 \
  -target ca.corp.local -ca CORP-CA -template WebServerCustom \
  -upn administrator@corp.local \
  -sid S-1-5-21-1111111111-2222222222-3333333333-500
```

The CA sees a valid request from alice, for a template that alice may use. The administrator's name is only a field inside that request.

The certificate can then be exchanged for a Kerberos ticket as the administrator. Changing the administrator's password does not help: the certificate works until it expires or is revoked.

## Why the 2025 update does not stop it

Since [KB5014754](https://support.microsoft.com/en-us/topic/kb5014754-certificate-based-authentication-changes-on-windows-domain-controllers-ad2c23b0-15d8-4340-a468-4d4f3b188f16), domain controllers want a strong link between a certificate and an account. Normally that is the account's SID, stored in the certificate. Enforcement became the default in February 2025, and the September 2025 updates removed the way back.

When the name comes from Active Directory, the CA writes the SID itself. When the requester supplies the name, [the CA does not add it](https://techcommunity.microsoft.com/blog/askds/preview-of-san-uri-for-certificate-strong-mapping-for-kb5014754/3789785), so the SID has to come from the requester as well. Whoever writes the name can write the matching SID, and any domain user can look one up. That is what the `-sid` option above is for.

The update is worth having, because it ends attacks that relied on weak mapping. For ESC1, the template itself has to change.

## Finding it

An ordinary account can read the templates. This lists the ones where the requester supplies the name and nobody has to approve:

```powershell
$root = (Get-ADRootDSE).configurationNamingContext
$templates = "CN=Certificate Templates,CN=Public Key Services,CN=Services,$root"
$filter = '(&(objectClass=pKICertificateTemplate)' +
  '(msPKI-Certificate-Name-Flag:1.2.840.113556.1.4.803:=1)' +
  '(!(msPKI-Enrollment-Flag:1.2.840.113556.1.4.803:=2)))'

Get-ADObject -SearchBase $templates -LDAPFilter $filter -Properties displayName, pKIExtendedKeyUsage, msPKI-RA-Signature |
  Select-Object displayName, pKIExtendedKeyUsage, msPKI-RA-Signature
```

Then ask three questions about each result:

1. Is it published? `certutil -CATemplates` lists what the CA offers.
2. Does its purpose allow logging in? `1.3.6.1.5.5.7.3.2` is Client Authentication. An empty list is worse, because it allows everything.
3. Who can enrol? The answer is on the template's Security tab.

## Detecting it

The events that matter are not recorded by default. On the CA, look at the current filter first, then turn on auditing:

```powershell
certutil -getreg CA\AuditFilter
certutil -setreg CA\AuditFilter 127
auditpol /set /subcategory:"Certification Services" /success:enable /failure:enable
Restart-Service certsvc
```

Event 4886 now records each request, and 4887 each certificate issued. The signal is a mismatch: the person who asked and the person named are not the same. The event does not reliably show the name inside the certificate, so take the request number from it and ask the CA database:

```powershell
certutil -view -restrict "RequestID=1234" -out "RequesterName,CommonName,SerialNumber"
```

When someone logs in with a certificate, event 4768 on the domain controller records its serial number. If that serial was issued to alice and the ticket is for administrator, you are looking at an incident and not a misconfiguration.

## Fixing it

[Microsoft's guidance](https://learn.microsoft.com/en-us/defender-for-identity/security-posture-assessments/certificates) is that any one of its measures breaks the path. This is the order I would try them in:

1. Unpublish the template if nothing uses it.
2. Build the subject from Active Directory information.
3. If the name really must be supplied, remove every purpose that allows logging in.
4. If that is not possible either, require manager approval and limit enrolment to the few accounts that need it.

Then look backwards. Certificates issued before the fix stay valid, so review what the template has already issued and revoke whatever you cannot explain.
