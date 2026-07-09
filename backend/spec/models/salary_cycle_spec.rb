require "rails_helper"

RSpec.describe SalaryCycle, type: :model do
  describe "valid factory" do
    it "is valid with default attributes" do
      expect(build(:salary_cycle)).to be_valid
    end
  end

  describe "presence validations" do
    it { expect(build(:salary_cycle, from_date: nil)).not_to be_valid }
    it { expect(build(:salary_cycle, to_date: nil)).not_to be_valid }
  end

  describe "inclusion validations" do
    it { expect(build(:salary_cycle, status: "unknown")).not_to be_valid }
    %w[draft finalized paid cancelled].each do |s|
      it { expect(build(:salary_cycle, status: s)).to be_valid }
    end
  end

  describe "date range validation" do
    it "is invalid when to_date is before from_date" do
      cycle = build(:salary_cycle, from_date: Date.current, to_date: Date.current - 1)
      expect(cycle).not_to be_valid
      expect(cycle.errors[:to_date]).not_to be_empty
    end

    it "is valid when to_date equals from_date" do
      expect(build(:salary_cycle, from_date: Date.current, to_date: Date.current)).to be_valid
    end
  end

  describe "tenant consistency" do
    let(:company_a) { create(:company) }
    let(:company_b) { create(:company) }

    it "is invalid when created_by belongs to a different company" do
      user = create(:user, company: company_b)
      expect(build(:salary_cycle, tenant: company_a, created_by: user)).not_to be_valid
    end

    it "is invalid when department belongs to a different company" do
      dept = create(:department, company: company_b)
      expect(build(:salary_cycle, tenant: company_a, department: dept)).not_to be_valid
    end

    it "is valid when department is nil" do
      expect(build(:salary_cycle, tenant: company_a, department: nil)).to be_valid
    end
  end

  describe "dependent: :restrict_with_error" do
    it "cannot delete a salary_cycle that has salary_details" do
      cycle = create(:salary_cycle)
      create(:salary_detail, tenant: cycle.company, salary_cycle: cycle)
      expect { cycle.destroy }.not_to change(SalaryCycle, :count)
    end
  end
end
