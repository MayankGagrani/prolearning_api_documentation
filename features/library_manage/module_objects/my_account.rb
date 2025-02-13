module MyAccount
    def my_account
        $browser.button(class: "list-group-item list-group-item-light")
      end

      def cross_btn
        element = $browser.button(class: "close-btn")
        cross_btn_highlight(element) if element.present?
        element
      end

      def cross_btn_highlight(element)
        $browser.execute_script("arguments[0].style.border='3px solid red'", element)
      end
end
