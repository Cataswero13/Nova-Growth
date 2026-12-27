-- El registro de clientes y el login con PIN ya solo pasan por el servidor de la
-- app (con la llave secreta), que manda la IP real del visitante. Quitamos el
-- permiso público para que nadie se salte los límites llamando directo a Supabase.
--
-- Aplicar SOLO cuando producción ya tenga SUPABASE_SECRET_KEY y la versión de la
-- app que la usa esté publicada.
revoke execute on function public.staff_login(text, text, text) from anon, authenticated;
revoke execute on function public.register_customer(text, text, text, text, date, text) from anon, authenticated;
