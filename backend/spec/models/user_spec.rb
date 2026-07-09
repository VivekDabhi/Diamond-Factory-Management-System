require "rails_helper"

RSpec.describe User, type: :model do
  describe "valid factory" do
    it "is valid with default attributes" do
      expect(build(:user)).to be_valid
    end
  end

  describe "presence validations" do
    it { expect(build(:user, name: nil)).not_to be_valid }
    it { expect(build(:user, username: nil)).not_to be_valid }
  end

  describe "scoped uniqueness" do
    it "rejects duplicate username within the same company" do
      company = create(:company)
      create(:user, company:, username: "raju")
      expect(build(:user, company:, username: "raju")).not_to be_valid
    end

    it "allows the same username across different companies" do
      create(:user, username: "raju")
      expect(build(:user, username: "raju")).to be_valid
    end
  end

  describe "inclusion validations" do
    it { expect(build(:user, preferred_language: "hi")).not_to be_valid }
    it { expect(build(:user, preferred_language: "gu")).to be_valid }
    it { expect(build(:user, preferred_language: "en")).to be_valid }
    it { expect(build(:user, active: nil)).not_to be_valid }
  end

  describe "password validations" do
    it "is invalid without a password on create" do
      expect(build(:user, password: nil)).not_to be_valid
    end

    it "is invalid when password is shorter than 8 characters" do
      expect(build(:user, password: "short")).not_to be_valid
    end

    it "does not re-validate password when not changed on update" do
      user = create(:user)
      user.name = "નવું નામ"
      expect(user).to be_valid
    end
  end

  describe "dependent: :restrict_with_error" do
    it "cannot delete a user who created daily entries" do
      company = create(:company)
      user = create(:user, company:)
      create(:daily_entry, tenant: company, created_by: user)
      expect { user.destroy }.not_to change(User, :count)
      expect(user.errors[:base]).not_to be_empty
    end
  end
end
