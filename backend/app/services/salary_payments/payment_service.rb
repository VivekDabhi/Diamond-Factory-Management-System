module SalaryPayments
  class PaymentService
    Result = Struct.new(:success?, :salary_detail, :salary_payment, :error_code, :error_message, keyword_init: true)

    def initialize(company:, current_user:, salary_detail_id:, amount:, payment_date:, payment_method:, notes:)
      @company          = company
      @current_user     = current_user
      @salary_detail_id = salary_detail_id
      @amount           = amount
      @payment_date     = payment_date
      @payment_method   = payment_method
      @notes            = notes
    end

    def call
      detail = @company.salary_details_for_payment.find_by(id: @salary_detail_id)
      return error("record_not_found", "Salary detail not found") unless detail

      cycle = detail.salary_cycle
      unless cycle.status == "finalized"
        return error("salary_cycle_not_finalized", "Salary cycle must be finalized before payment.")
      end

      amt = BigDecimal(@amount.to_s)
      return error("invalid_payment_amount", "Payment amount must be greater than zero.") if amt <= 0

      remaining = detail.remaining_amount.to_d
      if amt > remaining
        return error("payment_exceeds_remaining", "Payment amount exceeds remaining salary balance.")
      end

      payment = nil

      ActiveRecord::Base.transaction do
        payment = SalaryPayment.create!(
          company:        @company,
          salary_detail:  detail,
          amount:         amt,
          payment_date:   @payment_date,
          payment_method: @payment_method,
          notes:          @notes,
          created_by:     @current_user
        )

        new_paid      = detail.paid_amount.to_d + amt
        new_remaining = detail.net_salary.to_d - new_paid
        new_remaining = [new_remaining, BigDecimal("0")].max

        new_status = if new_remaining <= 0
                       "paid"
                     elsif new_paid > 0
                       "partial"
                     else
                       "pending"
                     end

        detail.update!(
          paid_amount:      new_paid,
          remaining_amount: new_remaining,
          payment_status:   new_status
        )
      end

      Result.new(success?: true, salary_detail: detail.reload, salary_payment: payment)
    rescue ActiveRecord::RecordInvalid => e
      error("validation_failed", e.message)
    end

    private

    def error(code, msg)
      Result.new(success?: false, error_code: code, error_message: msg)
    end
  end
end
