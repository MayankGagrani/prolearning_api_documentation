class ServiceStatus
  def self.call(env)
    new.call(env)
  end

  def call(_env)
    [
      200,
      { "Content-Type" => "text/html" },
      [ "Ayup! - #{schema_version}" ]
    ]
  end

  private

  def schema_version
    ActiveRecord::Migrator.current_version
  end
end
