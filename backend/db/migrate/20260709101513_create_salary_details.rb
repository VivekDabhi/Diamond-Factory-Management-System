class CreateSalaryDetails < ActiveRecord::Migration[8.0]
  def change
    create_table :salary_details do |t|
      t.references :salary_cycle,
                   null: false,
                   foreign_key: true

      t.references :employee,
                   null: false,
                   foreign_key: true

      t.integer :total_pieces,
                null: false,
                default: 0

      t.decimal :gross_salary,
                precision: 14,
                scale: 2,
                null: false,
                default: 0

      t.decimal :advance_amount,
                precision: 14,
                scale: 2,
                null: false,
                default: 0

      t.decimal :dharmado_amount,
                precision: 14,
                scale: 2,
                null: false,
                default: 0

      t.decimal :bonus_amount,
                precision: 14,
                scale: 2,
                null: false,
                default: 0

      t.decimal :deduction_amount,
                precision: 14,
                scale: 2,
                null: false,
                default: 0

      t.decimal :net_salary,
                precision: 14,
                scale: 2,
                null: false,
                default: 0

      t.string :payment_status,
               null: false,
               default: "pending"

      t.timestamps
    end

    add_index :salary_details,
              [:salary_cycle_id, :employee_id],
              unique: true

    add_index :salary_details,
              [:employee_id, :payment_status],
              name: "idx_salary_details_employee_payment"

    add_check_constraint :salary_details,
                         "total_pieces >= 0",
                         name: "salary_details_non_negative_pieces"

    add_check_constraint :salary_details,
                         "gross_salary >= 0",
                         name: "salary_details_non_negative_gross"

    add_check_constraint :salary_details,
                         "advance_amount >= 0",
                         name: "salary_details_non_negative_advance"

    add_check_constraint :salary_details,
                         "dharmado_amount >= 0",
                         name: "salary_details_non_negative_dharmado"

    add_check_constraint :salary_details,
                         "bonus_amount >= 0",
                         name: "salary_details_non_negative_bonus"

    add_check_constraint :salary_details,
                         "deduction_amount >= 0",
                         name: "salary_details_non_negative_deduction"

    add_check_constraint :salary_details,
                         "net_salary >= 0",
                         name: "salary_details_non_negative_net_salary"

    add_check_constraint :salary_details,
                         "payment_status IN ('pending', 'partial', 'paid')",
                         name: "salary_details_payment_status_check"
  end
end