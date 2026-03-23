-- Enable PostGIS extension for geospatial data
create extension if not exists postgis;

-- Trees table
create table if not exists public.trees (
  id uuid default gen_random_uuid() primary key,
  lat double precision not null,
  lng double precision not null,
  location geography(Point, 4326) generated always as (ST_SetSRID(ST_MakePoint(lng, lat), 4326)) stored,
  photo_url text not null,
  species text,
  species_confidence double precision,
  common_name text,
  status text default 'pending' check (status in ('pending', 'approved', 'rejected')),
  submitted_by text,
  created_at timestamptz default now()
);

-- Enable Row Level Security
alter table public.trees enable row level security;

-- Public read policy (map is public)
create policy "Anyone can view approved trees"
  on public.trees for select
  using (status = 'approved');

-- Anyone can insert (citizen submissions)
create policy "Anyone can submit a tree"
  on public.trees for insert
  with check (true);

-- Storage bucket for tree photos
insert into storage.buckets (id, name, public)
values ('tree-photos', 'tree-photos', true)
on conflict do nothing;

-- Storage policy: anyone can upload
create policy "Anyone can upload tree photos"
  on storage.objects for insert
  with check (bucket_id = 'tree-photos');

-- Storage policy: public read
create policy "Public read tree photos"
  on storage.objects for select
  using (bucket_id = 'tree-photos');
