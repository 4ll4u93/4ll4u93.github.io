// All personal details shown on the site live here. Everything in this file is public.

export interface Certificate {
  /** Name of the image in src/assets/certificates, without its extension. */
  id: string;
  short: string;
  name: string;
  issuer: string;
  /** Official badge in public/badges. Without one the card shows lettering. */
  badge?: string;
  /** Set for badges drawn in dark ink, which need a light backing. */
  plate?: boolean;
  /** Public verification page, such as a Credly badge. */
  verify?: string;
  featured?: boolean;
  earned?: string;
  /** Set once the certificate has lapsed. */
  expired?: string;
}

export interface Job {
  period: string;
  role: string;
  company: string;
  /** Mark in public/logos. Without one the name is set in type. */
  logo?: string;
  points: string[];
}

const githubUsername: string = '4ll4u93';

export const SITE = {
  githubUsername,
  url: `https://${githubUsername}.github.io`,
  name: 'Nguyen Manh Doan',
  role: 'Founder and Head of 4ll4u',
  location: 'Hanoi, Vietnam',
  exploitDb: 'https://www.exploit-db.com/?author=10220',
  tagline: 'About 25 specialists, all holding OSCP+ and OSWE, who break into enterprise networks, cloud and applications with permission, then help close the way in.',
  description:
    '4ll4u is an offensive security team of about 25 specialists, led by Nguyen Manh Doan. Red teaming, penetration testing, cloud security and consulting.',
  linkedin: 'https://www.linkedin.com/in/nguyen-doan-975248105/',
  phone: '+84 979 753 120', // public; leave empty to hide
  zalo: 'https://zalo.me/84979753120',
  telegram: 'AllForYou27', // user name, without the @
  email: 'doannmbk@gmail.com', // public; leave empty to hide

  about: [
    'I have worked in offensive security since 2017, starting in penetration testing and moving into red teaming, cloud security and attack surface management. I currently consult on attack surface management at National Australia Bank and am a Senior Consultant at Veilron Technologies.',
    'Most of my work is finding attack paths through enterprise environments, from Active Directory, AWS, Azure and Google Cloud to web and mobile applications, and turning the results into fixes that engineers can carry out and executives can act on.',
    'In August 2023 I founded 4ll4u, an independent team of about 25 offensive security specialists, which I lead.',
  ],
};

export const EXPERIENCE: Job[] = [
  {
    period: 'Jul 2025 – present',
    role: 'Consultant, Attack Surface Management',
    company: 'National Australia Bank',
    logo: 'nab.svg',
    points: [
      'Advise on and implement attack surface management.',
      'Run vulnerability assessments and give teams specific steps to fix what they find.',
      'Design continuous monitoring to catch emerging threats early.',
    ],
  },
  {
    period: 'Aug 2023 – present',
    role: 'Founder and Head of Offensive Security',
    company: '4ll4u',
    points: [
      'Lead about 25 specialists across red team, web, mobile and infrastructure engagements in several industries.',
      'Standardised the testing methods and frameworks the team works from.',
      'Mentor testers and present technical findings to client executives.',
    ],
  },
  {
    period: 'Jul 2023 – present',
    role: 'Senior Consultant',
    company: 'Veilron Technologies',
    logo: 'veilron-mark.png',
    points: [
      'Design and lead red team operations against on-premise Active Directory and cloud environments.',
      'Direct web and mobile penetration tests using dynamic analysis and reverse engineering.',
      'Build methods and automation for infrastructure auditing and threat monitoring.',
    ],
  },
  {
    period: 'Mar 2021 – Jul 2025',
    role: 'Senior Offensive Security Engineer',
    company: 'National Australia Bank',
    logo: 'nab.svg',
    points: [
      'Led red teaming, penetration testing and threat modelling.',
      'Assessed cloud security and improved the vulnerability management programme.',
      'Worked with incident response on detection and threat hunting in Splunk.',
    ],
  },
  {
    period: 'Mar 2017 – Mar 2021',
    role: 'Senior Pentester, Team Lead',
    company: 'CMC Cyber Security',
    logo: 'cmc-mark.svg',
    points: [
      'Carried out risk assessments, compliance audits and security framework implementations.',
      'Advised on cloud security, DevSecOps and secure coding.',
    ],
  },
];

