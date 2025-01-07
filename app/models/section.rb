class Section < ApplicationRecord
  belongs_to :book
  has_many :user_activities, dependent: :destroy
  belongs_to :parent_section, class_name: 'Section', optional: true
  has_many :sub_sections, class_name: 'Section', foreign_key: 'parent_section_id', dependent: :destroy
end
