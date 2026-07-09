require "rails_helper"

RSpec.describe SalaryAdvance, type: :model do
  describe "valid factory" do
    it "is valid with default attributes" do
      expect(build(:salary_advance)).to be_valid
    end
  end

  describe "presence validations" do
    it { expect(build(:salary_advance, advance_date: nil)).not_to be_valid }
    it { expect(build(:salary_advance, amount: nil)).not_to be_valid }
  end

  describe "numericality validations" do
    it { expect(build(:salary_advance, amount: 0)).not_to be_valid }
    it { expect(build(:salary_advance, amount: -1)).not_to be_valid }
    it { expect(build(:salary_advance, amount: 0.01)).to be_valid }
  end

  describe "tenant consistency" do
    let(:company_a) { create(:company) }
    let(:company_b) { create(:company) }

    it "is invalid when employee belongs to a different company" do
      employee = create(:employee, tenant: company_b)
      expect(build(:salary_advance, tenant: company_a, employee:)).not_to be_valid
    end

    it "is invalid when created_by belongs to a different company" do
      user = create(:user, company: company_b)
      expect(build(:salary_advance, tenant: company_a, created_by: user)).not_to be_valid
    end
  end

  describe "dependent: :restrict_with_error" do
    it "cannot delete a salary_advance that has salary_detail_advances" do
      advance = create(:salary_advance)
      create(:salary_detail_advance,
        tenant:         advance.company,
        salary_advance: advance,
        salary_detail:  create(:salary_detail,
          tenant:   advance.company,
          employee: advance.employee))
      expect { advance.destroy }.not_to change(SalaryAdvance, :count)
    end
  end
end
