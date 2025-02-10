Given("User navigate to the prolearning login page") do
    $browser.goto ENV['BASE_URL']
    puts "Prolearning login page displayed successfully"
    $user = ProlearningHub.new
    sleep 1
  end

  Then("User verify create account link is available on the page") do
    sleep 1
    Watir::Wait.until(timeout: 10) { $user.create_accountlink.present? }
    expect($user.create_accountlink.present?).to be true
    sleep 1
  end

  When("User enter a valid username and password") do
    Watir::Wait.until(timeout: 10) { $user.username_field.present? }
    $user.username_field.set(ENV['USERNAME'])
    Watir::Wait.until(timeout: 10) { $user.password_field.present? }
    $user.password_field.set(ENV['PASSWORD'])
  end

  When("User click the login button") do
    sleep 1
    Watir::Wait.until(timeout: 10) { $user.login_button.present? }
    $user.login_button.click
    sleep 1
  end

  Then("User should be redirected to the homepage") do
    sleep 5
    Watir::Wait.until(timeout: 40) { $browser.url.include?("home") }
    puts "Successfully redirected to the homepage"
    sleep 10
  end
