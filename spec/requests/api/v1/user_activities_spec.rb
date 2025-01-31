require 'rails_helper'

RSpec.describe 'Api::V1::UserActivities', type: :request do
  let(:current_user) { create(:user) }
  let(:book) { create(:book) }
  let(:section) { create(:section, book: book) }
  before do
    allow_any_instance_of(AuthenticationService).to receive(:authenticate).and_return({ user: current_user })
  end

  describe 'POST /api/v1/user_activities for creating/updating a new user activity' do
    let(:valid_params) do
      {
        section_id: section.id,
        content_type: 'video',
        activity_data: { progress_percentage: 50 }
      }
    end

    context 'when valid data is provided' do
      it 'creates or updates the user activity' do
        post '/api/v1/user_activities', params: valid_params
        expect(response).to have_http_status(:created)
        expect(JSON.parse(response.body)['progress_percentage']).to eq(50)
      end
    end

    context 'when no update is required' do
      before do
        create(:user_activity, user: current_user, section: section, progress_percentage: 60)
      end

      it 'returns the existing activity' do
        post '/api/v1/user_activities', params: valid_params
        expect(response).to have_http_status(:ok)
      end
    end

    context 'when invalid content_type is provided' do
      it 'returns an error' do
        invalid_params = valid_params.merge(content_type: 'invalid_type')
        post '/api/v1/user_activities', params: invalid_params

        expect(response).to have_http_status(:unprocessable_entity)
        expect(JSON.parse(response.body)['error']).to eq(I18n.t('user_activities.invalid_content_type'))
      end
    end

    context 'when the user activity update fails' do
      it 'returns an error' do
        allow_any_instance_of(UserActivity).to receive(:update).and_return(false)
        post '/api/v1/user_activities', params: valid_params
        expect(response).to have_http_status(:unprocessable_entity)
      end
    end
  end

  describe 'GET /api/v1/user_activities/:section_id/progress for retrieving user section progress' do
    context 'when the section exists' do
      it 'returns the progress of the section' do
        create(:user_activity, user: current_user, section: section, progress_percentage: 75)
        get "/api/v1/user_activities/#{section.id}/progress"
        expect(response).to have_http_status(:ok)
        expect(JSON.parse(response.body)['progress_percentage']).to eq(75)
      end
    end

    context 'when the section does not exist' do
      it 'returns a not found error' do
        get "/api/v1/user_activities/000/progress"
        expect(response).to have_http_status(:not_found)
        expect(JSON.parse(response.body)['error']).to eq(I18n.t('section.section_not_found'))
      end
    end
  end

  describe 'GET /api/v1/user_activities/book_progress for retrieving user book progress' do
    context 'when the book exists' do
      it 'returns the progress of the book' do
        user_activity = create(:user_activity, user: current_user, section: section, progress_percentage: 80)
        get "/api/v1/user_activities/#{book.vbid}/book_progress", params: { vbid: book.vbid }
        expect(response).to have_http_status(:ok)
        expect(JSON.parse(response.body)['progress_percentage']).to eq(80)
      end
    end

    context 'when the book does not exist' do
      it 'returns a not found error' do
        get "/api/v1/user_activities/invalid/book_progress"
        expect(response).to have_http_status(:not_found)
        expect(JSON.parse(response.body)['error']).to eq(I18n.t('book.book_not_found'))
      end
    end
  end

  describe 'GET /api/v1/user_activities/progress for retrieving overall user activity progress' do
    it 'returns the overall progress of the user' do
      current_user.books << book
      user_activity = create(:user_activity, user: current_user, section: section, progress_percentage: 85)
      get "/api/v1/user_activities/progress"
      expect(response).to have_http_status(:ok)
      expect(JSON.parse(response.body)['overall_progress_percentage']).to eq(85)
    end
  end
end
