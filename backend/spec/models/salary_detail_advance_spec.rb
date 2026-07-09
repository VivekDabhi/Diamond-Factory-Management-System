require "rails_helper"

RSpec.describe SalaryDetailAdvance, type: :model do
  describe "valid factory" do
    it "is valid with default attributes" do
      expect(build(:salary_detail_advance)).to be_valid
    end
  end

  describe "presence validations" do
    it { expect(build(:salary_detail_advance, amount_applied: nil)).not_to be_valid }
  end

  describe "numericality validations" do
    it { expect(build(:salary_detail_advance, amount_applied: 0)).not_to be_valid }
    it { expect(build(:salary_detail_advance, amount_applied: -1)).not_to be_valid }
    it { expect(build(:salary_detail_advance, amount_applied: 0.01)).to be_valid }
  end

  describe "scoped uniqueness" do
    it "rejects duplicate salary_advance within the same salary_detail" do
      sda = create(:salary_detail_advance)
      duplicate = build(:salary_detail_advance,
        salary_detail:  sda.salary_detail,
        salary_advance: sda.salary_advance)
      expect(duplicate).not_to be_valid
    end
  end

  describe "tenant consistency" do
    let(:company_a) { create(:company) }
    let(:company_b) { create(:company) }

    it "is invalid when salary_advance belongs to a different employee than salary_detail" do
      detail          = create(:salary_detail, tenant: company_a)
      other_employee  = create(:employee, tenant: company_a)
      advance         = create(:salary_advance, tenant: company_a, employee: other_employee)
      expect(build(:salary_detail_advance, salary_detail: detail, salary_advance: advance)).not_to be_valid
    end

    it "is invalid when salary_advance belongs to a different company than salary_detail" do
      detail  = create(:salary_detail, tenant: company_a)
      advance = create(:salary_advance, tenant: company_b, employee: create(:employee, tenant: company_b))
      expect(build(:salary_detail_advance, salary_detail: detail, salary_advance: advance)).not_to be_valid
    end
  end
end
