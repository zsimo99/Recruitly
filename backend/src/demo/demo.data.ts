import { Stage } from '../applications/application.entity.js';
import { Role } from '../common/roles.js';
import { CompanyStatus } from '../companies/company.entity.js';
import { JobStatus } from '../jobs/job.entity.js';

/** Shared password of every demo account. Demo mode is for showcases only. */
export const DEMO_PASSWORD = 'demo1234';

/** The accounts offered as one-click logins on the sign-in page. */
export const DEMO_ACCOUNTS = [
  { role: Role.Company, name: 'Nora Lindqvist', email: 'company@hireflow.example' },
  { role: Role.Recruiter, name: 'Daniel Okafor', email: 'recruiter@hireflow.example' },
  { role: Role.Candidate, name: 'Alex Morgan', email: 'candidate@hireflow.example' },
  { role: Role.Admin, name: 'Platform Admin', email: 'admin@hireflow.example' },
];

interface Person {
  name: string;
  email: string;
}

export const COMPANIES: { key: string; name: string; status: CompanyStatus; owner: Person; recruiters?: Person[]; age: number }[] = [
  { key: 'nebula', name: 'Nebula Labs', status: CompanyStatus.Approved, owner: DEMO_ACCOUNTS[0], recruiters: [DEMO_ACCOUNTS[1]], age: 40 },
  { key: 'orbit', name: 'Orbit Analytics', status: CompanyStatus.Approved, owner: { name: 'Hannah Becker', email: 'hannah@orbit.hireflow.example' }, age: 30 },
  { key: 'lumen', name: 'Lumen Health', status: CompanyStatus.Approved, owner: { name: 'Marcus Hale', email: 'marcus@lumen.hireflow.example' }, age: 25 },
  { key: 'pixel', name: 'Pixel Forge Studio', status: CompanyStatus.Pending, owner: { name: 'Kenji Sato', email: 'kenji@pixelforge.hireflow.example' }, age: 2 },
  { key: 'greenleaf', name: 'Greenleaf Logistics', status: CompanyStatus.Pending, owner: { name: 'Amara Nwosu', email: 'amara@greenleaf.hireflow.example' }, age: 1 },
  { key: 'quickcash', name: 'QuickCash Gigs', status: CompanyStatus.Rejected, owner: { name: 'Rick Vance', email: 'rick@quickcash.hireflow.example' }, age: 6 },
];

const description = (intro: string, doing: string[], looking: string[]) =>
  [
    intro,
    "What you'll do:",
    doing.map((d) => `- ${d}`).join('\n'),
    "What we're looking for:",
    looking.map((l) => `- ${l}`).join('\n'),
    'We offer flexible hours, a learning budget and a team that cares about craft.',
  ].join('\n\n');

