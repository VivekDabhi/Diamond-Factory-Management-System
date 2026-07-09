require "rails_helper"

RSpec.describe SalaryDetail, type: :model do
  describe "valid factory" do
    it "is valid with default attributes" do
      expect(build(:salary_detail)).to be_valid
    end
  end

  describe "inclusion validations" do
    it { expect(build(:salary_detail, payment_status: "unknown")).not_to be_valid }
    %w[pending partial paid].each do |s|
      it { expect(build(:salary_detail, payment_status: s)).to be_valid }
    end
  end

  describe "scoped uniqueness" do
    it "rejects duplicate employee within the same salary_cycle" do
      detail = create(:salary_detail)
      duplicate = build(:salary_detail,
        salary_cycle: detail.salary_cycle,
        employee:     detail.employee)
      expect(duplicate).not_to be_valid
    end
  end

  describe "numericality validations" do
    %i[gross_salary net_salary advance_amount bonus_amount deduction_amount dharmado_amount].each do |field|
      it "is invalid when #{field} is negative" do
        expect(build(:salary_detail, field => -1)).not_to be_valid
      end
    end

    it { expect(build(:salary_detail, total_pieces: -1)).not_to be_valid }
    it { expect(build(:salary_detail, total_pieces: 1.5)).not_to be_valid }
    it { expect(build(:salary_detail, total_pieces: 0)).to be_valid }
  end

  describe "tenant consistency" do
    let(:company_a) { create(:company) }
    let(:company_b) { create(:company) }

    it "is invalid when employee belongs to a different company than the salary_cycle" do
      cycle    = create(:salary_cycle, tenant: company_a)
      employee = create(:employee, tenant: company_b)
      expect(build(:salary_detail, salary_cycle: cycle, employee:)).not_to be_valid
    end

    it "is invalid when employee is not in the cycle's department (when department is set)" do
      dept     = create(:department, company: company_a)
      cycle    = create(:salary_cycle, tenant: company_a, department: dept)
      employee = create(:employee, tenant: company_a)
      expect(build(:salary_detail, salary_cycle: cycle, employee:)).not_to be_valid
    end

    it "is valid when cycle has no department restriction" do
      cycle    = create(:salary_cycle, tenant: company_a, department: nil)
      employee = create(:employee, tenant: company_a)
      expect(build(:salary_detail, salary_cycle: cycle, employee:)).to be_valid
    end
  end

  describe "dependent: :restrict_with_error" do
    it "cannot delete a salary_detail that has salary_payments" do
      detail = create(:salary_detail)
      create(:salary_payment, tenant: detail.salary_cycle.company, salary_detail: detail)
      expect { detail.destroy }.not_to change(SalaryDetail, :count)
    end
  end

  describe "dependent: :destroy" do
    it "destroys salary_detail_advances when salary_detail is destroyed" do
      detail  = create(:salary_detail)
      advance = create(:salary_advance,
        tenant:   detail.salary_cycle.company,
        employee: detail.employee)
      create(:salary_detail_advance,
        salary_detail:  detail,
        salary_advance: advance)
      expect { detail.destroy }.to change(SalaryDetailAdvance, :count).by(-1)
    end
  end
end
