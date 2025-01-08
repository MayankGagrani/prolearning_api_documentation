# spec/factories/user_activities.rb
FactoryBot.define do
  factory :user_activity do
    user
    section
    progress_percentage { rand(0.0..100.0) }
    score_value { rand(0.0..100.0) }
    completion_state { %w[in-progress completed].sample }
    time_spent_seconds { rand(0..3600) }
    last_access_at { Time.current }
    extra_activities { {} }
  end
end