export const CERTIFICATES: Certificate[] = [
  { id: 'osce3', short: 'OSCE³', name: 'OffSec Certified Expert³', issuer: 'OffSec', badge: 'osce3.webp', earned: 'Feb 2023', featured: true },
  { id: 'osep', short: 'OSEP', name: 'OffSec Experienced Penetration Tester', issuer: 'OffSec', badge: 'osep.svg', earned: 'May 2022' },
  { id: 'oswe', short: 'OSWE', name: 'OffSec Web Expert', issuer: 'OffSec', badge: 'oswe.svg', earned: 'Oct 2020' },
  { id: 'osed', short: 'OSED', name: 'OffSec Exploit Developer', issuer: 'OffSec', badge: 'osed.svg', earned: 'Feb 2023' },
  { id: 'osce', short: 'OSCE', name: 'OffSec Certified Expert', issuer: 'OffSec', badge: 'osce.webp', earned: 'Sep 2019' },
  { id: 'oscp', short: 'OSCP+', name: 'OffSec Certified Professional Plus', issuer: 'OffSec', badge: 'oscp.svg', earned: 'Nov 2025, OSCP since Jul 2018' },
  { id: 'crest-crt', short: 'CREST CRT', name: 'CREST Registered Penetration Tester', issuer: 'CREST', badge: 'crest-crt.webp', earned: 'May 2025' },
  { id: 'aws-security', short: 'AWS Security', name: 'AWS Certified Security, Specialty', issuer: 'Amazon Web Services', badge: 'aws-security.webp', earned: 'Jul 2023', expired: 'Jul 2026' },
  { id: 'az-500', short: 'AZ-500', name: 'Azure Security Engineer Associate', issuer: 'Microsoft', badge: 'az-500.svg', earned: 'May 2023', expired: 'May 2024' },
  { id: 'ceh', short: 'CEH', name: 'Certified Ethical Hacker v9', issuer: 'EC-Council' },
];

/** A plan, not a certificate: no badge, not counted, never written after the name.
    ISC2 allows its marks only to people it has certified. After the exam, leave this as it is until ISC2 confirms. */
export const NEXT = {
  title: 'Next: security management',
  knowledge: 'Working knowledge of risk, security architecture, identity, operations and secure development, from more than nine years in the field.',
  plan: 'Studying for the CISSP exam, planned for 2027. Not certified yet.',
};

export const STATS = [
  { icon: 'users', value: '~25', label: 'specialists in the team' },
  { icon: 'bug', value: '4', label: 'published CVEs' },
  { icon: 'award', value: '10', label: 'certifications earned by our lead' },
  { icon: 'calendar-days', value: '5+', label: 'years of experience, every member' },
];

export interface Client {
  name: string;
  /** What the work was, or the relationship. */
  work: string;
  /** File in public/logos. Without one the name is set in type. */
  /** File in public/logos. Without one the name is set in type. */
  logo?: string;
  /** Shown on the first screen as well. */
  top?: boolean;
}

/** Only organisations that agreed to be named. */
export const CLIENTS: Client[] = [
  { name: 'Agribank', work: 'Security training', logo: 'agribank.svg', top: true },
  { name: 'Home Credit', work: 'Security training', logo: 'homecredit.png', top: true },
  { name: 'BIDV', work: 'Cloud penetration testing and audit', logo: 'bidv.svg', top: true },
  { name: 'TCBS', work: 'Penetration testing and audit', logo: 'tcbs.png' },
  { name: 'VietBank', work: 'Penetration testing and audit', logo: 'vietbank.png' },
  { name: 'EVNHCMC', work: 'Penetration testing and audit', logo: 'evnhcmc.svg' },
  { name: 'VietCredit', work: 'Security training', logo: 'vietcredit.png' },
  { name: 'Vietnam Customs', work: 'Security training', logo: 'vietnam-customs.png' },
  { name: 'Vietnam Tax Authority', work: 'Security training', logo: 'vietnam-tax.png' },
  { name: 'CMC Cyber Security', work: 'Penetration testing lead', logo: 'cmc.svg' },
  { name: 'Veilron Technologies', work: 'Red team consulting', logo: 'veilron.png' },
  { name: 'Singapore Airlines', work: 'Mobile application security', logo: 'singaporeairlines.svg', top: true },
  { name: 'Toyota Boshoku Asia', work: 'System hardening review', logo: 'toyota-boshoku.png', top: true },
  { name: 'Canadia Bank', work: 'Red team and penetration testing', logo: 'canadia.png', top: true },
  { name: 'Wing Bank', work: 'Red team', logo: 'wing.svg', top: true },
  { name: 'J Trust Royal Bank', work: 'Red team exercise', logo: 'jtrust.svg' },
  { name: 'MERQURI', work: 'Red team', logo: 'merquri.png' },
  { name: 'Sun Group', work: 'Penetration testing', logo: 'sungroup.png', top: true },
  { name: 'HABA', work: 'Penetration testing', logo: 'haba.svg' },
  { name: 'Proliance 360', work: 'Authentication security', logo: 'proliance.svg' },
  { name: 'schedulR', work: 'Web and API testing' },
  { name: 'Siam Cosmos', work: 'Penetration testing' },
];

