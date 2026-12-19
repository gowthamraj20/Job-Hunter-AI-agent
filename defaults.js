export const REGION_PILLS = [
  { key: 'all', label: 'All Regions' },
  { key: 'australia', label: 'Australia' },
  { key: 'canada', label: 'Canada' },
  { key: 'germany', label: 'Germany' },
  { key: 'india', label: 'India' },
  { key: 'netherlands', label: 'Netherlands' },
  { key: 'singapore', label: 'Singapore' },
  { key: 'uae', label: 'UAE (Dubai)' },
  { key: 'uk', label: 'UK' },
  { key: 'usa', label: 'USA' },
  { key: 'other', label: 'Other +' },
];

export const INDIA_CITY_PILLS = [
  { key: 'india', label: 'All India', apiCity: 'All India' },
  { key: 'bangalore', label: 'Bangalore', apiCity: 'Bangalore' },
  { key: 'chennai', label: 'Chennai', apiCity: 'Chennai' },
  { key: 'hyderabad', label: 'Hyderabad', apiCity: 'Hyderabad' },
  { key: 'pune', label: 'Pune', apiCity: 'Pune' },
  { key: 'mumbai', label: 'Mumbai', apiCity: 'Mumbai' },
  { key: 'ncr', label: 'Delhi NCR', apiCity: 'Gurugram' },
  { key: 'kochi', label: 'Kochi', apiCity: 'Kochi' },
  { key: 'ahmedabad', label: 'Ahmedabad', apiCity: 'Ahmedabad' },
  { key: 'coimbatore', label: 'Coimbatore', apiCity: 'Coimbatore' },
];

export const GLOBAL_COUNTRY_MAP = {
  australia: 'Australia',
  canada: 'Canada',
  germany: 'Germany',
  netherlands: 'Netherlands',
  singapore: 'Singapore',
  uae: 'UAE',
  uk: 'UK',
  usa: 'USA',
};

export const CERTIFIED_BOARDS = [
  { name: 'LinkedIn', region: 'Global' },
  { name: 'Mercor', region: 'Remote AI' },
  { name: 'Reed', region: 'UK' },
  { name: 'Shine', region: 'India' },
  { name: 'Cutshort', region: 'India Tech' },
  { name: 'Internshala', region: 'India' },
  { name: 'Arbeitnow', region: 'EU / DE' },
  { name: 'Himalayas', region: 'Remote' },
  { name: 'WeWorkRemotely', region: 'Remote' },
  { name: 'RemoteOK', region: 'Global' },
  { name: 'Remotive', region: 'Global' },
  { name: 'Jobicy', region: 'Country Geo' },
];

