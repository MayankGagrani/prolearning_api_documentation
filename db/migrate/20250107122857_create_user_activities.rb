class CreateUserActivities < ActiveRecord::Migration[8.0]
  def change
    create_table :user_activities do |t|
      t.references :user, null: false, foreign_key: true
      t.references :section, null: false, foreign_key: true
      t.float :progress_percentage, default: 0.0
      t.float :score_value, default: 0.0
      t.string :completion_state
      t.integer :time_spent_seconds
      t.datetime :last_access_at
      t.json :extra_activities

      t.timestamps
    end
    add_index :user_activities, :completion_state
    add_index :user_activities, [ :user_id, :section_id ], unique: true, name: 'unique_user_section'
  end
end
