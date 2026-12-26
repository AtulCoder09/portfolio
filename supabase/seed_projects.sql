-- =============================================================================
-- Optional Seed: Atul Kankal's 3 Portfolio Projects
-- Run this in Supabase SQL Editor AFTER running supabase/schema.sql if you want
-- to pre-populate your database via SQL instead of the /admin import button.
-- =============================================================================

insert into public.projects (
  title,
  description,
  key_finding,
  category,
  technologies,
  github_url,
  live_url,
  thumbnail_url,
  screenshots,
  completion_date,
  sort_order,
  status
)
values
  (
    'HR Workforce & Attrition Analytics',
    'Capstone project for Proxima Business Services covering an 18-table HR dataset with 2,299 employees and 67 HR KPIs reconciled between SQL and BI within ±0.1.',
    'Employees below 0.85 compa-ratio left at about twice the rate of those above 1.05.',
    'Business Intelligence',
    array['MySQL', 'Excel', 'Tableau', 'Power BI', 'DAX'],
    null,
    null,
    null,
    array[]::text[],
    '2026-10-15',
    0,
    'published'
  ),
  (
    'Customer Churn Analysis',
    'Cleaned and analysed 7,043 telecom customer records in Excel, Python, and Power BI to track retention drivers across a 26.5% churn rate.',
    'Churn was higher among month-to-month, electronic check, fibre-optic, and low-tenure customers.',
    'Data Analytics',
    array['Excel', 'Python', 'Power BI'],
    'https://github.com/AtulCoder09/customer-churn-analysis',
    null,
    null,
    array[]::text[],
    '2026-09-15',
    1,
    'published'
  ),
  (
    'MySQL to Data Lake Migration',
    'Migrated 9 relational MySQL tables into bronze, silver, and gold Parquet layers producing 4 analytical datasets. Designed the target Azure architecture (not deployed).',
    'Structured 9 raw MySQL tables into bronze, silver, and gold Parquet layers with 4 analytical datasets.',
    'ETL & Data Engineering',
    array['Python', 'MySQL', 'Pandas', 'Parquet'],
    null,
    null,
    null,
    array[]::text[],
    '2026-11-15',
    2,
    'published'
  );
