#!/bin/bash

# Database setup script for local development
# This script creates a PostgreSQL database and runs migrations

set -e

DB_NAME=${1:-cost_calculator}
DB_USER=${2:-postgres}
DB_HOST=${3:-localhost}
DB_PORT=${4:-5432}

echo "Setting up database: $DB_NAME"

# Create database if it doesn't exist
createdb -h $DB_HOST -p $DB_PORT -U $DB_USER $DB_NAME 2>/dev/null || echo "Database $DB_NAME already exists"

# Set environment variable for the application
export DATABASE_URL="postgresql://$DB_USER@$DB_HOST:$DB_PORT/$DB_NAME"

# Run migrations
echo "Running migrations..."
npm run migrate

# Seed initial data
echo "Seeding initial data..."
npm run seed

echo "Database setup complete!"
echo "Connection string: $DATABASE_URL"