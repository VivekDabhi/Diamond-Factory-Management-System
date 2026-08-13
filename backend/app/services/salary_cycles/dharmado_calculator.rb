module SalaryCycles
  class DharmadoCalculator
    def initialize(setting)
      @enabled       = setting&.dharmado_enabled != false
      @rounding_base = BigDecimal((setting&.dharmado_rounding_base || 100).to_s)
    end

    # Returns [dharmado_amount, net_salary]
    # Rule: remainder = salary % rounding_base; dharmado = remainder; net = salary - remainder
    # Example: 10010 % 100 = 10 → dharmado 10 → net 10000
    # Example: 1509  % 100 = 9  → dharmado 9  → net 1500
    def calculate(salary_before_dharmado)
      amount = BigDecimal(salary_before_dharmado.to_s)
      return [BigDecimal("0"), BigDecimal("0")] if amount <= 0

      return [BigDecimal("0"), amount] unless @enabled

      remainder = amount % @rounding_base
      [remainder, amount - remainder]
    end
  end
end
