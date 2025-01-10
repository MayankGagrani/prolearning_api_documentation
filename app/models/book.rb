class Book < ApplicationRecord
  has_many :sections, dependent: :destroy
  has_many :user_books, dependent: :destroy
  has_many :users, through: :user_books
  validates :vbid, presence: true

  def self.create_new_books(new_books)
    Book.insert_all(new_books.map do |book_data|
      {
        vbid: book_data[:vbid],
        title: book_data[:title],
        author: book_data[:author],
        description: I18n.t('licenses.sample_description')
      }
    end)
  end
end
