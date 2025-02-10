module Login
    def create_accountlink
        element = $browser.link(text: "Create an Account")
        highlight(element) if element.present?
        element
    end

    def highlight(element)
        $browser.execute_script("arguments[0].style.border='3px solid red'", element)
    end

    def username_field
      $browser.text_field(id: "username-field")
    end

    def password_field
      $browser.text_field(id: "password-field")
    end

    def login_button
      $browser.button(id: "submit-btn")
    end
end
