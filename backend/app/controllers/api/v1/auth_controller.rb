module Api
  module V1
    class AuthController < BaseController
      skip_before_action :authenticate_request!, only: %i[login]

      def login
        company = Company.find_by(
          code: login_params[:company_code],
          active: true
        )

        user = company&.users&.find_by(
          username: login_params[:username],
          active: true
        )

        unless user&.authenticate(login_params[:password])
          return render_error(
            code: "invalid_credentials",
            message: "Invalid company code, username, or password",
            status: :unauthorized
          )
        end

        payload = {
          user_id: user.id,
          company_id: user.company_id
        }

        token = JsonWebToken.encode(payload)

        render_success(
          message: "Login successful",
          data: {
            token: token,
            user: user_payload(user),
            company: company_payload(company)
          }
        )
      end

      def me
        render_success(
          data: {
            user:    user_payload(Current.user),
            company: company_payload(Current.company)
          }
        )
      end

      private

      def login_params
        params.require(:auth).permit(:company_code, :username, :password)
      end

      def user_payload(user)
        {
          id:                 user.id,
          name:               user.name,
          username:           user.username,
          role:               user.role,
          preferred_language: user.preferred_language
        }
      end

      def company_payload(company)
        {
          id:      company.id,
          name:    company.name,
          name_gu: company.name_gu,
          code:    company.code
        }
      end
    end
  end
end
