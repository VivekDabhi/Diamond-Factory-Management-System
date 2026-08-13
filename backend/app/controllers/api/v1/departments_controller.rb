module Api
  module V1
    class DepartmentsController < BaseController
      before_action :set_department, only: %i[show update]

      def index
        scope = current_company.departments
        scope = apply_search(scope)
        scope = apply_active_filter(scope)
        scope = scope.order(active: :desc, name: :asc)

        pagy, departments = pagy(scope)
        render_success(data: departments.map { |d| department_json(d) }, meta: pagy_metadata(pagy))
      end

      def show
        render_success(data: department_json(@department))
      end

      def create
        department = current_company.departments.build(department_params)
        department.save!
        render_success(data: department_json(department), status: :created)
      end

      def update
        @department.update!(department_params)
        render_success(data: department_json(@department))
      end

      def options
        departments = current_company.departments.where(active: true).order(:name)
        render_success(data: departments.map { |d| { id: d.id, name: d.name, name_gu: d.name_gu } })
      end

      private

      def set_department
        @department = find_company_record!(current_company.departments, params[:id])
      end

      def department_params
        params.require(:department).permit(:name, :name_gu, :active)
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

      def department_json(d)
        {
          id:         d.id,
          name:       d.name,
          name_gu:    d.name_gu,
          active:     d.active,
          created_at: d.created_at,
          updated_at: d.updated_at
        }
      end
    end
  end
end
