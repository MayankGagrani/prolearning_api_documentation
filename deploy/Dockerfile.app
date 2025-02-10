# syntax = docker/dockerfile:1.0-experimental
FROM us-docker.pkg.dev/vst-main-build/images/vst-ubuntu-ruby:22.04-3.2.4 AS base

WORKDIR /webapp

ARG RAILS_ENV
ARG SSHKEY

ENV BUNDLER_VERSION "2.5.14"
ENV FLING_VERSION "0.1.5"
ENV FLING_VST_AUTH_DISABLE "1"
ENV NODE_VERSION "20"
ENV PASSENGER_VERSION "6.0.23"
ENV PROXYSQL_VERSION "latest"

ENV PACKAGES    "build-essential pkg-config make gcc libxml2-dev libxml2 \
  libxslt1-dev libxslt1.1  libssl-dev \
  libcurlpp-dev zlib1g-dev libcurl4-openssl-dev \
  libmysqlclient-dev mysql-client \
  shared-mime-info tzdata"
ENV VST_MODULES "jemalloc nodejs yarn berglas fling passenger-modular \
  proxysql kubectl gcpdns geoip"

RUN bash /bootstrap.sh

# grab docker folder for various scripts / configs needed later
COPY deploy /webapp/deploy

# grab files for ruby / node dependencies
COPY Gemfile* package*.json /webapp/

# install ruby/node libraries
RUN ruby -v
RUN node -v


RUN git config --global --add safe.directory /webapp
RUN github_wrapper bundle config set deployment true
RUN github_wrapper bundle config set frozen false
RUN github_wrapper bundle config set without 'development test'
RUN github_wrapper bundle install -j4
RUN github_wrapper npm install
RUN github_wrapper npm run build:css

COPY . /webapp

RUN SKIP_REDIS=true \
  SECRET_KEY_BASE=AssetsCompilationDummyValueabcde \
  SECRET_KEY_BASE_DUMMY=1 \
  github_wrapper \
  bundle exec rake assets:precompile

#RUN bundle exec rake assets:precompile

RUN cp deploy/config/database.yml /webapp/config/database.yml

# ------------------------------------------------------------------------------

FROM us-docker.pkg.dev/vst-main-build/images/vst-ubuntu-ruby:22.04-3.2.4
WORKDIR /webapp

ARG RAILS_MASTER_KEY

ENV BUNDLER_VERSION "2.4.13"
ENV FLING_VERSION "0.1.5"
ENV FLING_VST_AUTH_DISABLE "1"
ENV NODE_VERSION "20"
ENV PASSENGER_VERSION "6.0.17"

ENV PACKAGES "libpq-dev libcurl4-openssl-dev pkg-config ruby-dev \
  make gcc musl-dev libxml2-dev libxslt1-dev libcurlpp-dev \
  libsqlite3-dev zlib1g-dev libcurl4-openssl-dev libmysqlclient-dev \
  libxml2 libxslt1.1 tzdata libssl-dev mysql-client"

ENV VST_MODULES "jemalloc gcloud yarn kubectl passenger-modular fling proxysql gcpdns berglas rake_migrate"
 
RUN bash /bootstrap.sh 

RUN mkdir -p /proxysql

RUN mkdir -p /certs

RUN echo "/certs true webapp 0600 0700" > /etc/fix-attrs.d/00-secrets

COPY --from=base /webapp /webapp
COPY ./deploy/nginx.tmpl /webapp/deploy/
RUN chown -R webapp:webapp /webapp

EXPOSE 80

ENTRYPOINT ["/berglas_init"]