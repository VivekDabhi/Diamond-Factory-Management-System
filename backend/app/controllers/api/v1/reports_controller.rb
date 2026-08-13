module Api
  module V1
    class ReportsController < BaseController
      # GET /api/v1/reports/daily-production
      def daily_production
        scope = DailyEntryItem
          .joins(:daily_entry, :employee, daily_entry: %i[department diamond_type])
          .where(daily_entries: { company_id: Current.company.id })
          .select(
            "daily_entries.entry_date",
            "employees.employee_number",
            "employees.name AS employee_name",
            "departments.name AS department_name",
            "diamond_types.name AS diamond_type_name",
            "daily_entry_items.pieces",
            "daily_entry_items.amount"
          )

        scope = apply_date_filter(scope, "daily_entries.entry_date")
        scope = scope.where("daily_entries.department_id = ?", params[:department_id]) if params[:department_id].present?
        scope = scope.where("daily_entries.diamond_type_id = ?", params[:diamond_type_id]) if params[:diamond_type_id].present?
        scope = scope.where("daily_entries.department_id IN (SELECT id FROM departments WHERE company_id = ? AND employees.id IN (SELECT id FROM employees WHERE department_id = ?))", Current.company.id, params[:employee_id]) if false
        scope = scope.where("daily_entry_items.employee_id = ?", params[:employee_id]) if params[:employee_id].present?
        scope = scope.where("employees.name ILIKE :q OR employees.employee_number ILIKE :q", q: "%#{params[:search]}%") if params[:search].present?

        totals = scope.pick(
          Arel.sql("SUM(daily_entry_items.pieces)"),
          Arel.sql("SUM(daily_entry_items.amount)")
        )

        scope = scope.order(sort_column("daily_entries.entry_date") => sort_direction)
        pagy, records = pagy(scope, limit: per_page)

        render_success(
          data: records.map { |r|
            {
              entry_date: r.entry_date, employee_number: r.employee_number,
              employee_name: r.employee_name, department_name: r.department_name,
              diamond_type_name: r.diamond_type_name, pieces: r.pieces, amount: r.amount.to_s
            }
          },
          meta: pagy_metadata(pagy).merge(
            totals: { pieces: totals[0].to_i, amount: totals[1].to_s }
          )
        )
      end

      # GET /api/v1/reports/employee-production
      def employee_production
        employee = Current.company.employees.find(params[:employee_id]) if params[:employee_id].present?

        scope = DailyEntryItem
          .joins(:daily_entry, daily_entry: %i[department diamond_type])
          .where(daily_entries: { company_id: Current.company.id })
          .select(
            "daily_entries.entry_date",
            "departments.name AS department_name",
            "diamond_types.name AS diamond_type_name",
            "daily_entry_items.pieces",
            "daily_entry_items.amount"
          )

        scope = apply_date_filter(scope, "daily_entries.entry_date")
        scope = scope.where("daily_entry_items.employee_id = ?", params[:employee_id]) if params[:employee_id].present?
        scope = scope.where("daily_entries.department_id = ?", params[:department_id]) if params[:department_id].present?
        scope = scope.where("daily_entries.diamond_type_id = ?", params[:diamond_type_id]) if params[:diamond_type_id].present?

        totals = scope.pick(
          Arel.sql("SUM(daily_entry_items.pieces)"),
          Arel.sql("SUM(daily_entry_items.amount)")
        )

        scope = scope.order(sort_column("daily_entries.entry_date") => sort_direction)
        pagy, records = pagy(scope, limit: per_page)

        render_success(
          data: records.map { |r|
            {
              entry_date: r.entry_date, department_name: r.department_name,
              diamond_type_name: r.diamond_type_name, pieces: r.pieces, amount: r.amount.to_s
            }
          },
          meta: pagy_metadata(pagy).merge(
            totals: { pieces: totals[0].to_i, amount: totals[1].to_s },
            employee: employee ? { id: employee.id, name: employee.name, employee_number: employee.employee_number } : nil
          )
        )
      end

      # GET /api/v1/reports/salary-register
      def salary_register
        scope = SalaryDetail
          .joins(:salary_cycle, :employee)
          .joins("JOIN departments ON departments.id = employees.department_id")
          .where(salary_cycles: { company_id: Current.company.id })
          .where.not(salary_cycles: { status: %w[draft cancelled] })
          .select(
            "salary_details.*",
            "employees.employee_number", "employees.name AS employee_name",
            "departments.name AS department_name",
            "salary_cycles.from_date", "salary_cycles.to_date", "salary_cycles.status AS cycle_status"
          )

        scope = scope.where("salary_cycles.department_id = ?", params[:department_id]) if params[:department_id].present?
        scope = scope.where("salary_details.employee_id = ?", params[:employee_id]) if params[:employee_id].present?
        scope = scope.where("salary_details.payment_status = ?", params[:status]) if params[:status].present?
        scope = scope.where("salary_cycles.id = ?", params[:salary_cycle_id]) if params[:salary_cycle_id].present?
        scope = scope.where("employees.name ILIKE :q OR employees.employee_number ILIKE :q", q: "%#{params[:search]}%") if params[:search].present?

        if params[:from_date].present? || params[:to_date].present?
          scope = scope.where("salary_cycles.from_date >= ?", params[:from_date]) if params[:from_date].present?
          scope = scope.where("salary_cycles.to_date <= ?", params[:to_date]) if params[:to_date].present?
        end

        totals = scope.pick(
          Arel.sql("SUM(gross_salary)"), Arel.sql("SUM(advance_amount)"),
          Arel.sql("SUM(bonus_amount)"), Arel.sql("SUM(deduction_amount)"),
          Arel.sql("SUM(dharmado_amount)"), Arel.sql("SUM(net_salary)"),
          Arel.sql("SUM(paid_amount)"), Arel.sql("SUM(remaining_amount)")
        )

        scope = scope.order(sort_column("employees.name") => sort_direction)
        pagy, records = pagy(scope, limit: per_page)

        render_success(
          data: records.map { |r|
            {
              employee_number: r.employee_number, employee_name: r.employee_name,
              department_name: r.department_name, from_date: r.from_date, to_date: r.to_date,
              total_pieces: r.total_pieces, gross_salary: r.gross_salary.to_s,
              advance_amount: r.advance_amount.to_s, bonus_amount: r.bonus_amount.to_s,
              deduction_amount: r.deduction_amount.to_s, dharmado_amount: r.dharmado_amount.to_s,
              net_salary: r.net_salary.to_s, paid_amount: r.paid_amount.to_s,
              remaining_amount: r.remaining_amount.to_s, payment_status: r.payment_status
            }
          },
          meta: pagy_metadata(pagy).merge(
            totals: {
              gross_salary: totals[0].to_s, advance_amount: totals[1].to_s,
              bonus_amount: totals[2].to_s, deduction_amount: totals[3].to_s,
              dharmado_amount: totals[4].to_s, net_salary: totals[5].to_s,
              paid_amount: totals[6].to_s, remaining_amount: totals[7].to_s
            }
          )
        )
      end

      # GET /api/v1/reports/salary-payments
      def salary_payments
        scope = SalaryPayment
          .where(company_id: Current.company.id)
          .joins(salary_detail: { employee: :department })
          .joins("JOIN users ON users.id = salary_payments.created_by_id")
          .select(
            "salary_payments.id", "salary_payments.payment_date", "salary_payments.amount",
            "salary_payments.payment_method", "salary_payments.notes",
            "employees.employee_number", "employees.name AS employee_name",
            "departments.name AS department_name",
            "users.name AS paid_by"
          )

        scope = apply_date_filter(scope, "salary_payments.payment_date")
        scope = scope.where("salary_details.employee_id = ?", params[:employee_id]) if params[:employee_id].present?
        scope = scope.where("employees.department_id = ?", params[:department_id]) if params[:department_id].present?
        scope = scope.where("salary_payments.payment_method = ?", params[:payment_method]) if params[:payment_method].present?
        scope = scope.where("employees.name ILIKE :q OR employees.employee_number ILIKE :q", q: "%#{params[:search]}%") if params[:search].present?

        total_paid = scope.sum("salary_payments.amount")

        scope = scope.order(sort_column("salary_payments.payment_date") => sort_direction)
        pagy, records = pagy(scope, limit: per_page)

        render_success(
          data: records.map { |r|
            {
              id: r.id, payment_date: r.payment_date, employee_number: r.employee_number,
              employee_name: r.employee_name, department_name: r.department_name,
              payment_method: r.payment_method, amount: r.amount.to_s,
              notes: r.notes, paid_by: r.paid_by
            }
          },
          meta: pagy_metadata(pagy).merge(totals: { total_paid: total_paid.to_s })
        )
      end

      # GET /api/v1/reports/salary-advances
      def salary_advances
        scope = SalaryAdvance
          .where(company_id: Current.company.id)
          .joins(:employee)
          .joins("JOIN departments ON departments.id = employees.department_id")
          .select(
            "salary_advances.id", "salary_advances.advance_date", "salary_advances.amount",
            "salary_advances.notes",
            "employees.employee_number", "employees.name AS employee_name",
            "departments.name AS department_name",
            "(SELECT COALESCE(SUM(sda.amount_applied),0) FROM salary_detail_advances sda WHERE sda.salary_advance_id = salary_advances.id) AS allocated_amount",
            "(salary_advances.amount - (SELECT COALESCE(SUM(sda.amount_applied),0) FROM salary_detail_advances sda WHERE sda.salary_advance_id = salary_advances.id)) AS remaining_amount",
            "CASE WHEN (salary_advances.amount - (SELECT COALESCE(SUM(sda.amount_applied),0) FROM salary_detail_advances sda WHERE sda.salary_advance_id = salary_advances.id)) <= 0 THEN 'allocated' ELSE 'unallocated' END AS allocation_status"
          )

        scope = apply_date_filter(scope, "salary_advances.advance_date")
        scope = scope.where("salary_advances.employee_id = ?", params[:employee_id]) if params[:employee_id].present?
        scope = scope.where("employees.department_id = ?", params[:department_id]) if params[:department_id].present?
        scope = scope.where("employees.name ILIKE :q OR employees.employee_number ILIKE :q", q: "%#{params[:search]}%") if params[:search].present?

        totals = scope.pick(
          Arel.sql("SUM(salary_advances.amount)"),
          Arel.sql("SUM((SELECT COALESCE(SUM(sda.amount_applied),0) FROM salary_detail_advances sda WHERE sda.salary_advance_id = salary_advances.id))"),
          Arel.sql("SUM(salary_advances.amount - (SELECT COALESCE(SUM(sda.amount_applied),0) FROM salary_detail_advances sda WHERE sda.salary_advance_id = salary_advances.id))")
        )

        scope = scope.order(sort_column("salary_advances.advance_date") => sort_direction)
        pagy, records = pagy(scope, limit: per_page)

        render_success(
          data: records.map { |r|
            {
              id: r.id, advance_date: r.advance_date, employee_number: r.employee_number,
              employee_name: r.employee_name, department_name: r.department_name,
              amount: r.amount.to_s, allocated_amount: r.allocated_amount.to_s,
              remaining_amount: r.remaining_amount.to_s, status: r.allocation_status
            }
          },
          meta: pagy_metadata(pagy).merge(
            totals: {
              total_advance: totals[0].to_s,
              total_allocated: totals[1].to_s,
              total_remaining: totals[2].to_s
            }
          )
        )
      end

      # GET /api/v1/reports/employee-ledger
      def employee_ledger
        employee = Current.company.employees.find(params[:employee_id])

        entries = []

        # Daily production
        production = DailyEntryItem
          .joins(:daily_entry, daily_entry: %i[department diamond_type])
          .where(daily_entry_items: { employee_id: employee.id })
          .select(
            "daily_entries.entry_date AS txn_date",
            "departments.name AS department_name",
            "diamond_types.name AS diamond_type_name",
            "daily_entry_items.pieces", "daily_entry_items.amount"
          )
        production = apply_date_filter(production, "daily_entries.entry_date")
        production.each do |p|
          entries << { date: p.txn_date, type: "production", description: "#{p.department_name} / #{p.diamond_type_name}", pieces: p.pieces, credit: p.amount.to_s, debit: nil }
        end

        # Advances taken
        advances = SalaryAdvance.where(company_id: Current.company.id, employee_id: employee.id)
        advances = apply_date_filter(advances, "advance_date")
        advances.each do |a|
          entries << { date: a.advance_date, type: "advance_taken", description: a.notes, pieces: nil, credit: nil, debit: a.amount.to_s }
        end

        # Salary generated
        salary_details = SalaryDetail
          .joins(:salary_cycle)
          .where(employee_id: employee.id)
          .where.not(salary_cycles: { status: %w[draft cancelled] })
        salary_details.each do |sd|
          entries << { date: sd.salary_cycle.from_date, type: "salary_generated", description: "#{sd.salary_cycle.from_date} – #{sd.salary_cycle.to_date}", pieces: sd.total_pieces, credit: sd.gross_salary.to_s, debit: nil, net_salary: sd.net_salary.to_s }
        end

        # Salary payments
        payments = SalaryPayment
          .where(company_id: Current.company.id)
          .joins(:salary_detail)
          .where(salary_details: { employee_id: employee.id })
        payments = apply_date_filter(payments, "salary_payments.payment_date")
        payments.each do |p|
          entries << { date: p.payment_date, type: "salary_payment", description: p.payment_method, pieces: nil, credit: p.amount.to_s, debit: nil }
        end

        entries.sort_by! { |e| e[:date] }

        render_success(
          data: {
            employee: {
              id: employee.id, employee_number: employee.employee_number,
              name: employee.name, department: employee.department.name
            },
            entries: entries
          }
        )
      end

      # GET /api/v1/reports/rate-history
      def rate_history
        scope = DiamondRate
          .where(company_id: Current.company.id)
          .joins(:department, :diamond_type)
          .select(
            "diamond_rates.*",
            "departments.name AS department_name",
            "diamond_types.name AS diamond_type_name"
          )

        scope = scope.where("diamond_rates.department_id = ?", params[:department_id]) if params[:department_id].present?
        scope = scope.where("diamond_rates.diamond_type_id = ?", params[:diamond_type_id]) if params[:diamond_type_id].present?
        scope = scope.where("diamond_rates.active = ?", params[:status] == "active") if params[:status].present?
        scope = scope.where("diamond_rates.effective_from >= ?", params[:from_date]) if params[:from_date].present?
        scope = scope.where("diamond_rates.effective_from <= ?", params[:to_date]) if params[:to_date].present?

        scope = scope.order(sort_column("diamond_rates.effective_from") => sort_direction)
        pagy, records = pagy(scope, limit: per_page)

        render_success(
          data: records.map { |r|
            {
              id: r.id, department_name: r.department_name, diamond_type_name: r.diamond_type_name,
              rate: r.rate.to_s, effective_from: r.effective_from, effective_to: r.effective_to,
              active: r.active
            }
          },
          meta: pagy_metadata(pagy)
        )
      end

      # GET /api/v1/reports/department-summary
      def department_summary
        company = Current.company

        departments = Department.where(company_id: company.id).includes(:employees)

        from_date = params[:from_date]
        to_date   = params[:to_date]

        data = departments.map do |dept|
          emp_ids = dept.employees.pluck(:id)

          production_scope = DailyEntryItem
            .joins(:daily_entry)
            .where(daily_entries: { company_id: company.id, department_id: dept.id })
            .where(daily_entry_items: { employee_id: emp_ids })
          production_scope = production_scope.where("daily_entries.entry_date >= ?", from_date) if from_date.present?
          production_scope = production_scope.where("daily_entries.entry_date <= ?", to_date) if to_date.present?

          total_pieces = production_scope.sum(:pieces)
          total_production = production_scope.sum(:amount)

          salary_scope = SalaryDetail
            .joins(:salary_cycle)
            .where(employee_id: emp_ids)
            .where.not(salary_cycles: { status: %w[draft cancelled] })
          salary_scope = salary_scope.where("salary_cycles.from_date >= ?", from_date) if from_date.present?
          salary_scope = salary_scope.where("salary_cycles.to_date <= ?", to_date) if to_date.present?

          total_salary   = salary_scope.sum(:net_salary)
          pending_salary = salary_scope.where(payment_status: "pending").sum(:net_salary)
          paid_salary    = salary_scope.where(payment_status: "paid").sum(:net_salary)

          {
            department_id: dept.id,
            department_name: dept.name,
            employee_count: emp_ids.size,
            total_pieces: total_pieces,
            total_production: total_production.to_s,
            total_salary: total_salary.to_s,
            pending_salary: pending_salary.to_s,
            paid_salary: paid_salary.to_s
          }
        end

        render_success(data: data)
      end

      private

      def apply_date_filter(scope, column)
        scope = scope.where("#{column} >= ?", params[:from_date]) if params[:from_date].present?
        scope = scope.where("#{column} <= ?", params[:to_date]) if params[:to_date].present?
        scope
      end

      def sort_column(default)
        allowed = %w[
          daily_entries.entry_date employees.name employees.employee_number
          salary_payments.payment_date salary_advances.advance_date
          diamond_rates.effective_from salary_cycles.from_date
        ]
        allowed.include?(params[:sort]) ? params[:sort] : default
      end

      def sort_direction
        params[:direction] == "asc" ? :asc : :desc
      end

      def per_page
        [[params[:per_page].to_i, 10].max, 100].min.then { |n| n.zero? ? 25 : n }
      end
    end
  end
end
