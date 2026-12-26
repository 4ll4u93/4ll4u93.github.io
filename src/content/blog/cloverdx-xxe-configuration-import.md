---
title: An import button that reads the server's files
description: How XML external entities turned a configuration import in CloverDX Server into a file reader, why its two scores disagree, and how to test for the same flaw. CVE-2021-42776.
date: 2026-12-26
tags: [Web security]
cve: CVE-2021-42776
motif: '<!ENTITY> &ext; '
---

CloverDX Server runs data pipelines, and its console can import a server configuration. In versions before 5.11.2, and in 5.12.0, the parser behind that import followed XML external entities. A user who was allowed to import could read files on the server that lay outside their own workspace.

I reported it to the vendor, who fixed it and published [an advisory](https://support1.cloverdx.com/hc/en-us/articles/4411125429010) on 29 November 2021. This post keeps to what is public. The XML below is a general example, not the request for CloverDX.

## What the parser does

XML lets a document define its own shortcuts, called entities. One kind takes its value from somewhere else:

```xml
<?xml version="1.0"?>
<!DOCTYPE config [
  <!ENTITY host SYSTEM "file:///etc/hostname">
]>
<config>
  <name>&host;</name>
</config>
```

A parser that allows this opens the file and puts its contents where `&host;` stood. The application then receives an ordinary value, and often shows it back on the screen or in an error message.

If nothing is shown back, the flaw may still be there. The entity can point to a web address, which makes the server send a request out. That confirms the flaw, and it can also reach internal systems that trust the server.

## Why imports deserve a look

An import screen accepts a whole document from the user, is rarely used, and sits behind an administrator's menu. All three make it easy to overlook, in development and in testing.

The permission matters too. In CloverDX this feature has its own, called "Import server configuration". Someone who holds it can already change how the server behaves, so is reading a file really a finding? Yes, because the product keeps users inside a sandbox, and this stepped over its edge. A server that moves data between systems also tends to hold the credentials for them.

## One flaw, two scores

| Part of the score | NVD | Vendor |
| :-- | :-- | :-- |
| Score | 7.7, High | 6.2, Medium |
| Privileges required | Low | High |
| User interaction | None | Required |
| Effect on confidentiality | High | High |

They agree on the damage and disagree about the attacker. NVD assumes any account with a login. The vendor assumes someone who already holds a sensitive permission.

Neither number tells you which one is true on your server. Look up who holds that permission, and you will know which score is yours.

## Testing for it

With permission from the owner, start with something harmless. An internal entity shows whether the parser handles them at all:

```xml
<!DOCTYPE config [ <!ENTITY probe "expanded"> ]>
<config><name>&probe;</name></config>
```

If the word comes back, try an external entity that points to a web server you control, and wait for the request. When you need to prove that files can be read, `/etc/hostname` is enough. There is no reason to open anything sensitive.

Check formats that carry XML inside them as well: SVG images, Word and Excel files, and SAML logins.

## Fixing it in Java

Refuse document type definitions altogether. The [OWASP cheat sheet](https://cheatsheetseries.owasp.org/cheatsheets/XML_External_Entity_Prevention_Cheat_Sheet.html) treats this as the main defence:

```java
DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
factory.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
```

Java has several XML parsers, and each has its own settings, so search the code for all of them. One safe factory that every import has to use is easier to keep right than ten separate fixes.

## If you run CloverDX Server

- Upgrade to 5.12.1, 5.11.2 or anything later. The vendor lists versions 5.5 to 5.8 as retired, with no fix.
- Take "Import server configuration" away from everyone who does not need it. The advisory says normal operation does not.
- Run the server under an account that can read only its own files. That limits the next flaw of this kind too.
