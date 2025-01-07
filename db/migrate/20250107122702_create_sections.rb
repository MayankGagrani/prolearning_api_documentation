class CreateSections < ActiveRecord::Migration[8.0]
  def change
    create_table :sections do |t|
      t.references :book, null: false, foreign_key: true
      t.string :section_title
      t.string :content_format
      t.integer :parent_section_id
      t.string :toc_id

      t.timestamps
    end
    add_index :sections, :parent_section_id
  end
end
