module Api
  module V1
    class CourseReaderController < ApplicationController
      def bookshelf_redirect
        service = LibraryService.new(@current_user)

        licensed_books = service.fetch_and_handle_books
        licensed_vbids = licensed_books.map(&:vbid)

        if licensed_vbids.include?(params[:vbid])
          url = ENV["REDIRECT_API"]
          headers = {
            "X-VitalSource-API-Key" => ENV["API_KEY"],
            "X-VitalSource-Access-Token" => @current_user.access_token,
            "Content-Type" => "application/xml"
          }
          body = "<redirect>\n <destination>#{ENV['REDIRECT_DESTINATION_URL']}/#{params[:vbid]}</destination>\n <brand>#{ENV['REDIRECT_BRAND']}</brand>\n</redirect>"
          response = make_http_request(:post, url, headers, body)
          render json: response.read_body
        else
          render json: { error: I18n.t("licenses.no_license_found") }, status: :forbidden
        end
        end
    end
  end
end