export const SERVICES = [
  {
    icon: 'crosshair',
    name: 'Red team operations',
    summary: 'A goal-based attack on your organisation, run quietly from first access to the agreed objective.',
    includes: ['External and internal attack paths', 'Active Directory and certificate services', 'How well your team detects and responds'],
  },
  {
    icon: 'globe',
    name: 'Web and API testing',
    summary: 'Manual testing of applications and APIs, including the business logic that scanners miss.',
    includes: ['Login, permissions and tenant separation', 'OWASP Top 10 and API Top 10', 'Source code review where available'],
  },
  {
    icon: 'smartphone',
    name: 'Mobile app testing',
    summary: 'Android and iOS apps tested on the device, on the network and at the server behind them.',
    includes: ['Reverse engineering and runtime analysis', 'Storage, keys and transport security', 'Root, jailbreak and tamper protection'],
  },
  {
    icon: 'server',
    name: 'Infrastructure testing',
    summary: 'Internal and external networks, servers and wireless, tested the way an intruder would move.',
    includes: ['Segmentation and exposed services', 'Privilege escalation routes', 'Wireless and remote access'],
  },
  {
    icon: 'cloud',
    name: 'Cloud security review',
    summary: 'AWS, Azure and Google Cloud environments reviewed for the settings and permissions that lead to a breach.',
    includes: ['Identity and privilege paths', 'Exposed storage, keys and services', 'Logging and guardrails'],
  },
  {
    icon: 'radar',
    name: 'Attack surface management',
    summary: 'Continuous discovery of what you expose to the internet, and help getting it fixed.',
    includes: ['Asset and subdomain discovery', 'Leaked credentials and shadow IT', 'A vulnerability process with owners'],
  },
  {
    icon: 'activity',
    name: 'Detection and purple teaming',
    summary: 'Attack techniques replayed with your SOC, so that alerts fire when it matters.',
    includes: ['Coverage mapped to MITRE ATT&CK', 'Splunk detection and tuning', 'Response exercises'],
  },
  {
    icon: 'graduation-cap',
    name: 'Security training',
    summary: 'Hands-on courses for security teams, developers and people preparing for certification.',
    includes: ['Penetration testing and red teaming', 'Secure coding for developers', 'Preparation for OffSec exams'],
  },
];

export const CONSULTING = [
  {
    icon: 'drafting-compass',
    name: 'Security architecture',
    summary: 'Systems designed to be hard to break into, checked by someone who breaks into them.',
    includes: ['Threat modelling before you build', 'Network, identity and cloud design', 'Segmentation and zero trust'],
  },
  {
    icon: 'clipboard-check',
    name: 'ISO 27001 and compliance',
    summary: 'Practical help to get ready for certification and keep the evidence in order.',
    includes: ['ISO 27001 gap assessment', 'Policies, risk register and controls', 'Mapping to NIST, GDPR and HIPAA'],
  },
  {
    icon: 'gauge',
    name: 'Risk and roadmap',
    summary: 'What could hurt the business most, and what to fix first with the budget you have.',
    includes: ['Risk assessment and audit', 'A prioritised plan with owners', 'Briefings for executives'],
  },
  {
    icon: 'git-branch',
    name: 'Secure development',
    summary: 'Security built into the way your team ships software, not added at the end.',
    includes: ['Secure coding standards', 'Checks in the build pipeline', 'DevSecOps and cloud advice'],
  },
];

