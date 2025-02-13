Then("User click the my library tab.") do
    begin
      sleep 5
      puts "Waiting for the 'My Library' tab..."

      # Initialize flag
      begin
        Watir::Wait.until(timeout: 30) do
          $user.my_library_btn.exists? && $user.my_library_btn.visible?
        end

        $user.my_library_btn.click
        puts "My Library tab clicked successfully"
      rescue Watir::Wait::TimeoutError
        raise "My Library tab is not visible or present"
      end

    rescue => e
      puts "Error clicking My Library tab: #{e.message}"
      raise
    end
    sleep 10
  end
