-- =============================================================================
-- Optional Seed: Atul Kankal's 6 Portfolio Projects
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
    'Legacy Data Migration to Azure Data Platform',
    'Developed a Python-based ETL pipeline to extract and transform data from 9 MySQL tables in the Olist e-commerce dataset into Bronze, Silver, and Gold Parquet layers with deduplication and validation checks. Designed a target Azure architecture incorporating Azure Data Lake Storage, Azure Data Factory, and Databricks (not deployed).',
    'Created 4 analytical datasets for order-item, monthly sales, product, and customer analysis across Bronze, Silver, and Gold Parquet layers.',
    'ETL & Data Engineering',
    array['Python', 'MySQL', 'Pandas', 'Parquet'],
    'https://github.com/AtulCoder09/olist-ecommerce-azure-data-platform',
    null,
    null,
    array[]::text[],
    '2026-11-15',
    2,
    'published'
  ),
  (
    'HR Workforce & Attrition Analytics – Proxima Business Services',
    'Analysed an 18-table HR dataset containing 2,299 employees, 45K+ payroll and attendance records, and 10K+ candidate records. Designed a star/galaxy data model with SCD Type 2 for employee job and salary history and developed dashboards tracking headcount, attrition rate, compensation ratio, time-to-fill, offer acceptance, and eNPS.',
    'Validated KPI calculations between SQL queries and BI dashboards, maintaining a variance within ±0.1.',
    'Business Intelligence',
    array['MySQL', 'Excel', 'Tableau', 'Power BI', 'DAX'],
    'https://github.com/AtulCoder09/HR-Workforce-Attrition-Analytics',
    null,
    null,
    array[]::text[],
    '2026-10-15',
    0,
    'published'
  ),
  (
    'Customer Churn Analysis Dashboard',
    'Cleaned and transformed 7,043 telecom customer records using Python and Excel, identified an overall customer churn rate of 26.5%, and developed an interactive multi-page Power BI dashboard to visualize customer churn patterns and business KPIs.',
    'Identified MTM contracts, electronic check payments, fibre-optic plans, and shorter customer tenure as key churn patterns.',
    'Data Analytics',
    array['Excel', 'Python', 'Pandas', 'Power BI'],
    'https://github.com/AtulCoder09/Customer-Churn-Analysis-Telecom-Industry',
    null,
    null,
    array[]::text[],
    '2026-09-15',
    1,
    'published'
  ),
  (
    'SolidGuard-AI',
    'Industrial IoT project for real-time telemetry.',
    null,
    'IoT & AI',
    array['Industrial IoT', 'Real-time Telemetry'],
    'https://github.com/AtulCoder09/SolidGuard-AI',
    null,
    null,
    array[]::text[],
    null,
    3,
    'published'
  ),
  (
    'IoT Air Quality Index (AQI) Monitoring System',
    'ESP32-based Air Quality Index monitor built with FastAPI and Next.js.',
    null,
    'IoT & AI',
    array['ESP32', 'FastAPI', 'Next.js'],
    'https://github.com/AtulCoder09/IoT-AQI-Monitoring-System',
    null,
    null,
    array[]::text[],
    null,
    4,
    'published'
  ),
  (
    'Stress Detection AI',
    'Machine learning model for stress detection.',
    null,
    'IoT & AI',
    array['Machine Learning', 'Python'],
    'https://github.com/AtulCoder09/stress-detection-ai',
    null,
    null,
    array[]::text[],
    null,
    5,
    'published'
  );
