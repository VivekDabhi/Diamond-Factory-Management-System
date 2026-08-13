module Api
  module V1
    class SalaryPaymentsController < BaseController
      # GET /api/v1/salary_payments  OR  /api/v1/salary_cycles/:id/payments
      def index
        scope = current_company.salary_payments
                               .includes(:salary_detail, :created_by)
                               .order(payment_date: :desc, created_at: :desc)

        if params[:salary_detail_id].present?
          scope = scope.where(salary_detail_id: params[:salary_detail_id])
        end

        if params[:id].present?
          # nested under salary_cycles/:id/payments
          cycle = find_company_record!(current_company.salary_cycles, params[:id])
          detail_ids = cycle.salary_details.pluck(:id)
          scope = scope.where(salary_detail_id: detail_ids)
        end

        pagy, payments = pagy(scope)
        render_success(data: payments.map { |p| payment_json(p) }, meta: pagy_metadata(pagy))
      end

      # GET /api/v1/salary_payments/:id
      def show
        payment = find_company_record!(
          current_company.salary_payments.includes(:salary_detail, :created_by),
          params[:id]
        )
        render_success(data: payment_json(payment))
      end

      # POST /api/v1/salary_payments
      def create
        p = payment_params
        result = SalaryPayments::PaymentService.new(
          company:          current_company,
          current_user:     current_user,
          salary_detail_id: p[:salary_detail_id],
          amount:           p[:amount],
          payment_date:     p[:payment_date],
          payment_method:   p[:payment_method].presence || "cash",
          notes:            p[:notes]
        ).call

        if result.success?
          render_success(data: detail_json(result.salary_detail), status: :created)
        else
          render_error(
            code:    result.error_code,
            message: result.error_message,
            status:  error_status(result.error_code)
          )
        end
      end

      private

      def payment_params
        params.require(:salary_payment).permit(
          :salary_detail_id, :amount, :payment_date, :payment_method, :notes
        )
      end

      def payment_json(p)
        {
          id:             p.id,
          salary_detail_id: p.salary_detail_id,
          amount:         ds(p.amount),
          payment_date:   p.payment_date,
          payment_method: p.payment_method,
          notes:          p.notes,
          created_by:     { id: p.created_by.id, name: p.created_by.name },
          created_at:     p.created_at
        }
      end

      def detail_json(det)
        cycle = det.salary_cycle
        {
          id:               det.id,
          salary_cycle_id:  cycle.id,
          employee: {
            id:              det.employee.id,
            employee_number: det.employee.employee_number,
            name:            det.employee.name,
            village:         det.employee.village
          },
          total_pieces:     det.total_pieces,
          gross_salary:     ds(det.gross_salary),
          advance_amount:   ds(det.advance_amount),
          bonus_amount:     ds(det.bonus_amount),
          deduction_amount: ds(det.deduction_amount),
          dharmado_amount:  ds(det.dharmado_amount),
          net_salary:       ds(det.net_salary),
          paid_amount:      ds(det.paid_amount),
          remaining_amount: ds(det.remaining_amount),
          payment_status:   det.payment_status
        }
      end

      def d(v)  = BigDecimal(v.to_s)
      def ds(v) = d(v).to_s("F")

      def error_status(code)
        case code
        when "record_not_found"          then :not_found
        when "salary_cycle_not_finalized",
             "invalid_payment_amount",
             "payment_exceeds_remaining",
             "validation_failed"         then :unprocessable_entity
        else :unprocessable_entity
        end
      end
    end
  end
end
