class AddRoleToUsers < ActiveRecord::Migration[8.1]
  def change
    add_column :users, :role, :string, null: false, default: "company_admin"

    add_check_constraint :users,
                         "role IN ('super_admin', 'company_admin', 'operator')",
                         name: "users_role_check"

    add_index :users, :role
  end
end
