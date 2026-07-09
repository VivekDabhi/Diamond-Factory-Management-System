module Api
  module V1
    class BaseController < ApplicationController
      include ApiResponse
      include ExceptionHandler
      include Authenticatable
      include Paginatable
    end
  end
end
