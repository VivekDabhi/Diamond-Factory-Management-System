module Api
  module V1
    class CompanySettingsController < BaseController
      def show_profile
        render_success(data: profile_payload(current_company))
      end

      def update_profile
        current_company.update!(profile_params)
        render_success(message: "Profile updated", data: profile_payload(current_company))
      rescue ActiveRecord::RecordInvalid => e
        render_error(code: "validation_failed", message: "Validation failed",
                     details: e.record.errors.to_hash, status: :unprocessable_entity)
      end

      def show_settings
        setting = current_company.company_setting
        render_success(data: settings_payload(setting))
      end

      def update_settings
        setting = current_company.company_setting
        setting.update!(settings_params)
        render_success(message: "Settings updated", data: settings_payload(setting))
      rescue ActiveRecord::RecordInvalid => e
        render_error(code: "validation_failed", message: "Validation failed",
                     details: e.record.errors.to_hash, status: :unprocessable_entity)
      end

      private

      def profile_params
        params.require(:profile).permit(
          :name, :name_gu, :owner_name, :email, :mobile,
          :address, :city, :state, :pincode, :country, :gst_number
        )
      end

      def settings_params
        params.require(:settings).permit(
          :default_language, :currency, :date_format, :timezone,
          :financial_year_start, :financial_year_end,
          :default_payment_method, :allow_partial_payments,
          :dharmado_enabled, :dharmado_rounding_base,
          :print_footer, :authorized_signature_name, :signature_title,
          :show_address, :show_gst,
          :items_per_page
        )
      end

      def profile_payload(company)
        {
          id:         company.id,
          name:       company.name,
          name_gu:    company.name_gu,
          code:       company.code,
          owner_name: company.owner_name,
          email:      company.email,
          mobile:     company.mobile,
          address:    company.address,
          city:       company.city,
          state:      company.state,
          pincode:    company.pincode,
          country:    company.country,
          gst_number: company.gst_number
        }
      end

      def settings_payload(setting)
        {
          default_language:          setting.default_language,
          currency:                  setting.currency,
          date_format:               setting.date_format,
          timezone:                  setting.timezone,
          financial_year_start:      setting.financial_year_start,
          financial_year_end:        setting.financial_year_end,
          default_payment_method:    setting.default_payment_method,
          allow_partial_payments:    setting.allow_partial_payments,
          dharmado_enabled:          setting.dharmado_enabled,
          dharmado_rounding_base:    setting.dharmado_rounding_base,
          print_footer:              setting.print_footer,
          authorized_signature_name: setting.authorized_signature_name,
          signature_title:           setting.signature_title,
          show_address:              setting.show_address,
          show_gst:                  setting.show_gst,
          items_per_page:            setting.items_per_page
        }
      end
    end
  end
end
