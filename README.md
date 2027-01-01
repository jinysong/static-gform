# static-gform

When a visitor submits the contact form on your static website, Google Apps Script saves their message in Google Sheets and emails you a copy. Hit **Reply** to respond directly to the visitor.

Everything runs on Google’s built-in services. No backend to host, build step or separate Google Form required.

## 1. Set up the inbox

1. Sign in as the business owner and [create a spreadsheet](https://sheets.new).
2. Open **Extensions → Apps Script**. Replace the starter code with [Code.gs](Code.gs) and save.
3. Select **setup** in the function menu, click **Run** and authorize spreadsheet and email access. Run this once per site. It creates a **responses** tab and uses the account running setup as the recipient.

Want a different inbox? In Apps Script, open **Project Settings → Script properties** and edit **RECIPIENT**. Keep the sheet private.

## 2. Connect the website

1. In Apps Script choose **Deploy → New deployment → Web app**. Set **Execute as** to **Me** and **Who has access** to **Anyone**. Deploy and copy the web app URL ending in **/exec**.
2. In [index.html](index.html), replace **YOUR_WEB_APP_URL** with that URL. Upload just the HTML file to your static host, or copy the form, status paragraph and script into your page.
3. Open the page in a private window. Send a test, check for one new row and one email, then check that Reply addresses the visitor.

## Response sheet

The form asks for a name, email, optional phone number and message. Keep the columns in this order.

`Timestamp | name | message | email | phone`

**Upgrading an existing sheet?** Insert a new column before E and type `phone` in E1. This keeps any previous data in column F. Deploy the updated script before publishing the new HTML.

Use a separate sheet and deployment for each business. After editing Code.gs, choose **Deploy → Manage deployments → Edit → New version → Deploy** to update the existing URL.

## Troubleshooting

- **Google asks visitors to sign in** — Check anonymous access and the /exec URL. Some Workspace accounts restrict public web apps.
- **No confirmation** — Check the sheet before resending. Check Apps Script **Executions** for errors.
- **Row saved but no email** — Check spam, RECIPIENT and [Google’s mail quotas](https://developers.google.com/apps-script/guides/services/quotas). Failed notifications are logged and aren't retried.
- **Spam** — Anyone can post to the endpoint. The hidden field catches simple bots only. Monitor usage and add stronger filtering if needed.

## Optional developer tests

Run `node --test` with Node 20+ to check the script locally. `contact.test.js` simulates Sheets and email, so it never sends real messages or edits your spreadsheet. Leave it out of your website and Apps Script project.
