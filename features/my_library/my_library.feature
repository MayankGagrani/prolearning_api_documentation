Feature: verify my library page
    @prolearning
    Scenario: Verify that the user can successfully access the 'My Library' page and navigate to the 'My Account' page without any issues.
          Then User click the my library tab.
          Then User click the my account tab.
          Then The user closes the My Account dialog box by clicking the cross icon.
          Then The user re click the my account tab 
          Then User click the signout button.