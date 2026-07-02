create table if not exists courses (
  course_code text primary key,
  name text not null,
  university_year int,
  term text,
  track text check (track is null or track in ('GEN', 'AIM', 'SAD')),
  credit_hours numeric,
  lec_hours numeric,
  tut_hours numeric,
  lab_hours numeric,
  created_at timestamptz not null default now()
);

create table if not exists course_prerequisites (
  course_code text not null references courses(course_code) on delete cascade,
  prerequisite_code text not null references courses(course_code) on delete cascade,
  primary key (course_code, prerequisite_code)
);
