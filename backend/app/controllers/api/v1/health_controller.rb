module Api
  module V1
    class HealthController < BaseController
      skip_before_action :authenticate_request!

      def show
        ActiveRecord::Base.connection.execute("SELECT 1")

        render_success(
          data: {
            status: "ok",
            database: "connected"
          }
        )
      end
    end
  end
end