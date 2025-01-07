require 'rails_helper'
require 'net/http'

RSpec.describe HttpRequestHelper do
  include HttpRequestHelper

  let(:url) { 'https://example.com/api' }
  let(:headers) { { 'Content-Type' => 'application/json', 'Authorization' => 'Bearer token' } }
  let(:body) { '{"key": "value"}' }

  describe '#make_http_request' do
    context 'when making a GET request' do
      before do
        stub_request(:get, url)
          .with(headers: headers)
          .to_return(status: 200, body: '{"response": "success"}', headers: {})
      end

      it 'returns a successful response' do
        response = make_http_request(:get, url, headers)
        expect(response.code).to eq('200')
        expect(response.body).to eq('{"response": "success"}')
      end

      it 'raises an error for non-successful responses' do
        stub_request(:get, url)
          .with(headers: headers)
          .to_return(status: 500, body: '{"error": "Internal Server Error"}')

        expect { make_http_request(:get, url, headers) }
          .to raise_error(RuntimeError, 'API request failed with status 500')
      end
    end

    context 'when making a POST request' do
      before do
        stub_request(:post, url)
          .with(headers: headers, body: body)
          .to_return(status: 201, body: '{"response": "created"}', headers: {})
      end

      it 'returns a successful response' do
        response = make_http_request(:post, url, headers, body)
        expect(response.code).to eq('201')
        expect(response.body).to eq('{"response": "created"}')
      end

      it 'raises an error for non-successful responses' do
        stub_request(:post, url)
          .with(headers: headers, body: body)
          .to_return(status: 400, body: '{"error": "Bad Request"}')

        expect { make_http_request(:post, url, headers, body) }
          .to raise_error(RuntimeError, 'API request failed with status 400')
      end
    end

    context 'when an unsupported HTTP method is used' do
      it 'raises an ArgumentError' do
        expect { make_http_request(:put, url) }
          .to raise_error(ArgumentError, 'Unsupported HTTP method: put')
      end
    end
  end
end
