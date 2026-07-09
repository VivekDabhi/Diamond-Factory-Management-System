require "rails_helper"

RSpec.describe Department, type: :model do
  describe "valid factory" do
    it "is valid with default attributes" do
      expect(build(:department)).to be_valid
    end
  end

  describe "presence validations" do
    it { expect(build(:department, name: nil)).not_to be_valid }
    it { expect(build(:department, name_gu: nil)).not_to be_valid }
  end

  describe "scoped uniqueness" do
    it "rejects duplicate name within the same company" do
      company = create(:company)
      create(:department, company:, name: "ઘડિયાળ")
      expect(build(:department, company:, name: "ઘડિયાળ")).not_to be_valid
    end

    it "allows the same name across different companies" do
      create(:department, name: "ઘડિયાળ")
      expect(build(:department, name: "ઘડિયાળ")).to be_valid
    end
  end

  describe "inclusion validations" do
    it { expect(build(:department, active: nil)).not_to be_valid }
    it { expect(build(:department, active: false)).to be_valid }
  end

  describe "dependent: :restrict_with_error" do
    it "cannot delete a department that has employees" do
      dept = create(:department)
      create(:employee, tenant: dept.company, department: dept)
      expect { dept.destroy }.not_to change(Department, :count)
    end
  end
end
