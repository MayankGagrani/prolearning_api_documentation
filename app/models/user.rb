class User < ApplicationRecord

  has_many :user_activities, dependent: :destroy
  has_many :sections, through: :user_activities
  has_many :user_books, dependent: :destroy
  has_many :books, through: :user_books

  attr_accessor :access_token

  extend HttpRequestHelper

  def self.manage_user(guid, email)
    user = find_by(guid: guid)
    if user
      user
    else
      User.create(email: email, guid: guid)
    end
  end
end
