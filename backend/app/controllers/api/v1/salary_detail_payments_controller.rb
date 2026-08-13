module Api
  module V1
    class SalaryDetailPaymentsController < BaseController
      before_action :set_detail

      # GET /api/v1/salary_details/:salary_detail_id/payment_history
      def payment_history
        payments = @detail.salary_payments
                          .includes(:created_by)
                          .order(payment_date: :asc, created_at: :asc)

        render_success(data: payments.map { |p| payment_json(p) })
      end

      # GET /api/v1/salary_details/:salary_detail_id/salary_slip
      def salary_slip
        render_success(data: slip_json)
      end

      private

      def set_detail
        @detail = current_company.salary_details_for_payment
                                 .includes(employee: %i[department diamond_type], salary_cycle: :department)
                                 .find(params[:salary_detail_id])
      end

      def payment_json(p)
        {
          id:             p.id,
          amount:         ds(p.amount),
          payment_date:   p.payment_date,
          payment_method: p.payment_method,
          notes:          p.notes,
          created_by:     { id: p.created_by.id, name: p.created_by.name },
          created_at:     p.created_at
        }
      end

      def slip_json
        cycle    = @detail.salary_cycle
        employee = @detail.employee
        company  = current_company

        {
          generated_at:     Time.current,
          company: {
            name:    company.name,
            name_gu: company.name_gu
          },
          salary_period: {
            from_date:   cycle.from_date,
            to_date:     cycle.to_date,
            department:  dept_json(cycle.department)
          },
          employee: {
            id:              employee.id,
            employee_number: employee.employee_number,
            name:            employee.name,
            village:         employee.village,
            department:      dept_json(employee.department),
            diamond_type:    dt_json(employee.diamond_type)
          },
          salary: {
            total_pieces:     @detail.total_pieces,
            gross_salary:     ds(@detail.gross_salary),
            advance_amount:   ds(@detail.advance_amount),
            bonus_amount:     ds(@detail.bonus_amount),
            deduction_amount: ds(@detail.deduction_amount),
            dharmado_amount:  ds(@detail.dharmado_amount),
            net_salary:       ds(@detail.net_salary),
            paid_amount:      ds(@detail.paid_amount),
            remaining_amount: ds(@detail.remaining_amount),
            payment_status:   @detail.payment_status
          }
        }
      end

      def dept_json(dep)
        return nil unless dep
        { id: dep.id, name: dep.name, name_gu: dep.name_gu }
      end

      def dt_json(dt)
        return nil unless dt
        { id: dt.id, name: dt.name, name_gu: dt.name_gu }
      end

      def d(v)  = BigDecimal(v.to_s)
      def ds(v) = d(v).to_s("F")
    end
  end
end
