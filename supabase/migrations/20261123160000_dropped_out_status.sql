-- A confirmed act leaving a gig (decided 23 Nov 2026). Its own status, so the
-- history tells "dropped out of a confirmed gig" apart from "withdrew an
-- application". Added in its own migration: a new enum value can only be used
-- once the transaction that adds it has committed.
alter type public.application_status add value if not exists 'dropped_out';
