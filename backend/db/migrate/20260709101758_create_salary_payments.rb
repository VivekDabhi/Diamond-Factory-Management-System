class CreateSalaryPayments < ActiveRecord::Migration[8.0]
  def change
    create_table :salary_payments do |t|
      t.references :company,
                   null: false,
                   foreign_key: true

      t.references :salary_detail,
                   null: false,
                   foreign_key: true

      t.date :payment_date, null: false

      t.decimal :amount,
                precision: 14,
                scale: 2,
                null: false

      t.string :payment_method,
               null: false,
               default: "cash"

      t.text :notes

      t.references :created_by,
                   null: false,
                   foreign_key: {
                     to_table: :users
                   }

      t.timestamps
    end

    add_index :salary_payments,
              [:company_id, :payment_date]

    add_index :salary_payments,
              [:salary_detail_id, :payment_date]

    add_check_constraint :salary_payments,
                         "amount > 0",
                         name: "salary_payments_positive_amount"

    add_check_constraint :salary_payments,
                         "payment_method IN ('cash', 'bank')",
                         name: "salary_payments_method_check"
  end
end