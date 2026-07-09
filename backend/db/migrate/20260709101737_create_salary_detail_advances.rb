class CreateSalaryDetailAdvances < ActiveRecord::Migration[8.0]
  def change
    create_table :salary_detail_advances do |t|
      t.references :salary_detail,
                   null: false,
                   foreign_key: true

      t.references :salary_advance,
                   null: false,
                   foreign_key: true

      t.decimal :amount_applied,
                precision: 14,
                scale: 2,
                null: false

      t.timestamps
    end

    add_index :salary_detail_advances,
              [:salary_detail_id, :salary_advance_id],
              unique: true,
              name: "idx_unique_salary_detail_advance"

    add_check_constraint :salary_detail_advances,
                         "amount_applied > 0",
                         name: "salary_detail_advances_positive_amount"
  end
end