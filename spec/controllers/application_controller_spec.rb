require 'rails_helper'

RSpec.describe ApplicationController, type: :controller do
  controller do
    # Define a simple action for testing
    def index
      render json: { message: 'Success' }, status: :ok
    end
  end

  let(:user) { User.create(email: 'test@example.com', guid: '12345') }
  let(:valid_token) { 'valid.jwt.token' }
  let(:invalid_token) { 'invalid.jwt.token' }
  let(:auth_service) { instance_double(AuthenticationService) }

  before do
    allow(AuthenticationService).to receive(:new).and_return(auth_service)
  end

  describe 'GET #index' do
    context 'when authentication is successful' do
      before do
        allow(auth_service).to receive(:authenticate).and_return({ user: user, error: nil })
        cookies[:_aloha_universal_dev] = valid_token # Use Rails cookies helper
        get :index
      end

      it 'sets the @current_user' do
        expect(assigns(:current_user)).to eq(user)
      end

      it 'returns a success response' do
        expect(response).to have_http_status(:ok)
        expect(JSON.parse(response.body)).to eq('message' => 'Success')
      end
    end

    context 'when authentication fails with missing token' do
      before do
        allow(auth_service).to receive(:authenticate).and_return({ user: nil, error: I18n.t("authentication.missing_token") })
        get :index
      end

      it 'does not set the @current_user' do
        expect(assigns(:current_user)).to be_nil
      end

      it 'returns an unauthorized response' do
        expect(response).to have_http_status(:unauthorized)
        expect(JSON.parse(response.body)).to eq('error' => 'Not Authorized')
      end
    end

    context 'when authentication fails with an invalid token' do
      before do
        allow(auth_service).to receive(:authenticate).and_return({ user: nil, error: I18n.t("authentication.invalid_token") })
        cookies[:_aloha_universal_dev] = invalid_token # Use Rails cookies helper
        get :index
      end

      it 'does not set the @current_user' do
        expect(assigns(:current_user)).to be_nil
      end

      it 'returns an unauthorized response' do
        expect(response).to have_http_status(:unauthorized)
        expect(JSON.parse(response.body)).to eq('error' => 'Not Authorized')
      end
    end

    context 'when authentication service raises an exception' do
      before do
        allow(auth_service).to receive(:authenticate).and_raise(StandardError, 'Something went wrong')
        get :index
      end

      it 'does not set the @current_user' do
        expect(assigns(:current_user)).to be_nil
      end

      it 'returns an unauthorized response' do
        expect(response).to have_http_status(:unauthorized)
        expect(JSON.parse(response.body)).to eq('error' => 'Not Authorized')
      end
    end
  end
end
