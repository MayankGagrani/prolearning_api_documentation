class UpdateUsersTable < ActiveRecord::Migration[7.1]
  def change
    add_column :users, :guid, :string, null: false
    add_index :users, :guid, unique: true
  end
end
