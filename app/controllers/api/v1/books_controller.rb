module Api
  module V1
    class BooksController < ApplicationController

      before_action :set_book, only: [:show, :fetch_content_metadata]

      def index
        # Code to list all books
        books = Book.all
        render json: books
      end

      def show
        render json: @book, serializer: BookSerializer
      end

      def search
        return render json: { error: I18n.t('book.search_blank') }, status: :bad_request if params[:search].blank?
        books = Book.where("vbid LIKE ? OR title LIKE ?", "%#{params[:search]}%", "%#{params[:search]}%").distinct
        if books.any?
          render json: books, each_serializer: BookSerializer
        else
          render json: { message: I18n.t('book.no_books_found') }, status: :ok
        end
      end

      def library
        # Code to fetch the library of books
      end

      def fetch_content_metadata
        # Code to fetch metadata/package json for a specific book
        begin
        package_json = GcsPackageService.fetch_package_json(@book.vbid)

        if @book.sections.empty? || new_sections_added?(package_json, @book.sections)
          toc_data = package_json["course_details"]["toc"].map { |section| { toc_id: section["id"], type: section["type"] } }
          @book.create_sections_from_toc(toc_data)
        end
        render json: { package_json: package_json, sections: @book.sections }
        rescue StandardError => e
          render json: { error: I18n.t('book.package_json_not_found') }, status: :internal_server_error
        end
      end

      def fetch_protected_file
        # Code to fetch a protected file for a book
        content_url = "Owners/#{params[:oid]}/Content/#{params[:cid]}/#{params[:file]}.#{params[:format]}"
        full_path = GcsPackageService.fetch_and_cache_file(content_url)

        unless File.exist?(full_path)
          render plain: "File not found", status: :not_found and return
        end
        unless valid_path?(full_path)
          render plain: "Invalid file path", status: :unprocessable_entity and return
        end

        mime_type = Mime::Type.lookup_by_extension(params[:format]) || Rack::Mime.mime_type(".#{params[:format]}")
        relative_path = full_path.sub(Rails.root.join('storage/private').to_s, '')
        # Set headers for Nginx
        response.headers['Content-Type'] = mime_type
        response.headers['Content-Disposition'] = 'inline'
        # Tell Nginx to handle the file serving
        response.headers['X-Accel-Redirect'] = "/protected_files#{relative_path}"

        head :ok
      end

      private

      def valid_path?(path)
        path.to_s.start_with?(Rails.root.join('storage', 'private').to_s)
      end

      def new_sections_added?(package_json, current_sections)
        toc_titles = package_json["course_details"]["toc"].map { |section| section["id"] }
        current_titles = current_sections.pluck(:toc_id)
        (toc_titles - current_titles).any?
      end

      def set_book
        @book = Book.find_by(vbid: params[:vbid])
        render json: { error: I18n.t('book.book_not_found') }, status: :not_found unless @book
      end
    end
  end
end
