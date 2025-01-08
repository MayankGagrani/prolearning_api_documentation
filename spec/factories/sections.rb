# spec/factories/sections.rb
FactoryBot.define do
  factory :section do
    book
    section_title { Faker::Book.genre }
    content_format { %w[scorm video audio text html].sample }
    parent_section_id { nil }
    toc_id { SecureRandom.hex(8) }

    trait :with_parent do
      association :parent_section, factory: :section
    end
  end
end
