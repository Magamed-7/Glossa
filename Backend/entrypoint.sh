#!/bin/sh
set -e

echo "=== Glossa Backend Startup ==="
echo "→ Waiting for Redis..."
until python -c "import redis; r=redis.from_url('${REDIS_URL:-redis://redis:6379/0}'); r.ping()" 2>/dev/null; do
  sleep 1
done
echo "→ Redis ready"

echo "→ Running migrations..."
python manage.py migrate --noinput

echo "→ Loading course content..."
CONTENT_PATH="${CONTENT_PATH:-/app/content}"
if [ -d "$CONTENT_PATH" ]; then
    python manage.py load_glossa_content --path "$CONTENT_PATH" || true
else
    python manage.py loaddata content/fixtures/glossa_a1_content.json || true
fi

echo "→ Collecting static files..."
python manage.py collectstatic --noinput || true

echo "→ Starting Daphne ASGI server..."
exec daphne -b 0.0.0.0 -p 8000 server.asgi:application
