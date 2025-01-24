require 'rails_helper'

RSpec.describe User, type: :model do

  it { should have_many(:user_activities).dependent(:destroy) }
  it { should have_many(:sections).through(:user_activities) }
  it { should have_many(:user_books).dependent(:destroy) }
  it { should have_many(:books).through(:user_books) }
  
  describe '.manage_user' do
    let(:guid) { SecureRandom.uuid }
    let(:email) { Faker::Internet.email }

    context 'when a user with the given guid exists' do
      let!(:existing_user) { create(:user, email:, guid:) }

      it 'returns the existing user' do
        user = User.manage_user(guid, email)
        expect(user).to eq(existing_user)
      end

      it 'does not create a new user' do
        expect { User.manage_user(guid, email) }.not_to change(User, :count)
      end
    end

    context 'when no user with the given guid exists' do
      it 'creates a new user' do
        expect { User.manage_user(guid, email) }.to change(User, :count).by(1)
      end

      it 'returns the newly created user' do
        user = User.manage_user(guid, email)
        expect(user.guid).to eq(guid)
        expect(user.email).to eq(email)
      end
    end
  end

  describe '#access_token' do
    let(:user) { create(:user) }

    it 'allows setting and getting an access token' do
      user.access_token = 'some-token'
      expect(user.access_token).to eq('some-token')
    end
  end

  describe '.get_user_detail' do
    let(:user) { create(:user) }
    let(:api_url) { "#{ENV['VST_BASE_API']}/users/#{user.guid}" }
    let(:headers) do
      {
        "X-VitalSource-API-Key" => ENV['API_KEY'],
        "Content-Type" => "application/xml"
      }
    end

    context 'when the API request is successful' do
      it 'returns the response' do
        response = double('response', body: '<user><name>John Doe</name></user>')
        allow(User).to receive(:make_http_request).with(:get, api_url, headers).and_return(response)

        result = User.get_user_detail(user)

        expect(User).to have_received(:make_http_request).with(:get, api_url, headers)
        expect(result).to eq(response)
      end
    end

    context 'when the API request fails' do
      it 'raises an error' do
        allow(User).to receive(:make_http_request).with(:get, api_url, headers).and_raise(StandardError, 'API error')

        expect { User.get_user_detail(user) }.to raise_error(StandardError, 'API error')
      end
    end
  end

  describe '#license_cache_key' do
    let(:user) { create(:user) }

    it 'returns the correct license cache key' do
      expect(user.license_cache_key).to eq("user:#{user.id}:licensed_vbids")
    end
  end

  describe '#last_activation_date_cache_key' do
    let(:user) { create(:user) }

    it 'returns the correct last activation date cache key' do
      expect(user.last_activation_date_cache_key).to eq("user:#{user.id}:last_activation_date")
    end
  end
end
