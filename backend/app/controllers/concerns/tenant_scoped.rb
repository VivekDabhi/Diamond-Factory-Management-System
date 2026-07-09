module TenantScoped
  extend ActiveSupport::Concern

  def current_user
    Current.user
  end

  def current_company
    Current.company
  end

  private

  def find_company_record!(scope, id)
    scope.find(id)
  end
end
