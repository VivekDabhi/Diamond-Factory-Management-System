class CompanySetting < ApplicationRecord
  belongs_to :company

  PAYMENT_METHODS = %w[cash bank upi].freeze
  CURRENCIES      = %w[INR USD].freeze
  DATE_FORMATS    = %w[DD/MM/YYYY MM/DD/YYYY YYYY-MM-DD].freeze

  validates :default_language,       presence: true,
                                     inclusion: { in: %w[gu en] }
  validates :dharmado_enabled,       inclusion: { in: [true, false] }
  validates :dharmado_rounding_base, presence: true,
                                     numericality: { only_integer: true, greater_than: 0 }
  validates :currency,               presence: true, inclusion: { in: CURRENCIES }
  validates :date_format,            presence: true, inclusion: { in: DATE_FORMATS }
  validates :timezone,               presence: true
  validates :financial_year_start,   presence: true,
                                     numericality: { only_integer: true, in: 1..12 }
  validates :financial_year_end,     presence: true,
                                     numericality: { only_integer: true, in: 1..12 }
  validates :default_payment_method, presence: true, inclusion: { in: PAYMENT_METHODS }
  validates :allow_partial_payments, inclusion: { in: [true, false] }
  validates :show_address,           inclusion: { in: [true, false] }
  validates :show_gst,               inclusion: { in: [true, false] }
  validates :items_per_page,         presence: true,
                                     numericality: { only_integer: true, greater_than: 0 }
  validates :company,                uniqueness: true
end
