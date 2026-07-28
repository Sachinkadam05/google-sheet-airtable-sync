const path = require("path");
const { google } = require("googleapis");

const SCOPES = ["https://www.googleapis.com/auth/spreadsheets"];

async function authorize() {
  const auth = new google.auth.GoogleAuth({
    keyFile: path.join(__dirname, "service-account.json"),
    scopes: SCOPES,
  });

  const client = await auth.getClient();
  return client;
}

module.exports = authorize;