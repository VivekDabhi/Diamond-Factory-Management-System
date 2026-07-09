class Current < ActiveSupport::CurrentAttributes
  attribute :user, :company

  resets do
    Time.zone = nil
  end
end