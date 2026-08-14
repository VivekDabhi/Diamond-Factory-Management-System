module Api
  module Super
    class AuthController < BaseController
      skip_before_action :authenticate_super_admin!, only: :login

      def login
        user = User.joins(:company)
                   .find_by(username: login_params[:username], active: true, role: "super_admin")

        unless user&.authenticate(login_params[:password])
          return render_error(
            code:    "invalid_credentials",
            message: "Invalid username or password",
            status:  :unauthorized
          )
        end

        token = JsonWebToken.encode({ user_id: user.id, company_id: user.company_id })

        render_success(
          message: "Login successful",
          data: {
            token: token,
            admin: { id: user.id, name: user.name, username: user.username }
          }
        )
      end

      def me
        render_success(data: { id: current_admin.id, name: current_admin.name, username: current_admin.username })
      end

      private

      def login_params
        params.require(:auth).permit(:username, :password)
      end
    end
  end
end
