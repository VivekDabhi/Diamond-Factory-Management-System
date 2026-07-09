class CreateCompanySettings < ActiveRecord::Migration[8.0]
  def change
    create_table :company_settings do |t|
      t.references :company,
                   null: false,
                   foreign_key: true,
                   index: false

      t.string :default_language,
               null: false,
               default: "gu"

      t.boolean :dharmado_enabled,
                null: false,
                default: true

      t.integer :dharmado_rounding_base,
                null: false,
                default: 100

      t.timestamps
    end

    add_index :company_settings,
              :company_id,
              unique: true

    add_check_constraint :company_settings,
                         "default_language IN ('gu', 'en')",
                         name: "company_settings_language_check"

    add_check_constraint :company_settings,
                         "dharmado_rounding_base > 0",
                         name: "company_settings_positive_rounding_base"
  end
end