module Auth
  class RegistrationService
    Result = Struct.new(:success?, :token, :user, :company, :errors, keyword_init: true)

    def initialize(params)
      @params = params
    end

    def call
      ActiveRecord::Base.transaction do
        company  = build_company!
        _setting = build_settings!(company)
        user     = build_user!(company)
        token    = JsonWebToken.encode({ user_id: user.id, company_id: company.id })

        Result.new(success?: true, token: token, user: user, company: company)
      end
    rescue ActiveRecord::RecordInvalid => e
      Result.new(success?: false, errors: e.record.errors.to_hash)
    end

    private

    def build_company!
      Company.create!(
        name:       @params[:company_name],
        name_gu:    @params[:company_name],
        code:       generate_code(@params[:company_name]),
        owner_name: @params[:owner_name],
        mobile:     @params[:mobile],
        address:    @params[:address],
        city:       @params[:city],
        state:      @params[:state],
        gst_number: @params[:gst_number],
        active:     true
      )
    end

    def build_settings!(company)
      CompanySetting.create!(
        company:                company,
        default_language:       "gu",
        dharmado_enabled:       true,
        dharmado_rounding_base: 100
      )
    end

    def build_user!(company)
      User.create!(
        company:               company,
        name:                  @params[:full_name],
        username:              @params[:username] || @params[:email].downcase.strip,
        password:              @params[:password],
        password_confirmation: @params[:password_confirmation],
        role:                  "company_admin",
        preferred_language:    "gu",
        active:                true
      )
    end

    # Derive a short unique code: first 6 alphanum chars of name + 4-char random suffix
    def generate_code(name)
      base = name.gsub(/[^a-zA-Z0-9]/, "").upcase.first(6).presence || "CO"
      loop do
        code = "#{base}#{SecureRandom.alphanumeric(4).upcase}"
        break code unless Company.exists?(code: code)
      end
    end
  end
end
