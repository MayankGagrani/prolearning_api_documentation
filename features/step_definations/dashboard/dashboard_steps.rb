Then("User click the resume button") do
    sleep 5
    puts "Waiting for the 'Resume' button..."

    # Initialize flag
    flag = false
    Watir::Wait.until(timeout: 20) do
      flag = $user.resume_button.exists? && $user.resume_button.visible?
      flag
    end

    if flag
      sleep 10
      $user.resume_button.click
      puts "'Resume' button clicked successfully"
    else
      raise "The 'Resume' button is not available or visible"
    end
    sleep 10
  end

  Then("User click the back button") do
    puts "Waiting for the 'Back' button..."
    # Wait until the 'Back' button exists and becomes visible.
    Watir::Wait.until(timeout: 60) do
      $user.back_home_btn.exists? && $user.back_home_btn.visible?
    end
    # Click the 'Back' button once it is visible
    $user.back_home_btn.click
    puts "'Back' button clicked successfully"
    # Wait for the previous page or element to confirm navigation
    Watir::Wait.until(timeout: 60) do
      $browser.url == ENV['HOME_URL'] ||
      $browser.div(class: 'Button__labelText-lbatxq haFZsz').exists?
    end
    puts "Navigated back successfully"
    sleep 10
  end
