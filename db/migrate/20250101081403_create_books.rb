class CreateBooks < ActiveRecord::Migration[8.0]
  def change
    create_table :books do |t|
      t.string :vbid, null: false
      t.string :title
      t.text :description
      t.string :author

      t.timestamps
    end

    add_index :books, :vbid, unique: true
  end
end