export const TEAM = {
  name: '4ll4u',
  /** Follows the name on the first screen and in the page title. */
  line: 'Offensive security team led by Nguyen Manh Doan',
  summary: 'About 25 specialists across four areas, working to one method since August 2023.',
  /** True of the whole team, unlike the certificates further up, which belong to the lead. */
  strengths: [
    { certs: ['oscp', 'oswe'], name: 'OSCP+ and OSWE', text: 'Held by every member of the team.' },
    { certs: ['osep'], name: 'OSEP', text: 'Held by some members, on top of those two.' },
    { icon: 'calendar-days', name: '5+ years each', text: 'Every member has at least five years of experience.' },
    { icon: 'building-2', name: 'Enterprise background', text: 'Experience inside leading Vietnamese companies.' },
  ] as { name: string; text: string; icon?: string; certs?: string[] }[],
  lead: 'More than nine years in offensive security. Sets the testing methods, mentors the testers and presents the findings to client executives.',
  areas: [
    { icon: 'crosshair', name: 'Red team', text: 'Goal-based attacks on Active Directory and cloud environments.' },
    { icon: 'globe', name: 'Web and API', text: 'Applications, APIs and the business logic behind them.' },
    { icon: 'smartphone', name: 'Mobile', text: 'Android and iOS, with reverse engineering where it is needed.' },
    { icon: 'server', name: 'Infrastructure', text: 'Internal, external and wireless networks, and the servers on them.' },
  ],
};

export const PROCESS = [
  { icon: 'clipboard-list', name: 'Scope', text: 'We agree goals, targets, dates and rules of engagement in writing before anything is touched.' },
  { icon: 'crosshair', name: 'Test', text: 'We work by hand, keep you informed, and report anything critical the day we find it.' },
  { icon: 'file-text', name: 'Report', text: 'You get evidence, business risk and a specific fix for each finding, plus a summary for executives.' },
  { icon: 'rotate-ccw', name: 'Retest', text: 'Once your team has fixed the findings, we check that each one is really closed.' },
];

/** Engagements under confidentiality: the sector and the work, never the name.
    The contracts require consent in writing before a client may be named. */
export const CONFIDENTIAL = [
  { icon: 'house', sector: 'Smart home platform', region: 'Asia', work: 'Mobile security assessment, Android and iOS' },
  { icon: 'siren', sector: 'Security operations', region: 'Europe', work: 'Incident response investigation and playbooks' },
  { icon: 'graduation-cap', sector: 'Education platform', region: 'Vietnam', work: 'API penetration test' },
  { icon: 'building-2', sector: 'Provincial government', region: 'Vietnam', work: 'Information security review' },
];

/** The five steps told alongside the 3D scene. */
export const WALKTHROUGH = [
  {
    stage: 'Reconnaissance',
    icon: 'search-check',
    detail: 'External surface mapped',
    attack: 'We start where an attacker would: domains, cloud assets, forgotten hosts and credentials that have already leaked.',
    defence: 'Keep a current inventory of everything reachable from the internet, with an owner for each entry.',
  },
  {
    stage: 'Initial access',
    icon: 'door-open',
    detail: 'Foothold on a web server',
    attack: 'One unpatched or misconfigured service is enough for a foothold. It rarely needs to be an important one.',
    defence: 'Patch what faces the internet first, and require phishing-resistant MFA on every remote login.',
  },
  {
    stage: 'Credential access',
    icon: 'key-round',
    detail: 'Service account taken',
    attack: 'Every server knows something: service accounts, tokens, keys left in configuration files.',
    defence: 'Use managed service accounts and short-lived secrets, and never reuse a local administrator password.',
  },
  {
    stage: 'Lateral movement',
    icon: 'route',
    detail: 'Into the file server',
    attack: 'With valid credentials, moving between hosts looks like ordinary administration.',
    defence: 'Segment the network, restrict admin protocols, and alert when an account appears on a host it never uses.',
  },
  {
    stage: 'Domain admin',
    icon: 'crown',
    detail: 'Full control of the domain',
    attack: 'A weak certificate template or a delegated right closes the last gap. My report then shows each step and the cheapest place to break the chain.',
    defence: 'Tier administrative accounts, and review certificate templates, access rights and delegation regularly.',
  },
];

export const SKILLS = [
  {
    group: 'Offensive security',
    icon: 'crosshair',
    summary: 'Full-scope engagements, from first access to the report.',
    items: ['Red teaming', 'Active Directory', 'Web and mobile testing', 'Infrastructure testing', 'Exploit development', 'Reverse engineering', 'Threat modelling', 'Web3 security'],
  },
  {
    group: 'Cloud security',
    icon: 'cloud',
    summary: 'Assessment, secure architecture and migration.',
    items: ['AWS', 'Microsoft Azure', 'Google Cloud', 'DevSecOps', 'Secure coding'],
  },
  {
    group: 'Attack surface and vulnerabilities',
    icon: 'radar',
    summary: 'Continuous discovery and programmes that get issues fixed.',
    items: ['Attack surface management', 'Vulnerability management', 'Nessus', 'Qualys', 'OWASP Top 10', 'CWE/SANS Top 25'],
  },
  {
    group: 'Detection and response',
    icon: 'shield-alert',
    summary: 'Detection engineering and SOC work mapped to MITRE ATT&CK.',
    items: ['Splunk Enterprise Security', 'CrowdStrike', 'SentinelOne', 'Cortex XSOAR', 'Splunk SOAR', 'Palo Alto', 'Suricata'],
  },
  {
    group: 'Governance',
    icon: 'scale',
    summary: 'Audits and controls against recognised frameworks.',
    items: ['ISO 27001', 'NIST', 'GDPR', 'HIPAA'],
  },
  {
    group: 'Leadership and training',
    icon: 'users',
    summary: 'Security training for government bodies, banks and certification candidates.',
    items: ['Team leadership', 'Mentoring', 'Executive reporting', 'Corporate training'],
  },
];

