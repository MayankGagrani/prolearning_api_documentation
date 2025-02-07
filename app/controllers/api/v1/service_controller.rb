module Api
  module V1
    class ServiceController < ApplicationController

      skip_before_action :authenticate_request

      def status
        render json: [], status: :ok
      end
    end
  end
end
