class AuthenticationService
  include HttpRequestHelper

  def initialize(cookies)
    @cookies = cookies
  end

  def authenticate
    token = extract_token
    return { user: nil, error: I18n.t("authentication.missing_token") } unless token

    decoded_token = decode_token(token)
    return { user: nil, error: I18n.t("authentication.invalid_token") } unless valid_token?(decoded_token)

    user_data = fetch_user_credentials(decoded_token["sub"])
    return { user: nil, error: I18n.t("authentication.invalid_credentials") } unless user_data

    user = User.manage_user(decoded_token["sub"], user_data[:email])
    return { user: nil, error: I18n.t("user.creation_error") } unless user

    user.access_token = user_data[:access_token]
    { user: user, error: nil }
  rescue StandardError => e
    { user: nil, error: e.message }
  end

  private

  def extract_token
    cookie_key = ENV["ALOHA_COOKIE"] || "_aloha_universal_dev"
    @cookies[cookie_key]
  end

  def decode_token(token)
    decoded_token = JWT.decode(token, nil, false)
    decoded_token.first
  rescue JWT::DecodeError, JWT::ExpiredSignature
    nil
  end

  def valid_token?(decoded_token)
    decoded_token && decoded_token["sub"] && decoded_token["exp"] > Time.now.to_i
  end

  def fetch_user_credentials(guid)
    url = "#{ENV['VST_BASE_API']}/credentials.xml"
    headers = {
      "X-VitalSource-API-Key" => ENV["API_KEY"],
      "Content-Type" => "application/xml"
    }
    body = "<?xml version=\"1.0\" encoding=\"UTF-8\"?><credentials><credential guid=\"#{guid}\" /></credentials>"

    response = make_http_request(:post, url, headers, body)

    if response.is_a?(Net::HTTPSuccess)
      parse_credentials(response.body)
    else
      nil
    end
  end

  def parse_credentials(response_body)
    xml_data = Nokogiri::XML(response_body)
    credential = xml_data.at_xpath("//credential")
    { access_token: credential["access-token"], email: credential["email"] }
  rescue Nokogiri::XML::SyntaxError
    nil
  end
end
