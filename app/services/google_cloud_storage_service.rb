require "google/cloud/storage"

class GoogleCloudStorageService
  def initialize
    @project_id = ENV['GOOGLE_CLOUD_PROJECT_ID']
    @bucket_name = ENV['GOOGLE_CLOUD_BUCKET_NAME']

    raise I18n.t('gcs.missing_project_id_bucket') unless @project_id && @bucket_name

    # Initialize the Google Cloud Storage Client with the project ID
    @storage = Google::Cloud::Storage.new(project_id: @project_id)
    @bucket = @storage.bucket(@bucket_name)

    raise I18n.t('gcs.bucket_not_found', bucket_name: @bucket_name) unless @bucket
  end

  # Method to get the URL of a file in the bucket
  def get_file_url(file_path)
    file = @bucket.file(file_path)
    if file
      file.signed_url(
        method: "GET",
        expires: 5.minutes.from_now.to_i
      )
    else
      raise I18n.t('gcs.file_not_found', file_path: file_path)
    end
  end

  # Method to download a file from GCS to a local path
  def download_file(file_path, local_destination)
    file = @bucket.file(file_path)
    if file
      file.download(local_destination)
      I18n.t('gcs.downloaded_file_path', local_destination: local_destination)
    else
      return
    end
  end
end
