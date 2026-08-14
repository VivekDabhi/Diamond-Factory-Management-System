module Api
  module Super
    class BaseController < ApplicationController
      include ApiResponse
      include ExceptionHandler

      before_action :authenticate_super_admin!

      private

      def authenticate_super_admin!
        token = request.headers["Authorization"]&.match(/\ABearer (.+)\z/)&.captures&.first
        return render_error(code: "unauthorized", message: "Authentication required", status: :unauthorized) unless token

        payload = JsonWebToken.decode(token)
        user    = User.find_by(id: payload[:user_id])

        unless user&.active? && user.super_admin? && payload[:company_id] == user.company_id
          return render_error(code: "forbidden", message: "Super admin access required", status: :forbidden)
        end

        @current_admin = user
      rescue JWT::ExpiredSignature
        render_error(code: "token_expired", message: "Token has expired", status: :unauthorized)
      rescue JWT::DecodeError
        render_error(code: "invalid_token", message: "Invalid token", status: :unauthorized)
      end

      attr_reader :current_admin
    end
  end
end
