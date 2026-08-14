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

ActiveRecord::Schema[8.1].define(version: 2026_08_13_102628) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "pg_catalog.plpgsql"

  create_table "companies", force: :cascade do |t|
    t.boolean "active", default: true, null: false
    t.text "address"
    t.string "city"
    t.string "code", null: false
    t.string "country"
    t.datetime "created_at", null: false
    t.string "email"
    t.string "gst_number"
    t.string "mobile"
    t.string "name", null: false
    t.string "name_gu", null: false
    t.string "owner_name"
    t.string "pincode"
    t.string "state"
    t.datetime "updated_at", null: false
    t.index ["active"], name: "index_companies_on_active"
    t.index ["code"], name: "index_companies_on_code", unique: true
  end

  create_table "company_settings", force: :cascade do |t|
    t.boolean "allow_partial_payments", default: true, null: false
    t.string "authorized_signature_name"
    t.bigint "company_id", null: false
    t.datetime "created_at", null: false
    t.string "currency", default: "INR", null: false
    t.string "date_format", default: "DD/MM/YYYY", null: false
    t.string "default_language", default: "gu", null: false
    t.string "default_payment_method", default: "cash", null: false
    t.boolean "dharmado_enabled", default: true, null: false
    t.integer "dharmado_rounding_base", default: 100, null: false
    t.integer "financial_year_end", default: 3, null: false
    t.integer "financial_year_start", default: 4, null: false
    t.integer "items_per_page", default: 25, null: false
    t.text "print_footer"
    t.boolean "show_address", default: true, null: false
    t.boolean "show_gst", default: true, null: false
    t.string "signature_title"
    t.string "timezone", default: "Asia/Kolkata", null: false
    t.datetime "updated_at", null: false
    t.index ["company_id"], name: "index_company_settings_on_company_id", unique: true
    t.check_constraint "default_language::text = ANY (ARRAY['gu'::character varying::text, 'en'::character varying::text])", name: "company_settings_language_check"
    t.check_constraint "dharmado_rounding_base > 0", name: "company_settings_positive_rounding_base"
  end

  create_table "daily_entries", force: :cascade do |t|
    t.bigint "company_id", null: false
    t.datetime "created_at", null: false
    t.bigint "created_by_id", null: false
    t.bigint "department_id", null: false
    t.bigint "diamond_type_id", null: false
    t.date "entry_date", null: false
    t.text "notes"
    t.datetime "updated_at", null: false
    t.index ["company_id", "entry_date", "department_id", "diamond_type_id"], name: "idx_unique_daily_entry_sheet", unique: true
    t.index ["company_id", "entry_date"], name: "idx_daily_entries_company_date"
    t.index ["company_id"], name: "index_daily_entries_on_company_id"
    t.index ["created_by_id"], name: "index_daily_entries_on_created_by_id"
    t.index ["department_id"], name: "index_daily_entries_on_department_id"
    t.index ["diamond_type_id"], name: "index_daily_entries_on_diamond_type_id"
  end

  create_table "daily_entry_items", force: :cascade do |t|
    t.decimal "amount", precision: 14, scale: 2, null: false
    t.datetime "created_at", null: false
    t.bigint "daily_entry_id", null: false
    t.bigint "employee_id", null: false
    t.text "notes"
    t.integer "pieces", null: false
    t.decimal "rate", precision: 12, scale: 4, null: false
    t.datetime "updated_at", null: false
    t.index ["daily_entry_id", "employee_id"], name: "index_daily_entry_items_on_daily_entry_id_and_employee_id", unique: true
    t.index ["daily_entry_id"], name: "index_daily_entry_items_on_daily_entry_id"
    t.index ["employee_id", "created_at"], name: "index_daily_entry_items_on_employee_id_and_created_at"
    t.index ["employee_id"], name: "index_daily_entry_items_on_employee_id"
    t.check_constraint "amount >= 0::numeric", name: "daily_entry_items_non_negative_amount"
    t.check_constraint "pieces >= 0", name: "daily_entry_items_non_negative_pieces"
    t.check_constraint "rate >= 0::numeric", name: "daily_entry_items_non_negative_rate"
  end

  create_table "departments", force: :cascade do |t|
    t.boolean "active", default: true, null: false
    t.bigint "company_id", null: false
    t.datetime "created_at", null: false
    t.string "name", null: false
    t.string "name_gu", null: false
    t.datetime "updated_at", null: false
    t.index ["company_id", "active"], name: "index_departments_on_company_id_and_active"
    t.index ["company_id", "name"], name: "index_departments_on_company_id_and_name", unique: true
    t.index ["company_id"], name: "index_departments_on_company_id"
  end

  create_table "diamond_rates", force: :cascade do |t|
    t.boolean "active", default: true, null: false
    t.bigint "company_id", null: false
    t.datetime "created_at", null: false
    t.bigint "department_id", null: false
    t.bigint "diamond_type_id", null: false
    t.date "effective_from", null: false
    t.date "effective_to"
    t.decimal "rate", precision: 12, scale: 4, null: false
    t.datetime "updated_at", null: false
    t.index ["company_id", "department_id", "diamond_type_id", "active"], name: "idx_diamond_rates_lookup"
    t.index ["company_id", "department_id", "diamond_type_id", "effective_from"], name: "idx_unique_diamond_rate_start", unique: true
    t.index ["company_id", "department_id", "diamond_type_id"], name: "idx_unique_active_diamond_rate", unique: true, where: "(active = true)"
    t.index ["company_id"], name: "index_diamond_rates_on_company_id"
    t.index ["department_id"], name: "index_diamond_rates_on_department_id"
    t.index ["diamond_type_id"], name: "index_diamond_rates_on_diamond_type_id"
    t.check_constraint "effective_to IS NULL OR effective_to >= effective_from", name: "diamond_rates_valid_date_range"
    t.check_constraint "rate >= 0::numeric", name: "diamond_rates_non_negative_rate"
  end

  create_table "diamond_types", force: :cascade do |t|
    t.boolean "active", default: true, null: false
    t.bigint "company_id", null: false
    t.datetime "created_at", null: false
    t.string "name", null: false
    t.string "name_gu", null: false
    t.datetime "updated_at", null: false
    t.index ["company_id", "active"], name: "index_diamond_types_on_company_id_and_active"
    t.index ["company_id", "name"], name: "index_diamond_types_on_company_id_and_name", unique: true
    t.index ["company_id"], name: "index_diamond_types_on_company_id"
  end

  create_table "employees", force: :cascade do |t|
    t.boolean "active", default: true, null: false
    t.bigint "company_id", null: false
    t.datetime "created_at", null: false
    t.bigint "department_id", null: false
    t.bigint "diamond_type_id", null: false
    t.string "employee_number", null: false
    t.string "mobile_number"
    t.string "name", null: false
    t.datetime "updated_at", null: false
    t.string "village"
    t.index ["company_id", "active"], name: "index_employees_on_company_id_and_active"
    t.index ["company_id", "department_id"], name: "index_employees_on_company_id_and_department_id"
    t.index ["company_id", "diamond_type_id"], name: "index_employees_on_company_id_and_diamond_type_id"
    t.index ["company_id", "employee_number"], name: "index_employees_on_company_id_and_employee_number", unique: true
    t.index ["company_id"], name: "index_employees_on_company_id"
    t.index ["department_id"], name: "index_employees_on_department_id"
    t.index ["diamond_type_id"], name: "index_employees_on_diamond_type_id"
  end

  create_table "salary_advances", force: :cascade do |t|
    t.date "advance_date", null: false
    t.decimal "amount", precision: 14, scale: 2, null: false
    t.bigint "company_id", null: false
    t.datetime "created_at", null: false
    t.bigint "created_by_id", null: false
    t.bigint "employee_id", null: false
    t.text "notes"
    t.datetime "updated_at", null: false
    t.index ["company_id", "employee_id", "advance_date"], name: "idx_salary_advances_lookup"
    t.index ["company_id"], name: "index_salary_advances_on_company_id"
    t.index ["created_by_id"], name: "index_salary_advances_on_created_by_id"
    t.index ["employee_id"], name: "index_salary_advances_on_employee_id"
    t.check_constraint "amount > 0::numeric", name: "salary_advances_positive_amount"
  end

  create_table "salary_cycles", force: :cascade do |t|
    t.bigint "company_id", null: false
    t.datetime "created_at", null: false
    t.bigint "created_by_id", null: false
    t.bigint "department_id"
    t.date "from_date", null: false
    t.datetime "generated_at"
    t.string "status", default: "draft", null: false
    t.date "to_date", null: false
    t.datetime "updated_at", null: false
    t.index ["company_id", "from_date", "to_date"], name: "idx_salary_cycles_period"
    t.index ["company_id", "status"], name: "index_salary_cycles_on_company_id_and_status"
    t.index ["company_id"], name: "index_salary_cycles_on_company_id"
    t.index ["created_by_id"], name: "index_salary_cycles_on_created_by_id"
    t.index ["department_id"], name: "index_salary_cycles_on_department_id"
    t.check_constraint "from_date <= to_date", name: "salary_cycles_valid_date_range"
    t.check_constraint "status::text = ANY (ARRAY['draft'::character varying::text, 'finalized'::character varying::text, 'paid'::character varying::text, 'cancelled'::character varying::text])", name: "salary_cycles_status_check"
  end

  create_table "salary_detail_advances", force: :cascade do |t|
    t.decimal "amount_applied", precision: 14, scale: 2, null: false
    t.datetime "created_at", null: false
    t.bigint "salary_advance_id", null: false
    t.bigint "salary_detail_id", null: false
    t.datetime "updated_at", null: false
    t.index ["salary_advance_id"], name: "index_salary_detail_advances_on_salary_advance_id"
    t.index ["salary_detail_id", "salary_advance_id"], name: "idx_unique_salary_detail_advance", unique: true
    t.index ["salary_detail_id"], name: "index_salary_detail_advances_on_salary_detail_id"
    t.check_constraint "amount_applied > 0::numeric", name: "salary_detail_advances_positive_amount"
  end

  create_table "salary_details", force: :cascade do |t|
    t.decimal "advance_amount", precision: 14, scale: 2, default: "0.0", null: false
    t.decimal "bonus_amount", precision: 14, scale: 2, default: "0.0", null: false
    t.datetime "created_at", null: false
    t.decimal "deduction_amount", precision: 14, scale: 2, default: "0.0", null: false
    t.decimal "dharmado_amount", precision: 14, scale: 2, default: "0.0", null: false
    t.bigint "employee_id", null: false
    t.decimal "gross_salary", precision: 14, scale: 2, default: "0.0", null: false
    t.decimal "net_salary", precision: 14, scale: 2, default: "0.0", null: false
    t.decimal "paid_amount", precision: 14, scale: 2, default: "0.0", null: false
    t.string "payment_status", default: "pending", null: false
    t.decimal "remaining_amount", precision: 14, scale: 2, default: "0.0", null: false
    t.bigint "salary_cycle_id", null: false
    t.integer "total_pieces", default: 0, null: false
    t.datetime "updated_at", null: false
    t.index ["employee_id", "payment_status"], name: "idx_salary_details_employee_payment"
    t.index ["employee_id"], name: "index_salary_details_on_employee_id"
    t.index ["salary_cycle_id", "employee_id"], name: "index_salary_details_on_salary_cycle_id_and_employee_id", unique: true
    t.index ["salary_cycle_id"], name: "index_salary_details_on_salary_cycle_id"
    t.check_constraint "advance_amount >= 0::numeric", name: "salary_details_non_negative_advance"
    t.check_constraint "bonus_amount >= 0::numeric", name: "salary_details_non_negative_bonus"
    t.check_constraint "deduction_amount >= 0::numeric", name: "salary_details_non_negative_deduction"
    t.check_constraint "dharmado_amount >= 0::numeric", name: "salary_details_non_negative_dharmado"
    t.check_constraint "gross_salary >= 0::numeric", name: "salary_details_non_negative_gross"
    t.check_constraint "net_salary >= 0::numeric", name: "salary_details_non_negative_net_salary"
    t.check_constraint "paid_amount >= 0::numeric", name: "salary_details_non_negative_paid_amount"
    t.check_constraint "payment_status::text = ANY (ARRAY['pending'::character varying::text, 'partial'::character varying::text, 'paid'::character varying::text])", name: "salary_details_payment_status_check"
    t.check_constraint "remaining_amount >= 0::numeric", name: "salary_details_non_negative_remaining_amount"
    t.check_constraint "total_pieces >= 0", name: "salary_details_non_negative_pieces"
  end

  create_table "salary_payments", force: :cascade do |t|
    t.decimal "amount", precision: 14, scale: 2, null: false
    t.bigint "company_id", null: false
    t.datetime "created_at", null: false
    t.bigint "created_by_id", null: false
    t.text "notes"
    t.date "payment_date", null: false
    t.string "payment_method", default: "cash", null: false
    t.bigint "salary_detail_id", null: false
    t.datetime "updated_at", null: false
    t.index ["company_id", "payment_date"], name: "index_salary_payments_on_company_id_and_payment_date"
    t.index ["company_id"], name: "index_salary_payments_on_company_id"
    t.index ["created_by_id"], name: "index_salary_payments_on_created_by_id"
    t.index ["salary_detail_id", "payment_date"], name: "index_salary_payments_on_salary_detail_id_and_payment_date"
    t.index ["salary_detail_id"], name: "index_salary_payments_on_salary_detail_id"
    t.check_constraint "amount > 0::numeric", name: "salary_payments_positive_amount"
    t.check_constraint "payment_method::text = ANY (ARRAY['cash'::character varying, 'bank'::character varying, 'upi'::character varying]::text[])", name: "salary_payments_method_check"
  end

  create_table "users", force: :cascade do |t|
    t.boolean "active", default: true, null: false
    t.bigint "company_id", null: false
    t.datetime "created_at", null: false
    t.string "name", null: false
    t.string "password_digest", null: false
    t.string "preferred_language", default: "gu", null: false
    t.string "role", default: "company_admin", null: false
    t.datetime "updated_at", null: false
    t.string "username", null: false
    t.index ["company_id", "active"], name: "index_users_on_company_id_and_active"
    t.index ["company_id", "username"], name: "index_users_on_company_id_and_username", unique: true
    t.index ["company_id"], name: "index_users_on_company_id"
    t.index ["role"], name: "index_users_on_role"
    t.check_constraint "preferred_language::text = ANY (ARRAY['gu'::character varying::text, 'en'::character varying::text])", name: "users_preferred_language_check"
    t.check_constraint "role::text = ANY (ARRAY['super_admin'::character varying, 'company_admin'::character varying, 'operator'::character varying]::text[])", name: "users_role_check"
  end

  add_foreign_key "company_settings", "companies"
  add_foreign_key "daily_entries", "companies"
  add_foreign_key "daily_entries", "departments"
  add_foreign_key "daily_entries", "diamond_types"
  add_foreign_key "daily_entries", "users", column: "created_by_id"
  add_foreign_key "daily_entry_items", "daily_entries"
  add_foreign_key "daily_entry_items", "employees"
  add_foreign_key "departments", "companies"
  add_foreign_key "diamond_rates", "companies"
  add_foreign_key "diamond_rates", "departments"
  add_foreign_key "diamond_rates", "diamond_types"
  add_foreign_key "diamond_types", "companies"
  add_foreign_key "employees", "companies"
  add_foreign_key "employees", "departments"
  add_foreign_key "employees", "diamond_types"
  add_foreign_key "salary_advances", "companies"
  add_foreign_key "salary_advances", "employees"
  add_foreign_key "salary_advances", "users", column: "created_by_id"
  add_foreign_key "salary_cycles", "companies"
  add_foreign_key "salary_cycles", "departments"
  add_foreign_key "salary_cycles", "users", column: "created_by_id"
  add_foreign_key "salary_detail_advances", "salary_advances"
  add_foreign_key "salary_detail_advances", "salary_details"
  add_foreign_key "salary_details", "employees"
  add_foreign_key "salary_details", "salary_cycles"
  add_foreign_key "salary_payments", "companies"
  add_foreign_key "salary_payments", "salary_details"
  add_foreign_key "salary_payments", "users", column: "created_by_id"
  add_foreign_key "users", "companies"
end