export const DEFAULT_ANALYSIS = {
  filename: 'Sample_Network_Engineer_Resume.pdf',
  word_count: 640,
  mode: 'demo_fallback',
  overall_score: 78,
  readiness_label: 'Good Readiness',
  readiness_summary:
    'Strong technical foundation. Adding quantified SLA metrics and cloud automation terms will push your score above 90.',
  categories: {
    formatting: {
      score: 88,
      tier: 'Excellent',
      summary: 'Clean single-column hierarchy with machine-readable section headers.',
    },
    keywords: {
      score: 66,
      tier: 'Needs Improvement',
      summary: 'Missing cloud networking & automation terms (EVPN, Python, Ansible).',
    },
    skills: {
      score: 86,
      tier: 'Excellent',
      summary: 'Core routing, switching, and security stack aligns with senior NOC/TAC roles.',
    },
    experience: {
      score: 72,
      tier: 'Good',
      summary: 'Clear chronology; strengthen bullet points with uptime & MTTR numbers.',
    },
  },
  recommendations: {
    what_to_improve: [
      'Add BGP EVPN, Cisco ACI, and Python Netmiko to skills.',
      'Replace passive bullets with quantified MTTR & SLA outcomes ("Reduced P1 MTTR by 34%").',
      'Surface Palo Alto & Cisco ISE in your top summary.',
    ],
    what_to_remove: [
      'Strip personal marital status, DOB, and full street address.',
      'Drop legacy protocols: Frame Relay and RIPv1.',
      'Remove multi-column visual skill bars that break ATS parsers.',
    ],
    what_to_add: [
      'Quantify uptime: "Maintained 99.98% uptime across 140+ branch sites."',
      'List active certification IDs (CCNP Enterprise, PCNSA).',
      'Include cloud transit (AWS TGW, Terraform, Ansible).',
    ],
    ats_tips_and_tricks: [
      'Mirror exact keyword variations from job descriptions (e.g., both "SD-WAN" and "Software-Defined WAN").',
      'Place core technical keywords in the top 1/3 of page 1—recruiters and ATS rankers weight summary + latest role highest.',
      'Keep contact info and skills out of PDF headers/footers or tables; some ATS parsers skip them.',
      'Use standard section headers ("Experience", "Skills", "Education") so AST layout parsers map tenure accurately.',
    ],
  },
  profile: {
    job_title: 'Network Operations Engineer',
    total_years_exp: 4.5,
    relevant_years_exp: 4.0,
    preferred_exp_range: '3–6 Years',
    industry: 'Enterprise Networking & Cloud Infrastructure',
    education: 'B.Tech in Electronics & Communication',
    certifications: 'CCNA, CCNP Enterprise (ENCOR), Palo Alto PCNSA',
    target_titles: [
      'Network Engineer',
      'Network Operations Engineer',
      'Network Support Engineer',
      'Network TAC Engineer',
    ],
    skills: [
      'Cisco',
      'Aruba',
      'OSPF',
      'BGP',
      'VLAN',
      'STP',
      'VRRP',
      'IPsec VPN',
      'SD-WAN',
      'VXLAN',
      'Palo Alto',
      'Cisco ISE',
    ],
  },
};

export const MARKET_VOICES = [
  {
    badge: 'X.com · Tech CEO',
    badgeClass: 'text-fg',
    tag: 'New Opportunities',
    tagClass: 'text-emerald',
    quote:
      '“AI isn’t destroying engineering jobs—it’s moving them. Global AI factory buildouts are creating massive demand for infra, systems, and network engineers.”',
    author: 'Jensen Huang',
    role: 'CEO, Nvidia',
  },
  {
    badge: 'LinkedIn · AI CEO',
    badgeClass: 'text-amber',
    tag: 'AI Jobs & Layoffs',
    tagClass: 'text-amber',
    quote:
      '“Routine entry-level tasks are compressing fast. Engineers who own system architecture, safety evals, and agent orchestration are who teams race to hire.”',
    author: 'Dario Amodei',
    role: 'CEO, Anthropic',
  },
  {
    badge: 'X.com · Viral Engineer',
    badgeClass: 'text-fg',
    tag: 'Software 3.0',
    tagClass: 'text-emerald',
    quote:
      '“English + evals are the new programming layer. Don’t compete with AI on syntax—master debugging, context engineering, and end-to-end system design.”',
    author: 'Andrej Karpathy',
    role: '@karpathy · X.com',
  },
  {
    badge: 'YouTube · Tech Creator',
    badgeClass: 'text-emerald',
    tag: 'Layoffs vs AI Roles',
    tagClass: 'text-amber',
    quote:
      '“52K+ tech layoffs hit boilerplate roles—meanwhile AI Engineer & MLOps postings jumped 74% YoY. Adapt your stack or get left debugging legacy.”',
    author: 'Fireship (Jeff Delaney)',
    role: 'YouTube · 3.5M+',
  },
  {
    badge: 'LinkedIn · Tech CEO',
    badgeClass: 'text-amber',
    tag: 'Job Market',
    tagClass: 'text-fg',
    quote:
      '“Every org is reimagining its mission around agentic workflows. Fluency in AI tooling plus real product judgment is now the baseline for engineering teams.”',
    author: 'Satya Nadella',
    role: 'CEO, Microsoft',
  },
  {
    badge: 'YouTube · SWE Creator',
    badgeClass: 'text-emerald',
    tag: 'Hiring Loops',
    tagClass: 'text-fg',
    quote:
      '“Coding screens got noisier because of AI bots. Clean fundamentals, real production metrics, and clear trade-off explanations are how you stand out in 2026.”',
    author: 'NeetCode',
    role: 'YouTube · Ex-Google',
  },
  {
    badge: 'LinkedIn · Eng Pulse',
    badgeClass: 'text-amber',
    tag: 'New Roles',
    tagClass: 'text-emerald',
    quote:
      '“We’re in a selective market: junior-only headcount shrank, while Forward Deployed Engineers and full-stack AI builders are seeing record comp bands.”',
    author: 'Gergely Orosz',
    role: 'Pragmatic Engineer',
  },
  {
    badge: 'Instagram · Infra',
    badgeClass: 'text-fg',
    tag: 'Fundamentals',
    tagClass: 'text-emerald',
    quote:
      '“Tools change every cycle, fundamentals compound forever. Learn how networks, Linux, and distributed systems actually fail—that’s where AI still needs you.”',
    author: 'Kelsey Hightower',
    role: 'Distinguished Eng',
  },
];

