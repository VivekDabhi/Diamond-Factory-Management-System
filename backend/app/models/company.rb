class Company < ApplicationRecord
  has_one  :company_setting,   dependent: :destroy
  has_many :users,             dependent: :restrict_with_error
  has_many :departments,       dependent: :restrict_with_error
  has_many :diamond_types,     dependent: :restrict_with_error
  has_many :employees,         dependent: :restrict_with_error
  has_many :diamond_rates,     dependent: :restrict_with_error
  has_many :daily_entries,     dependent: :restrict_with_error
  has_many :salary_advances,   dependent: :restrict_with_error
  has_many :salary_cycles,     dependent: :restrict_with_error
  has_many :salary_payments,   dependent: :restrict_with_error

  def salary_details_for_payment
    SalaryDetail.joins(:salary_cycle).where(salary_cycles: { company_id: id })
  end

  validates :name,       presence: true
  validates :name_gu,    presence: true
  validates :code,       presence: true
  validates :code,       uniqueness: true
  validates :active,     inclusion: { in: [true, false] }
  validates :owner_name, presence: true
  validates :mobile,     presence: true
  validates :city,       presence: true
  validates :state,      presence: true
end
