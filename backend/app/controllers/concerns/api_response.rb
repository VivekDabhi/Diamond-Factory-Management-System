module ApiResponse
  extend ActiveSupport::Concern

  def render_success(data:, message: nil, meta: nil, status: :ok)
    payload = { success: true, data:, message: }
    payload[:meta] = meta if meta
    render json: payload, status:
  end

  def render_error(code:, message:, details: nil, status: :unprocessable_entity)
    error = { code:, message: }
    error[:details] = details if details
    render json: { success: false, error: }, status:
  end
end
