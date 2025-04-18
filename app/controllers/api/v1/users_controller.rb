module Api
  module V1
    class UsersController < ApplicationController
      include HttpRequestHelper

      before_action :validate_user_activities, only: [ :overall_progress ]

      # @summary User login api
      # @request_body The user to be created [!User]
      # @response User not found by the provided Id(404) [Hash{message: String}]
      def login
        user_details = fetch_or_save_user_details(@current_user)
        render json: { user: user_details, message: I18n.t("user.login_success") }, status: :ok
      end

      # @summary Refresh user activity
      def refresh_user_activity
        @current_user.user_activities.destroy_all
        render json: { message: I18n.t("user_activities.activity_refreshed") }, status: :ok
      end

      # @summary Refresh user license
      def refresh_user_license_cache
        Rails.cache.delete(@current_user.last_activation_date_cache_key)
        Rails.cache.delete(@current_user.license_cache_key)
        render json: { message: I18n.t("licenses.refresh_cache") }, status: :ok
      end

      # @summary Get overall progress
      def overall_progress
        service = UserActivities::UserActivityService.new(@current_user)
        progress_percentage = service.overall_progress

        render json: {
          user_id: @current_user.id,
          overall_progress_percentage: progress_percentage
        }
      end

      private

      def fetch_or_save_user_details(user)
        return user if user.first_name && user.last_name

        response = User.get_user_detail(user)
        return unless response&.body.present?

        xml_data = Nokogiri::XML(response.body)
        first_name = xml_data.at_xpath("//first-name")&.text
        last_name = xml_data.at_xpath("//last-name")&.text

        user.update(first_name:, last_name:) if first_name && last_name

        user
      rescue StandardError => e
        Rails.logger.error(I18n.t("user.details_fetch_failed", error: e.message))
        user
      end

      def validate_user_activities
        render json: {} unless @current_user&.user_activities.presence
      end
    end
  end
end
