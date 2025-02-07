# This file is used by Rack-based servers to start the application.

require_relative "config/environment"
require "service_status"

run Rack::URLMap.new \
  '/' => Rails.application,
  '/service/status' => ServiceStatus
