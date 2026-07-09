class CreateEmployees < ActiveRecord::Migration[8.0]
  def change
    create_table :employees do |t|
      t.references :company,
                   null: false,
                   foreign_key: true

      t.string :employee_number, null: false
      t.string :name, null: false

      t.string :mobile_number
      t.string :village

      t.references :department,
                   null: false,
                   foreign_key: true

      t.references :diamond_type,
                   null: false,
                   foreign_key: true

      t.boolean :active,
                null: false,
                default: true

      t.timestamps
    end

    add_index :employees,
              [:company_id, :employee_number],
              unique: true

    add_index :employees,
              [:company_id, :active]

    add_index :employees,
              [:company_id, :department_id]

    add_index :employees,
              [:company_id, :diamond_type_id]
  end
end