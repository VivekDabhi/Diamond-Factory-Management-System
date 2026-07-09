class AddUniqueActiveDiamondRateIndex < ActiveRecord::Migration[8.0]
  def change
    add_index :diamond_rates,
              [:company_id, :department_id, :diamond_type_id],
              unique: true,
              where: "active = true",
              name: "idx_unique_active_diamond_rate"
  end
end