# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.0].define(version: 2025_01_07_122857) do
  create_table "books", charset: "utf8mb4", collation: "utf8mb4_0900_ai_ci", force: :cascade do |t|
    t.string "vbid", null: false
    t.string "title"
    t.text "description"
    t.string "author"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["vbid"], name: "index_books_on_vbid", unique: true
  end

  create_table "sections", charset: "utf8mb4", collation: "utf8mb4_0900_ai_ci", force: :cascade do |t|
    t.bigint "book_id", null: false
    t.string "section_title"
    t.string "content_format"
    t.integer "parent_section_id"
    t.string "toc_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["book_id"], name: "index_sections_on_book_id"
    t.index ["parent_section_id"], name: "index_sections_on_parent_section_id"
  end

  create_table "user_activities", charset: "utf8mb4", collation: "utf8mb4_0900_ai_ci", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.bigint "section_id", null: false
    t.float "progress_percentage", default: 0.0
    t.float "score_value", default: 0.0
    t.string "completion_state"
    t.integer "time_spent_seconds"
    t.datetime "last_access_at"
    t.json "extra_activities"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["completion_state"], name: "index_user_activities_on_completion_state"
    t.index ["section_id"], name: "index_user_activities_on_section_id"
    t.index ["user_id", "section_id"], name: "unique_user_section", unique: true
    t.index ["user_id"], name: "index_user_activities_on_user_id"
  end

  create_table "user_books", charset: "utf8mb4", collation: "utf8mb4_0900_ai_ci", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.bigint "book_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["book_id"], name: "index_user_books_on_book_id"
    t.index ["user_id"], name: "index_user_books_on_user_id"
  end

  create_table "users", charset: "utf8mb4", collation: "utf8mb4_0900_ai_ci", force: :cascade do |t|
    t.string "guid", null: false
    t.string "email", null: false
    t.string "first_name"
    t.string "last_name"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["email"], name: "index_users_on_email", unique: true
    t.index ["guid"], name: "index_users_on_guid", unique: true
  end

  add_foreign_key "sections", "books"
  add_foreign_key "user_activities", "sections"
  add_foreign_key "user_activities", "users"
  add_foreign_key "user_books", "books"
  add_foreign_key "user_books", "users"
end
