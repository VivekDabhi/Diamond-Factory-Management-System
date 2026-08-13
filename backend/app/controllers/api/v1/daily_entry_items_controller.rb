module Api
  module V1
    class DailyEntryItemsController < BaseController
      include DailyEntries::HistoricalRateLookup

      before_action :set_daily_entry
      before_action :set_item, only: %i[update destroy]

      # POST /api/v1/daily_entries/:daily_entry_id/items
      def create
        return render_locked if salary_locked?

        employee = current_company.employees.find_by(id: item_create_params[:employee_id])
        return render_error(code: "record_not_found", message: "Employee not found", status: :not_found) unless employee

        unless employee.active?
          return render_error(code: "employee_not_eligible", message: "Employee is not active", status: :unprocessable_entity)
        end

        unless employee.department_id == @daily_entry.department_id
          return render_error(code: "employee_not_eligible", message: "Employee does not belong to this department", status: :unprocessable_entity)
        end

        unless employee.diamond_type_id == @daily_entry.diamond_type_id
          return render_error(code: "employee_not_eligible", message: "Employee does not have this diamond type", status: :unprocessable_entity)
        end

        if @daily_entry.daily_entry_items.exists?(employee_id: employee.id)
          return render_error(code: "duplicate_employee", message: "Employee already added to this entry", status: :unprocessable_entity)
        end

        rate_record = find_applicable_rate(
          current_company,
          @daily_entry.department_id,
          @daily_entry.diamond_type_id,
          @daily_entry.entry_date
        )

        unless rate_record
          return render_error(code: "no_applicable_rate", message: "No applicable diamond rate found for this entry date", status: :unprocessable_entity)
        end

        pieces = item_create_params[:pieces].to_i
        amount = BigDecimal(pieces.to_s) * rate_record.rate

        item = @daily_entry.daily_entry_items.create!(
          employee:,
          pieces:,
          rate:   rate_record.rate,
          amount:,
          notes:  item_create_params[:notes].presence
        )

        render_success(data: item_json(item), status: :created)
      end

      # PATCH /api/v1/daily_entries/:daily_entry_id/items/:id
      def update
        return render_locked if salary_locked?

        new_pieces = item_update_params[:pieces].to_i
        # Use stored historical rate — never re-query DiamondRate
        new_amount = BigDecimal(new_pieces.to_s) * @item.rate

        @item.update!(
          pieces: new_pieces,
          amount: new_amount,
          notes:  item_update_params.key?(:notes) ? item_update_params[:notes] : @item.notes
        )

        render_success(data: item_json(@item))
      end

      # DELETE /api/v1/daily_entries/:daily_entry_id/items/:id
      def destroy
        return render_locked if salary_locked?

        @item.destroy!
        render_success(data: { id: @item.id }, message: "Employee removed from entry")
      end

      private

      def set_daily_entry
        @daily_entry = find_company_record!(current_company.daily_entries, params[:daily_entry_id])
      end

      def set_item
        @item = @daily_entry.daily_entry_items.find(params[:id])
      end

      def item_create_params
        params.require(:daily_entry_item).permit(:employee_id, :pieces, :notes)
      end

      def item_update_params
        params.require(:daily_entry_item).permit(:pieces, :notes)
      end

      def salary_locked?
        current_company.salary_cycles
                       .where(status: %w[finalized paid])
                       .where("from_date <= ? AND to_date >= ?", @daily_entry.entry_date, @daily_entry.entry_date)
                       .where("department_id IS NULL OR department_id = ?", @daily_entry.department_id)
                       .exists?
      end

      def render_locked
        render_error(
          code:    "daily_entry_locked",
          message: "This daily entry is locked by a finalized salary cycle and cannot be modified",
          status:  :unprocessable_entity
        )
      end

      def item_json(i)
        i.reload if i.employee.nil?
        emp = i.employee
        {
          id:       i.id,
          employee: {
            id:              emp.id,
            employee_number: emp.employee_number,
            name:            emp.name,
            mobile_number:   emp.mobile_number,
            village:         emp.village
          },
          pieces:     i.pieces,
          rate:       i.rate,
          amount:     i.amount,
          notes:      i.notes,
          created_at: i.created_at,
          updated_at: i.updated_at
        }
      end
    end
  end
end
