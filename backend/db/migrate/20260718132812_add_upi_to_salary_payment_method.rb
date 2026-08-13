class AddUpiToSalaryPaymentMethod < ActiveRecord::Migration[8.0]
  def up
    remove_check_constraint :salary_payments,
                            name: "salary_payments_method_check"

    add_check_constraint :salary_payments,
                         "payment_method IN ('cash', 'bank', 'upi')",
                         name: "salary_payments_method_check"
  end

  def down
    remove_check_constraint :salary_payments,
                            name: "salary_payments_method_check"

    add_check_constraint :salary_payments,
                         "payment_method IN ('cash', 'bank')",
                         name: "salary_payments_method_check"
  end
end
