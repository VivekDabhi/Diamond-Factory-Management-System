class CreateDailyEntryItems < ActiveRecord::Migration[8.0]
  def change
    create_table :daily_entry_items do |t|
      t.references :daily_entry,
                   null: false,
                   foreign_key: true

      t.references :employee,
                   null: false,
                   foreign_key: true

      t.integer :pieces, null: false

      t.decimal :rate,
                precision: 12,
                scale: 4,
                null: false

      t.decimal :amount,
                precision: 14,
                scale: 2,
                null: false

      t.text :notes

      t.timestamps
    end

    add_index :daily_entry_items,
              [:daily_entry_id, :employee_id],
              unique: true

    add_index :daily_entry_items,
              [:employee_id, :created_at]

    add_check_constraint :daily_entry_items,
                         "pieces >= 0",
                         name: "daily_entry_items_non_negative_pieces"

    add_check_constraint :daily_entry_items,
                         "rate >= 0",
                         name: "daily_entry_items_non_negative_rate"

    add_check_constraint :daily_entry_items,
                         "amount >= 0",
                         name: "daily_entry_items_non_negative_amount"
  end
end