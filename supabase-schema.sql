-- Run this in your Supabase project's SQL Editor (Database > SQL Editor > New query)

create table if not exists cars (
  id text primary key,
  make text not null,
  model text not null,
  year int not null,
  price numeric not null,
  mileage numeric not null,
  fuel text not null,
  condition text not null,
  vin text not null,
  city text not null,
  seller_type text not null,
  seller_name text not null,
  phone text not null,
  notes text,
  photos jsonb not null default '{"exterior":[],"interior":[]}',
  created_at timestamptz not null default now()
);

create table if not exists requests (
  id text primary key,
  name text not null,
  phone text not null,
  city text not null,
  make text not null default 'Any',
  model text,
  min_year int,
  max_budget numeric not null,
  notes text,
  created_at timestamptz not null default now()
);

alter table cars enable row level security;
alter table requests enable row level security;

-- This is a public marketplace with no login system, so anyone can read
-- and create listings/requests. If you later add accounts, replace these
-- with policies scoped to auth.uid().
create policy "public read cars" on cars for select using (true);
create policy "public insert cars" on cars for insert with check (true);

create policy "public read requests" on requests for select using (true);
create policy "public insert requests" on requests for insert with check (true);

-- Optional: seed a couple of sample listings so the site isn't empty on first load.
insert into cars (id, make, model, year, price, mileage, fuel, condition, vin, city, seller_type, seller_name, phone, notes, photos) values
('seed-1','Toyota','Corolla',2019,68000,42000,'Petrol','Foreign Used','JT2BF22K1W0123456','Accra','dealer','Osu Motors','024 555 0110','Single owner, full service history, alloy wheels.',
  '{"exterior":["https://images.unsplash.com/photo-1590362891991-f776e747a588?w=800","https://images.unsplash.com/photo-1616422285623-13ff0162193c?w=800"],"interior":["https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800"]}'),
('seed-2','Honda','CR-V',2021,152000,18500,'Petrol','Foreign Used','5J6RW2H89ML012345','Kumasi','individual','Kwabena A.','020 111 2233','Selling due to relocation. Clean interior, no accidents.',
  '{"exterior":["https://images.unsplash.com/photo-1568844293986-8d0400bd4745?w=800"],"interior":["https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800","https://images.unsplash.com/photo-1541348263662-e068662d82af?w=800"]}')
on conflict (id) do nothing;
