require 'rails_helper'

RSpec.describe LibraryService, type: :service do
  let(:user) { create(:user, access_token: 'test_access_token') }
  let(:library_service) { described_class.new(user) }
  let(:last_activation_date) { 'Tue, 10 Dec 2024 13:28:57 GMT' }
  let(:license_response) do
    <<-XML
      <licenses>
        <license name="Biology" isbn="9780321548443" kind="SCORM" type="online" />
        <license name="Physics" isbn="9780321548444" kind="book" type="online" />
        <license name="Chemistry" isbn="9780321548445" kind="SCORM" type="offline" />
      </licenses>
    XML
  end

  before do
    # Mocking the user detail API response
    allow(User).to receive(:get_user_detail).and_return(
      double(body: <<-XML)
        <user>
          <last-activation-date>#{last_activation_date}</last-activation-date>
        </user>
      XML
    )

    # Creating relevant books in the test database
    create(:book, vbid: '9780321548443')
  end

  describe '#fetch_and_handle_books' do
    context 'when data is present in the cache and is valid' do
      before do
        Rails.cache.write(user.last_activation_date_cache_key, last_activation_date)
        Rails.cache.write(user.license_cache_key, %w[9780321548443 9780321548444])
      end

      it 'returns books from the cache with kind "SCORM" and type "online"' do
        books = library_service.fetch_and_handle_books

        # Validating that only relevant books are returned
        expect(books.map(&:vbid)).to contain_exactly('9780321548443')
      end
    end

    context 'when cache is empty or invalid' do
      before do
        Rails.cache.clear
        allow(library_service).to receive(:make_http_request).and_return(
          double(body: license_response)
        )
      end

      it 'fetches data from the API, updates the cache, and returns filtered books' do
        books = library_service.fetch_and_handle_books

        # Validating that only relevant books are returned
        expect(books.map(&:vbid)).to contain_exactly('9780321548443')
      end
    end
  end

  describe '#fetch_last_activation_date' do
    it 'fetches the last activation date from the user detail API' do
      date = library_service.send(:fetch_last_activation_date)
      expect(date).to eq(last_activation_date)
    end
  end

  describe '#fetch_licenses' do
    it 'calls the license API with correct headers and returns the response body' do
      allow(library_service).to receive(:make_http_request).and_return(
        double(body: license_response)
      )

      response = library_service.send(:fetch_licenses)

      expect(response).to include('<licenses>')
      expect(library_service).to have_received(:make_http_request).with(
        :get,
        "#{ENV['VST_BASE_API']}/licenses",
        hash_including("X-VitalSource-API-Key" => ENV['API_KEY'])
      )
    end
  end

  describe '#parse_licenses' do
    it 'parses the license XML and returns an array of license data' do
      parsed_data = library_service.send(:parse_licenses, license_response)

      expect(parsed_data).to contain_exactly(
        hash_including(vbid: '9780321548443', kind: 'SCORM', type: 'online'),
        hash_including(vbid: '9780321548444', kind: 'book', type: 'online'),
        hash_including(vbid: '9780321548445', kind: 'SCORM', type: 'offline')
      )
    end
  end
end

