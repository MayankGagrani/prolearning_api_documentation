class LibraryService
  include HttpRequestHelper

  CACHE_EXPIRATION = ENV.fetch("CACHE_EXPIRATION_IN_SECONDS", 24.hours.seconds).to_i

  def initialize(user)
    @current_user = user
    @api_key = ENV["API_KEY"]
    @access_token = @current_user.access_token
    @license_api = "#{ENV['VST_BASE_API']}/licenses"
    @last_activation_date_cache_key = @current_user.last_activation_date_cache_key
    @license_cache_key = @current_user.license_cache_key
  end

  def fetch_and_handle_books
    cached_isbns = fetch_cached_data

    if cached_isbns
      isbns = cached_isbns
    else
      update_cache(@current_last_activation_date)

      licenses = fetch_licenses
      isbn_array = parse_licenses(licenses)

      if isbn_array.blank?
        isbns = []
      else
        isbns = Rails.cache.fetch(@license_cache_key, expires_in: CACHE_EXPIRATION) do
          isbn_array.map { |data| data[:vbid] if data[:kind] == "SCORM" && data[:type] == "online" }&.compact
        end
        handle_books(isbns, isbn_array)
      end
    end

    Book.where(vbid: isbns)
  end

  private

  # Fetch data from cache
  def fetch_cached_data
    cached_last_activation_date = Rails.cache.read(@last_activation_date_cache_key)
    cached_isbns = Rails.cache.read(@license_cache_key)
    @current_last_activation_date = fetch_last_activation_date

    if cached_last_activation_date.present? && cached_last_activation_date == @current_last_activation_date && cached_isbns.present?
      cached_isbns
    else
      nil
    end
  end

  # Fetch the last activation date from the user detail response
  def fetch_last_activation_date
    response = User.get_user_detail(@current_user)
    user_detail_data = Nokogiri::XML(response.body)
    user_detail_data.at_xpath("//last-activation-date")&.text
  end

  # Update the cache with new activation date and fetch license data
  def update_cache(current_last_activation_date)
    Rails.cache.delete(@last_activation_date_cache_key)
    Rails.cache.delete(@license_cache_key)
    Rails.cache.write(@last_activation_date_cache_key, current_last_activation_date, expires_in: CACHE_EXPIRATION)
  end

  # Fetch licenses from the API
  def fetch_licenses
    headers = {
      "X-VitalSource-API-Key" => @api_key,
      "X-VitalSource-Access-Token" => @access_token,
      "Content-Type" => "application/xml"
    }

    make_http_request(:get, @license_api, headers).body
  end

  # Parse the license response and extract required data
  def parse_licenses(response_body)
    doc = Nokogiri::XML(response_body)

    unless doc.xpath("//license").any?
      Rails.logger.error I18n.t("licenses.no_license_found")
      return nil
    end

    doc.xpath("//license").map do |license|
      {
        vbid: license.attribute("isbn")&.value,
        title: license.attribute("name")&.value,
        author: license.attribute("publisher")&.value,
        type: license.attribute("type")&.value,
        kind: license.attribute("kind")&.value
      }
    end
  end

  def handle_books(isbns, isbn_array)
    licensed_isbns = isbns&.compact
    existing_vbids = Book.where(vbid: licensed_isbns).pluck(:vbid).to_set
    licensed_isbns_array = isbn_array - isbn_array.reject { |data| (licensed_isbns.include?(data[:vbid]) && data[:type] == "online") }
    new_books = licensed_isbns_array.reject { |data| existing_vbids.include?(data[:vbid]) }

    Book.create_new_books(new_books) if new_books.any?
  end
end
