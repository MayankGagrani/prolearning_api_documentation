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

  def self.get_user_detail(user)
    api_url = "#{ENV['VST_BASE_API']}/users/#{user.guid}"
    headers = { "X-VitalSource-API-Key" => ENV['API_KEY'], "Content-Type" => "application/xml" }
    make_http_request(:get, api_url, headers)
  end

  def license_cache_key
    "user:#{self.id}:licensed_vbids"
  end

  def last_activation_date_cache_key
    "user:#{self.id}:last_activation_date"
  end
end
