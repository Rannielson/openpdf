#!/bin/sh
set -e

echo "🚀 Starting OpenPDF API..."

# Run database migration
echo "📊 Running database migration..."
npx prisma db push --accept-data-loss

# Start the application
echo "✅ Migration complete. Starting server..."
exec npm start
