module Api
  module V1
    class SalaryDetailsController < BaseController
      before_action :set_cycle
      before_action :set_detail

      EDITABLE_STATUSES = %w[draft].freeze

      # PATCH /api/v1/salary_cycles/:salary_cycle_id/salary_details/:id
      def update
        unless EDITABLE_STATUSES.include?(@cycle.status)
          return render_error(
            code:    "salary_cycle_not_editable",
            message: "Salary cycle is not editable.",
            status:  :unprocessable_entity
          )
        end

        p = detail_update_params

        bonus_amount     = p[:bonus_amount]     ? BigDecimal(p[:bonus_amount].to_s)     : @detail.bonus_amount.to_d
        deduction_amount = p[:deduction_amount] ? BigDecimal(p[:deduction_amount].to_s) : @detail.deduction_amount.to_d
        dharmado_amount  = p[:dharmado_amount]  ? BigDecimal(p[:dharmado_amount].to_s)  : @detail.dharmado_amount.to_d

        salary_before = @detail.gross_salary.to_d + bonus_amount - deduction_amount - @detail.advance_amount.to_d

        if salary_before < 0
          return render_error(
            code:    "invalid_salary_adjustment",
            message: "Adjustment would result in a negative salary.",
            status:  :unprocessable_entity
          )
        end

        net_salary = [salary_before - dharmado_amount, BigDecimal("0")].max

        if dharmado_amount > salary_before
          return render_error(
            code:    "invalid_salary_adjustment",
            message: "Dharmado amount cannot exceed the salary.",
            status:  :unprocessable_entity
          )
        end

        ActiveRecord::Base.transaction do
          @detail.update!(
            bonus_amount:     bonus_amount,
            deduction_amount: deduction_amount,
            dharmado_amount:  dharmado_amount,
            net_salary:       net_salary
          )
        end

        render_success(data: detail_json(@detail.reload))
      end

      private

      def set_cycle
        @cycle = find_company_record!(
          current_company.salary_cycles,
          params[:salary_cycle_id]
        )
      end

      def set_detail
        @detail = @cycle.salary_details
          .includes(:employee, :salary_detail_advances)
          .find(params[:id])
      end

      def detail_update_params
        params.require(:salary_detail).permit(:bonus_amount, :deduction_amount, :dharmado_amount)
      end

      def detail_json(det)
        salary_before = det.gross_salary.to_d + det.bonus_amount.to_d - det.deduction_amount.to_d - det.advance_amount.to_d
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
          editable:              %w[draft].include?(@cycle.status),
          advance_allocations:   sdas.map { |sda| allocation_json(sda) }
        }
      end

      def allocation_json(sda)
        adv = sda.salary_advance
        {
          salary_advance_id: sda.salary_advance_id,
          advance_date:      adv&.advance_date,
          original_amount:   adv ? ds(adv.amount) : nil,
          amount_applied:    ds(sda.amount_applied)
        }
      end

      def d(v)  = BigDecimal(v.to_s)
      def ds(v) = d(v).to_s("F")
    end
  end
end
