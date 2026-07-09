class SalaryAdvance < ApplicationRecord
  belongs_to :company
  belongs_to :employee
  belongs_to :created_by, class_name: "User"

  has_many :salary_detail_advances, dependent: :restrict_with_error

  validates :advance_date, presence: true
  validates :amount,       presence: true,
                           numericality: { greater_than: 0 }

  validate :employee_belongs_to_same_company
  validate :created_by_belongs_to_same_company

  private

  def employee_belongs_to_same_company
    return if employee.nil? || company_id.nil?

    errors.add(:employee, "must belong to the same company") if employee.company_id != company_id
  end

  def created_by_belongs_to_same_company
    return if created_by.nil? || company_id.nil?

    errors.add(:created_by, "must belong to the same company") if created_by.company_id != company_id
  end
end
