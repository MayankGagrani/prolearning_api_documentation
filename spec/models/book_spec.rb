require 'rails_helper'

RSpec.describe Book, type: :model do
  subject { create(:book, vbid: 'ABC123') }

  it { should have_many(:sections).dependent(:destroy) }
  it { should have_many(:user_books).dependent(:destroy) }
  it { should have_many(:users).through(:user_books) }
  it { should validate_presence_of(:vbid) }

  describe '.create_new_books' do
    let(:new_books) do
      [
        attributes_for(:book, vbid: '12345', title: 'Book One', author: 'Author One'),
        attributes_for(:book, vbid: '67890', title: 'Book Two', author: 'Author Two')
      ]
    end

    before do
      # Mock I18n.t to return a specific description for the test
      allow(I18n).to receive(:t).with('licenses.sample_description').and_return('Sample description')
    end

    it 'creates new books in the database' do
      expect { Book.create_new_books(new_books) }.to change(Book, :count).by(2)
    end

    it 'correctly maps the attributes for each book' do
      Book.create_new_books(new_books)

      book1 = Book.find_by(vbid: '12345')
      book2 = Book.find_by(vbid: '67890')

      expect(book1).to be_present
      expect(book2).to be_present
      expect(book1.title).to eq('Book One')
      expect(book1.author).to eq('Author One')
      expect(book1.description).to eq('Sample description')

      expect(book2.title).to eq('Book Two')
      expect(book2.author).to eq('Author Two')
      expect(book2.description).to eq('Sample description')
    end

    it 'calls insert_all with correct parameters' do
      # We are mocking the insert_all method to ensure it gets called with the correct params
      expect(Book).to receive(:insert_all).with([
        {
          vbid: '12345',
          title: 'Book One',
          author: 'Author One',
          description: 'Sample description'
        },
        {
          vbid: '67890',
          title: 'Book Two',
          author: 'Author Two',
          description: 'Sample description'
        }
      ])

      Book.create_new_books(new_books)
    end
  end
end
