# Emergency Connect — REST API Documentation

Base URL (local): `http://localhost:5000/api`

All responses follow: `{ "success": true|false, ... }`
Protected routes require the header: `Authorization: Bearer <JWT>`

---

## Health

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/health` | — | API liveness check |

## Authentication

| Method | Endpoint | Auth | Body | Description |
|---|---|---|---|---|
| POST | `/auth/register` | — | `name, email, phone, password, bloodGroup?, address?, medicalNotes?` | Create account, returns `{ token, user }` |
| POST | `/auth/login` | — | `email, password` | Login, returns `{ token, user }` |
| GET | `/auth/me` | ✅ | — | Current user (session restore) |
| POST | `/auth/forgot-password` | — | `email` | Always returns success (no user enumeration) |

Rate limited: 30 requests / 15 min per IP.

### Example

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Asha Rao","email":"asha@example.com","phone":"+919876543210","password":"secret123","bloodGroup":"O+"}'
```

## Users / Profile

| Method | Endpoint | Auth | Body | Description |
|---|---|---|---|---|
| PUT | `/users/profile` | ✅ | `name, phone?, bloodGroup?, address?, medicalNotes?` | Update profile |
| PUT | `/users/password` | ✅ | `currentPassword, newPassword` | Change password |

## Emergency Contacts (max 5 per user)

| Method | Endpoint | Auth | Body | Description |
|---|---|---|---|---|
| GET | `/contacts` | ✅ | — | List contacts |
| POST | `/contacts` | ✅ | `name, relation, phone, email` | Add contact |
| PUT | `/contacts/:id` | ✅ | `name, relation, phone, email` | Update contact |
| DELETE | `/contacts/:id` | ✅ | — | Delete contact |

## Emergency Alerts (SOS)

| Method | Endpoint | Auth | Body | Description |
|---|---|---|---|---|
| POST | `/alerts` | ✅ | `latitude, longitude` | **The SOS endpoint.** Saves alert, emails all contacts in parallel, logs notifications, returns alert + notified count |
| GET | `/alerts?limit=n` | ✅ | — | Alert history (newest first) |
| DELETE | `/alerts/:id` | ✅ | — | Delete an alert record |

### SOS response

```json
{
  "success": true,
  "message": "Alert sent to 3 of 3 contacts",
  "alert": { "id": 12, "latitude": "19.0760000", "longitude": "72.8777000", "status": "sent", "created_at": "..." },
  "notified": 3
}
```

## Hospitals

| Method | Endpoint | Auth | Query | Description |
|---|---|---|---|---|
| GET | `/hospitals/nearby` | ✅ | `lat, lng, radius?` (km, max 20) | Nearby hospitals/clinics from OpenStreetMap Overpass, distance-sorted, cached 5 min |

## Contact Us (public)

| Method | Endpoint | Auth | Body | Description |
|---|---|---|---|---|
| POST | `/contact-us` | — | `name, email, message` | Stores the message + forwards to support inbox. Rate limited: 5 / hour per IP |

## Admin (role = `admin` only)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/admin/stats` | Totals: users, alerts, alerts this week, emails sent + latest alerts |
| GET | `/admin/users` | All users |
| DELETE | `/admin/users/:id` | Delete a user (cascades contacts/alerts/logs) |
| GET | `/admin/alerts` | All alerts platform-wide (latest 500) |
| GET | `/admin/messages` | Contact-form messages (latest 200) |

## Error format

```json
{ "success": false, "message": "Human-friendly message" }
```

| Status | Meaning |
|---|---|
| 400 | Validation error |
| 401 | Missing/invalid token or bad credentials |
| 403 | Admin access required |
| 404 | Route/record not found |
| 409 | Duplicate email/phone |
| 429 | Rate limit exceeded |
| 500 | Server error |
