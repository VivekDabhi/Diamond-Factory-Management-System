module ExceptionHandler
  extend ActiveSupport::Concern

  included do
    rescue_from ActiveRecord::RecordNotFound do
      render_error(
        code:    "record_not_found",
        message: "Record not found",
        status:  :not_found
      )
    end

    rescue_from ActiveRecord::RecordInvalid do |e|
      render_error(
        code:    "validation_failed",
        message: "Validation failed",
        details: e.record.errors.to_hash,
        status:  :unprocessable_entity
      )
    end

    rescue_from ActionController::ParameterMissing do |e|
      render_error(
        code:    "parameter_missing",
        message: e.message,
        status:  :bad_request
      )
    end
  end
end
