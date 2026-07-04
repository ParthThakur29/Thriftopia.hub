# Good Bones — React + FastAPI

Your original HTML/CSS/JS storefront and admin panel, converted to:

- **Frontend:** React (Vite) — same look, same theme, same CSS. No visual changes.
- **Backend:** Python (FastAPI) — replaces `localStorage` with a real database (SQLite by default) and a REST/JSON API.

## Project structure

```
goodbones/
├── frontend/          React app (storefront at "/", admin at "/admin")
│   └── src/
│       ├── pages/Storefront.jsx, Admin.jsx
│       ├── components/storefront/...   (Header, Hero, ProductCard, CartDrawer, etc.)
│       ├── components/admin/...        (Dashboard, ProductsView, OrdersView, modals)
│       ├── hooks/useCart.js, useToast.js, useAdminAuth.js
│       ├── api/client.js               (all calls to the FastAPI backend)
│       └── styles/style.css, admin.css (your original CSS, untouched)
└── backend/           FastAPI app
    └── app/
        ├── main.py            app entry, CORS, seeds default products on first run
        ├── models.py          SQLAlchemy models (Product, Order)
        ├── schemas.py         Pydantic request/response schemas
        ├── auth.py            admin login + JWT verification
        ├── seed_data.py       the 21 starter products from your original script.js
        └── routers/
            ├── products.py    GET (public) / POST, PUT, PATCH, DELETE (admin only)
            ├── orders.py      POST (public, from checkout) / GET, PATCH (admin only)
            └── auth.py        POST /api/auth/login
```

## What changed vs. the original front-end-only version

| Before (localStorage) | Now (FastAPI + SQLite) |
|---|---|
| Products lived in `localStorage`, seeded from a hardcoded array | Products live in a SQLite database, seeded once on first run |
| Orders saved to `localStorage` on payment success | Orders POSTed to `/api/orders` and saved in the database |
| Admin login checked a hardcoded username/password in JS | Admin login checked server-side, returns a real JWT |
| Admin add/edit/delete/toggle-stock wrote directly to `localStorage` | Admin actions call authenticated REST endpoints |
| Cross-tab sync via the `storage` event | Not needed — both storefront and admin now read from the same backend |

The cart itself still lives in the browser (in `localStorage`) since that's a
per-visitor concern, not something that needs a server — this matches how the
original worked and how most storefronts work.

**Nothing in the visual design, CSS, fonts, copy, or theme was changed.**

## Running it locally

### 1. Backend (FastAPI)

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

This will create `goodbones.db` (SQLite) in the `backend/` folder and seed it
with the 21 starter products the first time it runs.

The API is now live at `http://127.0.0.1:8000`. Interactive docs (auto-generated
by FastAPI) are at `http://127.0.0.1:8000/docs`.

### 2. Frontend (React)

In a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` for the storefront and
`http://localhost:5173/admin` for the admin panel.

The dev server proxies any `/api/...` request to `http://127.0.0.1:8000`
(see `vite.config.js`), so both must be running at the same time locally.

### Admin login

Default demo credentials (same as before): **admin** / **goodbones123**

To change them, set environment variables before starting the backend:

```bash
export ADMIN_USERNAME=youradminname
export ADMIN_PASSWORD=yourstrongpassword
export SECRET_KEY=some-long-random-string   # used to sign login tokens
```

## Deploying

- **Backend:** deploy `backend/` anywhere that runs Python (Render, Railway,
  Fly.io, a VPS, etc.). Set `DATABASE_URL` to a real Postgres/MySQL URL for
  production instead of SQLite, and set `CORS_ORIGINS` to your deployed
  frontend's URL(s), comma-separated.
- **Frontend:** run `npm run build` inside `frontend/` to produce a static
  `dist/` folder, deployable to Vercel, Netlify, or any static host. Set
  `VITE_API_BASE_URL` (in a `.env` file or your host's env settings) to your
  deployed backend's URL, e.g. `https://api.yoursite.com/api`.

## Payments (Razorpay)

Same as before — this still uses Razorpay's **public test key**
(`rzp_test_1DP5mmOlF5G5ag`) directly from the browser. That's fine for testing,
but for real payments you should verify the payment server-side. A good next
step: add a `POST /api/create-order` (creates a Razorpay order server-side)
and a `POST /api/verify-payment` (verifies the payment signature) to the
FastAPI backend, per Razorpay's docs:
https://razorpay.com/docs/payments/server-integration/
