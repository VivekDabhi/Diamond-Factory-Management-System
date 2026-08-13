class AddRegistrationFieldsToCompanies < ActiveRecord::Migration[8.1]
  def change
    add_column :companies, :owner_name, :string
    add_column :companies, :mobile, :string
    add_column :companies, :address, :text
    add_column :companies, :city, :string
    add_column :companies, :state, :string
    add_column :companies, :gst_number, :string
  end
end
