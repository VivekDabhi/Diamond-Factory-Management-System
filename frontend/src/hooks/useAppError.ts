import { isAxiosError } from 'axios'
import { useTranslation } from 'react-i18next'

export type ErrorCode =
  | 'invalid_credentials'
  | 'unauthorized'
  | 'token_expired'
  | 'invalid_token'
  | 'validation_failed'
  | 'record_not_found'
  | 'parameter_missing'
  | 'salary_advance_allocated'
  | 'employee_not_eligible'
  | 'invalid_parameter'
  | 'salary_period_overlap'
  | 'no_salary_data'
  | 'salary_cycle_not_editable'
  | 'salary_cycle_not_finalized'
  | 'invalid_payment_amount'
  | 'payment_exceeds_remaining'
  | 'invalid_salary_adjustment'
  | 'advance_allocation_error'
  | 'dharmado_configuration_error'
  | 'network_error'
  | 'unknown_error'

export interface AppError {
  code: ErrorCode
  message: string
  details?: unknown
}

interface RailsErrorBody {
  success: false
  error: {
    code: string
    message: string
    details?: unknown
  }
}

function isRailsErrorBody(data: unknown): data is RailsErrorBody {
  return (
    typeof data === 'object' &&
    data !== null &&
    'success' in data &&
    (data as Record<string, unknown>).success === false &&
    'error' in data
  )
}

const KNOWN_CODES = new Set<ErrorCode>([
  'invalid_credentials',
  'unauthorized',
  'token_expired',
  'invalid_token',
  'validation_failed',
  'record_not_found',
  'parameter_missing',
  'salary_advance_allocated',
  'employee_not_eligible',
  'invalid_parameter',
  'salary_period_overlap',
  'no_salary_data',
  'salary_cycle_not_editable',
  'salary_cycle_not_finalized',
  'invalid_payment_amount',
  'payment_exceeds_remaining',
  'invalid_salary_adjustment',
  'advance_allocation_error',
  'dharmado_configuration_error',
  'network_error',
  'unknown_error',
])

function toErrorCode(raw: string): ErrorCode {
  return KNOWN_CODES.has(raw as ErrorCode) ? (raw as ErrorCode) : 'unknown_error'
}

export function parseAppError(error: unknown): AppError {
  if (isAxiosError(error)) {
    if (!error.response) {
      return { code: 'network_error', message: 'Network error' }
    }

    const data: unknown = error.response.data

    if (isRailsErrorBody(data)) {
      const code = toErrorCode(data.error.code)
      return { code, message: data.error.message, details: data.error.details }
    }

    const statusCode = error.response.status
    if (statusCode === 401) return { code: 'unauthorized', message: 'Unauthorized' }
    if (statusCode === 404) return { code: 'record_not_found', message: 'Not found' }
    if (statusCode === 422) return { code: 'validation_failed', message: 'Validation failed' }
  }

  return { code: 'unknown_error', message: 'An unexpected error occurred' }
}

export function useAppError() {
  const { t } = useTranslation()

  function resolveMessage(error: AppError): string {
    const translated = t(`errors.${error.code}`, { defaultValue: '' })
    return translated || error.message
  }

  return { parseAppError, resolveMessage }
}
