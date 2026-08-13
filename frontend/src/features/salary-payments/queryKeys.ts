export const salaryPaymentKeys = {
  all:            ['salary_payments'] as const,
  lists:          () => [...salaryPaymentKeys.all, 'list'] as const,
  byCycle:        (cycleId: number) => [...salaryPaymentKeys.lists(), { cycleId }] as const,
  paymentHistory: (detailId: number) => ['salary_detail_payments', detailId] as const,
  salarySlip:     (detailId: number) => ['salary_slip', detailId] as const,
}
