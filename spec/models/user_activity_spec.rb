require 'rails_helper'

RSpec.describe UserActivity, type: :model do
  it { should belong_to(:user) }
  it { should belong_to(:section) }
end
