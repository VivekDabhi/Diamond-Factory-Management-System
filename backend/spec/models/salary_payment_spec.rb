require "rails_helper"

RSpec.describe SalaryPayment, type: :model do
  describe "valid factory" do
    it "is valid with default attributes" do
      expect(build(:salary_payment)).to be_valid
    end
  end

  describe "presence validations" do
    it { expect(build(:salary_payment, payment_date: nil)).not_to be_valid }
    it { expect(build(:salary_payment, amount: nil)).not_to be_valid }
  end

  describe "numericality validations" do
    it { expect(build(:salary_payment, amount: 0)).not_to be_valid }
    it { expect(build(:salary_payment, amount: -1)).not_to be_valid }
    it { expect(build(:salary_payment, amount: 0.01)).to be_valid }
  end

  describe "inclusion validations" do
    it { expect(build(:salary_payment, payment_method: "cheque")).not_to be_valid }
    it { expect(build(:salary_payment, payment_method: "cash")).to be_valid }
    it { expect(build(:salary_payment, payment_method: "bank")).to be_valid }
  end

  describe "tenant consistency" do
    let(:company_a) { create(:company) }
    let(:company_b) { create(:company) }

    it "is invalid when salary_detail's cycle belongs to a different company" do
      detail = create(:salary_detail, tenant: company_b)
      expect(build(:salary_payment, tenant: company_a, salary_detail: detail)).not_to be_valid
    end

    it "is invalid when created_by belongs to a different company" do
      user = create(:user, company: company_b)
      expect(build(:salary_payment, tenant: company_a, created_by: user)).not_to be_valid
    end
  end
end
