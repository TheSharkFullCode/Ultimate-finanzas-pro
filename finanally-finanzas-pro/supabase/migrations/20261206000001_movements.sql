-- 001 · Movimientos de Finanzas Pro (equivale a `Movement` de src/types/finance.ts)
-- Cada usuario solo ve y toca sus propias filas (RLS).

create table if not exists public.movements (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  type        text not null check (type in ('income', 'expense', 'saving')),
  amount      numeric(12, 2) not null check (amount > 0),          -- euros, siempre positivo
  date        date not null,                                        -- AAAA-MM-DD
  category_id text not null,                                        -- en 'saving' es el id de la meta
  note        text not null default '',
  method      text not null default 'Tarjeta'
              check (method in ('Tarjeta', 'Efectivo', 'Transferencia', 'Bizum', 'Domiciliación')),
  archived    boolean not null default false,                       -- resumen de un mes ya cerrado
  created_at  timestamptz default now()
);

-- Las pantallas siempre filtran por usuario y mes.
create index if not exists movements_user_date_idx on public.movements (user_id, date);

-- Seguridad: RLS activado, solo para usuarios con sesión iniciada.
alter table public.movements enable row level security;

create policy "movements_select_own" on public.movements
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "movements_insert_own" on public.movements
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "movements_update_own" on public.movements
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "movements_delete_own" on public.movements
  for delete to authenticated
  using ((select auth.uid()) = user_id);
