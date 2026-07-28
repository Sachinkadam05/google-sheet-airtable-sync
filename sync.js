const { google } = require("googleapis");
const Airtable = require("airtable");
require("dotenv").config();

const auth = new google.auth.GoogleAuth({
  keyFile: "service-account.json",
  scopes: ["https://www.googleapis.com/auth/spreadsheets"], // Full access
});

const SPREADSHEET_ID = "19zW2xMufdovo0yIU1JuI_1yLI65osJQ91KNsYVSAzrc";
const AIRTABLE_BASE_ID = "appDIA378g5MsTvLH";
const AIRTABLE_TABLE_NAME = "DATA SYNC";

async function runSync() {
  try {
    const client = await auth.getClient();
    const sheets = google.sheets({ version: "v4", auth: client });

    // Read columns A:D
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: "Sheet1!A2:D100",
    });

    const rows = response.data.values || [];
    console.log(`[${new Date().toLocaleTimeString()}] ${rows.length} total rows Sheet me`);

    const base = new Airtable({
      apiKey: process.env.AIRTABLE_API_KEY,
    }).base(AIRTABLE_BASE_ID);

    let newCount = 0;

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const synced = row[3]; // Column D

      // Already synced rows skip karo
      if (synced === "TRUE") continue;

      // Airtable me record create karo
      await base(AIRTABLE_TABLE_NAME).create({
        Name: row[0] || "",
        Email: row[1] || "",
        Phone: row[2] || "",
      });

      // Google Sheet ke D column me TRUE mark karo
      const rowNumber = i + 2;

      await sheets.spreadsheets.values.update({
        spreadsheetId: SPREADSHEET_ID,
        range: `Sheet1!D${rowNumber}`,
        valueInputOption: "RAW",
        requestBody: {
          values: [["TRUE"]],
        },
      });

      console.log(`Added: ${row[0]}`);
      newCount++;
    }

    console.log(
      newCount > 0
        ? `${newCount} naye rows sync hue!`
        : "Koi naya data nahi tha."
    );
  } catch (err) {
    console.error("Error occurred:", err.message);
  }
}

// Script sirf ek baar chalegi
runSync();