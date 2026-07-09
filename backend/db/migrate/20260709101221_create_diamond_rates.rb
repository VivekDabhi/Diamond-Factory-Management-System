class CreateDiamondRates < ActiveRecord::Migration[8.0]
  def change
    create_table :diamond_rates do |t|
      t.references :company,
                   null: false,
                   foreign_key: true

      t.references :department,
                   null: false,
                   foreign_key: true

      t.references :diamond_type,
                   null: false,
                   foreign_key: true

      t.decimal :rate,
                precision: 12,
                scale: 4,
                null: false

      t.date :effective_from, null: false
      t.date :effective_to

      t.boolean :active,
                null: false,
                default: true

      t.timestamps
    end

    add_index :diamond_rates,
              [:company_id, :department_id, :diamond_type_id, :effective_from],
              unique: true,
              name: "idx_unique_diamond_rate_start"

    add_index :diamond_rates,
              [:company_id, :department_id, :diamond_type_id, :active],
              name: "idx_diamond_rates_lookup"

    add_check_constraint :diamond_rates,
                         "rate >= 0",
                         name: "diamond_rates_non_negative_rate"

    add_check_constraint :diamond_rates,
                         "effective_to IS NULL OR effective_to >= effective_from",
                         name: "diamond_rates_valid_date_range"
  end
end