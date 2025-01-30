require('dotenv').config(); // Load environment variables from .env file

const { execSync } = require('child_process');

// Get all environment variables from .env
const envVariables = Object.keys(process.env).reduce((acc, key) => {
  acc[key] = process.env[key];
  return acc;
}, {});

// Generate --define flags for esbuild
const defineFlags = Object.entries(envVariables)
  .map(([key, value]) => `--define:process.env.${key}="\\"${value}\\""`)
  .join(' ');

// Build the esbuild command
const command = `esbuild app/javascript/application.js --bundle --sourcemap --format=esm --outdir=public/assets --loader:.scss=text --loader:.svg=file --loader:.png=file --public-path=/assets/ ${defineFlags}`;

// Run the esbuild command
console.log('Running esbuild with environment variables:', envVariables);
execSync(command, { stdio: 'inherit' });
