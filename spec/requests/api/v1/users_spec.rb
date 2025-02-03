require 'rails_helper'

RSpec.describe Api::V1::UsersController, type: :request do
  let(:user) { create(:user, first_name: nil, last_name: nil) }
  let!(:user_activities) { create_list(:user_activity, 5, user:) }

  describe 'POST /login' do
    context 'when the user is authenticated' do
      before do
        allow_any_instance_of(AuthenticationService).to receive(:authenticate).and_return({ user: user })
      end

      context 'and user details are missing' do
        it 'fetches and saves user details' do
          response_body = <<-XML
            <user>
              <first-name>John</first-name>
              <last-name>Doe</last-name>
            </user>
          XML
          allow(User).to receive(:get_user_detail).with(user).and_return(OpenStruct.new(body: response_body))

          post '/api/v1/login'

          user.reload
          expect(response).to have_http_status(:ok)
          data = JSON.parse(response.body)
          expect(data['user']['first_name']).to eq('John')
          expect(data['user']['last_name']).to eq('Doe')
          expect(data['message']).to eq(I18n.t('user.login_success'))
        end
      end

      context 'and user details are already present' do
        before do
          user.update(first_name: 'Jane', last_name: 'Smith')
        end

        it 'does not fetch user details' do
          expect(User).not_to receive(:get_user_detail)

          post '/api/v1/login'

          expect(response).to have_http_status(:ok)
          data = JSON.parse(response.body)
          expect(data['user']['first_name']).to eq('Jane')
          expect(data['user']['last_name']).to eq('Smith')
          expect(data['message']).to eq(I18n.t('user.login_success'))
        end
      end
    end

    context 'when an error occurs while fetching user details' do
      before do
        allow_any_instance_of(AuthenticationService).to receive(:authenticate).and_return({ user: user })
      end

      it 'logs the error and does not update the user' do
        allow(User).to receive(:get_user_detail).and_raise(StandardError.new('Something went wrong'))

        expect(Rails.logger).to receive(:error).with(/Something went wrong/)

        post '/api/v1/login'

        user.reload
        expect(user.first_name).to be_nil
        expect(user.last_name).to be_nil

        expect(response).to have_http_status(:ok)
        data = JSON.parse(response.body)
        expect(data['user']['first_name']).to be_nil
        expect(data['user']['last_name']).to be_nil
        expect(data['message']).to eq(I18n.t('user.login_success'))
      end
    end
  end

  describe 'DELETE /refresh_user_activity' do
    before do
      allow_any_instance_of(AuthenticationService).to receive(:authenticate).and_return({ user: user })
    end

    it 'destroys all user activities and returns a success message' do
      expect(user.user_activities.count).to eq(5)

      get '/api/v1/users/refresh_activity'
      expect(response).to have_http_status(:ok)
      data = JSON.parse(response.body)
      expect(data['message']).to eq(I18n.t('user_activities.activity_refreshed'))
      expect(user.user_activities.reload.count).to eq(0)
    end
  end

  describe 'DELETE /refresh_user_license_cache' do
    before do
      allow_any_instance_of(AuthenticationService).to receive(:authenticate).and_return({ user: user })
    end

    it 'clears the user license cache and returns a success message' do
      cache_key_1 = user.last_activation_date_cache_key
      cache_key_2 = user.license_cache_key
      Rails.cache.write(cache_key_1, 'some_activation_date')
      Rails.cache.write(cache_key_2, 'some_license_data')
      expect(Rails.cache.read(cache_key_1)).to eq('some_activation_date')
      expect(Rails.cache.read(cache_key_2)).to eq('some_license_data')

      get '/api/v1/users/refresh_license_cache'

      expect(response).to have_http_status(:ok)
      data = JSON.parse(response.body)
      expect(data['message']).to eq(I18n.t('licenses.refresh_cache'))
      expect(Rails.cache.read(cache_key_1)).to be_nil
      expect(Rails.cache.read(cache_key_2)).to be_nil
    end
  end

  describe 'GET /api/v1/users/user_id/progress for retrieving overall user activity progress' do
    let(:current_user) { create(:user) }
    let(:book) { create(:book) }
    let(:section) { create(:section, book: book) }
    before do
      allow_any_instance_of(AuthenticationService).to receive(:authenticate).and_return({ user: current_user })
    end
    it 'returns the overall progress of the user' do
      current_user.books << book
      user_activity = create(:user_activity, user: current_user, section: section, progress_percentage: 85)
      get "/api/v1/users/#{current_user.id}/progress"
      expect(response).to have_http_status(:ok)
      expect(JSON.parse(response.body)['overall_progress_percentage']).to eq(85)
    end
  end
end
