module Api
  module V1
    class UserActivitiesController < ApplicationController
      before_action :set_section, only: [:create, :section_progress]
      before_action :validate_user_activities, only: [:section_progress] 

      def create
        service = UserActivities::UserActivityService.new(@current_user)
        @user_activity = service.find_or_initialize_by_section(params[:section_id])

        user_activity_data = service.map_activity_params(params)
        return render json: { error: user_activity_data[:error] }, status: :unprocessable_entity if user_activity_data[:error].present?

        if activity_update_not_required?(user_activity_data)
          return render json: @user_activity, status: :ok
        end

        if @user_activity.update(user_activity_data)
          render json: @user_activity, status: :created
        else
          render json: { errors: @user_activity.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def section_progress
        service = UserActivities::UserActivityService.new(@current_user)
        user_activity = service.activities_by_section(@section.id)
        render json: user_activity || {}
      end

      private

      def set_section
        @section = Section&.find_by(id: params[:section_id])
        render json: { error: I18n.t('section.section_not_found') }, status: :not_found unless @section
      end

      def activity_update_not_required?(user_activity_data)
        progress_reduced = user_activity_data[:progress_percentage].to_f < @user_activity.progress_percentage
        scorm_completed = params[:content_type] == 'scorm' && @user_activity.completion_state == 'completed'

        progress_reduced || scorm_completed
      end

      def validate_user_activities
        return render json: {} unless @current_user&.user_activities.presence
      end
    end
  end
end
