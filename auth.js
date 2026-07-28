const fs = require("fs").promises;
const path = require("path");
const { authenticate } = require("@google-cloud/local-auth");
const { google } = require("googleapis");

const SCOPES = ["https://www.googleapis.com/auth/spreadsheets.readonly"];

async function authorize() {
  const auth = await authenticate({
    scopes: SCOPES,
    keyfilePath: path.join(__dirname, "credentials.json"),
  });

  return auth;
}

module.exports = authorize;