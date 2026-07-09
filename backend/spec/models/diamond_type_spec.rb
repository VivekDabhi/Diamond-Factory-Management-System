require "rails_helper"

RSpec.describe DiamondType, type: :model do
  describe "valid factory" do
    it "is valid with default attributes" do
      expect(build(:diamond_type)).to be_valid
    end
  end

  describe "presence validations" do
    it { expect(build(:diamond_type, name: nil)).not_to be_valid }
    it { expect(build(:diamond_type, name_gu: nil)).not_to be_valid }
  end

  describe "scoped uniqueness" do
    it "rejects duplicate name within the same company" do
      company = create(:company)
      create(:diamond_type, company:, name: "VVS1")
      expect(build(:diamond_type, company:, name: "VVS1")).not_to be_valid
    end

    it "allows the same name across different companies" do
      create(:diamond_type, name: "VVS1")
      expect(build(:diamond_type, name: "VVS1")).to be_valid
    end
  end

  describe "inclusion validations" do
    it { expect(build(:diamond_type, active: nil)).not_to be_valid }
    it { expect(build(:diamond_type, active: false)).to be_valid }
  end

  describe "dependent: :restrict_with_error" do
    it "cannot delete a diamond_type that has employees" do
      dt = create(:diamond_type)
      create(:employee, tenant: dt.company, diamond_type: dt)
      expect { dt.destroy }.not_to change(DiamondType, :count)
    end
  end
end
