require "rails_helper"

RSpec.describe Company, type: :model do
  describe "valid factory" do
    it "is valid with default attributes" do
      expect(build(:company)).to be_valid
    end
  end

  describe "presence validations" do
    it { expect(build(:company, name: nil)).not_to be_valid }
    it { expect(build(:company, name_gu: nil)).not_to be_valid }
    it { expect(build(:company, code: nil)).not_to be_valid }
  end

  describe "uniqueness validations" do
    it "rejects duplicate code" do
      create(:company, code: "CO001")
      expect(build(:company, code: "CO001")).not_to be_valid
    end
  end

  describe "inclusion validations" do
    it { expect(build(:company, active: nil)).not_to be_valid }
    it { expect(build(:company, active: true)).to be_valid }
    it { expect(build(:company, active: false)).to be_valid }
  end

  describe "dependent: :restrict_with_error" do
    it "cannot delete a company that has users" do
      company = create(:company)
      create(:user, company:)
      expect { company.destroy }.not_to change(Company, :count)
      expect(company.errors[:base]).not_to be_empty
    end

    it "cannot delete a company that has departments" do
      company = create(:company)
      create(:department, company:)
      expect { company.destroy }.not_to change(Company, :count)
    end
  end

  describe "dependent: :destroy" do
    it "destroys company_setting when company is destroyed" do
      company = create(:company)
      create(:company_setting, company:)
      expect { company.destroy }.to change(CompanySetting, :count).by(-1)
    end
  end
end
