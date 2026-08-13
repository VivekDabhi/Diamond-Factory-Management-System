module SalaryCycles
  class Calculator
    EmployeeResult = Struct.new(
      :employee,
      :total_pieces,
      :gross_salary,
      :advance_allocations,   # array of { salary_advance:, amount_applied: }
      :advance_amount,
      :bonus_amount,
      :deduction_amount,
      :salary_before_dharmado,
      :dharmado_amount,
      :net_salary,
      :warnings,
      keyword_init: true
    )

    def initialize(company:, department:, from_date:, to_date:)
      @company    = company
      @department = department
      @from_date  = from_date
      @to_date    = to_date
      @setting    = company.company_setting
      @dharmado   = DharmadoCalculator.new(@setting)
    end

    # Returns array of EmployeeResult (read-only, no DB writes)
    def calculate
      production = fetch_production
      return [] if production.empty?

      # Preload advances for all employees in one query
      employee_ids = production.keys
      advances_by_employee = fetch_advances(employee_ids)

      production.map do |employee_id, data|
        employee      = data[:employee]
        total_pieces  = data[:total_pieces]
        gross_salary  = data[:gross_salary]
        warnings      = []

        # Advance allocation capacity = gross_salary (no adjustment at generation time)
        advances = advances_by_employee[employee_id] || []
        allocations = AdvanceAllocator.allocate(advances, gross_salary)
        advance_amount = allocations.sum { |a| a[:amount_applied] }

        outstanding = advances.sum { |adv|
          already = adv.salary_detail_advances.sum(:amount_applied).to_d
          BigDecimal(adv.amount.to_s) - BigDecimal(already.to_s)
        }
        if outstanding > gross_salary
          warnings << "outstanding_advance_exceeds_salary"
        end

        salary_before_dharmado = gross_salary - advance_amount
        dharmado_amount, net_salary = @dharmado.calculate(salary_before_dharmado)

        EmployeeResult.new(
          employee:               employee,
          total_pieces:           total_pieces,
          gross_salary:           gross_salary,
          advance_allocations:    allocations,
          advance_amount:         advance_amount,
          bonus_amount:           BigDecimal("0"),
          deduction_amount:       BigDecimal("0"),
          salary_before_dharmado: salary_before_dharmado,
          dharmado_amount:        dharmado_amount,
          net_salary:             net_salary,
          warnings:               warnings
        )
      end
    end

    private

    def fetch_production
      rows = DailyEntryItem
        .joins(:daily_entry)
        .where(
          daily_entries: {
            company_id:    @company.id,
            department_id: @department.id
          }
        )
        .where("daily_entries.entry_date >= ? AND daily_entries.entry_date <= ?", @from_date, @to_date)
        .joins(:employee)
        .select(
          "daily_entry_items.employee_id",
          "SUM(daily_entry_items.pieces) AS total_pieces",
          "SUM(daily_entry_items.amount) AS gross_salary"
        )
        .group("daily_entry_items.employee_id")

      return {} if rows.empty?

      emp_ids = rows.map(&:employee_id)
      employees = Employee.where(id: emp_ids).index_by(&:id)

      rows.each_with_object({}) do |row, h|
        emp = employees[row.employee_id]
        next unless emp
        h[row.employee_id] = {
          employee:     emp,
          total_pieces: row.total_pieces.to_i,
          gross_salary: BigDecimal(row.gross_salary.to_s)
        }
      end
    end

    def fetch_advances(employee_ids)
      advances = @company.salary_advances
        .where(employee_id: employee_ids)
        .where("advance_date <= ?", @to_date)
        .includes(:salary_detail_advances)
        .order(:advance_date, :id)

      # Filter to only those with remaining balance
      advances.group_by(&:employee_id).transform_values do |adv_list|
        adv_list.select do |adv|
          already = adv.salary_detail_advances.sum { |sda| BigDecimal(sda.amount_applied.to_s) }
          BigDecimal(adv.amount.to_s) - already > 0
        end
      end
    end
  end
end
