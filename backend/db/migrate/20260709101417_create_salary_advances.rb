class CreateSalaryAdvances < ActiveRecord::Migration[8.0]
  def change
    create_table :salary_advances do |t|
      t.references :company,
                   null: false,
                   foreign_key: true

      t.references :employee,
                   null: false,
                   foreign_key: true

      t.date :advance_date, null: false

      t.decimal :amount,
                precision: 14,
                scale: 2,
                null: false

      t.text :notes

      t.references :created_by,
                   null: false,
                   foreign_key: {
                     to_table: :users
                   }

      t.timestamps
    end

    add_index :salary_advances,
              [:company_id, :employee_id, :advance_date],
              name: "idx_salary_advances_lookup"

    add_check_constraint :salary_advances,
                         "amount > 0",
                         name: "salary_advances_positive_amount"
  end
end