class ApplicationController < ActionController::API
  rescue_from ActiveRecord::RecordNotFound, with: :render_not_found
  rescue_from ActiveRecord::RecordInvalid, with: :render_unprocessable
  rescue_from BallRecorder::InvalidState, with: :render_invalid_state

  private

  def render_not_found(error)
    render json: { error: error.message }, status: :not_found
  end

  def render_unprocessable(error)
    render json: { error: error.message }, status: :unprocessable_entity
  end

  def render_invalid_state(error)
    render json: { error: error.message }, status: :unprocessable_entity
  end
end
