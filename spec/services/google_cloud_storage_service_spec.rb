require 'rails_helper'
require 'google/cloud/storage'

RSpec.describe GoogleCloudStorageService, type: :service do
  let(:project_id) { 'test-project-id' }
  let(:bucket_name) { 'test-bucket-name' }
  let(:file_path) { 'test/file/path.txt' }
  let(:local_destination) { '/tmp/local_file.txt' }
  let(:file_content) { 'File content' }
  let(:mock_storage) { instance_double('Google::Cloud::Storage::Project') }
  let(:mock_bucket) { instance_double('Google::Cloud::Storage::Bucket') }
  let(:mock_file) { instance_double('Google::Cloud::Storage::File') }


  before do
    # Mock environment variables
    allow(ENV).to receive(:[]).with('GOOGLE_CLOUD_PROJECT_ID').and_return(project_id)
    allow(ENV).to receive(:[]).with('GOOGLE_CLOUD_BUCKET_NAME').and_return(bucket_name)

    # Mock the Google Cloud Storage client and bucket
    allow(Google::Cloud::Storage).to receive(:new).with(project_id: project_id).and_return(mock_storage)
    allow(mock_storage).to receive(:bucket).with(bucket_name).and_return(mock_bucket)
  end

  describe '#initialize' do
    context 'when project ID or bucket name is missing' do
      it 'raises an error if project ID is missing' do
        allow(ENV).to receive(:[]).with('GOOGLE_CLOUD_PROJECT_ID').and_return(nil)
        expect { GoogleCloudStorageService.new }.to raise_error(I18n.t('gcs.missing_project_id_bucket'))
      end

      it 'raises an error if bucket name is missing' do
        allow(ENV).to receive(:[]).with('GOOGLE_CLOUD_BUCKET_NAME').and_return(nil)
        expect { GoogleCloudStorageService.new }.to raise_error(I18n.t('gcs.missing_project_id_bucket'))
      end
    end

    context 'when the bucket is not found' do
      it 'raises an error' do
        allow(mock_storage).to receive(:bucket).with(bucket_name).and_return(nil)
        expect { GoogleCloudStorageService.new }.to raise_error(I18n.t('gcs.bucket_not_found', bucket_name: bucket_name))
      end
    end

    context 'when the service is initialized successfully' do
      it 'does not raise any errors' do
        expect { GoogleCloudStorageService.new }.not_to raise_error
      end
    end
  end

  describe '#get_file_url' do
    let(:service) { GoogleCloudStorageService.new }
    let(:signed_url) { 'https://example.com/signed_url' }

    before do
      allow(mock_bucket).to receive(:file).with(file_path).and_return(mock_file)
      allow(mock_file).to receive(:signed_url).with(method: 'GET', expires: kind_of(Integer)).and_return(signed_url)
    end

    context 'when the file exists' do
      it 'returns a signed URL' do
        expect(service.get_file_url(file_path)).to eq(signed_url)
      end
    end

    context 'when the file does not exist' do
      it 'raises an error' do
        allow(mock_bucket).to receive(:file).with(file_path).and_return(nil)
        expect { service.get_file_url(file_path) }.to raise_error(I18n.t('gcs.file_not_found', file_path: file_path))
      end
    end
  end

  describe '#download_file' do
    let(:service) { GoogleCloudStorageService.new }

    before do
      allow(mock_bucket).to receive(:file).with(file_path).and_return(mock_file)
      allow(mock_file).to receive(:download).with(local_destination).and_return(nil)
    end

    context 'when the file exists' do
      it 'downloads the file to the specified location' do
        expect(service.download_file(file_path, local_destination)).to eq(I18n.t('gcs.downloaded_file_path', local_destination: local_destination))
      end
    end

    context 'when the file does not exist' do
      it 'returns nil' do
        allow(mock_bucket).to receive(:file).with(file_path).and_return(nil)
        expect(service.download_file(file_path, local_destination)).to be_nil
      end
    end
  end
end
