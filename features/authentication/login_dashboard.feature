Feature: verify login and dashboard page
    @prolearning
    Scenario: Verify that the user can successfully access both the Prolearning login page and the dashboard page.
        Given User navigate to the prolearning login page
        Then User verify create account link is available on the page
        When User enter a valid username and password
        When User click the login button
        Then User should be redirected to the homepage