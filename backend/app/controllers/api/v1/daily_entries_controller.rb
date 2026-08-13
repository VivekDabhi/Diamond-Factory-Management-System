module Api
  module V1
    class DailyEntriesController < BaseController
      include DailyEntries::HistoricalRateLookup

      before_action :set_daily_entry, only: %i[show update eligible_employees print_summary]

      # GET /api/v1/daily_entries
      def index
        scope = current_company.daily_entries
                               .includes(:department, :diamond_type, :created_by, :daily_entry_items)

        scope = apply_date_filters(scope)
        scope = apply_association_filters(scope)
        scope = apply_employee_search(scope)
        scope = scope.order(entry_date: :desc, created_at: :desc)

        pagy, entries = pagy(scope)
        render_success(data: entries.map { |e| entry_list_json(e) }, meta: pagy_metadata(pagy))
      end

      # GET /api/v1/daily_entries/:id
      def show
        render_success(data: entry_detail_json(@daily_entry))
      end

      # POST /api/v1/daily_entries
      def create
        result = DailyEntries::CreateService.new(
          company:      current_company,
          current_user: current_user,
          params:       entry_create_params
        ).call

        if result.success?
          render_success(data: entry_detail_json(result.daily_entry), status: :created)
        else
          render_error(
            code:    result.error_code,
            message: result.error_message,
            details: result.error_details,
            status:  error_status(result.error_code)
          )
        end
      end

      # PATCH /api/v1/daily_entries/:id
      def update
        return render_locked if salary_locked?(@daily_entry)

        result = DailyEntries::UpdateService.new(
          company:     current_company,
          daily_entry: @daily_entry,
          params:      entry_update_params
        ).call

        if result.success?
          render_success(data: entry_detail_json(result.daily_entry))
        else
          render_error(
            code:    result.error_code,
            message: result.error_message,
            details: result.error_details,
            status:  error_status(result.error_code)
          )
        end
      end

      # GET /api/v1/daily_entries/:id/eligible_employees
      def eligible_employees
        already_added = @daily_entry.daily_entry_items.pluck(:employee_id)

        employees = current_company.employees
                                   .where(
                                     department_id:   @daily_entry.department_id,
                                     diamond_type_id: @daily_entry.diamond_type_id,
                                     active:          true
                                   )
                                   .where.not(id: already_added)
                                   .order(:employee_number)

        render_success(data: employees.map { |e| eligible_employee_json(e) })
      end

      # GET /api/v1/daily_entries/eligible_employees  (for create page)
      def eligible_employees_for_create
        dept = current_company.departments.find_by(id: params[:department_id])
        return render_error(code: "record_not_found", message: "Department not found", status: :not_found) unless dept

        dt = current_company.diamond_types.find_by(id: params[:diamond_type_id])
        return render_error(code: "record_not_found", message: "Diamond type not found", status: :not_found) unless dt

        employees = current_company.employees
                                   .where(department_id: dept.id, diamond_type_id: dt.id, active: true)
                                   .order(:employee_number)

        render_success(data: employees.map { |e| eligible_employee_json(e) })
      end

      # GET /api/v1/daily_entries/:id/print_summary
      def print_summary
        entry = @daily_entry
        items = entry.daily_entry_items.includes(:employee).order("employees.employee_number")

        totals = items.reduce({ employees: 0, pieces: 0, amount: BigDecimal("0") }) do |acc, item|
          { employees: acc[:employees] + 1,
            pieces:    acc[:pieces] + item.pieces,
            amount:    acc[:amount] + item.amount }
        end

        render_success(data: {
          generated_at: Time.current,
          company: {
            name:    current_company.name,
            name_gu: current_company.name_gu
          },
          entry: {
            id:         entry.id,
            entry_date: entry.entry_date,
            notes:      entry.notes
          },
          department:   { id: entry.department.id, name: entry.department.name, name_gu: entry.department.name_gu },
          diamond_type: { id: entry.diamond_type.id, name: entry.diamond_type.name, name_gu: entry.diamond_type.name_gu },
          created_by:   { id: entry.created_by.id, name: entry.created_by.name },
          items: items.map { |i| print_item_json(i) },
          totals: {
            total_employees: totals[:employees],
            total_pieces:    totals[:pieces],
            total_amount:    totals[:amount].to_s("F")
          }
        })
      end

      private

      def set_daily_entry
        @daily_entry = find_company_record!(
          current_company.daily_entries.includes(:department, :diamond_type, :created_by),
          params[:id]
        )
      end

      def entry_create_params
        p = params.require(:daily_entry).permit(
          :entry_date, :department_id, :diamond_type_id, :notes,
          items: %i[employee_id pieces notes]
        )
        p.to_h.with_indifferent_access
      end

      def entry_update_params
        params.require(:daily_entry).permit(:entry_date, :department_id, :diamond_type_id, :notes)
              .to_h.with_indifferent_access
      end

      # Salary-lock: entry is locked when its entry_date falls within a
      # finalized or paid SalaryCycle for the same company (and matching
      # department if the cycle is department-scoped).
      def salary_locked?(entry)
        current_company.salary_cycles
                       .where(status: %w[finalized paid])
                       .where("from_date <= ? AND to_date >= ?", entry.entry_date, entry.entry_date)
                       .where(
                         "department_id IS NULL OR department_id = ?",
                         entry.department_id
                       )
                       .exists?
      end

      def render_locked
        render_error(
          code:    "daily_entry_locked",
          message: "This daily entry is locked by a finalized salary cycle and cannot be modified",
          status:  :unprocessable_entity
        )
      end

      def apply_date_filters(scope)
        if params[:from_date].present?
          date = safe_parse_date(params[:from_date], :from_date)
          return current_company.daily_entries.none unless date
          scope = scope.where("entry_date >= ?", date)
        end
        if params[:to_date].present?
          date = safe_parse_date(params[:to_date], :to_date)
          return current_company.daily_entries.none unless date
          scope = scope.where("entry_date <= ?", date)
        end
        scope
      end

      def apply_association_filters(scope)
        if params[:department_id].present?
          dept = current_company.departments.find_by(id: params[:department_id])
          scope = dept ? scope.where(department_id: dept.id) : scope.none
        end
        if params[:diamond_type_id].present?
          dt = current_company.diamond_types.find_by(id: params[:diamond_type_id])
          scope = dt ? scope.where(diamond_type_id: dt.id) : scope.none
        end
        scope
      end

      def apply_employee_search(scope)
        return scope if params[:search].blank?

        term = "%#{ActiveRecord::Base.sanitize_sql_like(params[:search].strip)}%"
        scope.joins(daily_entry_items: :employee)
             .where("employees.employee_number ILIKE :term OR employees.name ILIKE :term", term:)
             .distinct
      end

      def safe_parse_date(value, param_name)
        Date.parse(value.to_s)
      rescue ArgumentError, TypeError
        render_error(code: "invalid_parameter", message: "Invalid date for #{param_name}", status: :bad_request)
        nil
      end

      def error_status(code)
        case code
        when "record_not_found"    then :not_found
        when "invalid_parameter",
             "duplicate_employee",
             "duplicate_daily_entry",
             "no_applicable_rate"  then :unprocessable_entity
        else :unprocessable_entity
        end
      end

      def entry_list_json(e)
        items = e.daily_entry_items
        {
          id:               e.id,
          entry_date:       e.entry_date,
          department:       { id: e.department.id, name: e.department.name, name_gu: e.department.name_gu },
          diamond_type:     { id: e.diamond_type.id, name: e.diamond_type.name, name_gu: e.diamond_type.name_gu },
          created_by:       { id: e.created_by.id, name: e.created_by.name },
          total_employees:  items.size,
          total_pieces:     items.sum(&:pieces),
          total_amount:     items.sum { |i| i.amount.to_d }.to_s("F"),
          locked:           salary_locked?(e),
          created_at:       e.created_at,
          updated_at:       e.updated_at
        }
      end

      def entry_detail_json(e)
        items = e.daily_entry_items.includes(:employee).order("employees.employee_number")
        total_amount = items.sum { |i| i.amount.to_d }

        {
          id:           e.id,
          entry_date:   e.entry_date,
          notes:        e.notes,
          department:   { id: e.department.id, name: e.department.name, name_gu: e.department.name_gu },
          diamond_type: { id: e.diamond_type.id, name: e.diamond_type.name, name_gu: e.diamond_type.name_gu },
          created_by:   { id: e.created_by.id, name: e.created_by.name },
          locked:       salary_locked?(e),
          summary: {
            total_employees: items.size,
            total_pieces:    items.sum(&:pieces),
            total_amount:    total_amount.to_s("F")
          },
          items: items.map { |i| item_json(i) },
          created_at:   e.created_at,
          updated_at:   e.updated_at
        }
      end

      def item_json(i)
        {
          id:         i.id,
          employee: {
            id:              i.employee.id,
            employee_number: i.employee.employee_number,
            name:            i.employee.name,
            mobile_number:   i.employee.mobile_number,
            village:         i.employee.village
          },
          pieces:     i.pieces,
          rate:       i.rate,
          amount:     i.amount,
          notes:      i.notes,
          created_at: i.created_at,
          updated_at: i.updated_at
        }
      end

      def print_item_json(i)
        {
          employee_number: i.employee.employee_number,
          name:            i.employee.name,
          village:         i.employee.village,
          pieces:          i.pieces,
          rate:            i.rate,
          amount:          i.amount,
          notes:           i.notes
        }
      end

      def eligible_employee_json(e)
        { id: e.id, employee_number: e.employee_number, name: e.name, village: e.village }
      end
    end
  end
end
