module Api
  module V1
    class SalaryAdvancesController < BaseController
      before_action :set_advance, only: %i[show update]

      def index
        scope = build_scope(current_company.salary_advances)
                  .order(advance_date: :desc, created_at: :desc)
        pagy, advances = pagy(scope)
        render_success(data: advances.map { |a| advance_list_json(a) }, meta: pagy_metadata(pagy))
      end

      def summary
        scope = build_scope(current_company.salary_advances)
        render_success(data: compute_summary(scope))
      end

      def show
        render_success(data: advance_detail_json(@advance))
      end

      def create
        employee = current_company.employees.where(active: true)
                                  .find(params.dig(:salary_advance, :employee_id))
        advance = current_company.salary_advances.build(advance_create_params)
        advance.employee   = employee
        advance.created_by = current_user
        advance.save!
        advance = find_company_record!(
          current_company.salary_advances.includes(
            :employee, :created_by,
            employee: %i[department diamond_type],
            salary_detail_advances: { salary_detail: :salary_cycle }
          ),
          advance.id
        )
        render_success(data: advance_detail_json(advance), status: :created)
      end

      def update
        if allocated?(@advance)
          return render_error(
            code:    "salary_advance_allocated",
            message: "This salary advance has already been allocated to salary and cannot be modified.",
            status:  :unprocessable_entity
          )
        end
        @advance.update!(advance_update_params)
        render_success(data: advance_detail_json(@advance.reload))
      end

      private

      def set_advance
        @advance = find_company_record!(
          current_company.salary_advances.includes(
            :employee, :created_by,
            employee: %i[department diamond_type],
            salary_detail_advances: { salary_detail: :salary_cycle }
          ),
          params[:id]
        )
      end

      def advance_create_params
        params.require(:salary_advance).permit(:amount, :advance_date, :notes)
      end

      def advance_update_params
        params.require(:salary_advance).permit(:amount, :advance_date, :notes)
      end

      # ── Allocation helpers ──────────────────────────────────────────────────

      def allocated?(advance)
        advance.salary_detail_advances.loaded? ? advance.salary_detail_advances.any? : advance.salary_detail_advances.exists?
      end

      def allocated_amount(advance)
        if advance.salary_detail_advances.loaded?
          advance.salary_detail_advances.sum { |sda| d(sda.amount_applied) }
        else
          advance.salary_detail_advances.sum(:amount_applied).to_d
        end
      end

      # ── Scope building ──────────────────────────────────────────────────────

      def build_scope(base)
        scope = base.includes(:employee, :created_by, employee: %i[department diamond_type])
        scope = apply_date_filters(scope)
        scope = apply_association_filters(scope)
        scope = apply_allocation_filter(scope)
        apply_search(scope)
      end

      def apply_date_filters(scope)
        if params[:from_date].present?
          date = safe_parse_date(params[:from_date], :from_date)
          return current_company.salary_advances.none unless date
          scope = scope.where("advance_date >= ?", date)
        end
        if params[:to_date].present?
          date = safe_parse_date(params[:to_date], :to_date)
          return current_company.salary_advances.none unless date
          scope = scope.where("advance_date <= ?", date)
        end
        scope
      end

      def apply_association_filters(scope)
        if params[:employee_id].present?
          emp = current_company.employees.find_by(id: params[:employee_id])
          scope = emp ? scope.where(employee_id: emp.id) : scope.none
        end
        if params[:department_id].present?
          dept = current_company.departments.find_by(id: params[:department_id])
          scope = dept ? scope.joins(:employee).where(employees: { department_id: dept.id }) : scope.none
        end
        if params[:diamond_type_id].present?
          dt = current_company.diamond_types.find_by(id: params[:diamond_type_id])
          scope = dt ? scope.joins(:employee).where(employees: { diamond_type_id: dt.id }) : scope.none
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

      def apply_search(scope)
        return scope if params[:search].blank?
        term = "%#{ActiveRecord::Base.sanitize_sql_like(params[:search].strip)}%"
        scope.joins(:employee)
             .where("employees.employee_number ILIKE :t OR employees.name ILIKE :t OR employees.village ILIKE :t OR salary_advances.notes ILIKE :t", t: term)
             .distinct
      end

      # ── Summary ─────────────────────────────────────────────────────────────

      def compute_summary(scope)
        ids = scope.pluck(:id)
        return empty_summary if ids.empty?

        total_count  = SalaryAdvance.where(id: ids).count
        total_amount = SalaryAdvance.where(id: ids).sum(:amount).to_d

        alloc           = SalaryDetailAdvance.where(salary_advance_id: ids).group(:salary_advance_id).sum(:amount_applied)
        allocated_count = alloc.size
        allocated_amt   = alloc.values.sum { |v| d(v) }

        {
          total_advances_count:       total_count,
          total_advance_amount:       ds(total_amount),
          allocated_advances_count:   allocated_count,
          allocated_amount:           ds(allocated_amt),
          unallocated_advances_count: total_count - allocated_count,
          remaining_amount:           ds(total_amount - allocated_amt)
        }
      end

      def empty_summary
        {
          total_advances_count: 0, total_advance_amount: "0.00",
          allocated_advances_count: 0, allocated_amount: "0.00",
          unallocated_advances_count: 0, remaining_amount: "0.00"
        }
      end

      # ── JSON serializers ────────────────────────────────────────────────────

      def advance_list_json(a)
        alloc_amt = allocated_amount(a)
        is_alloc  = alloc_amt > 0
        {
          id:               a.id,
          amount:           ds(a.amount),
          advance_date:     a.advance_date,
          notes:            a.notes,
          employee:         employee_json(a.employee),
          department:       dept_json(a.employee.department),
          diamond_type:     dt_json(a.employee.diamond_type),
          created_by:       { id: a.created_by.id, name: a.created_by.name },
          allocated:        is_alloc,
          allocated_amount: ds(alloc_amt),
          remaining_amount: ds(d(a.amount) - alloc_amt),
          editable:         !is_alloc,
          created_at:       a.created_at,
          updated_at:       a.updated_at
        }
      end

      def advance_detail_json(a)
        alloc_amt = allocated_amount(a)
        is_alloc  = alloc_amt > 0
        sdas = a.salary_detail_advances.loaded? ? a.salary_detail_advances : a.salary_detail_advances.includes(salary_detail: :salary_cycle)
        {
          id:               a.id,
          amount:           ds(a.amount),
          advance_date:     a.advance_date,
          notes:            a.notes,
          employee:         employee_json(a.employee),
          department:       dept_json(a.employee.department),
          diamond_type:     dt_json(a.employee.diamond_type),
          created_by:       { id: a.created_by.id, name: a.created_by.name },
          allocated:        is_alloc,
          allocated_amount: ds(alloc_amt),
          remaining_amount: ds(d(a.amount) - alloc_amt),
          editable:         !is_alloc,
          allocations:      sdas.map { |sda| allocation_json(sda) },
          created_at:       a.created_at,
          updated_at:       a.updated_at
        }
      end

      def allocation_json(sda)
        cycle = sda.salary_detail&.salary_cycle
        {
          salary_detail_id: sda.salary_detail_id,
          amount_applied:   ds(sda.amount_applied),
          salary_cycle:     cycle ? { id: cycle.id, from_date: cycle.from_date, to_date: cycle.to_date, status: cycle.status } : nil
        }
      end

      def employee_json(e)
        { id: e.id, employee_number: e.employee_number, name: e.name, village: e.village }
      end

      def dept_json(dep)
        { id: dep.id, name: dep.name, name_gu: dep.name_gu }
      end

      def dt_json(dt)
        { id: dt.id, name: dt.name, name_gu: dt.name_gu }
      end

      # ── Decimal helpers ─────────────────────────────────────────────────────

      # Safe BigDecimal conversion regardless of whether value is String/BigDecimal/Float
      def d(value)
        return BigDecimal("0") if value.nil?
        BigDecimal(value.to_s)
      end

      # Decimal to fixed-point string
      def ds(value)
        d(value).to_s("F")
      end

      # ── Date helpers ────────────────────────────────────────────────────────

      def safe_parse_date(value, param_name)
        Date.parse(value.to_s)
      rescue ArgumentError, TypeError
        render_error(code: "invalid_parameter", message: "Invalid date for #{param_name}", status: :bad_request)
        nil
      end
    end
  end
end
