class AddTocIdToSections < ActiveRecord::Migration[7.1]
  def change
    add_column :sections, :toc_id, :string
  end
end
