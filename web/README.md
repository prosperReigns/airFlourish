# AirFlourish Operations Web

The web workspace is the internal operations portal for the AirFlourish platform. It uses the existing Django REST API; it does not introduce a second backend.

## Roles

- **Platform Manager (admin):** overview, booking oversight, agent accounts, assignments, payment oversight and refunds.
- **Agent:** assigned booking and visa work, hotel search and reservation oversight. Agents cannot create other agents or issue refunds.

## Development

1. Start the Django backend from `backend/config` on port 8000.
2. Install and start this app:

```bash
npm install
npm run dev
```

The Vite development server proxies `/api` requests to `http://127.0.0.1:8000`. Set `VITE_API_PROXY_TARGET` if the backend runs elsewhere.

For a deployed web client, set `VITE_API_BASE_URL` to the backend API base URL. Configure Django CORS/CSRF trusted origins for the deployed web origin.
