class DailyEntry < ApplicationRecord
  belongs_to :company
  belongs_to :department
  belongs_to :diamond_type
  belongs_to :created_by, class_name: "User"

  has_many :daily_entry_items, dependent: :destroy

  validates :entry_date, presence: true
  validates :entry_date, uniqueness: { scope: %i[company_id department_id diamond_type_id] }

  validate :department_belongs_to_same_company
  validate :diamond_type_belongs_to_same_company
  validate :created_by_belongs_to_same_company

  private

  def department_belongs_to_same_company
    return if department.nil? || company_id.nil?

    errors.add(:department, "must belong to the same company") if department.company_id != company_id
  end

  def diamond_type_belongs_to_same_company
    return if diamond_type.nil? || company_id.nil?

    errors.add(:diamond_type, "must belong to the same company") if diamond_type.company_id != company_id
  end

  def created_by_belongs_to_same_company
    return if created_by.nil? || company_id.nil?

    errors.add(:created_by, "must belong to the same company") if created_by.company_id != company_id
  end
end
