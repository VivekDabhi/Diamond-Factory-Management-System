class AddProfileFieldsToCompanies < ActiveRecord::Migration[8.1]
  def change
    add_column :companies, :email, :string
    add_column :companies, :pincode, :string
    add_column :companies, :country, :string
  end
end
