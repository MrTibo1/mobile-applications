-- Names were readable by anyone holding the public key, without signing in.
-- "Users can read household profiles" stays: users see themselves and members of their household.
drop policy if exists "Public profiles are viewable by everyone." on public.profiles;
