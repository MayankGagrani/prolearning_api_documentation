module Api
  module V1
    class BooksController < ApplicationController
      before_action :set_book, only: [ :show, :fetch_content_metadata, :fetch_content_metadata_with_progress, :book_progress ]
      before_action :validate_user_activities, only: [ :book_progress ]

      # @summary Fetch all books
      def index
        begin
          @user_licensed_books = fetch_licensed_books
          if @current_user.user_activities.blank?
            @books = @user_licensed_books.last(2).reverse
          else
            book_ids = @current_user.user_activities
                                    .includes(section: :book)
                                    .order("user_activities.updated_at DESC")
                                    .map { |activity| activity.section.book_id }.uniq.first(2)
            if book_ids.count < 2
              if book_ids.first == @user_licensed_books.last.id
                licensed_book_id = @user_licensed_books.second_to_last.id
              else
                licensed_book_id = @user_licensed_books.last.id
              end
              book_ids << licensed_book_id
            end
            @books = Book.where(id: book_ids).order(Arel.sql("FIELD(id, #{book_ids.join(',')})"))
          end
          if @books.present?
            books_with_progress = calculate_progress_for_books
            render json: books_with_progress
          else
            render json: [], status: :ok
          end
        rescue StandardError => e
          Rails.logger.error(I18n.t("licenses.error_message") + " - #{e.message}")
          render json: { error: I18n.t("licenses.error_message") }, status: :internal_server_error
        end
      end

     # @summary Get book by vbid
     # @response_example Id not exists (404) [{success: "false", message: "Nothing found with the provided ID." }]
      def show
        render json: @book, serializer: BookSerializer
      end

      # @summary Search books by vbid or title
      def search
        return render json: { error: I18n.t("book.book_not_found") }, status: :bad_request if params[:search].blank?
        books = Book.where("vbid LIKE ? OR title LIKE ?", "%#{params[:search]}%", "%#{params[:search]}%").distinct
        if books.any?
          render json: books, each_serializer: BookSerializer
        else
          render json: { message: I18n.t("book.no_books_found") }, status: :ok
        end
      end

      def library
        begin
          @books = fetch_licensed_books
          if @books.present?
            @books = @books.reverse
            books_with_progress = calculate_progress_for_books
            render json: books_with_progress
          else
            render json: [], status: :ok
          end
        rescue StandardError => e
          Rails.logger.error(I18n.t("licenses.error_message") + " - #{e.message}")
          render json: { error: I18n.t("licenses.error_message") }, status: :internal_server_error
        end
      end

      # @summary Get content using vbid
      def fetch_content_metadata
        # Code to fetch metadata/package json for a specific book
        begin
        package_json = get_package_json_and_section
        render json: { package_json: package_json, sections: @book.sections }
        rescue StandardError => e
          render json: { error: I18n.t("book.package_json_not_found") }, status: :internal_server_error
        end
      end

      # @summary Get content with progress   using vbid
      def fetch_content_metadata_with_progress
        # Code to fetch metadata/package json for a specific book with progress
        begin
        package_json = get_package_json_and_section

        service = UserActivities::UserActivityService.new(@current_user)
        book_progress = service.calculate_book_progress(@book)
        render json: { package_json: package_json, sections: @book.sections, book_progress: book_progress }
        rescue StandardError => e
          render json: { error: I18n.t("book.package_json_not_found") }, status: :internal_server_error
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
        relative_path = full_path.sub(Rails.root.join("storage/private").to_s, "")
        # Set headers for Nginx
        response.headers["Content-Type"] = mime_type
        response.headers["Content-Disposition"] = "inline"
        # Tell Nginx to handle the file serving
        response.headers["X-Accel-Redirect"] = "/protected_files#{relative_path}"

        head :ok
      end

      # @summary Get progress of books by vbid
      def book_progress
        service = UserActivities::UserActivityService.new(@current_user)
        book_progress = service.calculate_book_progress(@book)

        render json: {
          book_id: @book.id,
          book_title: @book.title
        }.merge(book_progress)
      end

      private

      def valid_path?(path)
        path.to_s.start_with?(Rails.root.join("storage", "private").to_s)
      end

      def new_sections_added?(package_json, current_sections)
        toc_titles = package_json["course_details"]["toc"].map { |section| section["id"] }
        current_titles = current_sections.pluck(:toc_id)
        (toc_titles - current_titles).any?
      end

      def fetch_licensed_books
        service = LibraryService.new(@current_user)
        service.fetch_and_handle_books
      end

      def calculate_progress_for_books
        section_ids_by_book = @books.map { |book| [ book.id, book.section_ids ] }.to_h
        user_progress_by_section = @current_user.user_activities.where(section_id: section_ids_by_book.values.flatten)
                                    .group(:section_id).sum(:progress_percentage)
        @books.map do |book|
          total_sections = section_ids_by_book[book.id].size
          user_progress = section_ids_by_book[book.id].sum { |section_id| user_progress_by_section[section_id] || 0 }
          completed_sections = section_ids_by_book[book.id].count { |section_id| user_progress_by_section[section_id] == 100 }
          completed_percentage = total_sections.positive? ? (user_progress / total_sections).round : 0
          module_complete_status = "#{completed_sections}/#{total_sections}"
          book.attributes.merge(
            progress_percentage: completed_percentage,
            module_complete: module_complete_status
          )
        end
      end

      def get_package_json_and_section
        package_json = GcsPackageService.fetch_package_json(@book.vbid)

        if @book.sections.empty? || new_sections_added?(package_json, @book.sections)
          toc_data = package_json["course_details"]["toc"].map { |section| { toc_id: section["id"], type: section["type"] } }
          @book.create_sections_from_toc(toc_data)
        end
        package_json
      end

      def set_book
        @book = Book.find_by(vbid: params[:vbid])
        render json: { error: I18n.t("book.book_not_found") }, status: :not_found unless @book
      end

      def validate_user_activities
        render json: {} unless @current_user&.user_activities.presence
      end
    end
  end
end
