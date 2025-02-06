class ApplicationController < ActionController::Base
  include HttpRequestHelper
  before_action :authenticate_request
  # Disable CSRF for JSON requests
  protect_from_forgery unless: -> { request.format.json? }

  private

  def authenticate_request
    auth_service = AuthenticationService.new(cookies)
    result = auth_service.authenticate

    if result[:error]
      @current_user = nil
      render_unauthorized
    else
      @current_user = result[:user]
    end

  rescue StandardError
    @current_user = nil
    render_unauthorized
  end

  def render_unauthorized
    render json: { error: "Not Authorized" }, status: :unauthorized
  end
end
