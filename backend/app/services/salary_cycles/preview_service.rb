module SalaryCycles
  class PreviewService
    Result = Struct.new(:success?, :data, :error_code, :error_message, keyword_init: true)

    def initialize(company:, department_id:, from_date:, to_date:)
      @company       = company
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

      overlap = @company.salary_cycles
        .where.not(status: "cancelled")
        .where(department_id: department.id)
        .where("from_date <= ? AND to_date >= ?", to, from)
        .exists?

      if overlap
        return error("salary_period_overlap", "Salary period overlaps an existing salary cycle.")
      end

      results = Calculator.new(
        company:    @company,
        department: department,
        from_date:  from,
        to_date:    to
      ).calculate

      setting = @company.company_setting

      employees_data = results.map { |r| employee_preview(r) }

      summary = {
        employee_count:        employees_data.size,
        total_pieces:          employees_data.sum { |e| e[:total_pieces] },
        gross_salary:          ds(employees_data.sum { |e| d(e[:gross_salary]) }),
        proposed_advance_amount: ds(employees_data.sum { |e| d(e[:proposed_advance_amount]) }),
        bonus_amount:          ds(BigDecimal("0")),
        deduction_amount:      ds(BigDecimal("0")),
        dharmado_amount:       ds(employees_data.sum { |e| d(e[:dharmado_amount]) }),
        net_salary:            ds(employees_data.sum { |e| d(e[:net_salary]) })
      }

      warnings = []
      warnings << "no_production" if results.empty?

      Result.new(
        success?: true,
        data: {
          department:    { id: department.id, name: department.name, name_gu: department.name_gu },
          from_date:     from,
          to_date:       to,
          dharmado_config: {
            enabled:       setting&.dharmado_enabled,
            rounding_base: setting&.dharmado_rounding_base
          },
          employees:     employees_data,
          summary:       summary,
          warnings:      warnings
        }
      )
    end

    private

    def employee_preview(r)
      outstanding = r.advance_allocations.sum { |a| a[:amount_applied] } +
        # remaining unallocated after this cycle's proposed allocation
        BigDecimal("0") # outstanding is gross - proposed
      {
        employee: {
          id:              r.employee.id,
          employee_number: r.employee.employee_number,
          name:            r.employee.name,
          village:         r.employee.village
        },
        total_pieces:            r.total_pieces,
        gross_salary:            ds(r.gross_salary),
        proposed_advance_amount: ds(r.advance_amount),
        bonus_amount:            ds(r.bonus_amount),
        deduction_amount:        ds(r.deduction_amount),
        salary_before_dharmado:  ds(r.salary_before_dharmado),
        dharmado_amount:         ds(r.dharmado_amount),
        net_salary:              ds(r.net_salary),
        warnings:                r.warnings
      }
    end

    def parse_date(val)
      Date.parse(val.to_s)
    rescue ArgumentError, TypeError
      nil
    end

    def d(v)  = BigDecimal(v.to_s)
    def ds(v) = d(v).to_s("F")

    def error(code, msg)
      Result.new(success?: false, error_code: code, error_message: msg)
    end
  end
end
