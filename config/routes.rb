Rails.application.routes.draw do
  mount OasRails::Engine => '/docs'
  # Define your application routes per the DSL in https://guides.rubyonrails.org/routing.html

  # Reveal health status on /up that returns 200 if the app boots with no exceptions, otherwise 500.
  # Can be used by load balancers and uptime monitors to verify that the app is live.
  get "up" => "rails/health#show", as: :rails_health_check
  root "home#index"

  namespace :api do
    namespace :v1 do
      resources :books, param: :vbid, only: [ :index, :show ] do
        member do
          get "book_progress", to: "books#book_progress"
        end
        collection do
          get :search, to: "books#search", as: :search_books
          get :library, to: "books#library", as: :library_books
        end
      end

      get ":vbid/content", to: "books#fetch_content_metadata", as: :fetch_content_metadata
      get ":vbid/content_with_progress", to: "books#fetch_content_metadata_with_progress", as: :fetch_content_metadata_with_progress
      get ":oid/:cid/protected/*file", to: "books#fetch_protected_file", as: :fetch_protected_file

      resources :user_activities, only: [ :create ] do
        collection do
          get ":section_id/progress", to: "user_activities#section_progress"
        end
      end

      post "login", to: "users#login"

      resources :users, only: [] do
        member do
          get :progress, to: "users#overall_progress"
        end
        collection do
          get :refresh_activity, to: "users#refresh_user_activity", as: :refresh_activity
          get :refresh_license_cache, to: "users#refresh_user_license_cache", as: :refresh_license_cache
        end
      end

      get "bookshelf_redirect/:vbid", to: "course_reader#bookshelf_redirect", as: "bookshelf_redirect"
    end
  end
  get "service/status", to: "home#status"
  get "*path", to: "home#index"
end
