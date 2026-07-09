class SalaryDetailAdvance < ApplicationRecord
  belongs_to :salary_detail
  belongs_to :salary_advance

  validates :amount_applied,    presence: true,
                                numericality: { greater_than: 0 }
  validates :salary_advance_id, uniqueness: { scope: :salary_detail_id }

  validate :advance_employee_matches_detail_employee
  validate :advance_company_matches_detail_company

  private

  def advance_employee_matches_detail_employee
    return if salary_advance.nil? || salary_detail.nil?

    errors.add(:salary_advance, "must belong to the same employee as the salary detail") if salary_advance.employee_id != salary_detail.employee_id
  end

  def advance_company_matches_detail_company
    return if salary_advance.nil? || salary_detail.nil? || salary_detail.salary_cycle.nil?

    errors.add(:salary_advance, "must belong to the same company as the salary detail") if salary_advance.company_id != salary_detail.salary_cycle.company_id
  end
end
