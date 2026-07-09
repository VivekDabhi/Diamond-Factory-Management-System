require "rails_helper"

RSpec.describe DiamondRate, type: :model do
  describe "valid factory" do
    it "is valid with default attributes" do
      expect(build(:diamond_rate)).to be_valid
    end
  end

  describe "presence validations" do
    it { expect(build(:diamond_rate, rate: nil)).not_to be_valid }
    it { expect(build(:diamond_rate, effective_from: nil)).not_to be_valid }
  end

  describe "numericality validations" do
    it { expect(build(:diamond_rate, rate: -1)).not_to be_valid }
    it { expect(build(:diamond_rate, rate: 0)).to be_valid }
  end

  describe "inclusion validations" do
    it { expect(build(:diamond_rate, active: nil)).not_to be_valid }
    it { expect(build(:diamond_rate, active: false)).to be_valid }
  end

  describe "scoped uniqueness of effective_from" do
    it "rejects duplicate effective_from for same company/department/diamond_type" do
      rate = create(:diamond_rate, active: true)
      duplicate = build(:diamond_rate,
        company:      rate.company,
        department:   rate.department,
        diamond_type: rate.diamond_type,
        effective_from: rate.effective_from,
        active: false)
      expect(duplicate).not_to be_valid
    end
  end

  describe "only one active rate per scope" do
    it "rejects a second active rate for the same company/department/diamond_type" do
      rate = create(:diamond_rate, active: true)
      second = build(:diamond_rate,
        company:       rate.company,
        department:    rate.department,
        diamond_type:  rate.diamond_type,
        effective_from: rate.effective_from + 1,
        active: true)
      expect(second).not_to be_valid
      expect(second.errors[:active]).not_to be_empty
    end

    it "allows a second inactive rate for the same scope" do
      rate = create(:diamond_rate, active: true)
      second = build(:diamond_rate,
        company:       rate.company,
        department:    rate.department,
        diamond_type:  rate.diamond_type,
        effective_from: rate.effective_from + 1,
        active: false)
      expect(second).to be_valid
    end
  end

  describe "effective_to date validation" do
    it "is invalid when effective_to is before effective_from" do
      rate = build(:diamond_rate, effective_from: Date.current, effective_to: Date.current - 1)
      expect(rate).not_to be_valid
      expect(rate.errors[:effective_to]).not_to be_empty
    end

    it "is valid when effective_to equals effective_from" do
      expect(build(:diamond_rate, effective_from: Date.current, effective_to: Date.current)).to be_valid
    end

    it "is valid when effective_to is nil" do
      expect(build(:diamond_rate, effective_to: nil)).to be_valid
    end
  end

  describe "tenant consistency" do
    let(:company_a) { create(:company) }
    let(:company_b) { create(:company) }

    it "is invalid when department belongs to a different company" do
      dept = create(:department, company: company_b)
      expect(build(:diamond_rate, tenant: company_a, department: dept)).not_to be_valid
    end

    it "is invalid when diamond_type belongs to a different company" do
      dt = create(:diamond_type, company: company_b)
      expect(build(:diamond_rate, tenant: company_a, diamond_type: dt)).not_to be_valid
    end
  end
end
