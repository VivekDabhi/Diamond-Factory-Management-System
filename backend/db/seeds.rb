# frozen_string_literal: true

# =============================================================================
# Bapa Sitaram Diamond — Development Seeds
# Idempotent: safe to run multiple times via bin/rails db:seed
# =============================================================================

# ── Super Admin (SYSTEM company) ─────────────────────────────────────────────

system_company = Company.find_or_initialize_by(code: "SYSTEM")
system_company.assign_attributes(
  name:       "System",
  name_gu:    "System",
  owner_name: "Super Admin",
  mobile:     "0000000000",
  city:       "System",
  state:      "System",
  active:     true
)
system_company.save!

CompanySetting.find_or_create_by!(company: system_company) do |s|
  s.default_language = "en"
end

super_admin = User.find_or_initialize_by(company: system_company, username: "superadmin")
super_admin.assign_attributes(
  name:               "Super Admin",
  role:               "super_admin",
  preferred_language: "en",
  active:             true,
  password:           "superadmin123"
)
super_admin.save!

# ── Company ──────────────────────────────────────────────────────────────────

company = Company.find_or_initialize_by(code: "BSD")
company.assign_attributes(
  name:    "Bapa Sitaram Diamond",
  name_gu: "બાપા સીતારામ ડાયમંડ",
  active:  true
)
company.save!

# ── CompanySetting ────────────────────────────────────────────────────────────

setting = CompanySetting.find_or_initialize_by(company: company)
setting.assign_attributes(
  default_language:       "gu",
  dharmado_enabled:       true,
  dharmado_rounding_base: 100
)
setting.save!

# ── Admin User ────────────────────────────────────────────────────────────────

admin = User.find_or_initialize_by(company: company, username: "admin")
admin.assign_attributes(
  name:               "Admin",
  preferred_language: "gu",
  active:             true,
  password:           "password123"
)
admin.save!

# ── Departments ───────────────────────────────────────────────────────────────

department_data = [
  { name: "VM",      name_gu: "વી.એમ."   },
  { name: "Vekaria", name_gu: "વેકરીયા" },
  { name: "Polish",  name_gu: "પોલિશ"   }
]

departments = department_data.each_with_object({}) do |attrs, memo|
  dept = Department.find_or_initialize_by(company: company, name: attrs[:name])
  dept.assign_attributes(name_gu: attrs[:name_gu], active: true)
  dept.save!
  memo[attrs[:name]] = dept
end

# ── Diamond Types ─────────────────────────────────────────────────────────────

diamond_type_data = [
  { name: "Table",    name_gu: "ટેબલ"  },
  { name: "Touching", name_gu: "ટચિંગ" },
  { name: "Pel",      name_gu: "પેલ"   },
  { name: "Single",   name_gu: "સિંગલ" }
]

diamond_types = diamond_type_data.each_with_object({}) do |attrs, memo|
  dt = DiamondType.find_or_initialize_by(company: company, name: attrs[:name])
  dt.assign_attributes(name_gu: attrs[:name_gu], active: true)
  dt.save!
  memo[attrs[:name]] = dt
end

# ── Employees ─────────────────────────────────────────────────────────────────

employee_data = [
  { number: "EMP0001", name: "રમેશ પટેલ",       village: "સુરત",    dept: "VM",      dt: "Table"    },
  { number: "EMP0002", name: "સુરેશ ભાઈ",       village: "અમરેલી",  dept: "VM",      dt: "Touching" },
  { number: "EMP0003", name: "ભાવેશ સોલંકી",    village: "ભાવનગર",  dept: "Vekaria", dt: "Pel"      },
  { number: "EMP0004", name: "નીલેશ ચૌહાણ",     village: "જૂનાગઢ",  dept: "Vekaria", dt: "Single"   },
  { number: "EMP0005", name: "કિરણ વ્યાસ",      village: "રાજકોટ",  dept: "Polish",  dt: "Table"    },
  { number: "EMP0006", name: "દિનેશ ઠાકોર",     village: "આણંદ",    dept: "Polish",  dt: "Touching" },
  { number: "EMP0007", name: "મહેશ ગઢવી",       village: "પોરબંદર", dept: "VM",      dt: "Pel"      },
  { number: "EMP0008", name: "જીતેન્દ્ર રાઠોડ", village: "ગોંડલ",   dept: "Vekaria", dt: "Table"    }
]

employees = employee_data.each_with_object({}) do |attrs, memo|
  emp = Employee.find_or_initialize_by(company: company, employee_number: attrs[:number])
  emp.assign_attributes(
    name:         attrs[:name],
    village:      attrs[:village],
    department:   departments[attrs[:dept]],
    diamond_type: diamond_types[attrs[:dt]],
    active:       true
  )
  emp.save!
  memo[attrs[:number]] = emp
end

# ── Diamond Rates ─────────────────────────────────────────────────────────────
# Use find_or_create_by to avoid re-triggering the unique active index on update.

