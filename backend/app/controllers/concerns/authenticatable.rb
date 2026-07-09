module Authenticatable
  extend ActiveSupport::Concern

  included do
    before_action :authenticate_request!
  end

  private

  def authenticate_request!
    token = extract_token
    return unauthorized_response("unauthorized", "Authentication required") unless token

    payload = decode_token(token)
    return unless payload

    user = User.find_by(id: payload[:user_id])

    unless user&.active? && payload[:company_id] == user.company_id
      return unauthorized_response("unauthorized", "Invalid user")
    end

    Current.user    = user
    Current.company = user.company
  end

  def extract_token
    header = request.headers["Authorization"]
    header&.match(/\ABearer (.+)\z/)&.captures&.first
  end

  def decode_token(token)
    JsonWebToken.decode(token)
  rescue JWT::ExpiredSignature
    unauthorized_response("token_expired", "Token has expired")
    nil
  rescue JWT::DecodeError
    unauthorized_response("invalid_token", "Invalid authentication token")
    nil
  end

  def unauthorized_response(code, message)
    render_error(code:, message:, status: :unauthorized)
  end
end
