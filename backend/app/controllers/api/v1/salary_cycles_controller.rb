module Api
  module V1
    class SalaryCyclesController < BaseController
      before_action :set_cycle, only: %i[show finalize print_summary]

      EDITABLE_STATUSES   = %w[draft].freeze
      FINALIZABLE_STATUSES = %w[draft].freeze

      # GET /api/v1/salary_cycles
      def index
        scope = current_company.salary_cycles
                               .includes(:department, :created_by)

        scope = apply_filters(scope)
        scope = scope.order(to_date: :desc, created_at: :desc)

        pagy, cycles = pagy(scope)

        # Aggregate salary_details totals in one query
        cycle_ids = cycles.map(&:id)
        agg = aggregate_details(cycle_ids)

        render_success(
          data: cycles.map { |c| cycle_list_json(c, agg[c.id] || empty_agg) },
          meta: pagy_metadata(pagy)
        )
      end

      # GET /api/v1/salary_cycles/:id
      def show
        render_success(data: cycle_detail_json(@cycle))
      end

      # POST /api/v1/salary_cycles/preview
      def preview
        p = preview_params
        result = SalaryCycles::PreviewService.new(
          company:       current_company,
          department_id: p[:department_id],
          from_date:     p[:from_date],
          to_date:       p[:to_date]
        ).call

        if result.success?
          render_success(data: result.data)
        else
          render_error(
            code:    result.error_code,
            message: result.error_message,
            status:  error_status(result.error_code)
          )
        end
      end

      # POST /api/v1/salary_cycles
      def create
        p = cycle_create_params
        result = SalaryCycles::GenerationService.new(
          company:       current_company,
          current_user:  current_user,
          department_id: p[:department_id],
          from_date:     p[:from_date],
          to_date:       p[:to_date]
        ).call

        if result.success?
          cycle = result.salary_cycle
          cycle = current_company.salary_cycles
            .includes(:department, :created_by, salary_details: [:employee, :salary_detail_advances])
            .find(cycle.id)
          render_success(data: cycle_detail_json(cycle), status: :created)
        else
          render_error(
            code:    result.error_code,
            message: result.error_message,
            status:  error_status(result.error_code)
          )
        end
      end

      # POST /api/v1/salary_cycles/:id/finalize
      def finalize
        result = SalaryCycles::FinalizationService.new(salary_cycle: @cycle).call

        if result.success?
          cycle = current_company.salary_cycles
            .includes(:department, :created_by, salary_details: [:employee, :salary_detail_advances])
            .find(result.salary_cycle.id)
          render_success(data: cycle_detail_json(cycle))
        else
          render_error(
            code:    result.error_code,
            message: result.error_message,
            status:  error_status(result.error_code)
          )
        end
      end

      # GET /api/v1/salary_cycles/:id/print_summary
      def print_summary
        setting = current_company.company_setting
        details = @cycle.salary_details
          .includes(:employee, :salary_detail_advances)
          .joins(:employee)
          .order("employees.employee_number")

        agg = details.reduce({ pieces: 0, gross: d(0), advance: d(0), bonus: d(0), deduction: d(0), dharmado: d(0), net: d(0) }) do |acc, det|
          {
            pieces:    acc[:pieces]    + det.total_pieces,
            gross:     acc[:gross]     + d(det.gross_salary),
            advance:   acc[:advance]   + d(det.advance_amount),
            bonus:     acc[:bonus]     + d(det.bonus_amount),
            deduction: acc[:deduction] + d(det.deduction_amount),
            dharmado:  acc[:dharmado]  + d(det.dharmado_amount),
            net:       acc[:net]       + d(det.net_salary)
          }
        end

        render_success(data: {
          print_generated_at: Time.current,
          company: {
            name:    current_company.name,
            name_gu: current_company.name_gu
          },
          salary_cycle: {
            id:           @cycle.id,
            from_date:    @cycle.from_date,
            to_date:      @cycle.to_date,
            status:       @cycle.status,
            generated_at: @cycle.generated_at,
            department:   dept_json(@cycle.department),
            created_by:   { id: @cycle.created_by.id, name: @cycle.created_by.name }
          },
          dharmado_config: {
            enabled:       setting&.dharmado_enabled,
            rounding_base: setting&.dharmado_rounding_base
          },
          salary_details: details.map { |det| print_detail_json(det) },
          summary: {
            employee_count: details.size,
            total_pieces:   agg[:pieces],
            gross_salary:   ds(agg[:gross]),
            advance_amount: ds(agg[:advance]),
            bonus_amount:   ds(agg[:bonus]),
            deduction_amount: ds(agg[:deduction]),
            dharmado_amount: ds(agg[:dharmado]),
            net_salary:     ds(agg[:net])
          }
        })
      end

      private

      def set_cycle
        @cycle = find_company_record!(
          current_company.salary_cycles.includes(:department, :created_by),
          params[:id]
        )
      end

      def preview_params
        params.require(:salary_cycle).permit(:department_id, :from_date, :to_date)
      end

      def cycle_create_params
        params.require(:salary_cycle).permit(:department_id, :from_date, :to_date)
      end

      # ── Filters ─────────────────────────────────────────────────────────────

      def apply_filters(scope)
        if params[:from_date].present?
          d = safe_parse_date(params[:from_date])
          scope = d ? scope.where("to_date >= ?", d) : scope.none
        end
        if params[:to_date].present?
          d = safe_parse_date(params[:to_date])
          scope = d ? scope.where("from_date <= ?", d) : scope.none
        end
        if params[:department_id].present?
          dept = current_company.departments.find_by(id: params[:department_id])
          scope = dept ? scope.where(department_id: dept.id) : scope.none
        end
        if params[:status].present?
          allowed = %w[draft finalized paid cancelled]
          scope = allowed.include?(params[:status]) ? scope.where(status: params[:status]) : scope.none
        end
        scope
      end

      # ── Aggregates ───────────────────────────────────────────────────────────

      def aggregate_details(cycle_ids)
        return {} if cycle_ids.empty?

        rows = SalaryDetail
          .where(salary_cycle_id: cycle_ids)
          .group(:salary_cycle_id)
          .select(
            :salary_cycle_id,
            "COUNT(*) AS employee_count",
            "SUM(total_pieces) AS total_pieces",
            "SUM(gross_salary) AS gross_salary",
            "SUM(advance_amount) AS advance_amount",
            "SUM(bonus_amount) AS bonus_amount",
            "SUM(deduction_amount) AS deduction_amount",
            "SUM(dharmado_amount) AS dharmado_amount",
            "SUM(net_salary) AS net_salary"
          )

        rows.each_with_object({}) do |row, h|
          h[row.salary_cycle_id] = {
            employee_count:   row.employee_count.to_i,
            total_pieces:     row.total_pieces.to_i,
            gross_salary:     ds(row.gross_salary),
            advance_amount:   ds(row.advance_amount),
            bonus_amount:     ds(row.bonus_amount),
            deduction_amount: ds(row.deduction_amount),
            dharmado_amount:  ds(row.dharmado_amount),
            net_salary:       ds(row.net_salary)
          }
        end
      end

      def empty_agg
        {
          employee_count: 0, total_pieces: 0,
          gross_salary: "0.0", advance_amount: "0.0",
          bonus_amount: "0.0", deduction_amount: "0.0",
          dharmado_amount: "0.0", net_salary: "0.0"
        }
      end

      # ── JSON serializers ─────────────────────────────────────────────────────

      def cycle_list_json(c, agg)
        {
          id:           c.id,
          from_date:    c.from_date,
          to_date:      c.to_date,
          status:       c.status,
          generated_at: c.generated_at,
          department:   dept_json(c.department),
          created_by:   { id: c.created_by.id, name: c.created_by.name },
          employee_count:   agg[:employee_count],
          total_pieces:     agg[:total_pieces],
          gross_salary:     agg[:gross_salary],
          advance_amount:   agg[:advance_amount],
          bonus_amount:     agg[:bonus_amount],
          deduction_amount: agg[:deduction_amount],
          dharmado_amount:  agg[:dharmado_amount],
          net_salary:       agg[:net_salary],
          editable:         EDITABLE_STATUSES.include?(c.status),
          finalizable:      FINALIZABLE_STATUSES.include?(c.status),
          created_at:       c.created_at,
          updated_at:       c.updated_at
        }
      end

      def cycle_detail_json(c)
        details = c.salary_details.loaded? ? c.salary_details : c.salary_details.includes(:employee, :salary_detail_advances)
        details_sorted = details.sort_by { |d| d.employee.employee_number rescue "" }

        agg = details_sorted.reduce({ count: 0, pieces: 0, gross: d(0), advance: d(0), bonus: d(0), deduction: d(0), dharmado: d(0), net: d(0) }) do |acc, det|
          {
            count:     acc[:count]     + 1,
            pieces:    acc[:pieces]    + det.total_pieces,
            gross:     acc[:gross]     + d(det.gross_salary),
            advance:   acc[:advance]   + d(det.advance_amount),
            bonus:     acc[:bonus]     + d(det.bonus_amount),
            deduction: acc[:deduction] + d(det.deduction_amount),
            dharmado:  acc[:dharmado]  + d(det.dharmado_amount),
            net:       acc[:net]       + d(det.net_salary)
          }
        end

        {
          id:           c.id,
          from_date:    c.from_date,
          to_date:      c.to_date,
          status:       c.status,
          generated_at: c.generated_at,
          department:   dept_json(c.department),
          created_by:   { id: c.created_by.id, name: c.created_by.name },
          editable:     EDITABLE_STATUSES.include?(c.status),
          finalizable:  FINALIZABLE_STATUSES.include?(c.status),
          summary: {
            employee_count:   agg[:count],
            total_pieces:     agg[:pieces],
            gross_salary:     ds(agg[:gross]),
            advance_amount:   ds(agg[:advance]),
            bonus_amount:     ds(agg[:bonus]),
            deduction_amount: ds(agg[:deduction]),
            dharmado_amount:  ds(agg[:dharmado]),
            net_salary:       ds(agg[:net])
          },
          salary_details: details_sorted.map { |det| detail_json(det) },
          created_at:     c.created_at,
          updated_at:     c.updated_at
        }
      end

      def detail_json(det)
        salary_before = d(det.gross_salary) + d(det.bonus_amount) - d(det.deduction_amount) - d(det.advance_amount)
        sdas = det.salary_detail_advances.loaded? ? det.salary_detail_advances : det.salary_detail_advances.includes(:salary_advance)
        {
          id:               det.id,
          employee: {
            id:              det.employee.id,
            employee_number: det.employee.employee_number,
            name:            det.employee.name,
            village:         det.employee.village
          },
          total_pieces:          det.total_pieces,
          gross_salary:          ds(det.gross_salary),
          advance_amount:        ds(det.advance_amount),
          bonus_amount:          ds(det.bonus_amount),
          deduction_amount:      ds(det.deduction_amount),
          salary_before_dharmado: ds(salary_before),
          dharmado_amount:       ds(det.dharmado_amount),
          net_salary:            ds(det.net_salary),
          paid_amount:           ds(det.paid_amount),
          remaining_amount:      ds(det.remaining_amount),
          payment_status:        det.payment_status,
          editable:              EDITABLE_STATUSES.include?(det.salary_cycle.status),
          advance_allocations:   sdas.map { |sda| allocation_json(sda) }
        }
      end

      def print_detail_json(det)
        salary_before = d(det.gross_salary) + d(det.bonus_amount) - d(det.deduction_amount) - d(det.advance_amount)
        {
          employee_number:       det.employee.employee_number,
          name:                  det.employee.name,
          village:               det.employee.village,
          total_pieces:          det.total_pieces,
          gross_salary:          ds(det.gross_salary),
          advance_amount:        ds(det.advance_amount),
          bonus_amount:          ds(det.bonus_amount),
          deduction_amount:      ds(det.deduction_amount),
          salary_before_dharmado: ds(salary_before),
          dharmado_amount:       ds(det.dharmado_amount),
          net_salary:            ds(det.net_salary)
        }
      end

      def allocation_json(sda)
        adv = sda.salary_advance
        {
          salary_advance_id:    sda.salary_advance_id,
          advance_date:         adv&.advance_date,
          original_amount:      adv ? ds(adv.amount) : nil,
          amount_applied:       ds(sda.amount_applied)
        }
      end

      def dept_json(dep)
        return nil unless dep
        { id: dep.id, name: dep.name, name_gu: dep.name_gu }
      end

      def d(v)  = BigDecimal(v.to_s)
      def ds(v) = d(v).to_s("F")

      def safe_parse_date(val)
        Date.parse(val.to_s)
      rescue ArgumentError, TypeError
        nil
      end

      def error_status(code)
        case code
        when "record_not_found"          then :not_found
        when "salary_period_overlap",
             "no_salary_data",
             "invalid_parameter",
             "salary_cycle_not_editable",
             "invalid_salary_adjustment",
             "advance_allocation_error",
             "validation_failed"         then :unprocessable_entity
        else :unprocessable_entity
        end
      end
    end
  end
end
