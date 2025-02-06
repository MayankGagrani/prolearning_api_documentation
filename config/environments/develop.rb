Rails.application.configure do
  config.eager_load    = true

  config.consider_all_requests_local       = false

  if (ENV["ENABLE_CACHING"] == "true" && ENV["REDIS_URL"].present?)
    config.action_controller.perform_caching = true
    config.action_controller.enable_fragment_cache_logging = true

    config.cache_store = :redis_cache_store, { url: ENV["REDIS_URL"] }
    config.public_file_server.headers = {
      "Cache-Control" => "public, max-age=#{2.days.to_i}"
    }
  else
    config.action_controller.perform_caching = false
    config.cache_store = :null_store
  end

  # Use Terser for JavaScript compression
  # config.assets.js_compressor = :terser

  # config.serve_static_files  = false
  config.assets.compile      = true
  config.assets.digest       = true

  # Use default logging formatter so that PID and timestamp are not suppressed.
  config.log_formatter = ::Logger::Formatter.new

  # Store uploaded files on the local file system (see config/storage.yml for options).
  config.active_storage.service = :local

  config.force_ssl = true

  # Add request_id to Rails.logger events
  config.log_tags = [:request_id]

  config.lograge.enabled = true
  config.lograge.formatter = Lograge::Formatters::Logstash.new

  # insert the request UUID into the logs so we can correlate all the logs for a request
  config.lograge.custom_options = lambda do |event|
    { request_id: event.payload[:uuid] }
  end

  config.logstash.formatter = :json_lines
  config.logstash.type = :file
  config.logstash.path = Rails.root.join("log", "#{Rails.env}.jlog")

  config.i18n.raise_on_missing_translations = true

  config.active_record.yaml_column_permitted_classes = [
    ActiveSupport::HashWithIndifferentAccess,
    Array,
    Hash,
    Rack::Session::SessionId,
    Symbol
  ]

  config.hosts << "prolearninghub-dev.vitalsource.com"
end
