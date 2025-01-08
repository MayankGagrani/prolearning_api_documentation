# spec/factories/users.rb
FactoryBot.define do
  factory :user do
    guid { SecureRandom.uuid }
    email { Faker::Internet.unique.email }
    first_name { Faker::Name.first_name }
    last_name { Faker::Name.last_name }
  end
end
