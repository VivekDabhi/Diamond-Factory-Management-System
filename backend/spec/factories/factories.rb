FactoryBot.define do
  # ── Company ────────────────────────────────────────────────────────────────
  factory :company do
    sequence(:name)    { |n| "હીરા ઉદ્યોગ #{n}" }
    sequence(:name_gu) { |n| "Hira Udyog #{n}" }
    sequence(:code)    { |n| "CO#{n.to_s.rjust(3, '0')}" }
    owner_name { "માલિક" }
    mobile     { "9999999999" }
    city       { "સુરત" }
    state      { "ગુજરાત" }
    active     { true }
  end

  # ── User ───────────────────────────────────────────────────────────────────
  factory :user do
    company
    sequence(:name)     { |n| "વપરાશકર્તા #{n}" }
    sequence(:username) { |n| "user#{n}" }
    password            { "password123" }
    role                { "company_admin" }
    preferred_language  { "gu" }
    active              { true }
  end

  # ── Department ─────────────────────────────────────────────────────────────
  factory :department do
    company
    sequence(:name)    { |n| "વિભાગ #{n}" }
    sequence(:name_gu) { |n| "Vibhag #{n}" }
    active { true }
  end

  # ── DiamondType ────────────────────────────────────────────────────────────
  factory :diamond_type do
    company
    sequence(:name)    { |n| "હીરા પ્રકાર #{n}" }
    sequence(:name_gu) { |n| "Hira Prakar #{n}" }
    active { true }
  end

  # ── Employee ───────────────────────────────────────────────────────────────
  # All three FK records are wired to the same company via transient + explicit
  # association overrides so tenant validations always pass.
  factory :employee do
    transient { tenant { association(:company) } }

    company      { tenant }
    department   { association(:department,   company: tenant) }
    diamond_type { association(:diamond_type, company: tenant) }

    sequence(:name)            { |n| "કર્મચારી #{n}" }
    sequence(:employee_number) { |n| "EMP#{n.to_s.rjust(4, '0')}" }
    active { true }
  end

  # ── DiamondRate ────────────────────────────────────────────────────────────
  factory :diamond_rate do
    transient { tenant { association(:company) } }

    company      { tenant }
    department   { association(:department,   company: tenant) }
    diamond_type { association(:diamond_type, company: tenant) }

    rate           { "125.5000" }
    effective_from { Date.current }
    effective_to   { nil }
    active         { true }
  end

  # ── DailyEntry ─────────────────────────────────────────────────────────────
  factory :daily_entry do
    transient { tenant { association(:company) } }

    company      { tenant }
    department   { association(:department,   company: tenant) }
    diamond_type { association(:diamond_type, company: tenant) }
    created_by   { association(:user,         company: tenant) }

    entry_date { Date.current }
  end

  # ── DailyEntryItem ─────────────────────────────────────────────────────────
  # employee must share company/department/diamond_type with the daily_entry.
  factory :daily_entry_item do
    transient { tenant { association(:company) } }

    daily_entry do
      association(:daily_entry,
        tenant:,
        department:   association(:department,   company: tenant),
        diamond_type: association(:diamond_type, company: tenant))
    end

    employee do
      association(:employee,
        tenant:,
        department:   daily_entry.department,
        diamond_type: daily_entry.diamond_type)
    end

    pieces { 10 }
    rate   { "125.5000" }
    amount { "1255.00" }
  end

  # ── SalaryAdvance ──────────────────────────────────────────────────────────
  factory :salary_advance do
    transient { tenant { association(:company) } }

    company    { tenant }
    employee   { association(:employee,   tenant:) }
    created_by { association(:user,       company: tenant) }

    advance_date { Date.current }
    amount       { "500.00" }
  end

  # ── SalaryCycle ────────────────────────────────────────────────────────────
  factory :salary_cycle do
    transient { tenant { association(:company) } }

    company    { tenant }
    created_by { association(:user, company: tenant) }
    department { nil }

    from_date { Date.current.beginning_of_month }
    to_date   { Date.current.end_of_month }
    status    { "draft" }
  end

  # ── SalaryDetail ───────────────────────────────────────────────────────────
  factory :salary_detail do
    transient { tenant { association(:company) } }

    salary_cycle { association(:salary_cycle, tenant:) }
    employee     { association(:employee,     tenant:) }

    gross_salary     { "5000.00" }
    net_salary       { "4500.00" }
    advance_amount   { "500.00" }
    bonus_amount     { "0.00" }
    deduction_amount { "0.00" }
    dharmado_amount  { "0.00" }
    total_pieces     { 100 }
    payment_status   { "pending" }
  end

  # ── SalaryDetailAdvance ────────────────────────────────────────────────────
  # salary_advance must share employee and company with salary_detail.
  factory :salary_detail_advance do
    transient { tenant { association(:company) } }

    salary_detail  { association(:salary_detail,  tenant:) }
    salary_advance do
      association(:salary_advance,
        tenant:,
        employee: salary_detail.employee)
    end

    amount_applied { "500.00" }
  end

  # ── SalaryPayment ──────────────────────────────────────────────────────────
  factory :salary_payment do
    transient { tenant { association(:company) } }

    company        { tenant }
    salary_detail  { association(:salary_detail, tenant:) }
    created_by     { association(:user,          company: tenant) }

    payment_date   { Date.current }
    amount         { "1000.00" }
    payment_method { "cash" }
  end

  # ── CompanySetting ─────────────────────────────────────────────────────────
  factory :company_setting do
    company
    default_language      { "gu" }
    dharmado_enabled      { true }
    dharmado_rounding_base { 100 }
  end
end
