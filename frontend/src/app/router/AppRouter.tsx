import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ProtectedRoute } from '@/features/auth/components/ProtectedRoute'
import { AppLayout } from '@/layouts/AppLayout'
import LoginPage from '@/features/auth/pages/LoginPage'
import DashboardPage from '@/pages/DashboardPage'
import NotFoundPage from '@/pages/NotFoundPage'
import DepartmentsPage from '@/features/departments/pages/DepartmentsPage'
import DiamondTypesPage from '@/features/diamond-types/pages/DiamondTypesPage'
import EmployeesPage from '@/features/employees/pages/EmployeesPage'
import DiamondRatesPage from '@/features/diamond-rates/pages/DiamondRatesPage'
import DiamondRateHistoryPage from '@/features/diamond-rates/pages/DiamondRateHistoryPage'
import DailyEntriesPage from '@/features/daily-entries/pages/DailyEntriesPage'
import NewDailyEntryPage from '@/features/daily-entries/pages/NewDailyEntryPage'
import DailyEntryDetailPage from '@/features/daily-entries/pages/DailyEntryDetailPage'
import EditDailyEntryPage from '@/features/daily-entries/pages/EditDailyEntryPage'
import SalaryAdvanceListPage from '@/features/salary-advances/pages/SalaryAdvanceListPage'
import NewSalaryAdvancePage from '@/features/salary-advances/pages/NewSalaryAdvancePage'
import SalaryAdvanceDetailPage from '@/features/salary-advances/pages/SalaryAdvanceDetailPage'
import EditSalaryAdvancePage from '@/features/salary-advances/pages/EditSalaryAdvancePage'
import EmployeeAdvanceHistoryPage from '@/features/salary-advances/pages/EmployeeAdvanceHistoryPage'
import EmployeeAdvancePrintPage from '@/features/salary-advances/pages/EmployeeAdvancePrintPage'
import SalaryCycleListPage from '@/features/salary-cycles/pages/SalaryCycleListPage'
import NewSalaryCyclePage from '@/features/salary-cycles/pages/NewSalaryCyclePage'
import SalaryCycleDetailPage from '@/features/salary-cycles/pages/SalaryCycleDetailPage'
import EditSalaryCyclePage from '@/features/salary-cycles/pages/EditSalaryCyclePage'
import SalaryCyclePrintPage from '@/features/salary-cycles/pages/SalaryCyclePrintPage'
import SalaryPaymentListPage from '@/features/salary-payments/pages/SalaryPaymentListPage'
import SalaryPaymentsIndexPage from '@/features/salary-payments/pages/SalaryPaymentsIndexPage'
import SalaryPaymentHistoryPage from '@/features/salary-payments/pages/SalaryPaymentHistoryPage'
import SalarySlipPage from '@/features/salary-payments/pages/SalarySlipPage'
import PrintSalarySlipPage from '@/features/salary-payments/pages/PrintSalarySlipPage'
import RegisterCompanyPage from '@/features/auth/pages/RegisterCompanyPage'
import CompanyProfilePage from '@/features/company-settings/pages/CompanyProfilePage'
import BusinessSettingsPage from '@/features/company-settings/pages/BusinessSettingsPage'
import PayrollSettingsPage from '@/features/company-settings/pages/PayrollSettingsPage'
import PrintSettingsPage from '@/features/company-settings/pages/PrintSettingsPage'
import DailyProductionReportPage from '@/features/reports/pages/DailyProductionReportPage'
import EmployeeProductionReportPage from '@/features/reports/pages/EmployeeProductionReportPage'
import SalaryRegisterPage from '@/features/reports/pages/SalaryRegisterPage'
import SalaryPaymentReportPage from '@/features/reports/pages/SalaryPaymentReportPage'
import SalaryAdvanceReportPage from '@/features/reports/pages/SalaryAdvanceReportPage'
import EmployeeLedgerPage from '@/features/reports/pages/EmployeeLedgerPage'
import RateHistoryPage from '@/features/reports/pages/RateHistoryPage'
import DepartmentSummaryPage from '@/features/reports/pages/DepartmentSummaryPage'

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterCompanyPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="departments" element={<DepartmentsPage />} />
            <Route path="diamond-types" element={<DiamondTypesPage />} />
            <Route path="employees" element={<EmployeesPage />} />
            <Route path="diamond-rates" element={<DiamondRatesPage />} />
            <Route path="diamond-rates/history" element={<DiamondRateHistoryPage />} />
            <Route path="daily-entries" element={<DailyEntriesPage />} />
            <Route path="daily-entries/new" element={<NewDailyEntryPage />} />
            <Route path="daily-entries/:id" element={<DailyEntryDetailPage />} />
            <Route path="daily-entries/:id/edit" element={<EditDailyEntryPage />} />
            <Route path="salary-advances" element={<SalaryAdvanceListPage />} />
            <Route path="salary-advances/new" element={<NewSalaryAdvancePage />} />
            <Route path="salary-advances/:id" element={<SalaryAdvanceDetailPage />} />
            <Route path="salary-advances/:id/edit" element={<EditSalaryAdvancePage />} />
            <Route path="employees/:employeeId/salary-advances" element={<EmployeeAdvanceHistoryPage />} />
            <Route path="employees/:employeeId/salary-advances/print" element={<EmployeeAdvancePrintPage />} />
            <Route path="salary-cycles" element={<SalaryCycleListPage />} />
            <Route path="salary-cycles/new" element={<NewSalaryCyclePage />} />
            <Route path="salary-cycles/:id" element={<SalaryCycleDetailPage />} />
            <Route path="salary-cycles/:id/edit" element={<EditSalaryCyclePage />} />
            <Route path="salary-cycles/:id/print" element={<SalaryCyclePrintPage />} />
            <Route path="salary-cycles/:id/payments" element={<SalaryPaymentListPage />} />
            <Route path="salary-payments" element={<SalaryPaymentsIndexPage />} />
            <Route path="salary-details/:id/payment-history" element={<SalaryPaymentHistoryPage />} />
            <Route path="salary-details/:id/salary-slip" element={<SalarySlipPage />} />
            <Route path="salary-details/:id/print" element={<PrintSalarySlipPage />} />
            <Route path="reports/daily-production" element={<DailyProductionReportPage />} />
            <Route path="reports/employee-production" element={<EmployeeProductionReportPage />} />
            <Route path="reports/salary-register" element={<SalaryRegisterPage />} />
            <Route path="reports/salary-payments" element={<SalaryPaymentReportPage />} />
            <Route path="reports/salary-advances" element={<SalaryAdvanceReportPage />} />
            <Route path="reports/employee-ledger" element={<EmployeeLedgerPage />} />
            <Route path="reports/rate-history" element={<RateHistoryPage />} />
            <Route path="reports/department-summary" element={<DepartmentSummaryPage />} />
            <Route path="settings/profile"           element={<CompanyProfilePage />} />
            <Route path="settings/business"          element={<BusinessSettingsPage />} />
            <Route path="settings/payroll"           element={<PayrollSettingsPage />} />
            <Route path="settings/print"             element={<PrintSettingsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}