export const OUTREACH_TEMPLATES = [
  {
    id: 'tpl-openings',
    badge: 'Email · Cold Inquiry',
    badgeColor: 'text-emerald',
    num: '01',
    title: 'Ask About Current Openings',
    subtitle: 'Direct email to HR for active or upcoming roles.',
    cta: 'Copy Email Template',
    body: `Subject: [Role Title] Inquiry — [Your Name] ([X] yrs, [Core Stack])

Hi [HR Name],

I’ve been following [Company]’s work on [Product/Team] and would love to be considered for current or upcoming [Role Title] openings.

In my recent role, I [1-line measurable impact, e.g. cut P1 MTTR by 34% across 140+ sites / shipped low-latency APIs with BGP, SD-WAN & Python]. My resume is attached for context.

If there’s a fit on your engineering teams, could we schedule a brief 10-minute intro this week?

Best regards,
[Your Name] · [Phone] · [LinkedIn URL]`,
  },
  {
    id: 'tpl-linkedin',
    badge: 'LinkedIn · First DM',
    badgeColor: 'text-amber',
    num: '02',
    title: 'Initiate LinkedIn Message to HR',
    subtitle: 'Crisp connection note or InMail to an HR Manager or Recruiter.',
    cta: 'Copy LinkedIn DM',
    body: `Hi [HR / HR Manager Name],

Hope your week is going well! I’m a [Your Role, e.g. Network / Software Engineer] with [X] years of experience in [Top 2–3 Skills], and I’m really excited about [Company]’s [Team/Initiative].

I noticed you lead hiring for [Department/Region]—would you be open to connecting? I’d love to share my profile and hear if there’s a match for any open roles on your radar.

Thanks so much,
[Your Name] · [Portfolio / GitHub URL]`,
  },
  {
    id: 'tpl-salary',
    badge: 'Offer · Negotiation',
    badgeColor: 'text-fg',
    num: '03',
    title: 'Salary Negotiation Script',
    subtitle: 'Data-backed counter-offer message that keeps the tone collaborative.',
    cta: 'Copy Negotiation Script',
    body: `Subject: [Role Title] Offer — [Your Name]

Hi [HR Name],

Thank you so much for the offer to join [Company] as [Role Title]—I’m genuinely excited about the team and roadmap.

Based on my [X] years of hands-on experience in [Key Skills], the scope of the role, and current market benchmarks for [City/Region], I was hoping we could explore a base compensation closer to [Target Amount / Range] (or total comp of [Target Total]).

If we can align on that range, I’m ready to sign and jump in right away. Happy to hop on a quick call to discuss!

Warmly,
[Your Name]`,
  },
];
