class BookSerializer < ActiveModel::Serializer
  attributes :id, :title, :vbid, :author, :description, :sections

  def sections
    object.sections
  end
end
