-- 021: Adjustable reservation fee.
--   The online reservation fee (the deposit a client pays by GCash to hold a
--   booking) was a fixed 10% in code. It is now a clinic setting that staff
--   with Payments edit access change on the Payments page (Manage GCash QR
--   Code). Default 10, so nothing changes until someone edits it.
--
-- Run once per database (local + Render):
--   psql "$DATABASE_URL" -f server/migrations/021_reservation_fee_percent.sql

BEGIN;

ALTER TABLE tbl_clinic_settings
  ADD COLUMN IF NOT EXISTS reservation_fee_percent SMALLINT NOT NULL DEFAULT 10
  CHECK (reservation_fee_percent BETWEEN 1 AND 100);

COMMIT;
