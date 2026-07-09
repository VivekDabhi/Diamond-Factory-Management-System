require "rails_helper"

RSpec.describe DailyEntry, type: :model do
  describe "valid factory" do
    it "is valid with default attributes" do
      expect(build(:daily_entry)).to be_valid
    end
  end

  describe "presence validations" do
    it { expect(build(:daily_entry, entry_date: nil)).not_to be_valid }
  end

  describe "scoped uniqueness" do
    it "rejects duplicate entry_date for same company/department/diamond_type" do
      entry = create(:daily_entry)
      duplicate = build(:daily_entry,
        company:      entry.company,
        department:   entry.department,
        diamond_type: entry.diamond_type,
        created_by:   entry.created_by,
        entry_date:   entry.entry_date)
      expect(duplicate).not_to be_valid
    end

    it "allows same date for a different department" do
      entry = create(:daily_entry)
      other_dept = create(:department, company: entry.company)
      expect(build(:daily_entry,
        company:      entry.company,
        department:   other_dept,
        diamond_type: entry.diamond_type,
        created_by:   entry.created_by,
        entry_date:   entry.entry_date)).to be_valid
    end
  end

  describe "tenant consistency" do
    let(:company_a) { create(:company) }
    let(:company_b) { create(:company) }

    it "is invalid when department belongs to a different company" do
      dept = create(:department, company: company_b)
      expect(build(:daily_entry, tenant: company_a, department: dept)).not_to be_valid
    end

    it "is invalid when diamond_type belongs to a different company" do
      dt = create(:diamond_type, company: company_b)
      expect(build(:daily_entry, tenant: company_a, diamond_type: dt)).not_to be_valid
    end

    it "is invalid when created_by belongs to a different company" do
      user = create(:user, company: company_b)
      expect(build(:daily_entry, tenant: company_a, created_by: user)).not_to be_valid
    end
  end

  describe "dependent: :destroy" do
    it "destroys daily_entry_items when daily_entry is destroyed" do
      entry = create(:daily_entry)
      create(:daily_entry_item,
        tenant:      entry.company,
        daily_entry: entry,
        employee:    create(:employee,
          tenant:       entry.company,
          department:   entry.department,
          diamond_type: entry.diamond_type))
      expect { entry.destroy }.to change(DailyEntryItem, :count).by(-1)
    end
  end
end
