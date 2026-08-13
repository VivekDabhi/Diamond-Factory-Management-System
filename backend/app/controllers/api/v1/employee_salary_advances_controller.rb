module Api
  module V1
    class EmployeeSalaryAdvancesController < BaseController
      before_action :set_employee

      # GET /api/v1/employees/:employee_id/salary_advances
      def index
        scope = current_company.salary_advances
                               .where(employee_id: @employee.id)
                               .includes(:created_by,
                                         employee: %i[department diamond_type])
        scope = apply_date_filters(scope)
        scope = apply_allocation_filter(scope)
        scope = scope.order(advance_date: :desc, created_at: :desc)

        pagy, advances = pagy(scope)
        render_success(
          data: {
            employee: employee_json(@employee),
            advances: advances.map { |a| advance_json(a) }
          },
          meta: pagy_metadata(pagy)
        )
      end

      # GET /api/v1/employees/:employee_id/salary_advances/summary
      def summary
        scope = current_company.salary_advances.where(employee_id: @employee.id)
        scope = apply_date_filters(scope)
        scope = apply_allocation_filter(scope)
        render_success(data: { employee: employee_json(@employee), **compute_summary(scope) })
      end

      # GET /api/v1/employees/:employee_id/salary_advances/print_summary
      def print_summary
        scope = current_company.salary_advances
                               .where(employee_id: @employee.id)
                               .includes(:created_by)
        scope = apply_date_filters(scope)
        scope = apply_allocation_filter(scope)
        scope = scope.order(advance_date: :desc)

        advances = scope.to_a
        ids      = advances.map(&:id)
        alloc    = ids.any? ? SalaryDetailAdvance.where(salary_advance_id: ids).group(:salary_advance_id).sum(:amount_applied) : {}

        render_success(data: {
          generated_at: Time.current,
          company: { name: current_company.name, name_gu: current_company.name_gu },
          employee: {
            employee_number: @employee.employee_number,
            name:            @employee.name,
            village:         @employee.village,
            department:      { name: @employee.department.name, name_gu: @employee.department.name_gu },
            diamond_type:    { name: @employee.diamond_type.name, name_gu: @employee.diamond_type.name_gu }
          },
          period: { from_date: params[:from_date], to_date: params[:to_date] },
          advances: advances.map { |a|
            alloc_amt = alloc[a.id].to_d
            amount    = BigDecimal(a.amount.to_s)
            {
              id:               a.id,
              advance_date:     a.advance_date,
              amount:           amount.to_s("F"),
              allocated_amount: alloc_amt.to_s("F"),
              remaining_amount: (amount - alloc_amt).to_s("F"),
              allocated:        alloc_amt > 0,
              notes:            a.notes
            }
          },
          summary: compute_summary_from_data(advances, alloc)
        })
      end

      private

      def set_employee
        @employee = find_company_record!(
          current_company.employees.includes(:department, :diamond_type),
          params[:employee_id]
        )
      end

      def apply_date_filters(scope)
        if params[:from_date].present?
          date = safe_parse_date(params[:from_date])
          return current_company.salary_advances.none unless date
          scope = scope.where("advance_date >= ?", date)
        end
        if params[:to_date].present?
          date = safe_parse_date(params[:to_date])
          return current_company.salary_advances.none unless date
          scope = scope.where("advance_date <= ?", date)
        end
        scope
      end

      def apply_allocation_filter(scope)
        case params[:allocation_status]
        when "allocated"
          scope.where("EXISTS (SELECT 1 FROM salary_detail_advances WHERE salary_detail_advances.salary_advance_id = salary_advances.id)")
        when "unallocated"
          scope.where("NOT EXISTS (SELECT 1 FROM salary_detail_advances WHERE salary_detail_advances.salary_advance_id = salary_advances.id)")
        else
          scope
        end
      end

      def compute_summary(scope)
        ids = scope.pluck(:id)
        return empty_summary if ids.empty?

        totals = SalaryAdvance.where(id: ids).pick(Arel.sql("COUNT(*), SUM(amount)"))
        total_count  = totals[0].to_i
        total_amount = totals[1].to_d

        alloc = SalaryDetailAdvance.where(salary_advance_id: ids).group(:salary_advance_id).sum(:amount_applied)
        allocated_count = alloc.keys.size
        allocated_amt   = alloc.values.sum(&:to_d)

        {
          total_advances_count:       total_count,
          total_advance_amount:       total_amount.to_s("F"),
          allocated_advances_count:   allocated_count,
          allocated_amount:           allocated_amt.to_s("F"),
          unallocated_advances_count: total_count - allocated_count,
          remaining_amount:           (total_amount - allocated_amt).to_s("F")
        }
      end

      def compute_summary_from_data(advances, alloc)
        total_count  = advances.size
        total_amount = advances.sum { |a| BigDecimal(a.amount.to_s) }
        allocated_count = alloc.keys.size
        allocated_amt   = alloc.values.sum(&:to_d)
        {
          total_advances_count:       total_count,
          total_advance_amount:       total_amount.to_s("F"),
          allocated_advances_count:   allocated_count,
          allocated_amount:           allocated_amt.to_s("F"),
          unallocated_advances_count: total_count - allocated_count,
          remaining_amount:           (total_amount - allocated_amt).to_s("F")
        }
      end

      def empty_summary
        {
          total_advances_count: 0, total_advance_amount: "0.00",
          allocated_advances_count: 0, allocated_amount: "0.00",
          unallocated_advances_count: 0, remaining_amount: "0.00"
        }
      end

      def advance_json(a)
        alloc_amt = a.salary_detail_advances.sum(:amount_applied).to_d
        is_alloc  = alloc_amt > 0
        amount    = BigDecimal(a.amount.to_s)
        {
          id:               a.id,
          amount:           amount.to_s("F"),
          advance_date:     a.advance_date,
          notes:            a.notes,
          allocated:        is_alloc,
          allocated_amount: alloc_amt.to_s("F"),
          remaining_amount: (amount - alloc_amt).to_s("F"),
          editable:         !is_alloc,
          created_by:       { id: a.created_by.id, name: a.created_by.name },
          created_at:       a.created_at,
          updated_at:       a.updated_at
        }
      end

      def employee_json(e)
        {
          id:              e.id,
          employee_number: e.employee_number,
          name:            e.name,
          village:         e.village,
          department:      { id: e.department.id, name: e.department.name, name_gu: e.department.name_gu },
          diamond_type:    { id: e.diamond_type.id, name: e.diamond_type.name, name_gu: e.diamond_type.name_gu }
        }
      end

      def safe_parse_date(value)
        Date.parse(value.to_s)
      rescue ArgumentError, TypeError
        render_error(code: "invalid_parameter", message: "Invalid date parameter", status: :bad_request)
        nil
      end
    end
  end
end
