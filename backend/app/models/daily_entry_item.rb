class DailyEntryItem < ApplicationRecord
  belongs_to :daily_entry
  belongs_to :employee

  validates :pieces,      presence: true,
                          numericality: { only_integer: true, greater_than_or_equal_to: 0 }
  validates :rate,        presence: true,
                          numericality: { greater_than_or_equal_to: 0 }
  validates :amount,      presence: true,
                          numericality: { greater_than_or_equal_to: 0 }
  validates :employee_id, uniqueness: { scope: :daily_entry_id }

  validate :employee_belongs_to_same_company_as_entry
  validate :employee_belongs_to_same_department_as_entry
  validate :employee_belongs_to_same_diamond_type_as_entry

  private

  def employee_belongs_to_same_company_as_entry
    return if employee.nil? || daily_entry.nil?

    errors.add(:employee, "must belong to the same company as the daily entry") if employee.company_id != daily_entry.company_id
  end

  def employee_belongs_to_same_department_as_entry
    return if employee.nil? || daily_entry.nil?

    errors.add(:employee, "must belong to the same department as the daily entry") if employee.department_id != daily_entry.department_id
  end

  def employee_belongs_to_same_diamond_type_as_entry
    return if employee.nil? || daily_entry.nil?

    errors.add(:employee, "must have the same diamond type as the daily entry") if employee.diamond_type_id != daily_entry.diamond_type_id
  end
end
