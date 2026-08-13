module SalaryCycles
  class AdvanceAllocator
    # advances: ActiveRecord scope of SalaryAdvance for one employee, ordered advance_date ASC, id ASC
    # capacity: BigDecimal — maximum total that can be deducted
    # Returns array of { salary_advance: record, amount_applied: BigDecimal }
    def self.allocate(advances, capacity)
      remaining_capacity = BigDecimal(capacity.to_s)
      allocations = []

      advances.each do |adv|
        break if remaining_capacity <= 0

        already_applied = adv.salary_detail_advances.sum(:amount_applied).to_d
        advance_remaining = BigDecimal(adv.amount.to_s) - BigDecimal(already_applied.to_s)
        next if advance_remaining <= 0

        apply = [advance_remaining, remaining_capacity].min
        next if apply <= 0

        allocations << { salary_advance: adv, amount_applied: apply }
        remaining_capacity -= apply
      end

      allocations
    end
  end
end
