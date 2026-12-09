# Deploy API on DigitalOcean Droplet

Stack: Docker Compose → Caddy (80/443) → uvicorn FastAPI → Supabase Postgres.

## 1. Droplet (one-time)

- Region: Bangalore, Ubuntu 24.04, **$6 / 1 GB**, SSH key
- Firewall: allow **22, 80, 443**
- Optional DNS: `A` record `api.yourdomain.com` → Droplet IPv4

SSH in:

```bash
ssh root@YOUR_DROPLET_IP
```

## 2. Install Docker

```bash
apt-get update && apt-get install -y ca-certificates curl git
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
chmod a+r /etc/apt/keyrings/docker.asc
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo \"$VERSION_CODENAME\") stable" > /etc/apt/sources.list.d/docker.list
apt-get update
apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin
docker run --rm hello-world
```

## 3. Clone the backend

Private repo: use a [GitHub deploy key](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/managing-deploy-keys) or HTTPS token.

```bash
mkdir -p /opt/anand-api
cd /opt/anand-api
git clone https://github.com/AKIS-4/Travels.git .
cd backend
```

Or copy only `backend/` if you prefer a sparse layout.

## 4. Production env

```bash
cp .env.production.example .env
nano .env
```

Fill at least:

- `DATABASE_URL` — Supabase pooler URL
- `JWT_SECRET` — new random string (`openssl rand -hex 32`)
- `CORS_ORIGINS` — frontend origin(s)
- Google / WhatsApp / Resend as needed
- `DOMAIN` — set when DNS points at this box; leave empty for IP-only HTTP first

## 5. Start

```bash
cd /opt/anand-api/backend
docker compose -f docker-compose.prod.yml up -d --build
docker compose -f docker-compose.prod.yml exec api alembic upgrade head
docker compose -f docker-compose.prod.yml ps
```

Check:

- By IP (DOMAIN empty): `http://YOUR_DROPLET_IP/health`
- By domain: `https://api.yourdomain.com/health`
- Docs: `/docs`

## 6. Redeploy later

```bash
cd /opt/anand-api
git pull
cd backend
docker compose -f docker-compose.prod.yml up -d --build
docker compose -f docker-compose.prod.yml exec api alembic upgrade head
```

## 7. Wire frontend

- Cloudflare: `NEXT_PUBLIC_API_URL=https://api.yourdomain.com` (or `http://IP` temporarily)
- Google OAuth: add frontend origin(s)
- Backend `CORS_ORIGINS` must include that frontend origin; then `docker compose -f docker-compose.prod.yml up -d` to recreate api
