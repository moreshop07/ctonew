# Deployment Guide

This guide covers different deployment scenarios for the Moresie Crawler.

## Prerequisites

- Node.js 18+
- PostgreSQL database
- Network access to moresie.1shop.tw

## Local Development

1. Clone and install:
```bash
git clone <repository>
cd moresie-crawler
npm install
npx playwright install chromium
```

2. Configure environment:
```bash
cp .env.example .env
# Edit .env with your settings
```

3. Setup database:
```bash
npm run setup-db
```

4. Run crawler:
```bash
npm run crawl
```

## Docker Deployment

### Using Docker Compose (Recommended)

The simplest way to deploy with all dependencies:

```bash
docker-compose up -d
```

This will:
- Start PostgreSQL
- Build and run the crawler
- Setup the database automatically

To run the crawler again:
```bash
docker-compose run crawler npm run crawl
```

### Using Dockerfile Only

Build image:
```bash
docker build -t moresie-crawler .
```

Run with external database:
```bash
docker run --rm \
  -e DATABASE_URL=postgresql://user:pass@host:5432/db \
  -e TARGET_URL=https://moresie.1shop.tw \
  moresie-crawler npm run crawl
```

## Production Deployment

### Option 1: VPS/Server Deployment

1. Install dependencies:
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs postgresql
```

2. Setup application:
```bash
cd /opt
git clone <repository> moresie-crawler
cd moresie-crawler
npm ci --production
npx playwright install chromium
npm run build
```

3. Configure environment:
```bash
sudo nano .env
# Add production settings
```

4. Setup database:
```bash
npm run setup-db
```

5. Create systemd service (`/etc/systemd/system/moresie-crawler.service`):
```ini
[Unit]
Description=Moresie Crawler
After=network.target postgresql.service

[Service]
Type=simple
User=crawler
WorkingDirectory=/opt/moresie-crawler
Environment=NODE_ENV=production
ExecStart=/usr/bin/npm start
Restart=on-failure
RestartSec=10

[Install]
WantedBy=multi-user.target
```

6. Enable and start:
```bash
sudo systemctl enable moresie-crawler
sudo systemctl start moresie-crawler
```

### Option 2: Scheduled Cron Job

For periodic execution without continuous service:

1. Install and build as above

2. Create cron job:
```bash
crontab -e
```

Add:
```cron
# Run daily at 2 AM
0 2 * * * cd /opt/moresie-crawler && /usr/bin/npm run crawl >> /var/log/moresie-crawler.log 2>&1

# Run every 6 hours
0 */6 * * * cd /opt/moresie-crawler && /usr/bin/npm run crawl >> /var/log/moresie-crawler.log 2>&1
```

### Option 3: Kubernetes Deployment

1. Create ConfigMap (`k8s/configmap.yaml`):
```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: moresie-crawler-config
data:
  TARGET_URL: "https://moresie.1shop.tw"
  LOG_LEVEL: "info"
  CRAWL_DELAY_MS: "2000"
```

2. Create Secret:
```bash
kubectl create secret generic moresie-db-secret \
  --from-literal=url=postgresql://user:pass@postgres:5432/db
```

3. Create CronJob (`k8s/cronjob.yaml`):
```yaml
apiVersion: batch/v1
kind: CronJob
metadata:
  name: moresie-crawler
spec:
  schedule: "0 2 * * *"
  jobTemplate:
    spec:
      template:
        spec:
          containers:
          - name: crawler
            image: moresie-crawler:latest
            command: ["npm", "run", "crawl"]
            env:
            - name: DATABASE_URL
              valueFrom:
                secretKeyRef:
                  name: moresie-db-secret
                  key: url
            envFrom:
            - configMapRef:
                name: moresie-crawler-config
          restartPolicy: OnFailure
```

4. Apply:
```bash
kubectl apply -f k8s/
```

### Option 4: AWS Lambda

For serverless deployment (note: requires custom layer for Playwright):

1. Create Lambda layer with Playwright
2. Package application:
```bash
npm ci --production
zip -r function.zip .
```

3. Create Lambda function with handler:
```javascript
// lambda.js
const { runCrawler } = require('./dist/index');

exports.handler = async (event) => {
  try {
    await runCrawler();
    return { statusCode: 200, body: 'Success' };
  } catch (error) {
    return { statusCode: 500, body: error.message };
  }
};
```

4. Configure EventBridge rule for scheduling

### Option 5: Heroku

1. Create `Procfile`:
```
worker: npm run scheduler
```

2. Create `heroku.yml`:
```yaml
build:
  docker:
    web: Dockerfile
