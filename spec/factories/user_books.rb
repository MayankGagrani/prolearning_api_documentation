# spec/factories/user_books.rb
FactoryBot.define do
  factory :user_book do
    user
    book
  end
end
