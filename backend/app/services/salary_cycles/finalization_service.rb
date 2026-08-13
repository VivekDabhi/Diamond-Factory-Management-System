module SalaryCycles
  class FinalizationService
    Result = Struct.new(:success?, :salary_cycle, :error_code, :error_message, keyword_init: true)

    EDITABLE_STATUSES = %w[draft].freeze

    def initialize(salary_cycle:)
      @salary_cycle = salary_cycle
    end

    def call
      ActiveRecord::Base.transaction do
        cycle = SalaryCycle.lock("FOR UPDATE").find(@salary_cycle.id)

        unless EDITABLE_STATUSES.include?(cycle.status)
          raise NotEditableError
        end

        details = cycle.salary_details.includes(:salary_detail_advances)

        if details.empty?
          raise NoDetailsError
        end

        # Invariant: no negative net salary
        details.each do |d|
          raise NegativeNetError if d.net_salary < 0
        end

        # Invariant: advance allocations do not exceed advance amounts
        details.each do |d|
          d.salary_detail_advances.each do |sda|
            adv = SalaryAdvance.find(sda.salary_advance_id)
            total_applied = SalaryDetailAdvance.where(salary_advance_id: adv.id).sum(:amount_applied).to_d
            raise AllocationExceedsError if total_applied > adv.amount.to_d
          end
        end

        cycle.update!(status: "finalized")
        @salary_cycle = cycle
      end

      Result.new(success?: true, salary_cycle: @salary_cycle.reload)
    rescue NotEditableError
      error("salary_cycle_not_editable", "Salary cycle is not in an editable state.")
    rescue NoDetailsError
      error("no_salary_data", "Salary cycle has no salary details.")
    rescue NegativeNetError
      error("invalid_salary_adjustment", "One or more salary details have a negative net salary.")
    rescue AllocationExceedsError
      error("advance_allocation_error", "Advance allocation exceeds advance amount.")
    rescue ActiveRecord::RecordInvalid => e
      error("validation_failed", e.message)
    end

    private

    class NotEditableError      < StandardError; end
    class NoDetailsError        < StandardError; end
    class NegativeNetError      < StandardError; end
    class AllocationExceedsError < StandardError; end

    def error(code, msg)
      Result.new(success?: false, error_code: code, error_message: msg)
    end
  end
end
