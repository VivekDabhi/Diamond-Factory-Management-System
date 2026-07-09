class CreateUsers < ActiveRecord::Migration[8.0]
  def change
    create_table :users do |t|
      t.references :company,
                   null: false,
                   foreign_key: true

      t.string :name, null: false
      t.string :username, null: false
      t.string :password_digest, null: false

      t.string :preferred_language,
               null: false,
               default: "gu"

      t.boolean :active,
                null: false,
                default: true

      t.timestamps
    end

    add_index :users,
              [:company_id, :username],
              unique: true

    add_index :users,
              [:company_id, :active]

    add_check_constraint :users,
                         "preferred_language IN ('gu', 'en')",
                         name: "users_preferred_language_check"
  end
end