#!/usr/bin/env bash
set -e

# Berglas needs to initialize in order for secrets to be available.
# The first berglas exec call will populate environment variables with expected
# secret values, which is needed later for proxysql.
/bin/berglas exec -- true

echo "Starting Migration…"

proxysql -c /proxysql/proxysql.cnf&
if [ ! -z "$INIT_PROXYSQL" ]; then
  dockerize -wait tcp://127.0.0.1:6033 -timeout 1000h
fi

cd /webapp/
SKIP_REDIS=true /bin/berglas exec -- bundle exec rails db:create
SKIP_REDIS=true /bin/berglas exec -- bundle exec rails db:migrate
# TODO: Enable once we have HoneyBadger established for the project
# SKIP_REDIS=true /bin/berglas exec -- bundle exec honeybadger deploy --environment=$RAILS_ENV

echo "Migration completed successfully…"