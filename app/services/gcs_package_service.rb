class GcsPackageService

  def self.fetch_package_json(vbid)
    package_json_url = "Products/#{vbid}/package.json"
    local_file_path = fetch_and_cache_file(package_json_url)

    begin
      file_content = File.read(local_file_path)
      JSON.parse(file_content)
    rescue JSON::ParserError
      nil
    rescue Errno::ENOENT
      nil
    end
  end

  def self.fetch_and_cache_file(gcs_file_path, base_dir = 'storage/private')
    local_file_path = Rails.root.join(base_dir, gcs_file_path)

    unless File.exist?(local_file_path)
      FileUtils.mkdir_p(File.dirname(local_file_path))

      service = GoogleCloudStorageService.new
      service.download_file(gcs_file_path, local_file_path)
    end

    local_file_path
  end
end
