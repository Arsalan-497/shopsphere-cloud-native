# ShopSphere — Cloud-Native E-Commerce Platform

A professional, AWS-ready e-commerce learning project. This repository is designed to grow phase by phase from local Docker development to AWS ECS/Fargate.

## Phase 1: Run locally

### Requirements
- Docker Desktop / Docker Engine
- Docker Compose plugin
- Git

### Start
```bash
git clone <your-github-repository-url>
cd shopsphere-cloud-native
cp .env.example .env
docker compose up --build -d
```

Open:
- Storefront: http://localhost:8080
- API health: http://localhost:5000/api/health
- API products: http://localhost:5000/api/products

Stop:
```bash
docker compose down
```
Remove the local database volume (this deletes local data):
```bash
docker compose down -v
```

## What is included
- React + Vite storefront with responsive premium UI
- Node.js + Express REST API
- PostgreSQL database with automatic schema initialization and seed products
- Separate frontend and backend Docker images
- Docker Compose networking and persistent database volume
- Health endpoints and structured application logs
- Basic product search, category filtering, cart, quantity controls and demo checkout

## Architecture (Phase 1)
```text
Browser
   |
   v
React Storefront (Nginx container :8080)
   |
   | /api/* (Nginx reverse proxy)
   v
Node.js API container (:5000)
   |
   v
PostgreSQL container (:5432)
```

## Planned AWS architecture
```text
Users
  |
Route 53 (optional custom domain)
  |
CloudFront
  |------------------------------|
  |                              |
S3 (static assets)          ALB (HTTPS)
                                 |
                          ECS Fargate services
                          |                 |
                    Frontend task      Backend task
                    (ECR image)        (ECR image)
                                           |
                                      RDS PostgreSQL
                                           |
                                      S3 product media

GitHub Actions -> Build/Test -> ECR -> ECS deployment
CloudWatch -> Logs, metrics, alarms -> SNS email alerts
IAM task roles -> least-privilege access to AWS resources
Secrets Manager / SSM -> database credentials and configuration
```

## Phase roadmap
1. **Application foundation:** storefront, API, PostgreSQL, Docker Compose (this ZIP).
2. **GitHub:** repository, branches, README, issues and versioning.
3. **CI:** lint/test/build checks on pull requests.
4. **AWS foundation:** VPC/subnets/security groups, IAM roles, ECR repositories.
5. **Database and storage:** RDS PostgreSQL, S3 product media, Secrets Manager.
6. **ECS deployment:** Fargate task definitions, services, ALB and health checks.
7. **Delivery:** CloudFront, TLS and optional custom domain.
8. **CD:** GitHub Actions pushes images to ECR and updates ECS.
9. **Observability:** CloudWatch dashboards/logs/alarms and SNS notifications.
10. **Security and final demo:** IAM review, image scanning, backup/recovery and architecture presentation.

## Important learning notes
- The checkout is a demonstration flow. It creates an order in PostgreSQL; it does not process real payments.
- The first phase stores product image URLs as seed data. S3 upload integration is planned for a later phase.
- Never commit `.env`, AWS access keys, database passwords or other secrets.
- Use AWS resources carefully. RDS, NAT gateways, load balancers, CloudFront and running Fargate tasks can incur charges. We will review cost choices before deployment.

## Useful commands
```bash
docker compose ps
docker compose logs -f
docker compose logs -f api
docker compose logs -f frontend
docker compose restart
docker compose down
```
