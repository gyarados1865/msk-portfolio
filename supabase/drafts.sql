-- Private starting points for the owner, taken from docs/PROJECT_SCOPE.md.
-- Unknown fields are left out. Nothing here is public until the owner edits,
-- confirms and shows it. Safe to run again: existing records are kept.
insert into public.content_items (kind, slug, payload) values
  ('project', 'matchify', '{"verified": false, "name": "Matchify", "category": "Final Year", "summary": "Multi-role sports ground booking and management platform.", "stack": ["Prisma", "Supabase", "PostgreSQL"]}'),
  ('project', 'tracksure-au', '{"verified": false, "name": "TrackSure AU", "summary": "Manual attendance and dashboard web app.", "stack": ["Blazor", ".NET", "Supabase"]}'),
  ('project', 'feasto', '{"verified": false, "name": "Feasto / FiestO", "summary": "Restaurant management system."}'),
  ('project', 'bill-tracker', '{"verified": false, "name": "Bill Tracker", "summary": "Desktop app for managing bills.", "stack": ["Blazor"]}'),
  ('project', 'flutter-app', '{"verified": false, "name": "Flutter app", "summary": "", "stack": ["Flutter", "Firebase Authentication", "Firebase Realtime Database", "REST APIs"]}'),
  ('project', 'flixinhio', '{"verified": false, "name": "Flixinhio", "summary": "Mobile-first streaming interface with a watchlist.", "stack": ["HTML", "CSS", "JavaScript"]}'),
  ('project', 'educore', '{"verified": false, "name": "Educore", "summary": "Student management project.", "stack": ["React", "Node.js", "Express.js", "PostgreSQL", "Prisma"]}'),
  ('project', 'student-management-api', '{"verified": false, "name": "Student Management API", "summary": "REST API with authentication and API documentation.", "stack": ["REST", "JWT", "bcrypt", "Swagger", "Render"]}'),
  ('experience', 'decodelabs', '{"verified": false, "organization": "DecodeLabs", "type": "Industrial Training Program, Batch 2026"}')
on conflict (slug) do nothing;