export const JOBS: { key: string; company: string; title: string; location: string; age: number; status?: JobStatus; description: string }[] = [
  {
    key: 'fe', company: 'nebula', title: 'Senior Frontend Engineer', location: 'Remote (EU)', age: 12,
    description: description(
      'Nebula Labs builds collaboration tools used by thousands of product teams. We are looking for a senior frontend engineer to shape the next generation of our web app.',
      ['Own major features end to end, from design review to release', 'Build fast, accessible interfaces with React and TypeScript', 'Mentor engineers and raise the bar for code quality'],
      ['5+ years building production web applications', 'Deep knowledge of React, TypeScript and modern CSS', 'An eye for detail and a love for great UX'],
    ),
  },
  {
    key: 'design', company: 'nebula', title: 'Product Designer', location: 'Berlin · Hybrid', age: 9,
    description: description(
      'Join our design team to craft simple, delightful experiences for complex workflows.',
      ['Lead discovery and design for a product area', 'Prototype, test and iterate with real users', 'Evolve our design system together with engineering'],
      ['A portfolio showing end-to-end product work', 'Strong interaction and visual design skills', 'Comfort working closely with engineers'],
    ),
  },
  {
    key: 'be', company: 'nebula', title: 'Backend Engineer (Node.js)', location: 'Remote', age: 5,
    description: description(
      'Help us scale the APIs and data pipelines behind Nebula Labs.',
      ['Design and build reliable services with NestJS and PostgreSQL', 'Improve performance, observability and security', 'Collaborate with frontend engineers on clean APIs'],
      ['3+ years of backend development with Node.js', 'Solid SQL and data modelling skills', 'Experience with Docker and cloud infrastructure'],
    ),
  },
  {
    key: 'em', company: 'nebula', title: 'Engineering Manager', location: 'Amsterdam', age: 35, status: JobStatus.Closed,
    description: description(
      'Lead a team of six engineers building our core platform.',
      ['Grow and support a high-performing team', 'Drive planning and delivery with product', 'Shape our engineering culture'],
      ['Experience managing software engineers', 'A technical background', 'Clear, kind communication'],
    ),
  },
  {
    key: 'data', company: 'orbit', title: 'Data Analyst', location: 'London', age: 7,
    description: description(
      'Orbit Analytics turns raw data into decisions for retail brands.',
      ['Build dashboards and self-serve reporting', 'Analyse experiments and customer behaviour', 'Present insights to stakeholders'],
      ['Strong SQL and spreadsheet skills', 'Experience with a BI tool', 'Curiosity and a structured approach'],
    ),
  },
  {
    key: 'ml', company: 'orbit', title: 'Machine Learning Engineer', location: 'Remote', age: 3,
    description: description(
      'Bring forecasting models from notebooks to production.',
      ['Train, evaluate and deploy ML models', 'Build feature pipelines and monitoring', 'Partner with analysts and engineers'],
      ['Python and ML framework experience', 'Production engineering mindset', 'Clear written communication'],
    ),
  },
  {
    key: 'mobile', company: 'lumen', title: 'Mobile Developer (React Native)', location: 'Lisbon · Hybrid', age: 4,
    description: description(
      'Lumen Health helps patients manage their care from their phone.',
      ['Ship features to our iOS and Android apps', 'Care deeply about accessibility and performance', 'Work in a small, cross-functional squad'],
      ['Experience with React Native', 'Published apps in the stores', 'Interest in healthcare'],
    ),
  },
  {
    key: 'cs', company: 'lumen', title: 'Customer Success Lead', location: 'Remote (US)', age: 1,
    description: description(
      'Be the voice of our clinic customers.',
      ['Onboard and support clinic customers', 'Turn feedback into product improvements', 'Build our customer success playbook'],
      ['3+ years in customer success or account management', 'Excellent communication', 'SaaS experience'],
    ),
  },
];

const candidate = (name: string): Person => ({
  name,
  email: `${name.toLowerCase().replace(/[^a-z]+/g, '.')}@candidates.hireflow.example`,
});

export const CANDIDATES: Record<string, Person> = {
  alex: DEMO_ACCOUNTS[2],
  maya: candidate('Maya Chen'),
  jonas: candidate('Jonas Weber'),
  aisha: candidate('Aisha Khan'),
  leo: candidate('Leo Martins'),
  sofia: candidate('Sofia Rossi'),
  ethan: candidate('Ethan Brooks'),
  emma: candidate('Emma Novak'),
  lucas: candidate('Lucas Silva'),
  chloe: candidate('Chloe Dubois'),
  omar: candidate('Omar Haddad'),
  priya: candidate('Priya Patel'),
};

/** [candidate, job, stage, days ago] */
export const APPLICATIONS: [string, string, Stage, number][] = [
  ['maya', 'fe', Stage.Interview, 10],
  ['jonas', 'fe', Stage.Screening, 8],
  ['aisha', 'fe', Stage.Offer, 11],
  ['leo', 'fe', Stage.Applied, 2],
  ['sofia', 'fe', Stage.Hired, 12],
  ['ethan', 'fe', Stage.Applied, 1],
  ['emma', 'fe', Stage.Rejected, 9],
  ['alex', 'fe', Stage.Interview, 6],
  ['chloe', 'design', Stage.Screening, 7],
  ['omar', 'design', Stage.Applied, 3],
  ['lucas', 'design', Stage.Interview, 8],
  ['priya', 'design', Stage.Applied, 1],
  ['alex', 'be', Stage.Applied, 2],
  ['priya', 'be', Stage.Screening, 4],
  ['omar', 'be', Stage.Offer, 5],
  ['jonas', 'be', Stage.Rejected, 4],
  ['alex', 'data', Stage.Screening, 5],
  ['lucas', 'data', Stage.Applied, 3],
  ['emma', 'ml', Stage.Interview, 2],
  ['chloe', 'mobile', Stage.Applied, 2],
  ['ethan', 'cs', Stage.Screening, 1],
];

/** [candidate, job, days from now (negative = past), UTC hour, minute, duration, location] */
export const INTERVIEWS: [string, string, number, number, number, number, string][] = [
  ['maya', 'fe', 1, 9, 0, 45, 'Video call'],
  ['alex', 'fe', 2, 13, 30, 60, 'Video call'],
  ['lucas', 'design', 3, 10, 0, 60, 'Nebula Labs HQ, Berlin'],
  ['emma', 'ml', 4, 15, 0, 45, 'Video call'],
  ['aisha', 'fe', -4, 11, 0, 60, 'Video call'],
];
