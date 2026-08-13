module SalaryCycles
  class GenerationService
    Result = Struct.new(:success?, :salary_cycle, :error_code, :error_message, keyword_init: true)

    def initialize(company:, current_user:, department_id:, from_date:, to_date:)
      @company       = company
      @current_user  = current_user
      @department_id = department_id
      @from_date     = from_date
      @to_date       = to_date
    end

    def call
      department = @company.departments.find_by(id: @department_id)
      return error("record_not_found", "Department not found") unless department

      from = parse_date(@from_date)
      return error("invalid_parameter", "Invalid from_date") unless from

      to = parse_date(@to_date)
      return error("invalid_parameter", "Invalid to_date") unless to

      return error("invalid_parameter", "to_date must be on or after from_date") if to < from

      salary_cycle = nil

      ActiveRecord::Base.transaction do
        # Lock existing cycles for this dept to prevent concurrent overlap race
        @company.salary_cycles
          .where.not(status: "cancelled")
          .where(department_id: department.id)
          .lock("FOR UPDATE")
          .load

        overlap = @company.salary_cycles
          .where.not(status: "cancelled")
          .where(department_id: department.id)
          .where("from_date <= ? AND to_date >= ?", to, from)
          .exists?

        if overlap
          raise OverlapError
        end

        results = Calculator.new(
          company:    @company,
          department: department,
          from_date:  from,
          to_date:    to
        ).calculate

        if results.empty?
          raise NoDataError
        end

        salary_cycle = @company.salary_cycles.create!(
          department:   department,
          from_date:    from,
          to_date:      to,
          status:       "draft",
          generated_at: Time.current,
          created_by:   @current_user
        )

        results.each do |r|
          detail = salary_cycle.salary_details.create!(
            employee:         r.employee,
            total_pieces:     r.total_pieces,
            gross_salary:     r.gross_salary,
            advance_amount:   r.advance_amount,
            bonus_amount:     r.bonus_amount,
            deduction_amount: r.deduction_amount,
            dharmado_amount:  r.dharmado_amount,
            net_salary:       [r.net_salary, BigDecimal("0")].max,
            payment_status:   "pending"
          )

          r.advance_allocations.each do |alloc|
            detail.salary_detail_advances.create!(
              salary_advance: alloc[:salary_advance],
              amount_applied: alloc[:amount_applied]
            )
          end
        end
      end

      Result.new(success?: true, salary_cycle: salary_cycle.reload)
    rescue OverlapError
      error("salary_period_overlap", "Salary period overlaps an existing salary cycle.")
    rescue NoDataError
      error("no_salary_data", "No eligible production data exists for the selected salary period.")
    rescue ActiveRecord::RecordInvalid => e
      error("validation_failed", e.message)
    end

    private

    class OverlapError < StandardError; end
    class NoDataError  < StandardError; end

    def parse_date(val)
      Date.parse(val.to_s)
    rescue ArgumentError, TypeError
      nil
    end

    def error(code, msg)
      Result.new(success?: false, error_code: code, error_message: msg)
    end
  end
end
