class User < ApplicationRecord
  belongs_to :company

  has_many :created_daily_entries,   class_name: "DailyEntry",    foreign_key: :created_by_id, dependent: :restrict_with_error
  has_many :created_salary_advances, class_name: "SalaryAdvance", foreign_key: :created_by_id, dependent: :restrict_with_error
  has_many :created_salary_cycles,   class_name: "SalaryCycle",   foreign_key: :created_by_id, dependent: :restrict_with_error
  has_many :created_salary_payments, class_name: "SalaryPayment", foreign_key: :created_by_id, dependent: :restrict_with_error

  has_secure_password

  validates :name,               presence: true
  validates :username,           presence: true
  validates :username,           uniqueness: { scope: :company_id }
  validates :preferred_language, presence: true,
                                 inclusion: { in: %w[gu en] }
  validates :active,             inclusion: { in: [true, false] }
  validates :password,           length: { minimum: 8 }, allow_nil: true
end
