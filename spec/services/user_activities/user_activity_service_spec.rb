require 'rails_helper'

RSpec.describe UserActivities::UserActivityService, type: :service do
  let(:user) { create(:user) }
  let(:book) { create(:book) }
  let(:sections) { create_list(:section, 3, book: book) }
  let!(:user_book) { create(:user_book, user: user, book: book) }
  let!(:user_activities) do
    sections.each_with_index.map do |section, index|
      create(:user_activity, user: user, section: section, progress_percentage: (index + 1) * 20)
    end
  end

  subject { described_class.new(user) }

  describe '#find_or_initialize_by_section' do
    it 'finds an existing user activity by section' do
      section_id = sections.first.id
      activity = subject.find_or_initialize_by_section(section_id)

      expect(activity.persisted?).to eq(true)
      expect(activity.section_id).to eq(section_id)
    end

    it 'initializes a new user activity if not found' do
      section_id = create(:section).id
      activity = subject.find_or_initialize_by_section(section_id)

      expect(activity.persisted?).to eq(false)
      expect(activity.section_id).to eq(section_id)
    end
  end

  describe '#activities_by_section' do
    it 'returns the correct user activity for a section' do
      section_id = sections.first.id
      activity = subject.activities_by_section(section_id)

      expect(activity).to be_present
      expect(activity.section_id).to eq(section_id)
    end

    it 'returns nil if no activity exists for the section' do
      section_id = create(:section).id
      activity = subject.activities_by_section(section_id)

      expect(activity).to be_nil
    end
  end

  describe '#activities_by_book' do
    it 'returns all user activities for a given book' do
      activities = subject.activities_by_book(book)

      expect(activities.count).to eq(3)
      expect(activities.map(&:section_id)).to match_array(sections.map(&:id))
    end

    it 'returns an empty array if the book has no sections' do
      empty_book = create(:book)
      activities = subject.activities_by_book(empty_book)

      expect(activities).to be_empty
    end
  end

  describe '#overall_progress' do
    it 'calculates the correct overall progress percentage' do
      expected_progress = (user_activities.sum(&:progress_percentage) / sections.count).to_f
      expect(subject.overall_progress).to eq(expected_progress.round(2))
    end

    it 'returns 0 if no sections exist' do
      new_user = create(:user)
      new_service = described_class.new(new_user)

      expect(new_service.overall_progress).to eq(0)
    end
  end

  describe '#calculate_book_progress' do
    it 'returns the correct progress details for a book' do
      progress_data = subject.calculate_book_progress(book)

      expect(progress_data[:total_sections]).to eq(sections.count)
      expect(progress_data[:progress_percentage]).to eq((user_activities.sum(&:progress_percentage) / sections.count).to_f.round(2))
      expect(progress_data[:user_activities].size).to eq(user_activities.size)
    end

    it 'returns zero progress for a book with no sections' do
      empty_book = create(:book)
      progress_data = subject.calculate_book_progress(empty_book)

      expect(progress_data[:total_sections]).to eq(0)
      expect(progress_data[:progress_percentage]).to eq(0)
      expect(progress_data[:user_activities]).to be_empty
    end
  end

  describe '#map_activity_params' do
  let(:valid_scorm_params) do
    {
      content_type: 'scorm',
      activity_data: {
        progress_percentage: 80,
        completion_state: 'in-progress',
        cmi_score_raw: 85,
        cmi_total_time: 300
      }
    }
  end

  let(:valid_media_params) do
    {
      content_type: 'video',
      activity_data: {
        progress_percentage: 60,
        completion_state: 'completed',
        score_value: 95,
        time_spent: 1800
      }
    }
  end

  let(:invalid_content_type_params) do
    { content_type: 'unknown' }
  end

  let(:missing_content_type_params) do
    { activity_data: { progress_percentage: 80, completion_state: 'in-progress' } }
  end

  it 'maps valid SCORM parameters correctly' do
    mapped_data = subject.map_activity_params(valid_scorm_params)

    expect(mapped_data[:progress_percentage]).to eq(80)
    expect(mapped_data[:completion_state]).to eq('in-progress')
    expect(mapped_data[:score_value]).to eq(85)
    expect(mapped_data[:time_spent_seconds]).to eq(300)
  end

  it 'maps valid media parameters (video, audio, text, html) correctly' do
    mapped_data = subject.map_activity_params(valid_media_params)

    expect(mapped_data[:progress_percentage]).to eq(60)
    expect(mapped_data[:completion_state]).to eq('completed')
    expect(mapped_data[:score_value]).to eq(95)
    expect(mapped_data[:time_spent_seconds]).to eq(1800)
  end

  it 'returns an error for invalid content type' do
    mapped_data = subject.map_activity_params(invalid_content_type_params)

    expect(mapped_data[:error]).to eq(I18n.t('user_activities.invalid_content_type'))
  end

  it 'returns an error when content type is missing' do
    mapped_data = subject.map_activity_params(missing_content_type_params)

    expect(mapped_data[:error]).to eq(I18n.t('user_activities.missing_content_type'))
  end
end

end
