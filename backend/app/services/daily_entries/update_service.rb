module DailyEntries
  class UpdateService
    include HistoricalRateLookup

    Result = Struct.new(:success?, :daily_entry, :error_code, :error_message, :error_details, keyword_init: true)

    def initialize(company:, daily_entry:, params:)
      @company     = company
      @daily_entry = daily_entry
      @params      = params
    end

    def call
      new_date         = parse_date_if_present(@params[:entry_date], @daily_entry.entry_date)
      return error("invalid_parameter", "entry_date is invalid") if new_date.nil?

      new_department   = resolve_department(@params[:department_id])
      return error("record_not_found", "Department not found") if new_department == :not_found

      new_diamond_type = resolve_diamond_type(@params[:diamond_type_id])
      return error("record_not_found", "Diamond type not found") if new_diamond_type == :not_found

      scope_changed = new_date != @daily_entry.entry_date ||
                      new_department.id != @daily_entry.department_id ||
                      new_diamond_type.id != @daily_entry.diamond_type_id

      ActiveRecord::Base.transaction do
        if scope_changed && @daily_entry.daily_entry_items.exists?
          # Validate all existing employees still match new dept/type
          @daily_entry.daily_entry_items.includes(:employee).each do |item|
            emp = item.employee
            unless emp.department_id == new_department.id
              raise ActiveRecord::RecordInvalid.new(@daily_entry).tap {
                @daily_entry.errors.add(:base, "Employee #{emp.employee_number} does not belong to the new department")
              }
            end
            unless emp.diamond_type_id == new_diamond_type.id
              raise ActiveRecord::RecordInvalid.new(@daily_entry).tap {
                @daily_entry.errors.add(:base, "Employee #{emp.employee_number} does not have the new diamond type")
              }
            end
          end

          # Find new applicable rate
          rate_record = find_applicable_rate(@company, new_department.id, new_diamond_type.id, new_date)
          unless rate_record
            raise ActiveRecord::RecordInvalid.new(@daily_entry).tap {
              @daily_entry.errors.add(:base, "No applicable diamond rate found for the new date/department/diamond type")
            }
          end

          # Recalculate all items
          @daily_entry.daily_entry_items.each do |item|
            new_amount = BigDecimal(item.pieces.to_s) * rate_record.rate
            item.update!(rate: rate_record.rate, amount: new_amount)
          end
        end

        @daily_entry.update!(
          entry_date:   new_date,
          department:   new_department,
          diamond_type: new_diamond_type,
          notes:        @params.key?(:notes) ? @params[:notes] : @daily_entry.notes
        )
      end

      Result.new(success?: true, daily_entry: @daily_entry.reload)
    rescue ActiveRecord::RecordInvalid => e
      Result.new(success?: false, error_code: "validation_failed",
                 error_message: "Validation failed",
                 error_details: e.record.errors.to_hash)
    rescue ActiveRecord::RecordNotUnique
      Result.new(success?: false, error_code: "duplicate_daily_entry",
                 error_message: "A daily entry already exists for this date, department, and diamond type")
    end

    private

    def parse_date_if_present(value, fallback)
      return fallback if value.blank?
      Date.parse(value.to_s)
    rescue ArgumentError, TypeError
      nil
    end

    def resolve_department(id)
      return @daily_entry.department if id.blank?
      @company.departments.find_by(id:) || :not_found
    end

    def resolve_diamond_type(id)
      return @daily_entry.diamond_type if id.blank?
      @company.diamond_types.find_by(id:) || :not_found
    end

    def error(code, message, details = nil)
      Result.new(success?: false, error_code: code, error_message: message, error_details: details)
    end
  end
end
