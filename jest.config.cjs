// jest.config.js
module.exports = {
    transform: {
      "^.+\\.jsx?$": "babel-jest",
    },
    setupFilesAfterEnv: ["@testing-library/jest-dom"],
    testEnvironment: "jsdom",
    moduleNameMapper: {
        "^@components/app/(.*)$": "<rootDir>/src/components/pages/UserLogin/$1", 
        "^@components/app/(.*)$": "<rootDir>/src/components/common/SideBarContent/$2", 
        "^@components/app/(.*)$": "<rootDir>/src/components/popups/MyAccountPopup/$3", 
        '\\.(svg)$': 'jest-svg-transformer',
          "\\.(svg)$": "jest-svg-transformer"
  
    },
  };