-- ============================================================
--  Emergency Connect — OPTIONAL demo seed data
--  Run AFTER schema.sql:
--    mysql -u root -p emergency_connect < database/seed.sql
--
--  Demo user login:  demo@emergencyconnect.app / Demo@1234
-- ============================================================

USE emergency_connect;

-- ── Demo user ───────────────────────────────────────────────
INSERT INTO users (name, email, phone, password, blood_group, address, medical_notes)
SELECT 'Demo User', 'demo@emergencyconnect.app', '+919876500001',
       '$2b$12$05i88i5cRf8SQv6A7ZZD1u/k28Y8HwCrM3ErNcoimq3wfRgP82Sou',
       'O+', '221B Marine Drive, Mumbai, 400020',
       'Type 2 diabetes. Allergic to penicillin. Takes metformin daily.'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'demo@emergencyconnect.app');

SET @demo_id = (SELECT id FROM users WHERE email = 'demo@emergencyconnect.app');

-- ── Demo emergency contacts ─────────────────────────────────
INSERT INTO emergency_contacts (user_id, name, relation, phone, email)
SELECT * FROM (
  SELECT @demo_id, 'Asha Sharma',  'Mother',    '+919876500002', 'asha.sharma@example.com'  UNION ALL
  SELECT @demo_id, 'Rahul Sharma', 'Sibling',   '+919876500003', 'rahul.sharma@example.com' UNION ALL
  SELECT @demo_id, 'Dr. Mehta',    'Doctor',    '+919876500004', 'dr.mehta@example.com'     UNION ALL
  SELECT @demo_id, 'Priya Nair',   'Friend',    '+919876500005', 'priya.nair@example.com'
) AS t
WHERE NOT EXISTS (SELECT 1 FROM emergency_contacts WHERE user_id = @demo_id);

-- ── Demo alert history (Mumbai coordinates) ─────────────────
INSERT INTO emergency_alerts (user_id, latitude, longitude, status, created_at)
SELECT * FROM (
  SELECT @demo_id, 19.0760000, 72.8777000, 'sent',   DATE_SUB(NOW(), INTERVAL 2 DAY)  UNION ALL
  SELECT @demo_id, 19.0178000, 72.8478000, 'sent',   DATE_SUB(NOW(), INTERVAL 9 DAY)  UNION ALL
  SELECT @demo_id, 19.1136000, 72.8697000, 'failed', DATE_SUB(NOW(), INTERVAL 20 DAY)
) AS t
WHERE NOT EXISTS (SELECT 1 FROM emergency_alerts WHERE user_id = @demo_id);

-- ── Demo notification logs ──────────────────────────────────
INSERT INTO notification_logs (user_id, alert_id, email_status, created_at)
SELECT a.user_id, a.id, IF(a.status = 'failed', 'failed', 'sent'), a.created_at
FROM emergency_alerts a
WHERE a.user_id = @demo_id
  AND NOT EXISTS (SELECT 1 FROM notification_logs WHERE user_id = @demo_id);

-- ── Demo activity log ───────────────────────────────────────
INSERT INTO activity_logs (user_id, action, created_at)
SELECT * FROM (
  SELECT @demo_id, 'REGISTER',      DATE_SUB(NOW(), INTERVAL 30 DAY) UNION ALL
  SELECT @demo_id, 'SOS_TRIGGERED', DATE_SUB(NOW(), INTERVAL 20 DAY) UNION ALL
  SELECT @demo_id, 'SOS_TRIGGERED', DATE_SUB(NOW(), INTERVAL 9 DAY)  UNION ALL
  SELECT @demo_id, 'SOS_TRIGGERED', DATE_SUB(NOW(), INTERVAL 2 DAY)
) AS t
WHERE NOT EXISTS (SELECT 1 FROM activity_logs WHERE user_id = @demo_id);

SELECT 'Seed complete — login with demo@emergencyconnect.app / Demo@1234' AS status;
