module Api
  module V1
    class AuthController < BaseController
      skip_before_action :authenticate_request!, only: [:login]

      def login
        company = Company.find_by(
          code: params[:company_code],
          active: true
        )

        user = company&.users&.find_by(
          username: params[:username],
          active: true
        )

        unless user&.authenticate(params[:password])
          return render_error(
            code: "invalid_credentials",
            message: "Invalid company code, username, or password",
            status: :unauthorized
          )
        end

        payload = {
          user_id: user.id,
          company_id: company.id
        }

        token = JsonWebToken.encode(payload)

        render_success(
          data: {
            token: token,
            user: {
              id: user.id,
              name: user.name,
              username: user.username,
              preferred_language: user.preferred_language
            },
            company: {
              id: company.id,
              name: company.name,
              name_gu: company.name_gu,
              code: company.code
            }
          },
          message: "Login successful"
        )
      end

      def me
        render_success(
          data: {
            user: {
              id: Current.user.id,
              name: Current.user.name,
              username: Current.user.username,
              preferred_language: Current.user.preferred_language
            },
            company: {
              id: Current.company.id,
              name: Current.company.name,
              name_gu: Current.company.name_gu,
              code: Current.company.code
            }
          }
        )
      end
    end
  end
end
