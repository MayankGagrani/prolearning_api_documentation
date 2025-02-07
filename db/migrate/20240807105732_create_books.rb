class CreateBooks < ActiveRecord::Migration[7.1]
  def change
    create_table :books do |t|
      t.string :name
      t.string :vbid, null: false
      t.index :vbid, unique: true

      t.timestamps
    end
  end
end
