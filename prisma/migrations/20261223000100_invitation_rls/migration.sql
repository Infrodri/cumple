-- Defensa en profundidad: la invitación solo se lee y escribe a través de la
-- API (Prisma con DATABASE_URL). Con RLS activado y sin políticas públicas,
-- los roles anon/authenticated de Supabase no pueden tocar la tabla directo.
-- Prisma conecta como dueño de la tabla (o service role) y sigue funcionando.
ALTER TABLE "Invitation" ENABLE ROW LEVEL SECURITY;
