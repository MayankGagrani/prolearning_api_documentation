require 'rails_helper'

RSpec.describe User, type: :model do

  it { should have_many(:user_activities).dependent(:destroy) }
  it { should have_many(:sections).through(:user_activities) }
  it { should have_many(:user_books).dependent(:destroy) }
  it { should have_many(:books).through(:user_books) }
  
  describe '.manage_user' do
    let(:guid) { '12345' }
    let(:email) { 'test@example.com' }

    context 'when a user with the given guid exists' do
      let!(:existing_user) { User.create(email: email, guid: guid) }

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
    let(:user) { User.new(email: 'test@example.com', guid: '12345') }

    it 'allows setting and getting an access token' do
      user.access_token = 'some-token'
      expect(user.access_token).to eq('some-token')
    end
  end
end
