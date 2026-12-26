import type { ProfileConfig, Project, ProjectFormInput } from '../types/portfolio';

/**
 * Fallback profile & portfolio content for Atul Kankal.
 * Used when Supabase is unavailable or before content is seeded via /admin.
 * All data matches Atul's verified resume and explicit specifications (zero invented metrics).
 */
export const PROFILE_CONFIG: ProfileConfig = {
  fullName: 'Atul Kankal',
  roleTitle: 'Data Analyst | SQL, Python, Power BI, Tableau',
  heroHeadline: 'Turning Data Into Meaningful Decisions',
  avatarUrl: '/images/atul-kankal.jpg',
  aimsAvatarUrl: '/images/atul-aims.jpg',
  headlineBadges: ['SQL', 'Python', 'Power BI', 'Tableau'],
  tagline:
    '2026 mechanical engineering graduate focused on SQL data modelling, Python ETL workflows, and decision-ready BI dashboards.',
  location: 'Pune, Maharashtra',
  email: 'atulkankal57@gmail.com',
  phone: '+91-9322196837',
  availability: 'Open to Data Analyst & BI Roles',
  aboutParagraphs: [
    'I am a 2026 mechanical engineering graduate (B.E., CGPA 8.0/10) moving into data analytics, with hands-on project experience across SQL, Python, Power BI, Tableau, and ETL workflows.',
    'My approach focuses on building clean relational models, reconciling metrics between SQL and BI tools, and turning raw operational datasets into clear decisions.',
  ],
  goalsSummary:
    'Aiming to start in a Data Analyst or BI Developer role, build strong foundations in statistical modelling and automated data pipelines, and grow into Data Science and AI.',
  aims: [
    {
      code: '01',
      horizon: 'Now',
      title: 'Data Analytics & BI',
      description: 'Deliver clean SQL models and reconciled Power BI / Tableau dashboards.',
      focusTags: ['SQL', 'Power BI', 'Tableau'],
    },
    {
      code: '02',
      horizon: 'Next',
      title: 'Data Science',
      description: 'Expand statistical testing and Python workflows into predictive modelling.',
      focusTags: ['Python', 'Statistics'],
    },
    {
      code: '03',
      horizon: 'Goal',
      title: 'AI Systems',
      description: 'Grow into end-to-end data science and applied AI solutions.',
      focusTags: ['ETL', 'Data Modelling'],
    },
  ],
  experience: [
    {
      id: 'exp-excelr',
      role: 'Data Analyst Trainee',
      organization: 'ExcelR Solutions',
      location: 'Pune',
      period: 'From July 2026',
      highlights: [
        'Completed structured training in SQL (MySQL), Excel, Python (Pandas), Power BI, Tableau, and DAX.',
        'Built three end-to-end projects covering HR workforce & attrition analytics, telecom customer churn, and a MySQL-to-Parquet ETL migration.',
      ],
    },
    {
      id: 'exp-sanjeev',
      role: 'Quality Analyst',
      organization: 'Sanjeev Auto-Parts Manufacturers',
      location: 'Maharashtra',
      period: 'Dates editable in admin',
      highlights: [
        'Applied structured quality checks, root-cause analysis, and operational record tracking.',
      ],
    },
  ],
  githubUrl: 'https://github.com/AtulCoder09',
  linkedinUrl: 'https://www.linkedin.com/in/atulkankal09',
  resumeUrl: '/resume.pdf',
  resumeUpdatedAt: 'Atul Kankal — Data Analyst Resume (PDF)',
  skillGroups: [
    {
      title: 'SQL',
      description: 'Relational querying and data validation.',
      skills: ['CTEs', 'Window Functions', 'Joins'],
    },
    {
      title: 'Python',
      description: 'Data cleaning, EDA, and visualization.',
      skills: ['Pandas', 'NumPy', 'Matplotlib'],
    },
    {
      title: 'Power BI',
      description: 'Interactive KPI dashboards and data prep.',
      skills: ['DAX', 'Power Query'],
    },
    {
      title: 'Tableau',
      description: 'Visual analytics and executive reporting.',
      skills: ['Tableau'],
    },
    {
      title: 'Advanced Excel',
      description: 'Spreadsheet modelling and reconciliation.',
      skills: ['Advanced Excel'],
    },
    {
      title: 'Data modelling',
      description: 'Dimensional warehouse design.',
      skills: ['Star Schema', 'SCD Type 2'],
    },
    {
      title: 'ETL',
      description: 'Multi-layer data pipelines.',
      skills: ['ETL'],
    },
    {
      title: 'Statistics',
      description: 'Experimentation and statistical inference.',
      skills: ['Hypothesis Testing', 'A/B Testing'],
    },
  ],
  education: [
    {
      id: 'edu-be-mech',
      degree: 'B.E. Mechanical Engineering',
      institution: 'Anuradha College of Engineering and Technology, Chikhli',
      period: '2022–2026',
      location: 'Chikhli',
      highlights: ['CGPA: 8.0/10'],
    },
  ],
  certifications: [],
};

export const RESUME_PROJECTS_SEED: ProjectFormInput[] = [
  {
    title: 'HR Workforce & Attrition Analytics',
    description:
      'Capstone project for Proxima Business Services covering an 18-table dataset, 2,299 employees, and 67 KPIs with SQL-to-BI match within ±0.1.',
    key_finding:
      'Employees below 0.85 compa-ratio left at about twice the rate of those above 1.05.',
    category: 'Business Intelligence',
    technologies: ['MySQL', 'Excel', 'Tableau', 'Power BI', 'DAX'],
    github_url: '',
    live_url: '',
    thumbnail_url: '',
    screenshots: [],
    completion_date: '2026-10-15',
    sort_order: 0,
    status: 'published',
  },
  {
    title: 'Customer Churn Analysis',
    description:
      'Analysed 7,043 telecom customer records and built an interactive Power BI dashboard tracking a 26.5% churn rate.',
    key_finding:
      'Churn was higher among month-to-month, electronic check, fibre-optic, and low-tenure customers.',
    category: 'Data Analytics',
    technologies: ['Excel', 'Python', 'Power BI'],
    github_url: 'https://github.com/AtulCoder09/customer-churn-analysis',
    live_url: '',
    thumbnail_url: '',
    screenshots: [],
    completion_date: '2026-09-15',
    sort_order: 1,
    status: 'published',
  },
  {
    title: 'MySQL to Data Lake Migration',
    description:
      'Migrated 9 MySQL tables into bronze, silver, and gold Parquet layers producing 4 analytical datasets. Azure architecture designed, not deployed.',
    key_finding:
      'Organized 9 relational tables into bronze, silver, and gold Parquet layers with 4 analytical datasets.',
    category: 'ETL & Data Engineering',
    technologies: ['Python', 'MySQL', 'Pandas', 'Parquet'],
    github_url: '',
    live_url: '',
    thumbnail_url: '',
    screenshots: [],
    completion_date: '2026-11-15',
    sort_order: 2,
    status: 'published',
  },
];

export const FALLBACK_PROJECTS: Project[] = RESUME_PROJECTS_SEED.map((item, idx) => ({
  id: `fallback-project-${idx + 1}`,
  title: item.title,
  description: item.description,
  key_finding: item.key_finding,
  category: item.category,
  technologies: item.technologies,
  github_url: item.github_url || null,
  live_url: item.live_url || null,
  thumbnail_url: item.thumbnail_url || null,
  screenshots: item.screenshots,
  completion_date: item.completion_date || null,
  sort_order: idx,
  status: item.status,
  created_at: '',
  updated_at: '',
}));
