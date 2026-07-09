class DiamondRate < ApplicationRecord
  belongs_to :company
  belongs_to :department
  belongs_to :diamond_type

  validates :rate,           presence: true,
                             numericality: { greater_than_or_equal_to: 0 }
  validates :effective_from, presence: true
  validates :effective_from, uniqueness: { scope: %i[company_id department_id diamond_type_id] }
  validates :active,         inclusion: { in: [true, false] }

  validate :effective_to_on_or_after_effective_from
  validate :only_one_active_rate_per_scope, if: :active?
  validate :department_belongs_to_same_company
  validate :diamond_type_belongs_to_same_company

  private

  def effective_to_on_or_after_effective_from
    return if effective_to.blank? || effective_from.blank?

    errors.add(:effective_to, :greater_than_or_equal_to, count: effective_from) if effective_to < effective_from
  end

  def only_one_active_rate_per_scope
    scope = self.class.where(
      company_id: company_id,
      department_id: department_id,
      diamond_type_id: diamond_type_id,
      active: true
    )
    scope = scope.where.not(id: id) if persisted?

    errors.add(:active, :taken) if scope.exists?
  end

  def department_belongs_to_same_company
    return if department.nil? || company_id.nil?

    errors.add(:department, "must belong to the same company") if department.company_id != company_id
  end

  def diamond_type_belongs_to_same_company
    return if diamond_type.nil? || company_id.nil?

    errors.add(:diamond_type, "must belong to the same company") if diamond_type.company_id != company_id
  end
end
