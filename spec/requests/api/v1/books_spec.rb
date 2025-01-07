require 'rails_helper'

RSpec.describe "Api::V1::Books", type: :request do
  describe "GET /index" do
    it "returns unauthorized when call without Aloha Cookie" do
      get "/api/v1/books"
      expect(response).to have_http_status(:unauthorized)
    end
  end
end
