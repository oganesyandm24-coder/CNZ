# DevOps Final Project

Node.js HTTP service, Docker Compose stack (app, Prometheus, Grafana), GitHub Actions CI/CD and Ansible deployment playbook.

## Part 1 — application and Docker

Requirements: Docker Engine with Docker Compose v2.

```bash
docker compose up -d --build
```

Check the routes and monitoring:

```bash
curl http://localhost:3000/
curl http://localhost:3000/health
curl http://localhost:3000/metrics
```

Expected: `DevOps Final Project`, `{"status":"ok"}`, and Prometheus text metrics including `http_requests_total` and default `nodejs_*` metrics. Prometheus is at <http://localhost:9090>; open **Status → Targets** and verify job `app` is `UP`. Grafana is at <http://localhost:3001> (default local credentials `admin` / `devops-final-change-me`; change the password with `GRAFANA_ADMIN_PASSWORD`).

## Part 2 — GitHub Actions

The workflow at `.github/workflows/ci-cd.yml` runs `lint`, then `test` with a PostgreSQL 16 service and health check, then publishes the image only on a push to `main`. GHCR receives `latest` and the full commit SHA tags. The package is `ghcr.io/<owner>/devops-final`.

To finish the repository-side requirements: create a GitHub repository named `devops-final`, push this project to `develop`, open a PR from `develop` to `main`, verify both required checks pass, and merge it. In repository **Settings → Rules → Rulesets** (or **Branches → branch protection rules**, depending on the GitHub UI), protect `main` and require the `lint` and `test` checks before merge. The workflow itself cannot configure repository protection or create/merge its own PR.

## Part 3 — Ansible

The included inventory targets localhost. On an Ubuntu/Debian host with Ansible installed, install the collection and run:

```bash
ansible-galaxy collection install community.docker
ansible-playbook -i ansible/inventory.ini ansible/deploy.yml
ansible-playbook -i ansible/inventory.ini ansible/deploy.yml
```

The playbook installs Docker and Compose packages when needed, ensures Docker is running, copies the Compose/Prometheus configuration and app build inputs into `/opt/devops-final`, and starts the stack. Tasks use declarative Ansible modules and can be run repeatedly.

## CI notes

The app does not use a database; PostgreSQL is included in CI as the requested healthy service dependency. The test job checks all three required routes and the exported metrics. No GitHub status, remote push, live deployment, or Docker runtime result is implied by these source files; those are verified after running the commands above in the target environments.
