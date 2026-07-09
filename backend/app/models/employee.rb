class Employee < ApplicationRecord
  belongs_to :company
  belongs_to :department
  belongs_to :diamond_type

  has_many :daily_entry_items, dependent: :restrict_with_error
  has_many :salary_advances,   dependent: :restrict_with_error
  has_many :salary_details,    dependent: :restrict_with_error

  validates :name,            presence: true
  validates :employee_number, presence: true
  validates :employee_number, uniqueness: { scope: :company_id }
  validates :active,          inclusion: { in: [true, false] }

  validate :department_belongs_to_same_company
  validate :diamond_type_belongs_to_same_company

  private

  def department_belongs_to_same_company
    return if department.nil? || company_id.nil?

    errors.add(:department, "must belong to the same company") if department.company_id != company_id
  end

  def diamond_type_belongs_to_same_company
    return if diamond_type.nil? || company_id.nil?

    errors.add(:diamond_type, "must belong to the same company") if diamond_type.company_id != company_id
  end
end