/** An icon for every skill. Names starting with "brand-" are the vendors' own marks. */
/** Makers' marks in public/tools, drawn for a dark background. */
export const TOOL_LOGOS: Record<string, string> = {
  AWS: 'aws.svg',
  'Microsoft Azure': 'azure.svg',
  'Google Cloud': 'google-cloud.svg',
  Nessus: 'nessus.svg',
  Qualys: 'qualys.svg',
  'OWASP Top 10': 'owasp.svg',
  'Splunk Enterprise Security': 'splunk.svg',
  'Splunk SOAR': 'splunk.svg',
  CrowdStrike: 'crowdstrike.svg',
  SentinelOne: 'sentinelone.svg',
  'Cortex XSOAR': 'paloalto.svg',
  'Palo Alto': 'paloalto.svg',
  'Web3 security': 'ethereum.svg',
};

export const TOOL_ICONS: Record<string, string> = {
  'Red teaming': 'crosshair',
  'Active Directory': 'network',
  'Web and mobile testing': 'smartphone',
  'Infrastructure testing': 'server',
  'Exploit development': 'bug',
  'Reverse engineering': 'binary',
  'Threat modelling': 'workflow',
  'Web3 security': 'blocks',
  AWS: 'brand-aws',
  'Microsoft Azure': 'brand-azure',
  'Google Cloud': 'brand-googlecloud',
  DevSecOps: 'git-branch',
  'Secure coding': 'code',
  'Attack surface management': 'radar',
  'Vulnerability management': 'list-checks',
  Nessus: 'scan-search',
  Qualys: 'brand-qualys',
  'OWASP Top 10': 'brand-owasp',
  'CWE/SANS Top 25': 'file-warning',
  'Splunk Enterprise Security': 'activity',
  CrowdStrike: 'shield',
  SentinelOne: 'shield-check',
  'Cortex XSOAR': 'brand-paloaltonetworks',
  'Splunk SOAR': 'zap',
  'Palo Alto': 'brand-paloaltonetworks',
  Suricata: 'radio-tower',
  'ISO 27001': 'file-check',
  NIST: 'landmark',
  GDPR: 'lock',
  HIPAA: 'heart-pulse',
  'Team leadership': 'users',
  Mentoring: 'message-circle',
  'Executive reporting': 'presentation',
  'Corporate training': 'graduation-cap',
};

export const HONORS: { logo: string; value: string; title: string; url?: string }[] = [
  { logo: 'hackthebox.svg', value: '22nd place', title: 'Hack The Box Business CTF' },
  { logo: 'exploit-db.png', value: '2 exploits', title: 'Published on Exploit-DB as 4ll4u', url: 'https://www.exploit-db.com/?author=10220' },
  { logo: 'synack.svg', value: 'Synack', title: 'Bug bounty research' },
  { logo: 'bugcrowd.svg', value: 'Bugcrowd', title: 'Bug bounty research' },
];

export const EDUCATION = [
  { period: '2011 – 2017', school: 'Hanoi University of Science and Technology', logo: 'hust.png', major: 'Electronics and Telecommunications' },
  { period: '2014 – 2017', school: 'Aprotrain Aptech', major: 'Information Technology' },
];

/** Scores and weakness classes are those listed in the US National Vulnerability Database. */
export interface Advisory {
  id: string;
  /** Repeated as the panel's background texture. */
  motif: string;
  product: string;
  description: string;
  score: number;
  severity: string;
  weakness: string;
  cwe: string;
  affected: string;
  /** Maker's mark in public/tools, or an icon where there is none. */
  logo?: string;
  icon?: string;
  /** From the official CVSS 3.1 vector: how it is reached and what it costs the owner. */
  reach: { from: 'Network' | 'Local'; login: 'None' | 'Low'; click: boolean; takes: ('Data' | 'Integrity' | 'Availability')[] };
  /** The attack in three moves. */
  chain: { icon: string; text: string }[];
  note?: string;
  url: string;
  links?: { label: string; url: string }[];
}

