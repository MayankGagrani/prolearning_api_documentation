module HttpRequestHelper
  def make_http_request(method, url, headers = {}, body = nil)
    uri = URI(url)

    https = Net::HTTP.new(uri.host, uri.port)
    https.use_ssl = true

    request = case method
              when :get
                Net::HTTP::Get.new(uri)
              when :post
                Net::HTTP::Post.new(uri)
              else
                raise ArgumentError, "Unsupported HTTP method: #{method}"
              end

    headers.each { |key, value| request[key] = value }
    request.body = body if body

    response = https.request(request)
    raise "API request failed with status #{response.code}" unless response.is_a?(Net::HTTPSuccess)

    response
  end
end
