module Api
  module V1
    class DashboardController < BaseController
      def show
        today = Date.current
        company = Current.company

        # Today's production
        today_items = DailyEntryItem
          .joins(:daily_entry)
          .where(daily_entries: { company_id: company.id, entry_date: today })

        today_pieces = today_items.sum(:pieces)
        today_amount = today_items.sum(:amount)
        employees_working_today = today_items.distinct.count(:employee_id)

        # Salary summary (finalized + paid cycles)
        details = SalaryDetail
          .joins(:salary_cycle)
          .where(salary_cycles: { company_id: company.id })
          .where.not(salary_cycles: { status: %w[draft cancelled] })

        pending_salary   = details.where(payment_status: "pending").sum(:net_salary)
        partial_payments = details.where(payment_status: "partial").sum(:remaining_amount)
        paid_salary      = details.where(payment_status: "paid").sum(:net_salary)

        # Outstanding advances
        outstanding_advances = SalaryAdvance
          .where(company_id: company.id)
          .sum("amount - COALESCE((SELECT SUM(sda.amount_applied) FROM salary_detail_advances sda WHERE sda.salary_advance_id = salary_advances.id), 0)")

        # Recent salary cycles
        recent_cycles = SalaryCycle
          .where(company_id: company.id)
          .order(created_at: :desc)
          .limit(5)
          .select(:id, :from_date, :to_date, :status, :generated_at)

        # Recent payments
        recent_payments = SalaryPayment
          .where(company_id: company.id)
          .order(payment_date: :desc)
          .limit(5)
          .joins(salary_detail: { employee: :department })
          .select(
            "salary_payments.id, salary_payments.amount, salary_payments.payment_date, salary_payments.payment_method",
            "employees.name AS employee_name, employees.employee_number",
            "departments.name AS department_name"
          )

        render_success(data: {
          today: {
            pieces: today_pieces,
            amount: today_amount.to_s,
            employees_working: employees_working_today
          },
          salary: {
            pending:  pending_salary.to_s,
            partial:  partial_payments.to_s,
            paid:     paid_salary.to_s
          },
          outstanding_advances: outstanding_advances.to_s,
          recent_cycles: recent_cycles.map { |c|
            { id: c.id, from_date: c.from_date, to_date: c.to_date, status: c.status, generated_at: c.generated_at }
          },
          recent_payments: recent_payments.map { |p|
            {
              id: p.id, amount: p.amount.to_s, payment_date: p.payment_date,
              payment_method: p.payment_method, employee_name: p.employee_name,
              employee_number: p.employee_number, department_name: p.department_name
            }
          }
        })
      end
    end
  end
end
