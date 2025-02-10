Then("User click the my account tab.") do
    begin
      sleep 5
      puts "Waiting for the 'My account' tab..."

      # Initialize the flag.
      flag = false

      Watir::Wait.until(timeout: 30) do
        flag = $user.my_account.exists? && $user.my_account.visible?
        flag # Exit the wait as soon as the button is visible.
      end

      if flag
        $user.my_account.click
        puts "My Account tab clicked successfully"
      else
        raise "My Account tab is not visible or present"
      end
    rescue => e
      puts "Error clicking My Account tab: #{e.message}"
      raise
    end
    sleep 5
  end

  Then ("The user closes the My Account dialog box by clicking the cross icon.") do
    begin
      sleep 5
      puts "Waiting for the 'click the cross icon for dilogue box close"

      # Initialize the flag.
      flag = false

      Watir::Wait.until(timeout: 30) do
        flag = $user.cross_btn.exists? && $user.cross_btn.visible?
        flag # Exit the wait as soon as the button is visible.
      end

      if flag
        $user.cross_btn.click
        puts "The user closes the 'My Account' dialog box successfully"
      else
        raise "The cross icon is not visible or present"
      end
    rescue => e
      puts "Error clicking the cross icon: #{e.message}"
      raise
    end
    sleep 5
  end

  Then("The user re click the my account tab") do
    begin
      sleep 5
      puts "Waiting for the 'My account' tab..."

      # Initialize the flag
      flag = false

      Watir::Wait.until(timeout: 30) do
        flag = $user.my_account.exists? && $user.my_account.visible?
        flag # Exit the wait as soon as the button is visible.
      end

      if flag
        $user.my_account.click
        puts "My Account tab clicked successfully"
      else
        raise "My Account tab is not visible or present"
      end
    rescue => e
      puts "Error clicking My Account tab: #{e.message}"
      raise
    end
    sleep 5
  end

  Then("User click the signout button.") do
    puts "Waiting for the 'Sign Out' button..."

    # Initialize the flag.
    flag = false

    Watir::Wait.until(timeout: 20) do
      flag = $browser.button(text: "Sign Out").exists? && $browser.button(text: "Sign Out").visible?
      flag # Exit the wait as soon as the button is visible.
    end

    if flag
      $browser.button(text: "Sign Out").click
      puts "Signout button clicked successfully."
    else
      raise "Signout button is not available or visible."
    end
  end
