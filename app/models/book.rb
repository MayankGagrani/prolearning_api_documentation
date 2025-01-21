class Book < ApplicationRecord
  has_many :sections, dependent: :destroy
  has_many :user_books, dependent: :destroy
  has_many :users, through: :user_books
  validates :vbid, presence: true

  def create_sections_from_toc(toc_data)
    current_sections = self.sections.pluck(:toc_id)
    toc_data.each do |data|
      next if current_sections.include?(data[:toc_id])

      self.sections.create!(
        toc_id: data[:toc_id],
        content_format: data[:type]
      )
    end
  end
  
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
