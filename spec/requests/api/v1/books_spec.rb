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
  let(:licensed_books) do
    create_list(:book, 5).each do |book|
      create_list(:section, 3, book: book) # Each book will have 3 associated sections
    end
  end
  let(:activity_books) { licensed_books.first(2) }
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
    allow_any_instance_of(LibraryService).to receive(:fetch_and_handle_books).and_return(licensed_books)
  end


   describe 'GET #index' do
    context 'when user has no activities but have licensed books' do
      before do
        get "/api/v1/books"
      end

      it 'fetches the last 2 licensed books' do
        expect(response).to have_http_status(:ok)
        data = JSON.parse(response.body)
        expect(data.count).to eq(2)
        vbids = data.map { |book| book["vbid"] }
        expect(vbids).to eq(licensed_books.last(2).pluck(:vbid).reverse)
      end

      it 'renders books with zero progress' do
        expect(response).to have_http_status(:ok)
        data = JSON.parse(response.body)
        expect(data.count).to eq(2)
        progress = data.map { |book| book["progress_percentage"] }
        expect(progress).to eq([ 0, 0 ])
      end
    end

    context 'when user has no activities but no licensed books' do
      before do
        allow_any_instance_of(LibraryService).to receive(:fetch_and_handle_books).and_return([])
        get "/api/v1/books"
      end

      it 'return blank array when no book in system' do
        expect(response).to have_http_status(:ok)
        data = JSON.parse(response.body)
        expect(data).to eq([])
    end
    end

    context 'when user has activities on at least 2 books' do
      before do
        create(:user_activity, user: current_user, section: create(:section, book: activity_books.first), progress_percentage: 50)
        create(:user_activity, user: current_user, section: create(:section, book: activity_books.second), progress_percentage: 100)

        get "/api/v1/books"
      end

      it 'fetches the last 2 books based on user activity' do
        expect(assigns(:books).pluck(:id)).to eq(activity_books.map(&:id).reverse)
      end
    end

    context 'when user has activity on 1 book' do
      before do
        create(:user_activity, user: current_user, section: create(:section, book: activity_books.first), progress_percentage: 50)
        get "/api/v1/books"
      end

      it 'fetches 1 activity book and 1 licensed book' do
        expect(assigns(:books).pluck(:id)).to match_array([ activity_books.first.id, licensed_books.last.id ])
      end
    end

    context 'when an error occurs' do
      before do
        allow_any_instance_of(Api::V1::BooksController).to receive(:fetch_licensed_books).and_raise(StandardError, 'Test Error')
        get "/api/v1/books"
      end

      it 'logs the error and returns a 500 response' do
        expect(response.status).to eq(500)
        data = JSON.parse(response.body)
        expect(data['error']).to eq(I18n.t('licenses.error_message'))
      end
    end
  end

  describe '#fetch_licensed_books' do
    it 'calls the LibraryService to fetch licensed books' do
      service = LibraryService.new(current_user)
      expect(service.fetch_and_handle_books).to match_array(licensed_books)
    end
  end

  describe 'GET #library' do
    context 'when licensed books are present' do
      before do
        get "/api/v1/books/library"
      end

      it 'returns books with same count as licensed books' do
        expect(response).to have_http_status(:ok)
        data = JSON.parse(response.body)
        expect(data.count).to eq(5)
      end

      it 'returns books with progress' do
        expect(response).to have_http_status(:ok)
        data = JSON.parse(response.body)
        expect(data.first['progress_percentage']).to eq(0)
      end

      it 'returns the books in reverse order' do
        data = JSON.parse(response.body)
        expect(data.pluck('id')).to eq(licensed_books.reverse.map(&:id))
      end
    end

    context 'when no licensed books are present' do
      before do
        allow_any_instance_of(LibraryService).to receive(:fetch_and_handle_books).and_return([])
        get "/api/v1/books/library"
      end

      it 'returns no books with OK status' do
        expect(response).to have_http_status(:ok)
        data = JSON.parse(response.body)
        expect(data.count).to eq(0)
      end
    end

    context 'when an error occurs' do
      before do
        allow_any_instance_of(Api::V1::BooksController).to receive(:fetch_licensed_books).and_raise(StandardError, 'Test Error')
        get "/api/v1/books/library"
      end

      it 'logs the error and returns a 500 response' do
        expect(response.status).to eq(500)
        data = JSON.parse(response.body)
        expect(data['error']).to eq(I18n.t('licenses.error_message'))
      end
    end
  end

  describe '#calculate_progress_for_books' do
    let!(:books) { create_list(:book, 2) }
    let!(:sections_book_1) { create_list(:section, 3, book: books.first) }
    let!(:sections_book_2) { create_list(:section, 2, book: books.second) }
    let!(:user_activities) do
      [
        create(:user_activity, user: current_user, section: sections_book_1.first, progress_percentage: 100),
        create(:user_activity, user: current_user, section: sections_book_1.second, progress_percentage: 50),
        create(:user_activity, user: current_user, section: sections_book_2.first, progress_percentage: 100)
      ]
    end

    it 'calculates progress for books correctly' do
      controller = Api::V1::BooksController.new
      controller.instance_variable_set(:@current_user, current_user)
      controller.instance_variable_set(:@books, books)

      progress_data = controller.send(:calculate_progress_for_books)

      expect(progress_data).to include(
        a_hash_including(
          'id' => books.first.id,
          :progress_percentage => 50,
          :module_complete => '1/3'
        ),
        a_hash_including(
          'id' => books.second.id,
          :progress_percentage => 50,
          :module_complete => '1/2'
        )
      )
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
        book.create_sections_from_toc([ { toc_id: "section1", type: "chapter" } ])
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

  describe 'GET /api/v1/books/:vbid/content_with_progress' do
    context 'when content and progress is successfully fetched' do
      before do
        allow(GcsPackageService).to receive(:fetch_package_json).with(book.vbid).and_return(package_json)
      end

      it 'creates sections if none exist' do
        expect(book.sections).to be_empty

        get "/api/v1/#{book.vbid}/content_with_progress"

        expect(response).to have_http_status(:ok)
        data = JSON.parse(response.body)
        expect(data['package_json']).to eq(package_json)
        expect(data['sections'].size).to eq(sections_data.size)
        expect(book.sections.pluck(:toc_id)).to match_array(sections_data.map { |s| s[:toc_id] })
      end

      it 'updates sections if new sections are added' do
        book.create_sections_from_toc([ { toc_id: "section1", type: "chapter" } ])
        expect(book.sections.size).to eq(1)
        user_activity = create(:user_activity, user: current_user, section: book.sections.first, progress_percentage: 80)
        get "/api/v1/#{book.vbid}/content_with_progress"

        expect(response).to have_http_status(:ok)
        data = JSON.parse(response.body)
        expect(data['sections'].size).to eq(sections_data.size)
        expect(book.sections.pluck(:toc_id)).to match_array(sections_data.map { |s| s[:toc_id] })
        expect(data['book_progress']['user_activities'].first['progress_percentage']).to eq(80)
      end

      it 'does not update sections if no new sections are added' do
        book.create_sections_from_toc(sections_data)
        expect(book.sections.size).to eq(sections_data.size)

        get "/api/v1/#{book.vbid}/content_with_progress"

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
        get "/api/v1/#{book.vbid}/content_with_progress"

        expect(response).to have_http_status(:internal_server_error)
        data = JSON.parse(response.body)
        expect(data['error']).to eq(I18n.t('book.package_json_not_found'))
      end
    end
  end

  describe 'GET /api/v1/books/vbid/progress for retrieving user book progress' do
    let(:current_user) { create(:user) }
    let(:book) { create(:book) }
    let(:section) { create(:section, book: book) }
    before do
      allow_any_instance_of(AuthenticationService).to receive(:authenticate).and_return({ user: current_user })
    end
    context 'when the book exists' do
      it 'returns the progress of the book' do
        user_activity = create(:user_activity, user: current_user, section: section, progress_percentage: 80)
        get "/api/v1/books/#{book.vbid}/book_progress"
        expect(response).to have_http_status(:ok)
        expect(JSON.parse(response.body)['progress_percentage']).to eq(80)
      end
    end

    context 'when the book does not exist' do
      it 'returns a not found error' do
        get "/api/v1/books/invalid/book_progress"
        expect(response).to have_http_status(:not_found)
        expect(JSON.parse(response.body)['error']).to eq(I18n.t('book.book_not_found'))
      end
    end
  end
end
