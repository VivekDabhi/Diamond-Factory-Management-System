class CreateDailyEntries < ActiveRecord::Migration[8.0]
  def change
    create_table :daily_entries do |t|
      t.references :company,
                   null: false,
                   foreign_key: true

      t.date :entry_date, null: false

      t.references :department,
                   null: false,
                   foreign_key: true

      t.references :diamond_type,
                   null: false,
                   foreign_key: true

      t.text :notes

      t.references :created_by,
                   null: false,
                   foreign_key: {
                     to_table: :users
                   }

      t.timestamps
    end

    add_index :daily_entries,
              [
                :company_id,
                :entry_date,
                :department_id,
                :diamond_type_id
              ],
              unique: true,
              name: "idx_unique_daily_entry_sheet"

    add_index :daily_entries,
              [:company_id, :entry_date],
              name: "idx_daily_entries_company_date"
  end
end