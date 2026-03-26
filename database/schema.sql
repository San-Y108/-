create extension if not exists "pgcrypto";

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text unique,
  display_name text,
  created_at timestamptz not null default now()
);

create table if not exists sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  session_token text not null unique,
  created_at timestamptz not null default now(),
  expires_at timestamptz
);

create table if not exists schools (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  school_name text not null,
  city text not null,
  region text not null,
  school_level text,
  affiliated_hospital text,
  specialty_list jsonb not null default '[]'::jsonb,
  training_model text,
  doctoral_path text,
  employment_orientation text,
  platform_strength integer,
  hospital_strength integer,
  city_attractiveness integer,
  clinical_intensity integer,
  research_intensity integer,
  featured_programs jsonb not null default '[]'::jsonb,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists programs (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references schools(id) on delete cascade,
  program_name text not null,
  specialty_direction text not null,
  degree_type text not null,
  enrollment_count integer,
  exam_subjects jsonb not null default '[]'::jsonb,
  historical_score_min integer,
  historical_score_max integer,
  historical_scores jsonb not null default '[]'::jsonb,
  reexam_weight numeric(4,2),
  admission_requirements jsonb not null default '[]'::jsonb,
  reexam_notes jsonb not null default '[]'::jsonb,
  training_focus text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists faculty_groups (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references schools(id) on delete cascade,
  group_name text not null,
  research_focus text,
  funding_summary text,
  publication_summary text,
  training_style_summary text,
  phd_path_support text,
  group_strength integer,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists mentors (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references schools(id) on delete cascade,
  faculty_group_id uuid references faculty_groups(id) on delete set null,
  name text not null,
  title text,
  research_focus text,
  funding_info text,
  publication_info text,
  student_feedback_summary text,
  training_style_summary text,
  risk_notes text,
  source_confidence text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists student_feedback (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references schools(id) on delete cascade,
  mentor_id uuid references mentors(id) on delete set null,
  source_platform text,
  feedback_type text not null,
  summary text not null,
  raw_excerpt text,
  confidence_level text,
  source_url text,
  collected_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists sources (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null,
  entity_id uuid not null,
  source_type text not null,
  title text not null,
  url text,
  credibility_level text not null,
  extracted_summary text,
  collected_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists recommendation_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete set null,
  input_snapshot jsonb not null,
  output_snapshot jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists weight_rules (
  id uuid primary key default gen_random_uuid(),
  rule_name text not null unique,
  config jsonb not null,
  updated_at timestamptz not null default now()
);
