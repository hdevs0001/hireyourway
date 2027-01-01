-- Read-only. Lists jobs with no widget: they are hidden from every widget until
-- assigned in the dashboard. "applied_through" shows where applications came
-- from; a job can only be assigned to a widget that matches all of them.
SELECT j."id"        AS job_id,
       j."companyId" AS company_id,
       j."title",
       j."isActive",
       count(a."id") AS applications,
       -- More than one: this job cannot be assigned. Create a new one instead.
       count(DISTINCT a."widgetId") AS widgets_applied_through,
       string_agg(DISTINCT coalesce(w."widgetName", w."id"), ', ') AS applied_through
  FROM "Job" j
  LEFT JOIN "WidgetJob" wj ON wj."jobId" = j."id"
  LEFT JOIN "Application" a ON a."jobId" = j."id"
  LEFT JOIN "Widget" w ON w."id" = a."widgetId"
 WHERE wj."id" IS NULL
 GROUP BY j."id"
 ORDER BY j."companyId", j."createdAt";
