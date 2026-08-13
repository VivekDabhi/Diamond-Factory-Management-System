# Shared historical DiamondRate lookup.
# Selects the rate whose effective period covers the given entry_date.
# If multiple records match (legacy data), prefers the greatest effective_from.
# Always tenant-scoped through the provided company association.
module DailyEntries
  module HistoricalRateLookup
    def find_applicable_rate(company, department_id, diamond_type_id, entry_date)
      company.diamond_rates
             .where(department_id:, diamond_type_id:)
             .where("effective_from <= ?", entry_date)
             .where("effective_to IS NULL OR effective_to >= ?", entry_date)
             .order(effective_from: :desc)
             .first
    end
  end
end
