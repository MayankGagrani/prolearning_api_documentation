require 'report_builder'

at_exit do
  ReportBuilder.configure do |config|
    config.input_path = 'reports'
    config.report_path = 'HTML_report/test_report'
    config.report_types = [ :html ]
    config.report_title = 'Cucumber Test Report'
    config.compress_images = false
    config.additional_info = { 'Project Name' => 'Professional Learning', 'Platform' => 'Ruby' }
  end
  ReportBuilder.build_report
end
