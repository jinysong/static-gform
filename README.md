# static-gform

When someone submits your website’s contact form, Google Apps Script saves the message in Google Sheets and emails you a copy. Click **Reply** to answer the visitor. There’s no backend to host.

## 1. Set up your response sheet

1. [Download the blank Excel template](https://github.com/jinysong/static-gform/raw/refs/heads/main/HTML-Form-Responses.xlsx).
2. Sign in to [Google Drive](https://drive.google.com/) with the account that should receive messages. Choose **New → File upload** and select the downloaded file.
3. Open the file in Google Sheets. If you see **.XLSX** beside the title, choose **File → Save as Google Sheets**. Use the new Google Sheets copy for the remaining steps.

Keep the spreadsheet private. Leave the **responses** tab and its column headings as they are.

## 2. Add the script and approve access

1. In the Google Sheet, choose **Extensions → Apps Script**. Name the project **static-gform**.
2. Open [Code.gs](Code.gs) on GitHub and click **Copy raw file**. In Apps Script, replace all the starter code with what you copied. Click **Save**.
3. Select **setup** from the function menu beside **Run**, then click **Run**.
4. Click **Review permissions** and choose the same Google account. Review the permissions to access spreadsheets and send email. If you agree, select the requested permissions and click **Allow** or **Continue**.
5. Check the execution log for **Execution completed**. Run **setup** again if Google returned you to the editor without finishing.

> **If Google says “Google hasn’t verified this app”**
>
> Check that the developer email is yours and that you understand and trust the code you pasted. Only then choose **Advanced → Go to static-gform (unsafe)** to review permissions. If the account or project looks unfamiliar, stop.

## 3. Let visitors submit the form

1. In Apps Script, click **Deploy → New deployment**. Click the gear beside **Select type** and choose **Web app**.
2. Set **Execute as** to **Me** and **Who has access** to **Anyone**. This lets visitors submit without signing in. Your spreadsheet stays private.
3. Click **Deploy**. Google may ask again. If you see **Authorize access**, click it and repeat the permission review from step 2.
4. Copy the **Web app URL** ending in `/exec` and click **Done**.

## 4. Connect your website

1. Open [index.html](index.html) on GitHub and click **Download raw file**. Open the downloaded file in a text editor.
2. Find `YOUR_WEB_APP_URL` and replace it with the URL you copied. Keep the quotation marks. Save the file.
3. Upload the HTML file to your website. If your site already has an `index.html`, use a separate page such as `contact.html` to keep your homepage.
4. Open the page in a private browser window and send a test message. Look for one new row in **responses** and an email titled **New website enquiry**.

## Quick fixes

- **Missing Extensions menu?** Check that you opened the converted Google Sheets copy.
- **Visitors must sign in?** Check that access is **Anyone** and the URL ends in `/exec`. Some work accounts restrict public access.
- **No confirmation?** Check the sheet before resending. Look under **Executions** in Apps Script for errors.
- **Row saved but no email?** Check spam, [mail quotas](https://developers.google.com/apps-script/guides/services/quotas) and **Project Settings → Script properties → RECIPIENT**. You can change the destination there.
- **Updated the script?** Choose **Deploy → Manage deployments → Edit → New version → Deploy** to keep your URL.

Use a separate spreadsheet and deployment for each business. Anyone with the web app URL can submit messages, so watch for spam.