```

3. Deploy:
```bash
heroku create moresie-crawler
heroku addons:create heroku-postgresql
heroku config:set TARGET_URL=https://moresie.1shop.tw
git push heroku main
```

## Database Setup

### Managed Database (Recommended)

Use a managed PostgreSQL service:
- AWS RDS
- Google Cloud SQL
- Azure Database for PostgreSQL
- Heroku Postgres
- DigitalOcean Managed Database

### Self-Hosted PostgreSQL

1. Install:
```bash
sudo apt-get install postgresql postgresql-contrib
```

2. Create database:
```bash
sudo -u postgres psql
CREATE DATABASE moresie_db;
CREATE USER moresie WITH PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE moresie_db TO moresie;
\q
```

3. Configure connection string:
```
DATABASE_URL=postgresql://moresie:secure_password@localhost:5432/moresie_db
```

## Monitoring & Logging

### Structured Logs

Logs are output in JSON format. Use a log aggregator:

**Filebeat + Elasticsearch + Kibana:**
```yaml
filebeat.inputs:
- type: log
  paths:
    - /var/log/moresie-crawler.log
  json.keys_under_root: true
```

**CloudWatch (AWS):**
```bash
# Install CloudWatch agent
# Configure to ship logs
```

### Health Checks

Add health check endpoint to your orchestration:

```bash
# Kubernetes liveness probe
livenessProbe:
  exec:
    command:
    - npm
    - run
    - health
  periodSeconds: 300
```

### Alerts

Set up alerts for:
- Zero products found (potential site change)
- Database connection failures
- High error rates
- Execution time anomalies

## Scaling Considerations

### Horizontal Scaling

Run multiple crawler instances:

1. Use job queue (Redis + Bull):
```javascript
// Add to src/queue.ts
import Queue from 'bull';

const crawlQueue = new Queue('crawl', 'redis://localhost:6379');

crawlQueue.process(async (job) => {
  await runCrawler();
});
```

2. Deploy multiple workers

### Vertical Scaling

For single instance:
- Increase memory for larger crawls
- Use more CPU cores for parallel processing
- SSD storage for faster database operations

## Backup & Recovery

### Database Backups

Automated backups:
```bash
# Daily backup cron
0 1 * * * pg_dump moresie_db | gzip > /backups/moresie_$(date +\%Y\%m\%d).sql.gz
```

### Configuration Backups

Store `.env` and configs securely:
- Use secret management (Vault, AWS Secrets Manager)
- Version control for non-sensitive configs

## Security Best Practices

1. **Environment Variables**: Never commit `.env` files
2. **Database Access**: Use read-only users where possible
3. **Network**: Restrict database access to crawler IPs only
4. **Secrets**: Rotate credentials regularly
5. **Updates**: Keep dependencies updated (`npm audit`)

## Troubleshooting

### Playwright Issues

```bash
# Reinstall browsers
npx playwright install chromium --with-deps

# Check system dependencies
npx playwright install-deps chromium
```

### Database Connection

```bash
# Test connection
psql $DATABASE_URL -c "SELECT 1"

# Check pool size
# Increase if seeing connection errors
export DATABASE_POOL_SIZE=20
```

### Memory Issues

```bash
# Increase Node.js memory
node --max-old-space-size=4096 dist/index.js
```

## Performance Optimization

1. **Database Indexes**: Already included in schema
2. **Connection Pooling**: Already configured
3. **Batch Inserts**: Use `upsertProducts()` for bulk operations
4. **Caching**: Add Redis for frequently accessed data

## Cost Optimization

### Cloud Resources

- Use spot/preemptible instances for non-critical crawls
- Schedule during off-peak hours
- Auto-scale down when idle
- Use managed services to reduce maintenance overhead

### Database

- Right-size your database instance
- Archive old data periodically
- Use connection pooling efficiently
- Consider read replicas for analytics

## Compliance

### Robots.txt

Currently not implemented. To add:
```typescript
import { URL } from 'url';
import fetch from 'node-fetch';

async function checkRobotsTxt(url: string): Promise<boolean> {
  const baseUrl = new URL(url).origin;
  const robotsUrl = `${baseUrl}/robots.txt`;
  // Implement robots.txt parsing
}
```

### Rate Limiting

Already implemented via `CRAWL_DELAY_MS`. Adjust based on site's capacity.

## Support & Maintenance

- Check logs regularly
- Monitor success/failure rates
- Update selectors if site structure changes
- Keep dependencies updated
- Test changes in staging environment first
