class AddColumnsToBooks < ActiveRecord::Migration[7.1]
  def change
    add_column :books, :title, :string
    add_column :books, :description, :text
    add_column :books, :author, :string
  end
end
