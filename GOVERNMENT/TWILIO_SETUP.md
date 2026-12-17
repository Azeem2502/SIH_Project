# How to Get Real OTP on Your Mobile

To receive an actual SMS on your mobile phone, you must connect the application to an SMS Gateway service. We have set up the code to use **Twilio**, which is the most popular service.

## Step 1: Create a Twilio Account
1.  Go to [www.twilio.com/try-twilio](https://www.twilio.com/try-twilio).
2.  Sign up for a free account.
3.  Verify your email and your own mobile number.

## Step 2: Get Your Credentials
1.  Once logged in to the **Twilio Console** dashboard:
    *   Find your **Account SID**.
    *   Find your **Auth Token**.
    *   Get a free **Twilio Phone Number** (click "Get a trial number").

## Step 3: Important for Free Accounts
*   **Verify User Numbers**: If you are on a "Free Trial" account, Twilio will ONLY send SMS to **verified numbers**.
*   Go to **Phone Numbers > Manage > Verified Caller IDs** in Twilio.
*   Add the mobile number you want to test with (your own phone).
*   *Note: If you upgrade to a paid account, you can send to anyone.*

## Step 4: Update Your Code
1.  Open the file `server.js` in your project folder.
2.  Locate the section at the top:
    ```javascript
    // Twilio Configuration
    const accountSid = 'YOUR_TWILIO_ACCOUNT_SID'; 
    const authToken = 'YOUR_TWILIO_AUTH_TOKEN';   
    const twilioPhoneNumber = 'YOUR_TWILIO_PHONE_NUMBER';
    ```
3.  Replace the placeholders with your actual values from Step 2.
    *   Example: `const accountSid = 'AC123456789...';`

## Step 5: Restart Server
1.  Stop the currently running server (Ctrl+C in the terminal running `node server.js`).
2.  Run `node server.js` again.

## Testing
*   Go to the Sign Up page.
*   Enter the **Verified Mobile Number**.
*   You should receive a real SMS with the code!
*   (If it still fails, check the terminal console for error messages).
