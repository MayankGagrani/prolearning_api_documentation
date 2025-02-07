class AddUniqueIndexToUserActivities < ActiveRecord::Migration[6.0]
  def change
    add_index :user_activities, [ :user_id, :section_id ], unique: true, name: 'unique_user_section'
  end
end
