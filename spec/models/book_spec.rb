require 'rails_helper'

RSpec.describe Book, type: :model do
  subject { create(:book, vbid: 'ABC123') }

  it { should have_many(:sections).dependent(:destroy) }
  it { should have_many(:user_books).dependent(:destroy) }
  it { should have_many(:users).through(:user_books) }
  it { should validate_presence_of(:vbid) }
end
