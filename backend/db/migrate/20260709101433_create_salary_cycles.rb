class CreateSalaryCycles < ActiveRecord::Migration[8.0]
  def change
    create_table :salary_cycles do |t|
      t.references :company,
                   null: false,
                   foreign_key: true

      t.date :from_date, null: false
      t.date :to_date, null: false

      t.references :department,
                   foreign_key: true

      t.string :status,
               null: false,
               default: "draft"

      t.datetime :generated_at

      t.references :created_by,
                   null: false,
                   foreign_key: {
                     to_table: :users
                   }

      t.timestamps
    end

    add_index :salary_cycles,
              [:company_id, :from_date, :to_date],
              name: "idx_salary_cycles_period"

    add_index :salary_cycles,
              [:company_id, :status]

    add_check_constraint :salary_cycles,
                         "from_date <= to_date",
                         name: "salary_cycles_valid_date_range"

    add_check_constraint :salary_cycles,
                         "status IN ('draft', 'finalized', 'paid', 'cancelled')",
                         name: "salary_cycles_status_check"
  end
end