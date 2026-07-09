module Paginatable
  extend ActiveSupport::Concern

  included do
    include Pagy::Method
  end

  private

  def pagy_metadata(pagy)
    {
      current_page: pagy.page,
      total_pages:  pagy.pages,
      total_count:  pagy.count,
      per_page:     pagy.limit
    }
  end
end
