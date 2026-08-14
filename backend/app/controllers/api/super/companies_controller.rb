module Api
  module Super
    class CompaniesController < BaseController
      before_action :set_company, only: %i[show update activate deactivate reset_admin_password]

      def index
        scope = Company.where.not(code: "SYSTEM").order(created_at: :desc)
        scope = scope.where("name ILIKE :q OR code ILIKE :q", q: "%#{params[:search].strip}%") if params[:search].present?
        scope = scope.where(active: params[:active] == "true") if params.key?(:active)

        render_success(data: scope.map { |c| company_json(c) })
      end

      def show
        render_success(data: company_json(@company, include_admin: true))
      end

      def create
        result = Auth::RegistrationService.new(create_params).call

        if result.success?
          render_success(
            message: "Company created successfully",
            data: {
              company:  company_json(result.company),
              username: result.user.username,
              password: create_params[:password]
            },
            status: :created
          )
        else
          render_error(
            code:    "validation_failed",
            message: "Company creation failed",
            details: result.errors,
            status:  :unprocessable_entity
          )
        end
      end

      def update
        @company.update!(update_params)
        render_success(data: company_json(@company))
      end

      def activate
        @company.update!(active: true)
        render_success(message: "Company activated", data: company_json(@company))
      end

      def deactivate
        @company.update!(active: false)
        render_success(message: "Company deactivated", data: company_json(@company))
      end

      def reset_admin_password
        admin = @company.users.find_by(role: "company_admin", active: true)
        return render_error(code: "not_found", message: "No active company admin found", status: :not_found) unless admin

        new_password = SecureRandom.alphanumeric(12)
        admin.update!(password: new_password)

        render_success(
          message: "Password reset successfully",
          data: { username: admin.username, new_password: }
        )
      end

      private

      def set_company
        @company = Company.where.not(code: "SYSTEM").find(params[:id])
      end

      def create_params
        params.require(:company).permit(
          :company_name, :owner_name, :mobile, :email,
          :address, :city, :state, :pincode, :country, :gst_number,
          :full_name, :username, :password
        )
      end

      def update_params
        params.require(:company).permit(
          :name, :name_gu, :owner_name, :mobile, :email,
          :address, :city, :state, :pincode, :country, :gst_number
        )
      end

      def company_json(company, include_admin: false)
        data = {
          id:         company.id,
          code:       company.code,
          name:       company.name,
          name_gu:    company.name_gu,
          owner_name: company.owner_name,
          mobile:     company.mobile,
          email:      company.email,
          city:       company.city,
          state:      company.state,
          address:    company.address,
          gst_number: company.gst_number,
          active:     company.active,
          created_at: company.created_at
        }

        if include_admin
          admin = company.users.find_by(role: "company_admin")
          data[:admin] = admin ? { id: admin.id, name: admin.name, username: admin.username, active: admin.active } : nil
        end

        data
      end
    end
  end
end
