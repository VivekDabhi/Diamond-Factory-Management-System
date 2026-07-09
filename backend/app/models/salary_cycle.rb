class SalaryCycle < ApplicationRecord
  belongs_to :company
  belongs_to :created_by, class_name: "User"
  belongs_to :department, optional: true

  has_many :salary_details, dependent: :restrict_with_error

  validates :from_date, presence: true
  validates :to_date,   presence: true
  validates :status,    presence: true,
                        inclusion: { in: %w[draft finalized paid cancelled] }

  validate :to_date_on_or_after_from_date
  validate :created_by_belongs_to_same_company
  validate :department_belongs_to_same_company

  private

  def to_date_on_or_after_from_date
    return if from_date.blank? || to_date.blank?

    errors.add(:to_date, :greater_than_or_equal_to, count: from_date) if to_date < from_date
  end

  def created_by_belongs_to_same_company
    return if created_by.nil? || company_id.nil?

    errors.add(:created_by, "must belong to the same company") if created_by.company_id != company_id
  end

  def department_belongs_to_same_company
    return if department.nil? || company_id.nil?

    errors.add(:department, "must belong to the same company") if department.company_id != company_id
  end
end
