module Api
  module V1
    class DiamondTypesController < BaseController
      before_action :set_diamond_type, only: %i[show update]

      def index
        scope = current_company.diamond_types
        scope = apply_search(scope)
        scope = apply_active_filter(scope)
        scope = scope.order(active: :desc, name: :asc)

        pagy, diamond_types = pagy(scope)
        render_success(data: diamond_types.map { |dt| diamond_type_json(dt) }, meta: pagy_metadata(pagy))
      end

      def show
        render_success(data: diamond_type_json(@diamond_type))
      end

      def create
        diamond_type = current_company.diamond_types.build(diamond_type_params)
        diamond_type.save!
        render_success(data: diamond_type_json(diamond_type), status: :created)
      end

      def update
        @diamond_type.update!(diamond_type_params)
        render_success(data: diamond_type_json(@diamond_type))
      end

      def options
        diamond_types = current_company.diamond_types.where(active: true).order(:name)
        render_success(data: diamond_types.map { |dt| { id: dt.id, name: dt.name, name_gu: dt.name_gu } })
      end

      private

      def set_diamond_type
        @diamond_type = find_company_record!(current_company.diamond_types, params[:id])
      end

      def diamond_type_params
        params.require(:diamond_type).permit(:name, :name_gu, :active)
      end

      def apply_search(scope)
        return scope if params[:search].blank?

        term = "%#{ActiveRecord::Base.sanitize_sql_like(params[:search].strip)}%"
        scope.where("name ILIKE :term OR name_gu ILIKE :term", term:)
      end

      def apply_active_filter(scope)
        return scope unless params.key?(:active)

        case params[:active]
        when "true"  then scope.where(active: true)
        when "false" then scope.where(active: false)
        else scope
        end
      end

      def diamond_type_json(dt)
        {
          id:         dt.id,
          name:       dt.name,
          name_gu:    dt.name_gu,
          active:     dt.active,
          created_at: dt.created_at,
          updated_at: dt.updated_at
        }
      end
    end
  end
end
