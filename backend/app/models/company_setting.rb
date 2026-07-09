class CompanySetting < ApplicationRecord
  belongs_to :company

  validates :default_language,       presence: true,
                                     inclusion: { in: %w[gu en] }
  validates :dharmado_enabled,       inclusion: { in: [true, false] }
  validates :dharmado_rounding_base, presence: true,
                                     numericality: { only_integer: true, greater_than: 0 }
  validates :company,                uniqueness: true
end
