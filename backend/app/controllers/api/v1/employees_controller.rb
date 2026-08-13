module Api
  module V1
    class EmployeesController < BaseController
      before_action :set_employee, only: %i[show update]

      def options
        employees = current_company.employees.where(active: true).order(:employee_number)
        render_success(data: employees.map { |e| { id: e.id, employee_number: e.employee_number, name: e.name, village: e.village } })
      end
      def index
        scope = current_company.employees.includes(:department, :diamond_type)
        scope = apply_search(scope)
        scope = apply_filters(scope)
        scope = scope.order(active: :desc, employee_number: :asc)

        pagy, employees = pagy(scope)
        render_success(data: employees.map { |e| employee_json(e) }, meta: pagy_metadata(pagy))
      end

      def show
        render_success(data: employee_json(@employee))
      end

      def create
        employee = current_company.employees.build(employee_params)
        resolve_associations!(employee)
        employee.save!
        render_success(data: employee_json(employee), status: :created)
      end

      def update
        @employee.assign_attributes(employee_params)
        resolve_associations!(@employee)
        @employee.save!
        render_success(data: employee_json(@employee))
      end

      private

      def set_employee
        @employee = find_company_record!(
          current_company.employees.includes(:department, :diamond_type),
          params[:id]
        )
      end

      def employee_params
        params.require(:employee).permit(
          :employee_number, :name, :mobile_number, :village,
          :department_id, :diamond_type_id, :active
        )
      end

      def resolve_associations!(employee)
        if employee.department_id_changed? || employee.new_record?
          employee.department = find_company_record!(current_company.departments, employee.department_id)
        end
        if employee.diamond_type_id_changed? || employee.new_record?
          employee.diamond_type = find_company_record!(current_company.diamond_types, employee.diamond_type_id)
        end
      end

      def apply_search(scope)
        return scope if params[:search].blank?

        term = "%#{ActiveRecord::Base.sanitize_sql_like(params[:search].strip)}%"
        scope.where(
          "employee_number ILIKE :term OR name ILIKE :term OR mobile_number ILIKE :term OR village ILIKE :term",
          term:
        )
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

        return scope unless params.key?(:active)

        case params[:active]
        when "true"  then scope.where(active: true)
        when "false" then scope.where(active: false)
        else scope
        end
      end

      def employee_json(e)
        {
          id:              e.id,
          employee_number: e.employee_number,
          name:            e.name,
          mobile_number:   e.mobile_number,
          village:         e.village,
          active:          e.active,
          department:      { id: e.department.id, name: e.department.name, name_gu: e.department.name_gu },
          diamond_type:    { id: e.diamond_type.id, name: e.diamond_type.name, name_gu: e.diamond_type.name_gu },
          created_at:      e.created_at,
          updated_at:      e.updated_at
        }
      end
    end
  end
end
