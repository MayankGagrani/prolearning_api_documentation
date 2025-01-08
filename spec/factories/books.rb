# spec/factories/books.rb
FactoryBot.define do
  factory :book do
    vbid { SecureRandom.uuid }
    title { Faker::Book.title }
    description { Faker::Lorem.paragraph }
    author { Faker::Book.author }
  end
end
