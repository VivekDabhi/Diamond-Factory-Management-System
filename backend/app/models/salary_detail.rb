class SalaryDetail < ApplicationRecord
  belongs_to :salary_cycle
  belongs_to :employee

  has_many :salary_detail_advances, dependent: :destroy
  has_many :salary_payments,        dependent: :restrict_with_error

  validates :payment_status,   presence: true,
                               inclusion: { in: %w[pending partial paid] }
  validates :paid_amount,      numericality: { greater_than_or_equal_to: 0 }
  validates :remaining_amount, numericality: { greater_than_or_equal_to: 0 }
  validates :employee_id,      uniqueness: { scope: :salary_cycle_id }
  validates :gross_salary,     numericality: { greater_than_or_equal_to: 0 }
  validates :net_salary,       numericality: { greater_than_or_equal_to: 0 }
  validates :advance_amount,   numericality: { greater_than_or_equal_to: 0 }
  validates :bonus_amount,     numericality: { greater_than_or_equal_to: 0 }
  validates :deduction_amount, numericality: { greater_than_or_equal_to: 0 }
  validates :dharmado_amount,  numericality: { greater_than_or_equal_to: 0 }
  validates :total_pieces,     numericality: { only_integer: true, greater_than_or_equal_to: 0 }

  validate :employee_belongs_to_same_company_as_cycle
  validate :employee_belongs_to_cycle_department

  private

  def employee_belongs_to_same_company_as_cycle
    return if employee.nil? || salary_cycle.nil?

    errors.add(:employee, "must belong to the same company as the salary cycle") if employee.company_id != salary_cycle.company_id
  end

  def employee_belongs_to_cycle_department
    return if employee.nil? || salary_cycle.nil? || salary_cycle.department_id.nil?

    errors.add(:employee, "must belong to the salary cycle's department") if employee.department_id != salary_cycle.department_id
  end
end
