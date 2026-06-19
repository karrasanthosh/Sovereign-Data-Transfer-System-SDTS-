# Keycloak Setup (Podman)

## 1) Start Keycloak with realm import

```powershell
podman machine start
podman compose -f infra/keycloak/podman-compose.yml up -d
```

Keycloak URL: http://localhost:8082

## 2) Login to Keycloak admin console

- URL: http://localhost:8082/admin
- Username: admin
- Password: admin123

Realm `dos`, client `data-space-os-frontend`, and user `dos-admin` are imported automatically.

## 3) Frontend environment

Copy `frontend/.env.example` to `.env` and adjust values if needed.

## 4) Test login

Run frontend and click **Login with Keycloak**.

- Username: dos-admin
- Password: dos@123

## Notes

If image pull fails in corporate networks, configure Podman/Docker proxy settings or use a local registry mirror.
