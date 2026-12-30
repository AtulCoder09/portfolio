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
    'Data Analyst with hands-on training and project experience in SQL, Python, Power BI, Tableau, and Advanced Excel. Skilled in data cleaning, exploratory data analysis, data modelling, ETL pipelines, KPI development, and interactive dashboard creation.',
    'Experienced in analysing business datasets, identifying trends, performing data quality checks, and translating analytical findings into actionable business recommendations, with a strong foundation in statistics, hypothesis testing, and business intelligence.',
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
      period: 'July 2026 – Present',
      highlights: [
        'Completed practical training in SQL (MySQL), Python, Advanced Excel, Power BI, Tableau, and DAX for business data analysis and reporting.',
        'Performed data cleaning, transformation, exploratory data analysis, and data modelling across multiple business datasets.',
        'Developed analytical dashboards and KPI reports through 3 end-to-end projects covering HR analytics, customer churn, and data migration.',
        'Applied statistical techniques and data validation practices to identify trends, evaluate business performance, and improve reporting accuracy.',
      ],
    },
    {
      id: 'exp-sanjeev',
      role: 'Quality Analyst',
      organization: 'Sanjeev Auto-Parts Manufacturers',
      location: 'Maharashtra',
      period: 'Previous experience',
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
      skills: ['MySQL', 'Joins', 'CTEs', 'Subqueries', 'Window Functions', 'Aggregations', 'Data Quality Checks'],
    },
    {
      title: 'Python',
      description: 'Data cleaning, EDA, and visualization.',
      skills: ['Pandas', 'NumPy', 'Matplotlib', 'Data Cleaning', 'Exploratory Data Analysis'],
    },
    {
      title: 'Power BI',
      description: 'Interactive KPI dashboards and data modelling.',
      skills: ['Power Query', 'DAX', 'Data Modelling', 'KPI Reporting', 'Interactive Dashboards'],
    },
    {
      title: 'Tableau',
      description: 'Visual analytics and executive reporting.',
      skills: ['Calculated Fields', 'Parameters', 'Interactive Visualizations'],
    },
    {
      title: 'Advanced Excel',
      description: 'Spreadsheet modelling and analysis.',
      skills: ['Pivot Tables', 'XLOOKUP', 'Power Query', 'Power Pivot'],
    },
    {
      title: 'Statistics',
      description: 'Experimentation and statistical inference.',
      skills: ['Hypothesis Testing', 'A/B Testing', 'Correlation', 'Regression'],
    },
    {
      title: 'Data Engineering',
      description: 'Multi-layer pipelines and warehousing.',
      skills: ['ETL Pipelines', 'Data Warehousing', 'Parquet', 'Bronze-Silver-Gold Architecture'],
    },
    {
      title: 'Cloud',
      description: 'Target Azure data platform architecture.',
      skills: ['Microsoft Azure', 'Azure Data Lake Storage', 'Azure Data Factory', 'Databricks (target architecture)'],
    },
  ],
  education: [
    {
      id: 'edu-be-mech',
      degree: 'B.E. Mechanical Engineering',
      institution: 'Anuradha College of Engineering and Technology, Chikhli',
      period: 'June 2022 – May 2026',
      location: 'Chikhli',
      highlights: ['CGPA: 8.0/10'],
    },
  ],
  certifications: [],
};

export const RESUME_PROJECTS_SEED: ProjectFormInput[] = [
  {
    title: 'HR Workforce & Attrition Analytics – Proxima Business Services',
    description:
      'Analysed an 18-table HR dataset containing 2,299 employees, 45K+ payroll and attendance records, and 10K+ candidate records. Designed a star/galaxy data model with SCD Type 2 for employee job and salary history and developed dashboards tracking headcount, attrition rate, compensation ratio, time-to-fill, offer acceptance, and eNPS.',
    key_finding:
      'Validated KPI calculations between SQL queries and BI dashboards, maintaining a variance within ±0.1.',
    category: 'Business Intelligence',
    technologies: ['MySQL', 'Excel', 'Tableau', 'Power BI', 'DAX'],
    github_url: 'https://github.com/AtulCoder09/HR-Workforce-Attrition-Analytics',
    live_url: '',
    thumbnail_url: '',
    screenshots: [],
    completion_date: '2026-10-15',
    sort_order: 0,
    status: 'published',
  },
  {
    title: 'Customer Churn Analysis Dashboard',
    description:
      'Cleaned and transformed 7,043 telecom customer records using Python and Excel, identified an overall customer churn rate of 26.5%, and developed an interactive multi-page Power BI dashboard to visualize customer churn patterns and business KPIs.',
    key_finding:
      'Identified MTM contracts, electronic check payments, fibre-optic plans, and shorter customer tenure as key churn patterns.',
    category: 'Data Analytics',
    technologies: ['Excel', 'Python', 'Pandas', 'Power BI'],
    github_url: 'https://github.com/AtulCoder09/Customer-Churn-Analysis-Telecom-Industry',
    live_url: '',
    thumbnail_url: '',
    screenshots: [],
    completion_date: '2026-09-15',
    sort_order: 1,
    status: 'published',
  },
  {
    title: 'Legacy Data Migration to Azure Data Platform',
    description:
      'Developed a Python-based ETL pipeline to extract and transform data from 9 MySQL tables in the Olist e-commerce dataset into Bronze, Silver, and Gold Parquet layers with deduplication and validation checks. Designed a target Azure architecture incorporating Azure Data Lake Storage, Azure Data Factory, and Databricks (not deployed).',
    key_finding:
      'Created 4 analytical datasets for order-item, monthly sales, product, and customer analysis across Bronze, Silver, and Gold Parquet layers.',
    category: 'ETL & Data Engineering',
    technologies: ['Python', 'MySQL', 'Pandas', 'Parquet'],
    github_url: 'https://github.com/AtulCoder09/olist-ecommerce-azure-data-platform',
    live_url: '',
    thumbnail_url: '',
    screenshots: [],
    completion_date: '2026-11-15',
    sort_order: 2,
    status: 'published',
  },
  {
    title: 'SolidGuard-AI',
    description:
      'Industrial IoT project for real-time telemetry.',
    key_finding: '',
    category: 'IoT & AI',
    technologies: ['Industrial IoT', 'Real-time Telemetry'],
    github_url: 'https://github.com/AtulCoder09/SolidGuard-AI',
    live_url: '',
    thumbnail_url: '',
    screenshots: [],
    completion_date: '',
    sort_order: 3,
    status: 'published',
  },
  {
    title: 'IoT Air Quality Index (AQI) Monitoring System',
    description:
      'ESP32-based Air Quality Index monitor built with FastAPI and Next.js.',
    key_finding: '',
    category: 'IoT & AI',
    technologies: ['ESP32', 'FastAPI', 'Next.js'],
    github_url: 'https://github.com/AtulCoder09/IoT-AQI-Monitoring-System',
    live_url: '',
    thumbnail_url: '',
    screenshots: [],
    completion_date: '',
    sort_order: 4,
    status: 'published',
  },
  {
    title: 'Stress Detection AI',
    description:
      'Machine learning model for stress detection.',
    key_finding: '',
    category: 'IoT & AI',
    technologies: ['Machine Learning', 'Python'],
    github_url: 'https://github.com/AtulCoder09/stress-detection-ai',
    live_url: '',
    thumbnail_url: '',
    screenshots: [],
    completion_date: '',
    sort_order: 5,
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
