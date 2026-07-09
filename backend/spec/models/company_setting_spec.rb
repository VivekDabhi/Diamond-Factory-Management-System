require "rails_helper"

RSpec.describe CompanySetting, type: :model do
  describe "valid factory" do
    it "is valid with default attributes" do
      expect(build(:company_setting)).to be_valid
    end
  end

  describe "inclusion validations" do
    it { expect(build(:company_setting, default_language: "hi")).not_to be_valid }
    it { expect(build(:company_setting, default_language: "gu")).to be_valid }
    it { expect(build(:company_setting, default_language: "en")).to be_valid }
    it { expect(build(:company_setting, dharmado_enabled: nil)).not_to be_valid }
    it { expect(build(:company_setting, dharmado_enabled: true)).to be_valid }
    it { expect(build(:company_setting, dharmado_enabled: false)).to be_valid }
  end

  describe "numericality validations" do
    it { expect(build(:company_setting, dharmado_rounding_base: 0)).not_to be_valid }
    it { expect(build(:company_setting, dharmado_rounding_base: -1)).not_to be_valid }
    it { expect(build(:company_setting, dharmado_rounding_base: 1.5)).not_to be_valid }
    it { expect(build(:company_setting, dharmado_rounding_base: 100)).to be_valid }
  end

  describe "uniqueness validations" do
    it "allows only one setting per company" do
      company = create(:company)
      create(:company_setting, company:)
      expect(build(:company_setting, company:)).not_to be_valid
    end
  end
end
