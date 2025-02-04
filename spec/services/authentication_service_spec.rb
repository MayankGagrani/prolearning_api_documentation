require 'rails_helper'

RSpec.describe AuthenticationService, type: :service do
  let(:cookies) { { "_aloha_universal_dev" => token } }
  let(:service) { described_class.new(cookies) }
  let(:token) { 'valid.jwt.token' }
  let(:decoded_token) { { 'sub' => '12345', 'exp' => (Time.now + 1.hour).to_i } }
  let(:user_data) { { email: 'test@example.com', access_token: 'some-access-token' } }
  let(:user) { create(:user, guid: '12345', email: 'test@example.com', access_token: nil) }

  before do
    allow(JWT).to receive(:decode).with(token, nil, false).and_return([ decoded_token ])
    allow(User).to receive(:manage_user).and_return(user)
    allow(service).to receive(:make_http_request).and_return(instance_double(Net::HTTPSuccess, body: '<credential access-token="some-access-token" email="test@example.com"/>'))
  end

  describe '#authenticate' do
    context 'when the token is missing' do
      let(:cookies) { {} }

      it 'returns an error' do
        result = service.authenticate
        expect(result[:user]).to be_nil
        expect(result[:error]).to eq(I18n.t("authentication.missing_token"))
      end
    end

    context 'when the token is invalid' do
      before do
        allow(JWT).to receive(:decode).and_raise(JWT::DecodeError)
      end

      it 'returns an error' do
        result = service.authenticate
        expect(result[:user]).to be_nil
        expect(result[:error]).to eq(I18n.t("authentication.invalid_token"))
      end
    end

    context 'when the token is expired' do
      let(:decoded_token) { { 'sub' => '12345', 'exp' => (Time.now - 1.hour).to_i } }

      it 'returns an error' do
        result = service.authenticate
        expect(result[:user]).to be_nil
        expect(result[:error]).to eq(I18n.t("authentication.invalid_token"))
      end
    end

    context 'when user credentials are invalid' do
      before do
        allow(service).to receive(:make_http_request).and_return(instance_double(Net::HTTPResponse, is_a?: false))
      end

      it 'returns an error' do
        result = service.authenticate
        expect(result[:user]).to be_nil
        expect(result[:error]).to eq(I18n.t("authentication.invalid_credentials"))
      end
    end

    context 'when an unexpected error occurs' do
      before do
        allow(service).to receive(:fetch_user_credentials).and_raise(StandardError, I18n.t("error.unexpected"))
      end

      it 'returns the error message' do
        result = service.authenticate
        expect(result[:user]).to be_nil
        expect(result[:error]).to eq(I18n.t("error.unexpected"))
      end
    end

    context 'when user credentials are valid' do
      before do
        allow(service).to receive(:make_http_request).and_return(
          instance_double(
            Net::HTTPResponse,
            is_a?: true,
            body: '<credential access-token="some-access-token" email="user@example.com"/>'
          )
        )
      end

      it 'parses the credentials' do
        result = service.authenticate
        expect(result[:user]).to eq(user)
        expect(result[:user].access_token).to eq(user_data[:access_token])
        expect(result[:error]).to be_nil
      end
    end

    context 'when authentication is successful' do
      before do
        allow(service).to receive(:make_http_request).and_return(
          instance_double(
            Net::HTTPResponse,
            is_a?: true,
            body: '<credential access-token="some-access-token" email="test@example.com"/>'
          )
        )
        allow(User).to receive(:manage_user).with(decoded_token['sub'], user_data[:email]).and_return(user)
      end

      it 'sets the access token on the user and returns the user' do
        result = service.authenticate
        expect(result[:user]).to eq(user)
        expect(result[:user].access_token).to eq(user_data[:access_token])
        expect(result[:error]).to be_nil
      end
    end
  end
end
