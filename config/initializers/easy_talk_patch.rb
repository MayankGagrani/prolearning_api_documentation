# config/initializers/easy_talk_patch.rb

module EasyTalk
    class Property
      def initialize(name, type = nil, constraints = {})
        @name = name
        @type = type
        @constraints = constraints
  
        if @constraints[:default].is_a?(String)
          @constraints[:default] = convert_to_number(@constraints[:default])
        end
  
        raise ArgumentError, 'property type is missing' if type.nil?
      end
  
      private
  
      def convert_to_number(value)
        Integer(value)
      rescue ArgumentError
        begin
          Float(value)
        rescue ArgumentError
          value
        end
      end
    end
  end
  