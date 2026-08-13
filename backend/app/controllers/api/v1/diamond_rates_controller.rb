module Api
  module V1
    class DiamondRatesController < BaseController
      before_action :set_diamond_rate, only: %i[show update replace]

      def index
        scope = current_company.diamond_rates.includes(:department, :diamond_type)
        scope = apply_filters(scope)
        scope = scope.order(active: :desc, effective_from: :desc)

        pagy, rates = pagy(scope)
        render_success(data: rates.map { |r| rate_json(r) }, meta: pagy_metadata(pagy))
      end

      def show
        render_success(data: rate_json(@diamond_rate))
      end

      def create
        rate = current_company.diamond_rates.build(rate_params)
        resolve_associations!(rate)
        rate.save!
        render_success(data: rate_json(rate), status: :created)
      end

      def update
        @diamond_rate.update!(rate_params)
        render_success(data: rate_json(@diamond_rate))
      end

      def replace
        new_effective_from = parse_date_param(params[:effective_from], :effective_from)
        return unless new_effective_from

        unless new_effective_from > @diamond_rate.effective_from
          return render_error(
            code:    "invalid_parameter",
            message: "New effective date must be after current effective date",
            status:  :bad_request
          )
        end

        new_rate_value = params[:rate]
        if new_rate_value.blank?
          return render_error(code: "parameter_missing", message: "rate is required", status: :bad_request)
        end

        new_record = nil
        ActiveRecord::Base.transaction do
          @diamond_rate.update!(active: false, effective_to: new_effective_from - 1.day)

          new_record = current_company.diamond_rates.create!(
            department:     @diamond_rate.department,
            diamond_type:   @diamond_rate.diamond_type,
            rate:           new_rate_value,
            effective_from: new_effective_from,
            effective_to:   nil,
            active:         true
          )
        end

        render_success(data: rate_json(new_record.reload), status: :created)
      end

      # GET /api/v1/diamond_rates/applicable?department_id=&diamond_type_id=&date=
      def applicable
        dept = current_company.departments.find_by(id: params[:department_id])
        return render_error(code: "record_not_found", message: "Department not found", status: :not_found) unless dept

        dt = current_company.diamond_types.find_by(id: params[:diamond_type_id])
        return render_error(code: "record_not_found", message: "Diamond type not found", status: :not_found) unless dt

        date = begin
          Date.parse(params[:date].to_s)
        rescue ArgumentError, TypeError
          return render_error(code: "invalid_parameter", message: "Invalid date", status: :bad_request)
        end

        rate = current_company.diamond_rates
                              .where(department_id: dept.id, diamond_type_id: dt.id)
                              .where("effective_from <= ?", date)
                              .where("effective_to IS NULL OR effective_to >= ?", date)
                              .order(effective_from: :desc)
                              .first

        if rate
          render_success(data: { rate: rate.rate, effective_from: rate.effective_from, effective_to: rate.effective_to })
        else
          render_error(code: "no_applicable_rate", message: "No applicable rate found for the selected date", status: :not_found)
        end
      end

      def history
        scope = current_company.diamond_rates.includes(:department, :diamond_type)
        scope = apply_history_filters(scope)
        scope = scope.order(effective_from: :desc)

        pagy, rates = pagy(scope)
        render_success(data: rates.map { |r| rate_json(r) }, meta: pagy_metadata(pagy))
      end

      private

      def set_diamond_rate
        @diamond_rate = find_company_record!(
          current_company.diamond_rates.includes(:department, :diamond_type),
          params[:id]
        )
      end

      def rate_params
        params.require(:diamond_rate).permit(
          :department_id, :diamond_type_id, :rate,
          :effective_from, :effective_to, :active
        )
      end

      def resolve_associations!(rate)
        if rate.department_id.present?
          rate.department = find_company_record!(current_company.departments, rate.department_id)
        end
        if rate.diamond_type_id.present?
          rate.diamond_type = find_company_record!(current_company.diamond_types, rate.diamond_type_id)
        end
      end

      def apply_filters(scope)
        if params[:department_id].present?
          dept = current_company.departments.find_by(id: params[:department_id])
          scope = dept ? scope.where(department_id: dept.id) : scope.none
        end

        if params[:diamond_type_id].present?
          dt = current_company.diamond_types.find_by(id: params[:diamond_type_id])
          scope = dt ? scope.where(diamond_type_id: dt.id) : scope.none
        end

        if params.key?(:active)
          case params[:active]
          when "true"  then scope = scope.where(active: true)
          when "false" then scope = scope.where(active: false)
          end
        end

        if params[:effective_on].present?
          date = parse_date_param(params[:effective_on], :effective_on)
          return scope.none unless date

          scope = scope.where("effective_from <= ?", date)
                       .where("effective_to IS NULL OR effective_to >= ?", date)
        end

        scope
      end

      def apply_history_filters(scope)
        if params[:department_id].present?
          dept = current_company.departments.find_by(id: params[:department_id])
          scope = dept ? scope.where(department_id: dept.id) : scope.none
        end

        if params[:diamond_type_id].present?
          dt = current_company.diamond_types.find_by(id: params[:diamond_type_id])
          scope = dt ? scope.where(diamond_type_id: dt.id) : scope.none
        end

        from_date = params[:from_date].present? ? parse_date_param(params[:from_date], :from_date) : nil
        to_date   = params[:to_date].present?   ? parse_date_param(params[:to_date],   :to_date)   : nil

        if from_date == :invalid || to_date == :invalid
          return scope.none
        end

        if from_date
          scope = scope.where("effective_to IS NULL OR effective_to >= ?", from_date)
        end

        if to_date
          scope = scope.where("effective_from <= ?", to_date)
        end

        scope
      end

      def parse_date_param(value, param_name)
        Date.parse(value.to_s)
      rescue ArgumentError, TypeError
        render_error(
          code:    "invalid_parameter",
          message: "Invalid date for #{param_name}",
          status:  :bad_request
        )
        nil
      end

      def rate_json(r)
        {
          id:             r.id,
          rate:           r.rate,
          effective_from: r.effective_from,
          effective_to:   r.effective_to,
          active:         r.active,
          department:     { id: r.department.id, name: r.department.name, name_gu: r.department.name_gu },
          diamond_type:   { id: r.diamond_type.id, name: r.diamond_type.name, name_gu: r.diamond_type.name_gu },
          created_at:     r.created_at,
          updated_at:     r.updated_at
        }
      end
    end
  end
end
