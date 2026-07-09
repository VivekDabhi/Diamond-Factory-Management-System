class Department < ApplicationRecord
  belongs_to :company

  has_many :employees,     dependent: :restrict_with_error
  has_many :diamond_rates, dependent: :restrict_with_error
  has_many :daily_entries, dependent: :restrict_with_error
  has_many :salary_cycles, dependent: :restrict_with_error

  validates :name,    presence: true
  validates :name_gu, presence: true
  validates :name,    uniqueness: { scope: :company_id }
  validates :active,  inclusion: { in: [true, false] }
end
