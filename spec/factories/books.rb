FactoryBot.define do
  factory :book do
    vbid { SecureRandom.uuid }
    title { "Sample Book Title" }
    description { "This is a description of a sample book." }
    author { "Author Name" }
  end
end
