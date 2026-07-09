require "rails_helper"

RSpec.describe DailyEntryItem, type: :model do
  describe "valid factory" do
    it "is valid with default attributes" do
      expect(build(:daily_entry_item)).to be_valid
    end
  end

  describe "presence validations" do
    it { expect(build(:daily_entry_item, pieces: nil)).not_to be_valid }
    it { expect(build(:daily_entry_item, rate: nil)).not_to be_valid }
    it { expect(build(:daily_entry_item, amount: nil)).not_to be_valid }
  end

  describe "numericality validations" do
    it { expect(build(:daily_entry_item, pieces: -1)).not_to be_valid }
    it { expect(build(:daily_entry_item, pieces: 1.5)).not_to be_valid }
    it { expect(build(:daily_entry_item, pieces: 0)).to be_valid }
    it { expect(build(:daily_entry_item, rate: -1)).not_to be_valid }
    it { expect(build(:daily_entry_item, rate: 0)).to be_valid }
    it { expect(build(:daily_entry_item, amount: -1)).not_to be_valid }
    it { expect(build(:daily_entry_item, amount: 0)).to be_valid }
  end

  describe "scoped uniqueness" do
    it "rejects duplicate employee within the same daily_entry" do
      item = create(:daily_entry_item)
      duplicate = build(:daily_entry_item,
        daily_entry: item.daily_entry,
        employee:    item.employee)
      expect(duplicate).not_to be_valid
    end
  end

  describe "tenant consistency" do
    let(:company_a) { create(:company) }
    let(:company_b) { create(:company) }

    it "is invalid when employee belongs to a different company than the daily_entry" do
      entry    = create(:daily_entry, tenant: company_a)
      employee = create(:employee, tenant: company_b)
      expect(build(:daily_entry_item, daily_entry: entry, employee:)).not_to be_valid
    end

    it "is invalid when employee is in a different department than the daily_entry" do
      entry        = create(:daily_entry, tenant: company_a)
      other_dept   = create(:department, company: company_a)
      employee     = create(:employee,
        tenant:       company_a,
        department:   other_dept,
        diamond_type: entry.diamond_type)
      expect(build(:daily_entry_item, daily_entry: entry, employee:)).not_to be_valid
    end

    it "is invalid when employee has a different diamond_type than the daily_entry" do
      entry    = create(:daily_entry, tenant: company_a)
      other_dt = create(:diamond_type, company: company_a)
      employee = create(:employee,
        tenant:       company_a,
        department:   entry.department,
        diamond_type: other_dt)
      expect(build(:daily_entry_item, daily_entry: entry, employee:)).not_to be_valid
    end
  end
end
