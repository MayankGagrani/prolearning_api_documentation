require 'rails_helper'

RSpec.describe "Api::V1::CourseReader", type: :request do
  let(:user) { create(:user, access_token: 'test_access_token') }
  let(:licensed_books) do
    create_list(:book, 5).each do |book|
      create_list(:section, 3, book: book)
    end
  end
  let(:valid_vbid) { licensed_books&.first&.vbid }
  let(:invalid_vbid) { '0' }
  let(:redirect_url) { ENV['REDIRECT_API'] }
  let(:redirect_destination_url) { ENV['REDIRECT_DESTINATION_URL'] }
  let(:redirect_brand_url) { ENV['REDIRECT_BRAND'] }
  let(:headers) do
    {
      "X-VitalSource-API-Key" => ENV['API_KEY'],
      "X-VitalSource-Access-Token" => user.access_token,
      "Content-Type" => "application/xml"
    }
  end
  let(:body) do
    "<redirect>\n <destination>redirect_destination_url/#{valid_vbid}</destination>\n <brand>brand_url</brand>\n</redirect>"
  end
  let(:http_response) { instance_double(Net::HTTPResponse, read_body: { redirect_url: 'http://example.com' }.to_json) }

  before do
    allow_any_instance_of(AuthenticationService).to receive(:authenticate).and_return({ user: user })
    allow_any_instance_of(LibraryService).to receive(:fetch_and_handle_books).and_return(licensed_books)
    allow_any_instance_of(Api::V1::CourseReaderController).to receive(:make_http_request).and_return(http_response)
  end

  describe 'GET /api/v1/sessions/bookshelf_redirect' do
    context 'when the user has a valid license for the book' do
      it 'returns the redirect URL' do
        get "/api/v1/bookshelf_redirect/#{valid_vbid}"

        expect(response).to have_http_status(:ok)
        expect(response.body).to eq(http_response.read_body)
      end
    end

    context 'when the user does not have a valid license for the book' do
      it 'returns a forbidden response' do
        get "/api/v1/bookshelf_redirect/#{invalid_vbid}"

        expect(response).to have_http_status(:forbidden)
        expect(JSON.parse(response.body)).to eq({ 'error' => I18n.t('licenses.no_license_found') })
      end
    end
  end
end
