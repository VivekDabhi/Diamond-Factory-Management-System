module DailyEntries
  class CreateService
    include HistoricalRateLookup

    Result = Struct.new(:success?, :daily_entry, :error_code, :error_message, :error_details, keyword_init: true)

    def initialize(company:, current_user:, params:)
      @company      = company
      @current_user = current_user
      @params       = params
    end

    def call
      entry_date      = parse_date(@params[:entry_date])
      return error("invalid_parameter", "entry_date is invalid") unless entry_date

      department   = @company.departments.find_by(id: @params[:department_id])
      return error("record_not_found", "Department not found") unless department

      diamond_type = @company.diamond_types.find_by(id: @params[:diamond_type_id])
      return error("record_not_found", "Diamond type not found") unless diamond_type

      items_params = Array(@params[:items])
      return error("invalid_parameter", "At least one employee entry is required") if items_params.empty?

      employee_ids = items_params.map { |i| i[:employee_id].to_i }
      if employee_ids.uniq.length != employee_ids.length
        return error("duplicate_employee", "Duplicate employees in request")
      end

      rate_record = find_applicable_rate(@company, department.id, diamond_type.id, entry_date)
      unless rate_record
        return error("no_applicable_rate", "No applicable diamond rate found for the selected date, department, and diamond type")
      end

      daily_entry = nil

      ActiveRecord::Base.transaction do
        daily_entry = @company.daily_entries.build(
          entry_date:,
          department:,
          diamond_type:,
          created_by: @current_user
        )
        daily_entry.save!

        items_params.each do |item_p|
          employee = @company.employees.find_by(id: item_p[:employee_id].to_i)
          raise ActiveRecord::Rollback unless employee

          unless employee.active?
            raise ActiveRecord::RecordInvalid.new(daily_entry).tap {
              daily_entry.errors.add(:base, "Employee #{employee.employee_number} is not active")
            }
          end

          unless employee.department_id == department.id
            raise ActiveRecord::RecordInvalid.new(daily_entry).tap {
              daily_entry.errors.add(:base, "Employee #{employee.employee_number} does not belong to this department")
            }
          end

          unless employee.diamond_type_id == diamond_type.id
            raise ActiveRecord::RecordInvalid.new(daily_entry).tap {
              daily_entry.errors.add(:base, "Employee #{employee.employee_number} does not have this diamond type")
            }
          end

          pieces = item_p[:pieces].to_i
          rate   = rate_record.rate
          amount = BigDecimal(pieces.to_s) * rate

          daily_entry.daily_entry_items.create!(
            employee:,
            pieces:,
            rate:,
            amount:,
            notes: item_p[:notes].presence
          )
        end
      end

      Result.new(success?: true, daily_entry: daily_entry.reload)
    rescue ActiveRecord::RecordInvalid => e
      Result.new(success?: false, error_code: "validation_failed",
                 error_message: "Validation failed",
                 error_details: e.record.errors.to_hash)
    rescue ActiveRecord::RecordNotUnique
      Result.new(success?: false, error_code: "duplicate_daily_entry",
                 error_message: "A daily entry already exists for this date, department, and diamond type")
    end

    private

    def parse_date(value)
      Date.parse(value.to_s)
    rescue ArgumentError, TypeError
      nil
    end

    def error(code, message, details = nil)
      Result.new(success?: false, error_code: code, error_message: message, error_details: details)
    end
  end
end