rate_data = [
  { dept: "VM",      dt: "Table",    rate: "6.70" },
  { dept: "VM",      dt: "Touching", rate: "4.60" },
  { dept: "VM",      dt: "Pel",      rate: "5.90" },
  { dept: "Vekaria", dt: "Pel",      rate: "5.90" },
  { dept: "Vekaria", dt: "Single",   rate: "7.25" },
  { dept: "Vekaria", dt: "Table",    rate: "6.70" },
  { dept: "Polish",  dt: "Table",    rate: "6.70" },
  { dept: "Polish",  dt: "Touching", rate: "4.60" }
]

diamond_rates = rate_data.each_with_object({}) do |attrs, memo|
  dept = departments[attrs[:dept]]
  dt   = diamond_types[attrs[:dt]]

  dr = DiamondRate.find_or_create_by!(
    company:        company,
    department:     dept,
    diamond_type:   dt,
    effective_from: Date.new(2025, 1, 1)
  ) do |r|
    r.rate         = attrs[:rate]
    r.effective_to = nil
    r.active       = true
  end

  memo["#{attrs[:dept]}/#{attrs[:dt]}"] = dr
end

# ── Daily Entries & Items ─────────────────────────────────────────────────────

entry_configs = [
  { date: Date.new(2025, 6, 1), dept: "VM",      dt: "Table",    items: [{ emp_number: "EMP0001", pieces: 120 }] },
  { date: Date.new(2025, 6, 2), dept: "VM",      dt: "Touching", items: [{ emp_number: "EMP0002", pieces: 200 }] },
  { date: Date.new(2025, 6, 3), dept: "VM",      dt: "Pel",      items: [{ emp_number: "EMP0007", pieces: 110 }] },
  { date: Date.new(2025, 6, 4), dept: "Vekaria", dt: "Pel",      items: [{ emp_number: "EMP0003", pieces: 150 }] },
  { date: Date.new(2025, 6, 5), dept: "Vekaria", dt: "Single",   items: [{ emp_number: "EMP0004", pieces: 80  }] },
  { date: Date.new(2025, 6, 6), dept: "Vekaria", dt: "Table",    items: [{ emp_number: "EMP0008", pieces: 140 }] },
  { date: Date.new(2025, 6, 7), dept: "Polish",  dt: "Table",    items: [{ emp_number: "EMP0005", pieces: 175 }] },
  { date: Date.new(2025, 6, 8), dept: "Polish",  dt: "Touching", items: [{ emp_number: "EMP0006", pieces: 220 }] }
]

entry_configs.each do |cfg|
  dept = departments[cfg[:dept]]
  dt   = diamond_types[cfg[:dt]]
  rate = diamond_rates["#{cfg[:dept]}/#{cfg[:dt]}"]

  entry = DailyEntry.find_or_initialize_by(
    company:      company,
    department:   dept,
    diamond_type: dt,
    entry_date:   cfg[:date]
  )
  entry.assign_attributes(created_by: admin)
  entry.save!

  cfg[:items].each do |item_attrs|
    emp    = employees[item_attrs[:emp_number]]
    pieces = item_attrs[:pieces]
    amount = (pieces * rate.rate.to_d).round(2)

    item = DailyEntryItem.find_or_initialize_by(daily_entry: entry, employee: emp)
    item.assign_attributes(pieces: pieces, rate: rate.rate, amount: amount)
    item.save!
  end
end

# ── Salary Advances ───────────────────────────────────────────────────────────

advance_data = [
  { emp_number: "EMP0001", date: Date.new(2025, 6, 5),  amount: "500.00",  notes: "અગ્રિમ ચૂકવણી"      },
  { emp_number: "EMP0003", date: Date.new(2025, 6, 10), amount: "1000.00", notes: "તાત્કાલિક જરૂરિયાત" },
  { emp_number: "EMP0005", date: Date.new(2025, 6, 12), amount: "750.00",  notes: nil                   }
]

advance_data.each do |attrs|
  emp     = employees[attrs[:emp_number]]
  advance = SalaryAdvance.find_or_initialize_by(
    company:      company,
    employee:     emp,
    advance_date: attrs[:date],
    amount:       attrs[:amount]
  )
  advance.assign_attributes(created_by: admin, notes: attrs[:notes])
  advance.save!
end

# ── Summary ───────────────────────────────────────────────────────────────────

puts ""
puts "=" * 45
puts "  Bapa Sitaram Diamond — Seed Summary"
puts "=" * 45
puts "  Super Admin    : superadmin / superadmin123"
puts "  Company Admin  : admin / password123"
puts "  Companies      : #{Company.count}"
puts "  Users          : #{User.count}"
puts "  Departments    : #{Department.count}"
puts "  Diamond Types  : #{DiamondType.count}"
puts "  Employees      : #{Employee.count}"
puts "  Diamond Rates  : #{DiamondRate.count}"
puts "  Daily Entries  : #{DailyEntry.count}"
puts "  Entry Items    : #{DailyEntryItem.count}"
puts "  Salary Advances: #{SalaryAdvance.count}"
puts "=" * 45
puts ""
