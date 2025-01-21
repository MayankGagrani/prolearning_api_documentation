require 'rails_helper'

RSpec.describe GcsPackageService, type: :service do
  let(:book) { create(:book) }
  # let(:book) { books.first }
  let(:vbid) { book.vbid }
  let(:package_json_url) { "Products/#{vbid}/package.json" }
  let(:local_file_path) { Rails.root.join('storage/private', package_json_url) }
  let(:valid_json_content) do
    {
      "course_details" => {
        "toc" => [
          { "id" => "section1", "type" => "text" },
          { "id" => "section2", "type" => "video" }
        ]
      }
    }.to_json
  end

  before do
    allow(File).to receive(:exist?).and_call_original
    allow(FileUtils).to receive(:mkdir_p).and_call_original
  end

  describe '.fetch_package_json' do
    context 'when the JSON file exists and is valid' do
      before do
        allow(File).to receive(:read).with(local_file_path.to_s).and_return(valid_json_content)
        allow(GcsPackageService).to receive(:fetch_and_cache_file).with(package_json_url).and_return(local_file_path.to_s)
      end

      it 'returns parsed JSON content' do
        result = described_class.fetch_package_json(vbid)
        expect(result).to eq(JSON.parse(valid_json_content))
      end
    end

    context 'when the JSON file is invalid' do
      before do
        allow(File).to receive(:read).with(local_file_path.to_s).and_return('invalid_json')
        allow(GcsPackageService).to receive(:fetch_and_cache_file).with(package_json_url).and_return(local_file_path.to_s)
      end

      it 'returns nil' do
        result = described_class.fetch_package_json(vbid)
        expect(result).to be_nil
      end
    end

    context 'when the file does not exist' do
      before do
        allow(GcsPackageService).to receive(:fetch_and_cache_file).with(package_json_url).and_return(local_file_path.to_s)
        allow(File).to receive(:read).with(local_file_path.to_s).and_raise(Errno::ENOENT)
      end

      it 'returns nil' do
        result = described_class.fetch_package_json(vbid)
        expect(result).to be_nil
      end
    end
  end

  describe '.fetch_and_cache_file' do
  	let(:mock_service) { instance_double(GoogleCloudStorageService) }

	before do
	    allow(GoogleCloudStorageService).to receive(:new).and_return(mock_service)
	end

    context 'when the file does not exist locally' do
      before do
        allow(File).to receive(:exist?).with(local_file_path).and_return(false)
        allow(FileUtils).to receive(:mkdir_p).with(local_file_path.dirname)
      end

      it 'downloads the file and returns the local path' do
        # Adjust expectation to use Pathname
        expect(mock_service).to receive(:download_file).with(package_json_url, local_file_path)

        result = described_class.fetch_and_cache_file(package_json_url)
        expect(result).to eq(local_file_path)
      end
    end

    context 'when the file already exists locally' do
      before do
        allow(File).to receive(:exist?).with(local_file_path).and_return(true)
      end

      it 'does not download the file and returns the local path' do
        expect(mock_service).not_to receive(:download_file)

        result = described_class.fetch_and_cache_file(package_json_url)
        expect(result).to eq(local_file_path)
      end
    end
  end
end
