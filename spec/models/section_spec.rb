require 'rails_helper'

RSpec.describe Section, type: :model do
  it { should belong_to(:book) }
  it { should have_many(:user_activities).dependent(:destroy) }
  it { should belong_to(:parent_section).class_name('Section').optional }
  it { should have_many(:sub_sections).class_name('Section').with_foreign_key('parent_section_id').dependent(:destroy) }
end
