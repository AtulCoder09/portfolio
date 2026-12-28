-- =============================================================================
-- Run once in the Supabase SQL Editor if your projects table is already seeded.
-- Adds the three IoT & AI projects (skips any that already exist by title) and
-- puts HR Analytics first (featured card), then Churn, then the Azure migration.
-- =============================================================================

insert into public.projects (
  title, description, key_finding, category, technologies,
  github_url, live_url, thumbnail_url, screenshots, completion_date,
  sort_order, status
)
select v.* from (
  values
    ('SolidGuard-AI', 'Industrial IoT project for real-time telemetry.', null::text,
     'IoT & AI', array['Industrial IoT', 'Real-time Telemetry'],
     'https://github.com/AtulCoder09/SolidGuard-AI', null::text, null::text,
     array[]::text[], null::date, 3, 'published'),
    ('IoT Air Quality Index (AQI) Monitoring System',
     'ESP32-based Air Quality Index monitor built with FastAPI and Next.js.', null::text,
     'IoT & AI', array['ESP32', 'FastAPI', 'Next.js'],
     'https://github.com/AtulCoder09/IoT-AQI-Monitoring-System', null::text, null::text,
     array[]::text[], null::date, 4, 'published'),
    ('Stress Detection AI', 'Machine learning model for stress detection.', null::text,
     'IoT & AI', array['Machine Learning', 'Python'],
     'https://github.com/AtulCoder09/stress-detection-ai', null::text, null::text,
     array[]::text[], null::date, 5, 'published')
) as v(title, description, key_finding, category, technologies,
       github_url, live_url, thumbnail_url, screenshots, completion_date,
       sort_order, status)
where not exists (select 1 from public.projects p where p.title = v.title);

update public.projects set sort_order = 0 where title like 'HR Workforce & Attrition Analytics%';
update public.projects set sort_order = 1 where title = 'Customer Churn Analysis Dashboard';
update public.projects set sort_order = 2 where title = 'Legacy Data Migration to Azure Data Platform';
