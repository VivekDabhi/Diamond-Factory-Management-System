class SalaryPayment < ApplicationRecord
  belongs_to :company
  belongs_to :salary_detail
  belongs_to :created_by, class_name: "User"

  validates :amount,         presence: true,
                             numericality: { greater_than: 0 }
  validates :payment_date,   presence: true
  validates :payment_method, presence: true,
                             inclusion: { in: %w[cash bank upi] }

  validate :salary_detail_belongs_to_same_company
  validate :created_by_belongs_to_same_company

  private

  def salary_detail_belongs_to_same_company
    return if salary_detail.nil? || salary_detail.salary_cycle.nil? || company_id.nil?

    errors.add(:salary_detail, "must belong to the same company") if salary_detail.salary_cycle.company_id != company_id
  end

  def created_by_belongs_to_same_company
    return if created_by.nil? || company_id.nil?

    errors.add(:created_by, "must belong to the same company") if created_by.company_id != company_id
  end
end
