Rails.application.routes.draw do
  namespace :api do
    resources :teams do
      collection do
        get :standings
      end
    end

    resources :players

    resources :matches do
      member do
        post :start
        post :start_second_innings
        post :balls, action: :create_ball
        post :set_next_batsman
        post :set_next_bowler
        post :finish
        get :scorecard
      end
    end
  end
end
