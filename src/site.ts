// All personal details shown on the site live here. Everything in this file is public.

export interface Project {
  name: string;
  description: string;
  tech: string[];
  url?: string;
  repo?: string;
}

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
}

export interface Job {
  period: string;
  role: string;
  company: string;
  points: string[];
}

const githubUsername: string = '4ll4u93';

export const SITE = {
  githubUsername,
  url: `https://${githubUsername}.github.io`,
  name: 'Nguyen Manh Doan',
  role: 'Offensive Security Consultant',
  location: 'Hanoi, Vietnam',
  tagline: 'Offensive security consultant. I break into enterprise networks, cloud and applications with permission, then help close the way in.',
  description:
    'I work in red teaming, penetration testing and attack surface management. This blog covers techniques, tooling and publicly disclosed vulnerabilities.',
  linkedin: '', // e.g. https://www.linkedin.com/in/...  (hidden while empty)
  email: 'doannmbk@gmail.com', // public; leave empty to hide

  statement: 'I find the path an attacker would take through an enterprise, prove that it works, and help the people who own it shut it down.',

  about: [
    'I have worked in offensive security since 2017, starting in penetration testing and moving into red teaming, cloud security and attack surface management. I currently consult on attack surface management at National Australia Bank and am a Senior Consultant at Veilron Technologies.',
    'Most of my work is finding attack paths through enterprise environments, from Active Directory, AWS and Azure to web and mobile applications, and turning the results into fixes that engineers can carry out and executives can act on.',
  ],
};

export const EXPERIENCE: Job[] = [
  {
    period: 'Jul 2025 – present',
    role: 'Consultant, Attack Surface Management',
    company: 'National Australia Bank',
    points: [
      'Advise on and implement attack surface management.',
      'Run vulnerability assessments and give teams specific steps to fix what they find.',
      'Design continuous monitoring to catch emerging threats early.',
    ],
  },
  {
    period: 'Dec 2023 – present',
    role: 'Team Manager, Offensive Security',
    company: 'Outsourced engagements',
    points: [
      'Lead about 20 specialists across red team, web, mobile and infrastructure engagements in several industries.',
      'Standardised the testing methods and frameworks the team works from.',
      'Mentor testers and present technical findings to client executives.',
    ],
  },
  {
    period: 'Jul 2023 – present',
    role: 'Senior Consultant',
    company: 'Veilron Technologies',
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
    points: [
      'Carried out risk assessments, compliance audits and security framework implementations.',
      'Advised on cloud security, DevSecOps and secure coding.',
    ],
  },
];

export const CERTIFICATES: Certificate[] = [
  { id: 'osce3', short: 'OSCE³', name: 'OffSec Certified Expert³ (OSEP, OSWE and OSED)', issuer: 'OffSec', badge: 'osce3.svg', featured: true },
  { id: 'osep', short: 'OSEP', name: 'OffSec Experienced Penetration Tester', issuer: 'OffSec', badge: 'osep.svg' },
  { id: 'oswe', short: 'OSWE', name: 'OffSec Web Expert', issuer: 'OffSec', badge: 'oswe.svg' },
  { id: 'osed', short: 'OSED', name: 'OffSec Exploit Developer', issuer: 'OffSec', badge: 'osed.svg' },
  { id: 'osce', short: 'OSCE', name: 'Offensive Security Certified Expert', issuer: 'OffSec' },
  { id: 'oscp', short: 'OSCP', name: 'Offensive Security Certified Professional', issuer: 'OffSec' },
  { id: 'crest-crt', short: 'CREST CRT', name: 'CREST Registered Penetration Tester', issuer: 'CREST', badge: 'crest-crt.webp' },
  { id: 'cissp', short: 'CISSP', name: 'Certified Information Systems Security Professional', issuer: 'ISC2', badge: 'cissp.webp', plate: true },
  { id: 'aws-security', short: 'AWS Security', name: 'AWS Certified Security, Specialty', issuer: 'Amazon Web Services', badge: 'aws-security.webp' },
  { id: 'az-500', short: 'AZ-500', name: 'Azure Security Engineer Associate', issuer: 'Microsoft', badge: 'az-500.svg' },
  { id: 'ceh', short: 'CEH', name: 'Certified Ethical Hacker v9', issuer: 'EC-Council' },
];

export const SKILLS = [
  {
    group: 'Offensive security',
    summary: 'Full-scope engagements, from first access to the report.',
    items: ['Red teaming', 'Active Directory', 'Web and mobile testing', 'Infrastructure testing', 'Exploit development', 'Reverse engineering', 'Threat modelling', 'Web3 security'],
  },
  {
    group: 'Cloud security',
    summary: 'Assessment, secure architecture and migration.',
    items: ['AWS', 'Microsoft Azure', 'DevSecOps', 'Secure coding'],
  },
  {
    group: 'Attack surface and vulnerabilities',
    summary: 'Continuous discovery and programmes that get issues fixed.',
    items: ['Attack surface management', 'Vulnerability management', 'Nessus', 'Qualys', 'OWASP Top 10', 'CWE/SANS Top 25'],
  },
  {
    group: 'Detection and response',
    summary: 'Detection engineering and SOC work mapped to MITRE ATT&CK.',
    items: ['Splunk Enterprise Security', 'CrowdStrike', 'SentinelOne', 'Cortex XSOAR', 'Splunk SOAR', 'Palo Alto', 'Suricata'],
  },
  {
    group: 'Governance',
    summary: 'Audits and controls against recognised frameworks.',
    items: ['ISO 27001', 'NIST', 'GDPR', 'HIPAA'],
  },
  {
    group: 'Leadership and training',
    summary: 'Security training for government bodies, banks and certification candidates.',
    items: ['Team leadership', 'Mentoring', 'Executive reporting', 'Corporate training'],
  },
];

export const HONORS = [
  { title: '22nd place, Hack The Box Business CTF' },
  { title: 'Published exploits on Exploit-DB', url: 'https://www.exploit-db.com/?author=10220' },
  { title: 'Bug bounty research on Synack and Bugcrowd' },
];

export const EDUCATION = [
  { period: '2011 – 2017', school: 'Hanoi University of Science and Technology', major: 'Electronics and Telecommunications' },
  { period: '2014 – 2017', school: 'Aprotrain Aptech', major: 'Information Technology' },
];

/** Scores and weakness classes are those listed in the US National Vulnerability Database. */
export const ADVISORIES = [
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
    url: 'https://nvd.nist.gov/vuln/detail/CVE-2021-42776',
  },
];

export const PROJECTS: Project[] = [
  {
    name: 'This site',
    description: 'A static site written in Markdown, with tags, RSS and a dark theme. Every push to main is built and published by GitHub Actions.',
    tech: ['Astro', 'TypeScript', 'GitHub Actions'],
    repo: `https://github.com/${githubUsername}/${githubUsername}.github.io`,
  },
];
