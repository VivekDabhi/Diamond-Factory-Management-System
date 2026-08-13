class AddSettingsFieldsToCompanySettings < ActiveRecord::Migration[8.1]
  def change
    add_column :company_settings, :currency,                  :string,  default: "INR",   null: false
    add_column :company_settings, :date_format,               :string,  default: "DD/MM/YYYY", null: false
    add_column :company_settings, :timezone,                  :string,  default: "Asia/Kolkata", null: false
    add_column :company_settings, :financial_year_start,      :integer, default: 4,       null: false
    add_column :company_settings, :financial_year_end,        :integer, default: 3,       null: false
    add_column :company_settings, :default_payment_method,    :string,  default: "cash",  null: false
    add_column :company_settings, :allow_partial_payments,    :boolean, default: true,    null: false
    add_column :company_settings, :print_footer,              :text
    add_column :company_settings, :authorized_signature_name, :string
    add_column :company_settings, :signature_title,           :string
    add_column :company_settings, :show_address,              :boolean, default: true,    null: false
    add_column :company_settings, :show_gst,                  :boolean, default: true,    null: false
    add_column :company_settings, :items_per_page,            :integer, default: 25,      null: false
  end
end
