module UserActivities
  class UserActivityService
    def initialize(user)
      @user = user
    end

    def find_or_initialize_by_section(section_id)
      @user.user_activities.find_or_initialize_by(section_id: section_id)
    end

    def activities_by_section(section_id)
      @user.user_activities.find_by(section_id: section_id)
    end

    def activities_by_book(book)
      section_ids = book.sections.ids
      @user.user_activities.where(section_id: section_ids)
    end

    def overall_progress
      user_activities = @user.user_activities
      total_sections = Section.where(book_id: @user.books.ids).size
      total_sections.positive? ? (user_activities.sum(:progress_percentage).to_f / total_sections).round(2) : 0
    end

    def calculate_book_progress(book)
      sections = book.sections
      total_sections = sections.size
      user_activities = activities_by_book(book)

      completed_percentage = total_sections.positive? ? (user_activities.sum(:progress_percentage).to_f / total_sections) : 0

      activities_with_toc = user_activities.map do |activity|
        activity.as_json.merge(toc_id: activity.section.toc_id)
      end

      {
        total_sections: total_sections,
        progress_percentage: completed_percentage.round(2),
        user_activities: activities_with_toc
      }
    end

    def map_activity_params(params)
      activity_data = params[:activity_data] || {}

      mapped_data = {
        last_access_at: Time.now,
        extra_activities: activity_data[:extra_data] || {}
      }

      if params[:content_type].present?
        case params[:content_type]
        when "scorm"
          mapped_data[:progress_percentage] = [ (activity_data[:progress_percentage].to_f || 0), 100 ].min
          mapped_data[:completion_state] = activity_data[:completion_state] == "completed" ? "completed" : "in-progress"
          mapped_data[:score_value] = activity_data[:cmi_score_raw] || 0
          mapped_data[:time_spent_seconds] = activity_data[:cmi_total_time] || 0
        when "video", "audio", "text", "html"
          mapped_data[:progress_percentage] = [ (activity_data[:progress_percentage].to_f || 0), 100 ].min
          mapped_data[:score_value] = activity_data[:score_value] || 0
          mapped_data[:completion_state] = activity_data[:completion_state] || "in-progress"
          mapped_data[:time_spent_seconds] = activity_data[:time_spent] || 0
        else
          mapped_data[:error] = I18n.t("user_activities.invalid_content_type")
        end
      else
        mapped_data[:error] = I18n.t("user_activities.missing_content_type")
      end

      mapped_data
    end
  end
end