export const ADVISORIES: Advisory[] = [
  {
    id: 'CVE-2021-20030',
    motif: '../',
    product: 'SonicWall GMS',
    description: 'File path manipulation that lets an unauthenticated attacker reach web directories holding application binaries and configuration files.',
    score: 7.5,
    severity: 'High',
    weakness: 'Path traversal',
    cwe: 'CWE-22',
    affected: 'Before 9.3.2',
    logo: 'sonicwall.svg',
    reach: { from: 'Network', login: 'None', click: false, takes: ['Data'] },
    chain: [{ icon: 'globe', text: 'Anyone who can reach the server' }, { icon: 'folder-tree', text: 'sends a manipulated file path' }, { icon: 'file-key', text: 'and reads binaries and configuration' }],
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2021-20030',
  },
  {
    id: 'CVE-2021-42776',
    motif: '<!ENTITY> &ext; ',
    product: 'CloverDX Server',
    description: 'XML external entity injection during configuration import, which discloses data to an attacker with a low-privileged account.',
    score: 7.7,
    severity: 'High',
    weakness: 'XXE',
    cwe: 'CWE-611',
    affected: 'Before 5.11.2, and 5.12.x before 5.12.1',
    logo: 'cloverdx.png',
    reach: { from: 'Network', login: 'Low', click: false, takes: ['Data'] },
    chain: [{ icon: 'user-check', text: 'A low-privileged account' }, { icon: 'file-code', text: 'imports a crafted configuration' }, { icon: 'database', text: 'and server data is disclosed' }],
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2021-42776',
    links: [{ label: 'Credited by the vendor', url: 'https://support1.cloverdx.com/hc/en-us/articles/4411125429010' }],
  },
  {
    id: 'CVE-2019-25362',
    motif: '\\x41\\x41 ',
    product: 'Alloksoft WMV to AVI MPEG DVD WMV Convertor',
    description: 'Stack buffer overflow in the licence name and code fields that overwrites the exception handler and runs attacker code.',
    score: 9.8,
    severity: 'Critical',
    weakness: 'Buffer overflow (SEH)',
    cwe: 'CWE-787',
    affected: '4.6.1217',
    icon: 'play',
    reach: { from: 'Network', login: 'None', click: false, takes: ['Data', 'Integrity', 'Availability'] },
    chain: [{ icon: 'key-round', text: 'A long licence code is pasted in' }, { icon: 'layers', text: 'the exception handler is overwritten' }, { icon: 'cpu', text: 'and the attacker’s code runs' }],
    note: 'Scored as a network bug. In practice someone has to paste the text in on their own machine, so treat it as local.',
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2019-25362',
    links: [
      { label: 'Write-up', url: '/blog/printable-shellcode-wmv-convertor/' },
      { label: 'Exploit', url: 'https://www.exploit-db.com/exploits/47568' },
      { label: 'Credited as 4ll4u', url: 'https://www.vulncheck.com/advisories/wmv-to-avi-mpeg-dvd-wmv-convertor-buffer-overflow' },
    ],
  },
  {
    id: 'CVE-2019-25286',
    motif: 'C:\\Program Files\\ ',
    product: 'GCafé 3.0',
    description: 'Unquoted service path in internet café management software, which lets a local user run code as LocalSystem.',
    score: 7.8,
    severity: 'High',
    weakness: 'Unquoted path',
    cwe: 'CWE-428',
    affected: '3.0',
    icon: 'monitor',
    reach: { from: 'Local', login: 'Low', click: false, takes: ['Data', 'Integrity', 'Availability'] },
    chain: [{ icon: 'laptop', text: 'A local user plants a program' }, { icon: 'rotate-ccw', text: 'the service starts it by mistake' }, { icon: 'crown', text: 'and it runs as LocalSystem' }],
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2019-25286',
    links: [
      { label: 'Write-up', url: '/blog/gcafe-unquoted-service-path/' },
      { label: 'Exploit', url: 'https://www.exploit-db.com/exploits/47604' },
      { label: 'Credited as 4ll4u', url: 'https://www.vulncheck.com/advisories/gcafe-gbclienservice-unquoted-service-path' },
    ],
  },
];
