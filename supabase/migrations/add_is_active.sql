alter table students add column if not exists is_active boolean not null default true;
alter table parents add column if not exists is_active boolean not null default true;
