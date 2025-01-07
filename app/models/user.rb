class User < ApplicationRecord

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
