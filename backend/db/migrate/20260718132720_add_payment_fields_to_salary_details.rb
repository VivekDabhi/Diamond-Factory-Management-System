class AddPaymentFieldsToSalaryDetails < ActiveRecord::Migration[8.0]
  def change
    add_column :salary_details, :paid_amount,      :decimal, precision: 14, scale: 2, null: false, default: "0.0"
    add_column :salary_details, :remaining_amount, :decimal, precision: 14, scale: 2, null: false, default: "0.0"

    add_check_constraint :salary_details,
                         "paid_amount >= 0",
                         name: "salary_details_non_negative_paid_amount"

    add_check_constraint :salary_details,
                         "remaining_amount >= 0",
                         name: "salary_details_non_negative_remaining_amount"
  end
end
