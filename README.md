
# Professional Learning
---

## Requirements

Before setting up the project, make sure you have the following installed on your machine:

- **Ruby**: Version `3.2.4`
- **Rails**: Version `8.0.1`
- **MySQL**: Version `9.0.1`

---

## Setup Instructions

1. **Clone the Repository**  
   Clone the repository and navigate to the project directory:
   ```bash
   git clone git@github.com:vitalsource/professional-learning.git
   cd professional-learning
   ```

2. **Install Dependencies**  
   Use Bundler to install the required Ruby gems:
   ```bash
   bundle install
   ```
3. **Database Configuration**  
   The `config/database.yml` file uses environment variables for credentials. Ensure your `.env` file is correctly set up before running database-related commands.

4. **Set Up Environment Variables**  
   Create a `.env` file in the root directory and add your database credentials:
   ```
   DB_USERNAME=<your_database_username>
   DB_PASSWORD=<your_database_password>
   ```

5. **Set Up the Database**  
   Create and migrate the database:
   ```bash
   rails db:create
   rails db:migrate
   ```
6. **Set SSL and Nginx**
   Generate SSL cert and key
   ```bash
   mkdir -p config/ssl
   openssl genrsa -out server.key 2048
   openssl req -new -key server.key -out server.csr
   openssl x509 -req -days 365 -in server.csr -signkey server.key -out server.crt
   
   mkdir -p config/ssl/nginx
   openssl genrsa -out nginx.key 2048
   openssl req -new -key nginx.key -out nginx.csr
   openssl x509 -req -days 365 -in nginx.csr -signkey nginx.key -out nginx.crt
   ```
7. **Run the Application**  
   Start the Rails server:
   ```bash
   bin/dev
   ```
---


