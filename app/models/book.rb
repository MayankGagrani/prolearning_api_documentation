class Book < ApplicationRecord
  has_many :sections, dependent: :destroy
  has_many :user_books, dependent: :destroy
  has_many :users, through: :user_books
  validates :vbid, presence: true
end
