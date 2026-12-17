# How to Add Another Mobile Number for OTP Testing

Since you are likely using a **Twilio Free Trial Account**, you can ONLY send SMS to phone numbers that you have explicitly **verified** in your Twilio Console.

To add a new number (e.g., your friend's number or a second phone):

1.  **Log in to Twilio**: Go to [https://console.twilio.com/](https://console.twilio.com/).
2.  **Navigate to Verified IDs**:
    *   Go to **Phone Numbers** > **Manage** > **Verified Caller IDs**.
    *   Or click this direct link: [Manage Verified Caller IDs](https://console.twilio.com/us1/search?q=verified%20caller%20ids).
3.  **Add a New Number**:
    *   Click the **"Add a new Caller ID"** button (usually a Plus `+` icon or "Add" button).
    *   Enter the new mobile number you want to test with.
    *   Choose how to verify it (SMS or Call).
4.  **Verify**:
    *   Twilio will send a code to that new number.
    *   Enter the verification code in the Twilio Console.

**Once verified, you can immediately use that number in your Government Portal app to receive OTPs.**

## Note for Production
If you upgrade your Twilio account to a **Paid Account** (by adding credit card/billing info), you will be able to send SMS to **ANY** number without this verification step.
