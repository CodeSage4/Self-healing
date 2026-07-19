Feature: Pinterest Login
  As a user
  I want to log in to Pinterest

  @TC02
  Scenario: TC02 - Pinterest Login
    Given I open the pinterest login page
    When I click the login button
    And I enter Email and Password
    Then I click the Login button
