class CreateDepartments < ActiveRecord::Migration[8.0]
  def change
    create_table :departments do |t|
      t.references :company,
                   null: false,
                   foreign_key: true

      t.string :name, null: false
      t.string :name_gu, null: false

      t.boolean :active,
                null: false,
                default: true

      t.timestamps
    end

    add_index :departments,
              [:company_id, :name],
              unique: true

    add_index :departments,
              [:company_id, :active]
  end
end