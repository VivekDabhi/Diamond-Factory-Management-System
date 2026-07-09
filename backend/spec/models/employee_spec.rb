require "rails_helper"

RSpec.describe Employee, type: :model do
  describe "valid factory" do
    it "is valid with default attributes" do
      expect(build(:employee)).to be_valid
    end
  end

  describe "presence validations" do
    it { expect(build(:employee, name: nil)).not_to be_valid }
    it { expect(build(:employee, employee_number: nil)).not_to be_valid }
  end

  describe "scoped uniqueness" do
    it "rejects duplicate employee_number within the same company" do
      company = create(:company)
      create(:employee, tenant: company, employee_number: "EMP0001")
      expect(build(:employee, tenant: company, employee_number: "EMP0001")).not_to be_valid
    end

    it "allows the same employee_number across different companies" do
      create(:employee, employee_number: "EMP0001")
      expect(build(:employee, employee_number: "EMP0001")).to be_valid
    end
  end

  describe "inclusion validations" do
    it { expect(build(:employee, active: nil)).not_to be_valid }
    it { expect(build(:employee, active: false)).to be_valid }
  end

  describe "tenant consistency" do
    let(:company_a) { create(:company) }
    let(:company_b) { create(:company) }

    it "is invalid when department belongs to a different company" do
      dept = create(:department, company: company_b)
      expect(build(:employee, tenant: company_a, department: dept)).not_to be_valid
    end

    it "is invalid when diamond_type belongs to a different company" do
      dt = create(:diamond_type, company: company_b)
      expect(build(:employee, tenant: company_a, diamond_type: dt)).not_to be_valid
    end
  end

  describe "dependent: :restrict_with_error" do
    it "cannot delete an employee with salary_details" do
      employee = create(:employee)
      create(:salary_detail, tenant: employee.company, employee:)
      expect { employee.destroy }.not_to change(Employee, :count)
    end
  end
end
