-- Run this statement by itself in the Supabase SQL Editor for projects
-- whose app_role enum was created before the manager role was added.
alter type public.app_role add value if not exists 'manager';
