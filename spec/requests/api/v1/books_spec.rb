require 'rails_helper'

RSpec.describe Api::V1::BooksController, type: :request do
  let(:current_user) { create(:user) }
  let!(:books) { create_list(:book, 5) }
  let(:book) { books.first }
  let(:oid) { 'OID_0000005' }
  let(:cid) { 'CID_005' }
  let(:file) { 'creating_an_efs' }
  let(:format) { 'mp4' }
  let(:content_url) { "Owners/#{oid}/Content/#{cid}/#{file}.#{format}" }
  let(:full_path) { Rails.root.join('storage/private', content_url) }
  let(:package_json) do
    {
      "course_details" => {
        "toc" => [
          { "id" => "section1", "type" => "chapter" },
          { "id" => "section2", "type" => "video" }
        ]
      }
    }
  end
  let(:sections_data) { package_json["course_details"]["toc"].map { |section| { toc_id: section["id"], type: section["type"] } } }

  before do
    allow_any_instance_of(AuthenticationService).to receive(:authenticate).and_return({ user: current_user })
    allow(GcsPackageService).to receive(:fetch_and_cache_file).with(content_url).and_return(full_path.to_s)
  end


  describe 'GET /api/v1/books' do
    it 'returns all books' do
      get '/api/v1/books'

      expect(response).to have_http_status(:ok)
      data = JSON.parse(response.body)
      expect(data.size).to eq(5)
    end
  end

  describe 'GET /api/v1/books/:vbid' do
    context 'when the book exists' do
      it 'returns the book details' do
        get "/api/v1/books/#{book.vbid}"

        expect(response).to have_http_status(:ok)
        data = JSON.parse(response.body)
        expect(data['vbid']).to eq(book.vbid)
        expect(data['title']).to eq(book.title)
      end
    end

    context 'when the book does not exist' do
      it 'returns a not found error' do
        get '/api/v1/books/999999'

        expect(response).to have_http_status(:not_found)
      end
    end
  end

  describe 'GET /api/v1/books/search' do
    context 'when search query is blank' do
      it 'returns a bad request error' do
        get '/api/v1/books/search', params: { search: '' }

        expect(response).to have_http_status(:bad_request)
        data = JSON.parse(response.body)
        expect(data['error']).to eq(I18n.t('book.search_blank'))
      end
    end

    context 'when books match the search query' do
      it 'returns the matching books' do
        search_term = book.title
        get '/api/v1/books/search', params: { search: search_term }

        expect(response).to have_http_status(:ok)
        data = JSON.parse(response.body)
        expect(data.first['vbid']).to eq(book.vbid)
      end
    end

    context 'when no books match the search query' do
      it 'returns a no books found message' do
        get '/api/v1/books/search', params: { search: 'nonexistent' }

        expect(response).to have_http_status(:ok)
        data = JSON.parse(response.body)
        expect(data['message']).to eq(I18n.t('book.no_books_found'))
      end
    end
  end

  describe 'GET /api/v1/books/:oid/:cid/protected/*file' do
    context 'when the file does not exist' do
      it 'returns a 404 status with a file not found message' do

        get "/api/v1/#{oid}/#{cid}/protected/#{file}.#{format}"
        expect(response).to have_http_status(:not_found)
        expect(response.body).to eq('File not found')
      end
    end

    context 'when the file path is invalid' do
      it 'returns a 422 status with an invalid file path message' do
        allow(File).to receive(:exist?).and_call_original
        allow(File).to receive(:exist?).with(full_path.to_s).and_return(true)
        allow_any_instance_of(Api::V1::BooksController).to receive(:valid_path?).and_return(false)


        get "/api/v1/#{oid}/#{cid}/protected/#{file}.#{format}"

        expect(response).to have_http_status(:unprocessable_entity)
        expect(response.body).to eq('Invalid file path')
      end
    end

    context 'when the file exists and path is valid' do
      it 'sets the correct headers and responds with 200' do
        allow(File).to receive(:exist?).and_call_original
        allow(File).to receive(:exist?).with(full_path.to_s).and_return(true)
        allow_any_instance_of(Api::V1::BooksController).to receive(:valid_path?).and_return(true)
        allow(Mime::Type).to receive(:lookup_by_extension).with(format).and_return(Mime::Type.new('video/mp4'))

        get "/api/v1/#{oid}/#{cid}/protected/#{file}.#{format}"

        expect(response).to have_http_status(:ok)
        expect(response.headers['Content-Type']).to eq('video/mp4')
        expect(response.headers['Content-Disposition']).to eq('inline')
        expect(response.headers['X-Accel-Redirect']).to eq("/protected_files/Owners/#{oid}/Content/#{cid}/#{file}.#{format}")
      end
    end
  end

  describe 'GET /api/v1/books/:vbid/metadata' do
    context 'when metadata is successfully fetched' do
      before do
        allow(GcsPackageService).to receive(:fetch_package_json).with(book.vbid).and_return(package_json)
      end

      it 'creates sections if none exist' do
        expect(book.sections).to be_empty

        get "/api/v1/#{book.vbid}/content"

        expect(response).to have_http_status(:ok)
        data = JSON.parse(response.body)
        expect(data['package_json']).to eq(package_json)
        expect(data['sections'].size).to eq(sections_data.size)
        expect(book.sections.pluck(:toc_id)).to match_array(sections_data.map { |s| s[:toc_id] })
      end

      it 'updates sections if new sections are added' do
        book.create_sections_from_toc([{ toc_id: "section1", type: "chapter" }])
        expect(book.sections.size).to eq(1)

        get "/api/v1/#{book.vbid}/content"

        expect(response).to have_http_status(:ok)
        data = JSON.parse(response.body)
        expect(data['sections'].size).to eq(sections_data.size)
        expect(book.sections.pluck(:toc_id)).to match_array(sections_data.map { |s| s[:toc_id] })
      end

      it 'does not update sections if no new sections are added' do
        book.create_sections_from_toc(sections_data)
        expect(book.sections.size).to eq(sections_data.size)

        get "/api/v1/#{book.vbid}/content"

        expect(response).to have_http_status(:ok)
        data = JSON.parse(response.body)
        expect(data['sections'].size).to eq(sections_data.size)
        expect(book.sections.pluck(:toc_id)).to match_array(sections_data.map { |s| s[:toc_id] })
      end
    end

    context 'when an error occurs during metadata fetch' do
      before do
        allow(GcsPackageService).to receive(:fetch_package_json).with(book.vbid).and_raise(StandardError)
      end

      it 'returns an internal server error' do
        get "/api/v1/#{book.vbid}/content"

        expect(response).to have_http_status(:internal_server_error)
        data = JSON.parse(response.body)
        expect(data['error']).to eq(I18n.t('book.package_json_not_found'))
      end
    end
  end
end