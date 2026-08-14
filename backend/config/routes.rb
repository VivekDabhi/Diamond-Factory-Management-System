Rails.application.routes.draw do
  # Define your application routes per the DSL in https://guides.rubyonrails.org/routing.html

  # Reveal health status on /up that returns 200 if the app boots with no exceptions, otherwise 500.
  # Can be used by load balancers and uptime monitors to verify that the app is live.
  get "up" => "rails/health#show", as: :rails_health_check

  # Defines the root path route ("/")
  # root "posts#index"
  namespace :api do
    namespace :super do
      post "auth/login", to: "auth#login"
      get  "auth/me",    to: "auth#me"

      resources :companies, only: %i[index show create update] do
        member do
          post :activate
          post :deactivate
          post :reset_admin_password
        end
      end
    end

    namespace :v1 do
      post "auth/login", to: "auth#login"
      get  "auth/me",     to: "auth#me"
      get  "health",     to: "health#show"

      resources :departments,  only: %i[index show create update] do
        collection { get :options }
      end

      resources :diamond_types, only: %i[index show create update] do
        collection { get :options }
      end

      resources :employees, only: %i[index show create update] do
        collection { get :options }
      end

      resources :diamond_rates, only: %i[index show create update] do
        collection { get :history }
        collection { get :applicable }
        member      { post :replace }
      end

      resources :salary_advances, only: %i[index show create update] do
        collection { get :summary }
      end

      resources :salary_cycles, only: %i[index show create] do
        collection { post :preview }
        member do
          post :finalize
          get  :print_summary
          get  :payments, controller: "salary_payments", action: "index"
        end
        resources :salary_details, only: %i[update], param: :id
      end

      resources :salary_payments, only: %i[index show create]

      resources :salary_details, only: [], param: :salary_detail_id do
        member do
          get :payment_history, controller: "salary_detail_payments"
          get :salary_slip,     controller: "salary_detail_payments"
        end
      end

      resources :employees, only: [] do
        get  "salary_advances",               to: "employee_salary_advances#index"
        get  "salary_advances/summary",       to: "employee_salary_advances#summary"
        get  "salary_advances/print_summary", to: "employee_salary_advances#print_summary"
      end

      get  "company/profile",  to: "company_settings#show_profile"
      put  "company/profile",  to: "company_settings#update_profile"
      get  "company/settings", to: "company_settings#show_settings"
      put  "company/settings", to: "company_settings#update_settings"

      get "dashboard", to: "dashboard#show"

      scope :reports do
        get "daily-production",   to: "reports#daily_production"
        get "employee-production", to: "reports#employee_production"
        get "salary-register",     to: "reports#salary_register"
        get "salary-payments",     to: "reports#salary_payments"
        get "salary-advances",     to: "reports#salary_advances"
        get "employee-ledger",     to: "reports#employee_ledger"
        get "rate-history",        to: "reports#rate_history"
        get "department-summary",  to: "reports#department_summary"
      end

      resources :daily_entries, only: %i[index show create update] do
        collection { get :eligible_employees, action: :eligible_employees_for_create }
        member do
          get  :eligible_employees
          get  :print_summary
        end
        resources :items,
                  only:        %i[create update destroy],
                  controller:  "daily_entry_items",
                  param:       :id
      end
    end
  end
end
